// End-to-end check of the finished folder. Uses only the supplied local browser helper and Node.
import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { resolve, dirname, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';
import { startChrome, openTab, CPU_GL } from '../.agents/skills/design-taste-frontend/scripts/lib/browser.mjs';
import { serveFolder } from '../.agents/skills/design-taste-frontend/scripts/lib/serve.mjs';

const directory = fileURLToPath(new URL('../site/', import.meta.url));
const paths = readdirSync(directory,{recursive:true}).filter(f => /\.(css|html)$/.test(f));
const pages = paths.filter(f => f.endsWith('.html'));
assert.deepEqual(pages.sort(), ['anfrage.html','bildnachweise.html','dach.html','garten.html','index.html','see.html']);
for (const name of paths) {
  const path = resolve(directory,name);
  const source = readFileSync(path,'utf8');
  if (name.endsWith('.html')) {
    const ids = [...source.matchAll(/\sid="([^"]+)"/g)].map(match=>match[1]);
    assert.equal(new Set(ids).size,ids.length,'Duplicate ID in '+name);
    assert.equal(source.match(/<h1\b/g)?.length,1,'Check the page heading in '+name);
    for (const [,targets] of source.matchAll(/\s(?:for|aria-describedby|aria-labelledby)="([^"]+)"/g)) {
      for (const target of targets.split(/\s+/)) assert(ids.includes(target),'Unresolved label '+target+' in '+name);
    }
  }
  const refs = [...source.matchAll(/\b(?:src|href)="([^"]+)"|url\(["']?([^"')]+)["']?\)/g)].map(m => m[1] || m[2]);
  for(const m of source.matchAll(/srcset="([^"]+)"/g)) refs.push(...m[1].split(',').map(s=>s.trim().split(' ')[0]));
  for(const ref of refs) {
    if (ref.startsWith('data:')) continue;
    assert(!/^(?:[a-z]+:|\/)/i.test(ref),`Non-relative resource in ${name}: ${ref}`);
    const [file,hash] = ref.split('#');
    const full = file ? resolve(dirname(path),file.split('?')[0]) : path;
    assert(!relative(directory,full).startsWith('..') && existsSync(full),`Missing ${ref} in ${name}`);
    if (hash) assert(readFileSync(full,'utf8').includes('id="' + hash + '"'),`Unknown fragment ${ref}`);
  }
}
console.log('All HTML, image variants, local links, anchors and stylesheet resources resolved.');

