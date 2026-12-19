// Local smoke tests for direct files and a nested static deployment.
// No real clipboard writes, downloads, printing, form posts or external calls.
import assert from 'node:assert/strict';
import {cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {setTimeout as pause} from 'node:timers/promises';
import {startChrome,openTab,CPU_GL} from '../../.agents/skills/design-taste-frontend/scripts/lib/browser.mjs';
import {serveFolder} from '../../.agents/skills/design-taste-frontend/scripts/lib/serve.mjs';

const root = fileURLToPath(new URL('../../',import.meta.url));
const site = join(root,'site');
const output = join(root,'.taste-skill','check');
mkdirSync(output,{recursive:true});
const temp = mkdtempSync(join(output,'host-'));
const copy = join(temp,'design','pilot-house');
cpSync(site,copy,{recursive:true});
const server = await serveFolder(temp,{from:0});
const nested = server.url(copy) + '/';
const direct = pathToFileURL(site).href + '/';
const browser = startChrome({args:CPU_GL});
const alerts = [];
const requests = new Set();
let tests = 0;
const check = (value, message) => {assert(value, message); tests++};
async function exercise(width, height, base, options={}) {
  const touch = width < 600;
  const isFile = base === direct;
  const label = (isFile?'file':'nested')+'-'+width;
  const context = await browser.call('Target.createBrowserContext');
  const tab = await openTab(browser,context.browserContextId);
  const {call,evaluate:run} = tab;
  const url = name => base + name;
  const stop = browser.on(e => {
    if(e.sessionId !== tab.sessionId) return;
    const p=e.params;
    if(e.method === 'Runtime.exceptionThrown') alerts.push([label,p.exceptionDetails.exception?.description || p.exceptionDetails.text]);
    if(e.method === 'Network.responseReceived' && p.response.status >= 400 && !p.response.url.endsWith('/favicon.ico')) alerts.push([label,p.response.status,p.response.url]);
    if(e.method === 'Network.requestWillBeSent') {
      const {method,url:request}=p.request;
      if(!/^(?:data|blob):/.test(request)) requests.add(request);
      if(!['GET','HEAD'].includes(method) || (!request.startsWith(base) && !/^(?:data|blob):/.test(request) && !request.endsWith('/favicon.ico'))) alerts.push([label,method,request]);
    }
  });
  try {
    await call('Page.enable');
    await call('Runtime.enable');
    await call('Network.enable');
    await call('Network.setBlockedURLs',{urls:isFile?['http://*','https://*']:['https://*']});
    await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:touch});
    await call('Emulation.setTouchEmulationEnabled',{enabled:touch});
    await call('Emulation.setEmulatedMedia',{features:[
      {name:'prefers-color-scheme',value:options.dark?'dark':'light'},
      {name:'prefers-reduced-motion',value:options.reduce?'reduce':'no-preference'}
    ]});
    await call('Page.addScriptToEvaluateOnNewDocument',{source:`
      window.print=()=>{window.testPrint=true};
      Object.defineProperty(navigator,'clipboard',{configurable:true,value:{
        writeText:async text=>{if(window.blockCopy)throw new Error('unavailable');window.testCopy=text}
      }});
      ${options.noStorage?"Object.defineProperty(window,'sessionStorage',{configurable:true,get(){throw new Error('storage off')}})":""}
    `});
    const until = async (fn,arg,desc) => {
      let result;
      for(let i=0;i<75;i++){
        try { result = await run(fn,arg); if(result)return result; } catch{}
        await pause(55);
      }
      throw new Error(label+' missing '+(desc||arg)+' at '+await run(()=>location.href));
    };
    const visible = selector => until(s => document.querySelector(s)?.getClientRects().length,selector);
    const goto = async path => {
      await call('Page.navigate',{url:url(path)});
      await until(u => location.href===u && document.readyState==='complete',url(path),'loaded '+path);
      await run(async ()=> {await document.fonts.ready; return true});
      await pause(65);
    };
    const shot = async name => {
      if(!process.env.SHOTS) return;
      await pause(390);
      const {data} = await call('Page.captureScreenshot',{format:'jpeg',quality:89});
      writeFileSync(join(output,label+'-'+name+'.jpg'),Buffer.from(data,'base64'));
    };
    const scroll = async selector => {
      await run(s=>document.querySelector(s).scrollIntoView({block:'center',behavior:'instant'}),selector);
      await pause(55);
    };
    const click = async selector => {
      await visible(selector);
      const hit=await run(async s=>{
        const node=document.querySelector(s);
        let rect=node.getBoundingClientRect();
        if(rect.top<0||rect.bottom>innerHeight)node.scrollIntoView({block:'center',behavior:'instant'});
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
        rect=node.getBoundingClientRect();
        const x=rect.left+rect.width/2,y=rect.top+rect.height/2;
        return {x,y,ok:node.contains(document.elementFromPoint(x,y))};
      },selector);
      check(hit.ok,label+' target occluded '+selector);
      const {x,y}=hit;
      if(touch) {
        await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
        await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      } else {
        await call('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});
        await call('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});
      }
      await pause(100);
    };
    const key=async name=>{
      const code={Tab:9,Escape:27,ArrowRight:39,ArrowLeft:37,Enter:13,Space:32,End:35,Home:36}[name];
      const event={key:name==='Space'?' ':name,code:name,windowsVirtualKeyCode:code};
      await call('Input.dispatchKeyEvent',{type:'keyDown',...event,text:name==='Enter'?'\r':''});
      await call('Input.dispatchKeyEvent',{type:'keyUp',...event});
      await pause(90);
    };
    const text = selector => run(s=>document.querySelector(s)?.textContent.trim(),selector);
    const enter = async (selector,value)=>{
      await click(selector);
      await run(s=>document.querySelector(s).select(),selector);
      await call('Input.insertText',{text:value});
    };
    const restore = async ()=>{
      const old=await run(()=>performance.timeOrigin);
      await call('Page.reload',{ignoreCache:true});
      await until(t=>performance.timeOrigin!==t && document.readyState==='complete',old,'reload');
    };
    const verifyWidth=async name=>{
      const extra=await run(()=>document.documentElement.scrollWidth - innerWidth);
      check(extra<=1,label+' '+name+' horizontal overflow '+extra);
    };
    const failSwap=async (selector, retained)=>{
      // Exercise the decode failure branch without requesting a missing URL.
      await run(()=>{window.realDecode=Pilot.ready;Pilot.ready=async()=>{throw new Error('Test decode failure')}});
      await click(selector);
      await visible('.load-error');
      check(await run(s=>document.querySelector(s)?.getClientRects().length>0,retained),label+' previous content lost on decode error');
      await run(()=>{Pilot.ready=window.realDecode;delete window.realDecode});
    };

    await goto('index.html');
    await verifyWidth('home');
    await shot('home');
    if(touch){
      await click('.ts-fold');
      await visible('.nav-projects a');
      await shot('menu');
      await key('Escape');
      check(await run(()=>document.activeElement.classList.contains('ts-fold')),label+' menu focus lost');
    } else {
      await click('.project-choices summary');
      await visible('.nav-projects a');
      await shot('menu');
      await key('Escape');
      check(await run(()=>document.activeElement.matches('.project-choices summary')), label+' project menu did not return focus');
    }
    await failSwap('[data-shift="1"]','[data-caption=eastbank] a');
    if(touch) {
      const start=await run(()=>{
        const rect=document.querySelector('[data-slides]').getBoundingClientRect();
        return {x:Math.round(rect.left+.82*rect.width),y:Math.round(rect.top+rect.height*.42)};
      });
      await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[start]});
      for(let i=1;i<=8;i++)await call('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:start.x-18*i,y:start.y}]});
      await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await visible('[data-caption=quay] a');
      check(await run(()=>location.pathname.endsWith('index.html')),'Swipe opened a detail page');
      await click('[data-shift="-1"]');
    } else {
      await run(()=>document.querySelector('[data-caption=eastbank] a').focus());
      await key('ArrowRight');
      await visible('[data-caption=quay] a');
      check(await run(()=>document.activeElement.matches('[data-caption=quay] a')),'Lost focus when caption changed');
      await key('ArrowLeft');
    }
    await visible('[data-caption=eastbank] a');
    await click('[data-shift="1"]');
    await visible('[data-caption="quay"] a');
    check(await run(()=>document.querySelector('[data-gallery-symbol] use').getAttribute('href')==='#ph-museum'), 'Hero pictogram did not change');
    await verifyWidth('gallery');
    await shot('museum-preview');
    await click('[data-caption=quay] a');
    await visible('[data-guide]');
    await verifyWidth('museum');
    await click('[data-room="prints"]');
    check((await text('[data-instruction]')).includes('Prints'),'Map directions stale');
    await scroll('#guide');
    await shot('map');
    await run(()=>document.querySelector('[data-room=prints]').focus());
    await key('ArrowLeft');
    check(await run(()=>document.querySelector('[data-room=sculpture]').getAttribute('aria-pressed')==='true'),'Map keys did not select the next room');
    await run(()=>history.back());
    await visible('[data-caption="quay"] a');
    await click('[data-shift="-1"]');
    await visible('[data-caption="eastbank"] a');
    await click('.journey a:nth-child(2)');
    await visible('[data-scene="lift-after"] h2');
    await verifyWidth('station');
    await shot('lift');
    await failSwap('[data-view=before]','[data-scene="lift-after"] h2');
    await click('[data-view=before]');
    await visible('[data-scene="lift-before"] h2');
    await click('[data-next]');
    await visible('[data-scene="platform-before"] h2');
    await pause(490);
    check(await run(()=>document.querySelector('[data-scene="platform-before"] img').getBoundingClientRect().top>=-7),'Selected image is above the view');
    await click('[data-view=after]');
    await visible('[data-scene="platform-after"] h2');
    await shot('platform');
    await restore();
    await visible('[data-scene="platform-after"] h2');
    await run(()=>document.querySelector('[data-stop=platform]').focus());
    await key('Home');
    await visible('[data-scene="hall-after"] h2');
    await click('.handoff a');
    await visible('#name');
    check(await run(()=>document.querySelector('input[value=eastbank]').checked),'Case reference missing');
    await verifyWidth('brief');
    await shot('brief');
    await click('#continue');
    check(await run(()=>document.activeElement.matches('#name[aria-invalid=true]')),'Required-field error not focused');
    await enter('#name','Orchid Court & Hall');
    await enter('#location','North Point');
    await click('#continue');
    await click('#continue');
    check(await run(()=>document.activeElement.matches('#from[aria-invalid=true]')),'Route error not focused');
    await enter('#from','West terrace');
    await enter('#to','Reading room');
    await enter('#problem','Missing signs before the steps.\nUse <A> & <B> for level names.');
    await click('#continue');
    await click('label:has([value=review])');
    await click('label:has([value=maps])');
    await click('label:has([value=quay])');
    await enter('#timing','Spring 2027');
    await enter('#budget','A$10,500');
    await shot('scope');
    await click('#continue');
    await visible('.review-mode #copy');
    await verifyWidth('review');
    await shot('review');
    check(await run(()=>document.querySelector('#out-problem').children.length===0),'Notes should remain plain text');
    await click('#copy');
    const contents=await run(()=>window.testCopy);
    for(const phrase of ['Orchid Court & Hall','From West terrace','To Reading room','<A> & <B>','Route review, Visitor maps','Eastbank Station','North Quay Museum','Spring 2027','A$10,500']) {
      check(contents.includes(phrase),label+' brief missing '+phrase);
    }
    const exported=await run(async()=> {
      const link = document.querySelector('#download');
      return {body:await (await fetch(link.href)).text(), name:link.download};
    });
    check(exported.body===contents && exported.name==='orchid-court-hall-brief.txt','Copy and download do not match');
    await run(()=>window.blockCopy=true);
    await click('#copy');
    await visible('#copy-text');
    check(await run(()=>document.querySelector('#copy-text').value===window.testCopy),'Manual copy fallback');
    await click('#print');
    check(await run(()=>window.testPrint),'Print control unreachable');
    if(width===1440&&!isFile){
      const {data} = await call('Page.printToPDF',{paperWidth:8.27,paperHeight:11.69,printBackground:true});
      if(process.env.SHOTS)writeFileSync(join(output,'example.pdf'),Buffer.from(data,'base64'));
      check(data.length>6000,'Blank print output');
    }
    if(!options.noStorage) {
      await restore();
      await visible('.review-mode #copy');
      check((await text('#out-name'))==='Orchid Court & Hall',label+' draft missing on reload');
    } else check((await text('#storage')).includes('off'),'Storage error not disclosed');
    await click('button[data-step="1"]');
    await click('#unsure');
    await click('button[data-step="3"]');
    await run(()=>window.blockCopy=false);
    await click('#copy');
    const unsure=await run(()=>window.testCopy || document.querySelector('#copy-text').value);
    check(unsure.includes('Help needed')&&!unsure.includes('West terrace'),'Hidden endpoint was exported');
    await click('#reset');
    await key('Escape');
    check((await text('#out-name'))==='Orchid Court & Hall','Cancelling removed content');
    await click('#reset');
    await click('#confirm-clear');
    check(await run(()=>!document.getElementById('name').value&&!document.querySelector('input:checked')&&document.activeElement.id==='name'),'Clear did not reset fields and focus');
    if(!options.noStorage) {
      await restore();
      check(await run(()=>!document.querySelector('input:checked')),'Cleared reference returned on reload');
    }
    await click('#sample');
    await click('button[data-step="3"]');
    await visible('.review-mode #copy');
    check((await text('#out-name'))==='Hill Street Library','Sample missing');
    await shot('sample');
    await goto('index.html');
    if(touch) await click('.ts-fold');
    await click('#nav-links > a');
    check(await run(()=>location.hash==='#about' && document.querySelector('#about').getBoundingClientRect().top < innerHeight),'About link failed');
    await click('.records details:nth-child(3) summary');
    await click('.records details:nth-child(3) .text-link');
    await visible('#editor');
    check(await run(()=>document.querySelector('input[value=maps]').checked),'No service choice retained');
    if (!options.noStorage) {
      await click('.ts-routes a:nth-child(2)');
      await visible('[data-guide]');
      await click('.handoff .ts-button');
      await visible('.review-mode #copy');
      check(await run(()=>document.querySelectorAll('input[data-reference]:checked').length===2),'Second project not added to existing brief');
      await click('#edit');
      await enter('#name','A'.repeat(100));
      await verifyWidth('long heading');
      await click('#continue');
      await enter('#from','Southern concourse near the ticket office and customer information centre');
      await enter('#to','The main entrance to the new accessible reading room by the courtyard');
      await click('button[data-step="3"]');
      await verifyWidth('long route');
      await run(()=>history.go(-2));
      await until(()=>location.search==='?service=maps' && document.readyState==='complete',null,'history return');
      check((await text('#out-name'))==='A'.repeat(100),label+' older editor restored stale data');
      check(await run(()=>document.querySelectorAll('input[data-reference]:checked').length===2),'Second project lost after Back');
      await click('#reset');
      await click('#confirm-clear');
      await run(()=>history.go(2));
      await until(()=>location.search==='?reference=quay' && document.readyState==='complete',null,'history forward');
      check(await run(()=>!document.querySelector('#name').value && !document.querySelector('input:checked')),'Forward revived cleared draft');
    }
    console.log(label+' passed');
  } catch(e) {
    const capture=await call('Page.captureScreenshot',{format:'jpeg',quality:84}).catch(()=>null);
    if(capture) writeFileSync(join(output,label+'-failure.jpg'),Buffer.from(capture.data,'base64'));
    console.log(label, await run(()=>[document.title,location.href,document.activeElement.outerHTML.slice(0,100)]).catch(()=>null));
    throw e;
  } finally {
    stop();
    await tab.close();
    await browser.call('Target.disposeBrowserContext',{browserContextId:context.browserContextId});
  }
}
try {
  await browser.ready;
  await exercise(1440,900,nested);
  await exercise(390,844,nested,{dark:true});
  await exercise(320,720,direct,{reduce:true});
  await exercise(1024,768,direct,{noStorage:true});
  check(alerts.length===0,'Browser or request errors '+JSON.stringify(alerts));
  console.log(tests+' assertions. '+requests.size+' local resources visited. No external requests or browser exceptions.');
} finally {
  await browser.close();
  await server.close();
  rmSync(temp,{recursive:true,force:true});
}