const scratch = fileURLToPath(new URL('../.taste-skill/qa/',import.meta.url));
mkdirSync(scratch,{recursive:true});
const temp = mkdtempSync(resolve(scratch,'subfolder-'));
const nested = resolve(temp,'demo','Haus Ufer');
cpSync(directory,nested,{recursive:true});
const server = await serveFolder(temp, {from:0});
const base = server.url(nested) + '/';
const browser = startChrome({args:[...CPU_GL,'--disable-background-networking','--disable-component-update','--disable-sync','--lang=de-AT']});
const failures = [];
try {
  await browser.ready;
  for (const [width,height,source] of [
    [1440,900,base], [390,844,base], [320,680,pathToFileURL(directory).href]
  ]) {
    const touch = width < 600;
    const tab = await openTab(browser);
    const {call,evaluate:run} = tab;
    const off = browser.on(({method,params,sessionId}) => {
      if (sessionId !== tab.sessionId) return;
      if (method === 'Runtime.exceptionThrown') failures.push(params.exceptionDetails.exception?.description || params.exceptionDetails.text);
      if (method === 'Network.requestWillBeSent') {
        const {url,method:verb} = params.request;
        if (verb !== 'GET' || ![source,'data:','about:'].some(prefix => url.startsWith(prefix))) failures.push(verb+' '+url);
      }
      if (method === 'Network.responseReceived' && params.response.status >= 400) failures.push(params.response.url);
    });
    await call('Page.enable');
    await call('Network.enable');
    await call('Runtime.enable');
    await call('Emulation.setDeviceMetricsOverride',{width,height,mobile:touch,deviceScaleFactor:1});
    await call('Emulation.setTouchEmulationEnabled',{enabled:touch});
    await call('Emulation.setTimezoneOverride',{timezoneId:'Europe/Vienna'});
    if(width === 320) await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    // A local substitute tests the copy button without changing the system clipboard.
    await call('Page.addScriptToEvaluateOnNewDocument',{source:`Object.defineProperty(navigator,"clipboard",{value:{writeText:async text=>{window.copied=text;}}});`});
    async function until(fn,arg,timeout=3600) {
      const stop = Date.now()+timeout;
      while(Date.now() < stop) {
        try { if (await run(fn,arg)) return; } catch {}
        await delay(35);
      }
      const href = await run(()=>location.href);
      throw Error(`Timeout ${href} at ${width}px. ${fn} ${JSON.stringify(arg)}`);
    }
    async function loaded(page) {
      await until(name => document.readyState==='complete' && document.body.dataset.page===name && (name==='bildnachweise'||window.HausUfer!==undefined),page);
      await run(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
      assert(await run(()=>document.documentElement.scrollWidth<=innerWidth+1),'Page flows horizontally at ' + width);
    }
    async function goto(path) {
      const result = await call('Page.navigate',{url:source+path});
      assert(!result.errorText,result.errorText);
      await loaded(path.split('.')[0]);
    }
    async function press(key,modifiers=0) {
      const digit = /^\d$/.test(key);
      const code = digit ? key.charCodeAt(0) : {ArrowRight:39,ArrowLeft:37,ArrowUp:38,ArrowDown:40,Enter:13,Escape:27,Tab:9,' ':32,PageDown:34}[key];
      const event = {key,code:digit?'Digit'+key:key===' '?'Space':key,windowsVirtualKeyCode:code,modifiers};
      await call('Input.dispatchKeyEvent',{type:'keyDown',...event,text:digit?key:key==='Enter'?'\r':key===' '?' ':''});
      await call('Input.dispatchKeyEvent',{type:'keyUp',...event});
      await delay(42);
    }
    async function tap(selector) {
      const pos = await run(async selector=>{
        const el=document.querySelector(selector);
        if(!el||el.disabled||el.closest('[hidden]'))return;
        const r=el.getBoundingClientRect();
        if(r.top<1||r.bottom>innerHeight-1){
          el.scrollIntoView({block:'center',behavior:'instant'});
          await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
        }
        const box=el.getBoundingClientRect();
        const x=box.left+box.width/2,y=box.top+box.height/2;
        const hit=document.elementFromPoint(x,y);
        return {x,y,hit:el.contains(hit),element:hit?.outerHTML.slice(0,100)};
      },selector);
      assert(pos?.hit,`Cannot tap ${selector} at ${width}px. Hit ${pos?.element}`);
      const {x,y} = pos;
      if(touch){
        await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
        await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      } else {
        await call('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});
        for(const type of ['mousePressed','mouseReleased']) await call('Input.dispatchMouseEvent',{type,x,y,button:'left',clickCount:1});
      }
      await delay(78);
    }
    const text = selector => run(s=>document.querySelector(s)?.textContent.replace(/\s+/g,' ').trim(),selector);
    const value = selector => run(s=>document.querySelector(s)?.value,selector);
    const fill = (selector,value) => run(([selector,value])=>{
      const el=document.querySelector(selector);
      el.value=value;
      el.dispatchEvent(new Event('input',{bubbles:true}));
      el.dispatchEvent(new Event('change',{bubbles:true}));
    },[selector,value]);
    const editRange = async (a,b) => {
      await fill('#anreise',a);
      await fill('#abreise',b);
    };
    const price = () => text('[data-price]');
    const state = () => run(()=>[window.HausUfer.roomName,...window.HausUfer.dates]);
    const close = async () => {
      await press('Escape');
      await until(()=>!document.querySelector('dialog[open]'));
    };
    await goto('index.html');
    assert.equal(await text('h1'),'Haus Ufer');
    assert.equal(await text('[data-lead-num]'),'1');
    await tap('[data-lead-next]');
    await until(()=>document.querySelector('[data-lead-num]').textContent==='2');
    await tap('[data-lead-prev]');
    await until(()=>document.querySelector('[data-lead-num]').textContent==='1');
    await tap('.ts-salon .portrait');
    await until(()=>document.querySelector('#bilder').open && document.querySelector('.gallery-frame img').naturalWidth>0);
    await press('ArrowRight');
    await until(()=>document.querySelector('[data-gallery-caption]').textContent==='Zimmer Garten');
    await close();
    assert(await run(()=>document.activeElement.matches('.portrait')),'Gallery should return focus to the photograph');
    await tap('.choose');
    await until(()=>Math.abs(document.querySelector('#zimmer').getBoundingClientRect().top)<2);
    await tap('.rate:has([value="see"])');
    assert.equal(await value('#zimmerwahl'),'see');
    await until(()=>document.querySelector('[data-room-photo]').src.includes('zimmer-960.jpg') && !document.querySelector('[data-room-photo]').src.includes('maulbeer'));
    await tap('.room-difference a');
    await loaded('see');
    assert.equal(await text('h1'),'Zimmer See');
    await tap('[data-open-date="0"]');
    await until(()=>document.querySelector('#kalender').open);
    await delay(250);
    assert(await run(()=>document.querySelector('#kalender').scrollWidth<=document.querySelector('#kalender').clientWidth+1));
    const nextMonth = await run(()=>{const now=new Date(window.HausUfer.todayVienna()+'T00:00:00Z');return new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth()+1,1)).toISOString().slice(0,7)});
    await tap('[data-month="1"]');
    await tap('[data-date="'+nextMonth+'-07"]');
    assert(await run(()=>document.querySelector('[data-apply]').disabled));
    await tap('[data-date="'+nextMonth+'-10"]');
    assert.match(await text('.calendar-status'),/3 Nächte · 438 €/);
    await tap('[data-apply]');
    assert.equal(await price(),'438 €');
    const selection = ['See',nextMonth+'-07',nextMonth+'-10'];
    assert.deepEqual(await state(),selection);
    await tap('[data-open-date="0"]');
    await delay(240);
    await press('ArrowRight');
    await press('Enter');
    await close();
    assert.deepEqual(await state(),selection);
    assert(await run(()=>document.activeElement.matches('[data-open-date="0"]')),'Calendar should return focus to its opener');
    await tap('[data-continue]');
    await loaded('anfrage');
    assert.deepEqual(await state(),selection);
    assert.equal(await price(),'438 €');
    // A history entry can contain a URL from before the guest adjusted the stay.
    const longerStay = ['See',nextMonth+'-07',nextMonth+'-11'];
    await editRange(...longerStay.slice(1));
    await run(()=>history.back());
    await loaded('see');
    assert.deepEqual(await state(),longerStay);
    assert.equal(await value('#abreise'),longerStay[2]);
    assert.equal(await price(),'584 €');
    await run(()=>history.forward());
    await loaded('anfrage');
    assert.deepEqual(await state(),longerStay);
    assert.equal(await price(),'584 €');
    await editRange(...selection.slice(1));
    await fill('#zimmerwahl','garten');
    assert.equal(await price(),'354 €');
    assert.match(await text('[data-room-capacity]'),/stufenfrei/);
    await fill('#name','Mila Muster');
    await fill('#email','unvollständig');
    await fill('#wuensche','Ist eine Anreise am Abend möglich?');
    await tap('#prepare');
    assert(await run(()=>!document.querySelector('#mail-error').hidden));
    await fill('#email','mila@example.test');
    await tap('#prepare');
    await until(()=>!document.querySelector('.draft').hidden);
    const draft = await value('#draft-text');
    for (const term of ['Zimmer Garten','zwei Personen','354 €','3 Nächte','Frühstück','Mila Muster','mila@example.test','am Abend']) assert(draft.includes(term),term);
    assert(await run(()=>document.querySelector('#draft-text').scrollHeight<=document.querySelector('#draft-text').clientHeight+2));
    assert(!await run(()=>[location.href,JSON.stringify(sessionStorage),JSON.stringify(localStorage)].join().includes('mila')));
    await tap('#copy');
    assert.equal(await run(()=>window.copied),draft);
    await tap('#revise');
    assert.equal(await value('#name'),'Mila Muster');
    await fill('#zimmerwahl','dach');
    assert.equal(await price(),'276 €');
    await tap('[data-room-link]');
    await loaded('dach');
    assert.deepEqual(await state(),['Dach',...selection.slice(1)]);
    assert.equal(await price(),'276 €');
    await tap('a.room-reference[href^="garten"]');
    await loaded('garten');
    assert.equal(await price(),'354 €');
    await tap('.back-link');
    await loaded('index');
    assert.equal(await value('#zimmerwahl'),'garten');
    assert.equal(await price(),'354 €');
    await tap('.rate:has([value="dach"])');
    assert.equal(await text('[data-room-rate="garten"]'),'354 €');
    assert.equal(await text('[data-room-rate="see"]'),'438 €');
    assert.equal(await text('[data-room-rate="dach"]'),'276 €');
    await tap('.rate-action');
    await until(()=>Math.abs(Math.min(document.querySelector('#aufenthalt').getBoundingClientRect().top,document.documentElement.scrollHeight-innerHeight-scrollY))<2);
    await fill('#zimmerwahl','see');
    await run(()=>history.back());
    await until(()=>location.hash==='#zimmer' && new URLSearchParams(location.search).get('zimmer')==='see');
    assert.equal(await price(),'438 €');
    await run(()=>history.forward());
    await until(()=>location.hash==='#aufenthalt');
    await fill('#zimmerwahl','dach');
    await tap('[data-continue]');
    await loaded('anfrage');
    await editRange('','');
    await tap('#prepare');
    assert.match(await text('#date-error'),/Anreise/);
    await editRange('2001-01-03','2001-01-05');
    assert.match(await text('#date-error'),/Vergangenheit/);
    assert.equal(await price(),'–');
    const year = (await run(()=>Number(window.HausUfer.todayVienna().slice(0,4))))+1;
    await editRange(year+'-05-20',year+'-05-20');
    assert.match(await text('#date-error'),/nach der Anreise/);
    await editRange(year+'-05-20',year+'-05-18');
    await tap('#prepare');
    assert(await run(()=>document.querySelector('.draft').hidden));
    assert.equal(await price(),'–');
    await editRange(year+'-05-20',year+'-05-21');
    assert.equal(await price(),'92 €');
    await tap('#prepare');
    await until(()=>!document.querySelector('.draft').hidden);
    assert.match(await value('#draft-text'),/1 Nacht inklusive Frühstück/);
    assert.match(await value('#draft-text'),/für eine Person/);
    await tap('#revise');
    const dayDate = d=>d.toISOString().slice(0,10);
    const add = (d,n) => dayDate(new Date(d.getTime()+n*86400000));
    for(const month of [2,9]) {
      const lastDay = new Date(Date.UTC(year,month+1,0));
      const sunday = new Date(lastDay.getTime()-lastDay.getUTCDay()*86400000);
      await editRange(add(sunday,-1),add(sunday,1));
      assert.equal(await price(),'184 €','A two-night stay across a clock change');
    }
    const leapYear = [year,year+1,year+2,year+3,year+4,year+5,year+6,year+7].find(y=>new Date(Date.UTC(y,1,29)).getUTCDate()===29);
    await editRange(leapYear+'-02-28',leapYear+'-03-01');
    assert.equal(await price(),'184 €','Includes 29 February');
    await tap('[data-open-date="1"]');
    await delay(240);
    await tap('[data-clear]');
    await tap('[data-apply]');
    assert.deepEqual(await state(),['Dach','','']);
    // Typing through the native segmented date control also exercises the year editor.
    // Equal month/day digits work with either a German or a US browser locale.
    await run(()=>document.querySelector('#anreise').focus());
    for (const digit of '0101'+year) await press(digit);
    await press('Tab');
    await press('Tab');
    for (const digit of '0202'+year) await press(digit);
    await press('Tab');
    assert.deepEqual(await state(),['Dach',year+'-01-01',year+'-02-02']);
    assert.equal(await price(),'2.944 €');
    await tap('.ts-terms a');
    await loaded('bildnachweise');
    assert.equal(await run(()=>document.querySelectorAll('.photo-sources figure').length),6);
    await tap('.photo-sources [data-photo="garten"]');
    await until(()=>document.querySelector('[data-gallery-num]').textContent==='6');
    await tap('[data-gallery-next]');
    await until(()=>document.querySelector('[data-gallery-num]').textContent==='1');
    await close();
    console.log(width+'px ('+(touch?'touch':'mouse')+', '+(source===base?'nested hosting':'file URL')+') — room changes, images, calendar, history, prices, draft, copy, editing, validation and date boundaries passed.');
    off();
    await tab.close();
  }
  assert.deepEqual(failures,[]);
  console.log('No external requests, submissions, missing files or uncaught browser errors.');
} finally {
  await browser.close();
  await server.close();
  rmSync(temp,{recursive:true,force:true});
}
