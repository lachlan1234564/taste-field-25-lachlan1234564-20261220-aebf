// End-to-end tests using the supplied skill's browser and temporary
// loopback fixture. No packages, uploads, external pages or submissions.
import assert from 'node:assert/strict';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { startChrome,openTab } from '../.agents/skills/design-taste-frontend/scripts/lib/browser.mjs';
import { serveFolder } from '../.agents/skills/design-taste-frontend/scripts/lib/serve.mjs';
import { shows } from '../source/festival.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const folder=resolve(root,'site');
const fixture=await serveFolder(root,{from:0,page:resolve(folder,'index.html')});
const browser=startChrome({args:['--mute-audio']});
const events=[];
let assertions=0;
function check(v,why) {assertions++;assert(v,why)}
async function until(test,why,limit=4500) {
  const start=Date.now();
  while(Date.now()-start < limit) {
    let result;
    try { result=await test(); } catch(e) {
      if(!e.message.match(/context|target|navigation|Measurement failed/)) throw e;
    }
    if (result) {assertions++;return result;}
    await wait(40);
  }
  throw Error('Timed out waiting for '+why);
}

async function setup(contextId,width,height,mode,motion='reduce') {
  const tab=await openTab(browser,contextId);
  const {call,evaluate}=tab;
  const touch=width<600;
  const base = mode==='file' ? pathToFileURL(folder+'/').href : fixture.url(folder)+'/';
  await Promise.all([call('Page.enable'),call('Network.enable'),call('Runtime.enable'),
    call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:touch}),
    call('Emulation.setTouchEmulationEnabled',{enabled:touch,maxTouchPoints:1}),
    call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:motion},{name:'prefers-color-scheme',value:touch?'dark':'light'}]})
  ]);
  if(mode==='unavailable') await call('Page.addScriptToEvaluateOnNewDocument',{source:`Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Disabled','SecurityError')}})`});
  const unsubscribe = browser.on(({sessionId,method,params})=>{
    if(sessionId!==tab.sessionId) return;
    if (method==='Runtime.exceptionThrown') events.push({width,mode,motion,error:params.exceptionDetails.exception?.description || params.exceptionDetails.text, url:params.exceptionDetails.url,stack:params.exceptionDetails.stackTrace?.callFrames.slice(0,2)});
    if (method==='Network.responseReceived' && params.response.status>=400) events.push(params.response.url+' '+params.response.status);
    if (method==='Network.requestWillBeSent') {
      const {method,url}=params.request;
      if(!['GET','HEAD'].includes(method) || (!url.startsWith(base) && !url.startsWith('data:'))) events.push('Unexpected '+method+' '+url.slice(0,130));
    }
  });
  async function ready(name) {
    await until(()=>evaluate(page=>document.readyState==='complete' && location.pathname.endsWith('/'+page+'.html'),name),name);
    await evaluate(async()=>{await document.fonts.ready;await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));await document.activeViewTransition?.finished;});
    check(await evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Overflow on '+name+' at '+width);
    check(await evaluate(()=>document.querySelectorAll('main h1').length===1),'One page title expected');
  }
  async function go(name,query='') {
    await call('Page.navigate',{url:base+name+'.html'+query});
    await ready(name);
  }
  async function tap(css,nav=null) {
    const point=await evaluate(async sel=>{
      const el=[...document.querySelectorAll(sel)].find(e=>e.getClientRects().length);
      if(!el) return {reason:'missing '+sel};
      el.scrollIntoView({block:'center',inline:'center',behavior:'instant'});
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));
      const b=el.getBoundingClientRect(),x=Math.round(b.x+b.width/2),y=Math.round(b.y+b.height/2);
      const top=document.elementFromPoint(x,y);
      if(!el.contains(top)) return {reason:'covered '+sel+' by '+top?.outerHTML?.slice(0,160)+' at '+x+','+y};
      return {x,y};
    },css);
    check(!point.reason,point.reason);
    if(touch) {
      await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
      await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    } else {
      await call('Input.dispatchMouseEvent',{type:'mouseMoved',...point});
      await call('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...point});
      await call('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...point});
    }
    if(nav) await ready(nav);
    else await wait(70);
  }
  async function key(key) {
    const code={Escape:27,Enter:13,Tab:9,ArrowRight:39,ArrowLeft:37,Space:32}[key];
    const args={key:key==='Space'?' ':key,code:key,windowsVirtualKeyCode:code,nativeVirtualKeyCode:code};
    // Chromium dispatches the Enter keypress when the keydown includes CR.
    await call('Input.dispatchKeyEvent',{...args,type:'keyDown',...(key==='Enter'?{text:'\r'}:{})});
    await call('Input.dispatchKeyEvent',{...args,type:'keyUp'});
    await wait(50);
  }
  async function reload(name) {
    const old=await evaluate(()=>performance.timeOrigin);
    await call('Page.reload',{ignoreCache:true});
    await until(()=>evaluate(n=>performance.timeOrigin!==n,old),'actual reload');
    await ready(name);
  }
  const text=selector=>evaluate(s=>document.querySelector(s)?.textContent.trim(),selector);
  async function eq(selector,expected) {
    const actual=await text(selector);
    check(actual===expected, selector+' got '+JSON.stringify(actual)+' expected '+expected);
  }
  async function active(css) {
    check(await evaluate(s=>document.activeElement.matches(s),css),'Expected focus on '+css);
  }
  async function nav(name) {
    if(touch) await tap('.menu-toggle');
    await tap((touch?'#mobile-navigation':'.main-links')+' a[href^="'+name+'.html"]', name);
  }
  async function close() {unsubscribe();await tab.close()}
  return {go,tap,key,eq,nav,active,evaluate,reload,call,close,text,ready};
}
async function one(width,height,mode,full) {
  const {browserContextId}=await browser.call('Target.createBrowserContext');
  const t=await setup(browserContextId,width,height,mode);
  const {go,tap,key,eq,nav,active,evaluate,reload,close}=t;
  console.log('Testing',width+' × '+height,mode);
  const tick=id=>tap('label[data-row="'+id+'"]');
  const add=id=>tap('#list-view [data-save="'+id+'"]');
  const pocket=()=>tap('.my-link','evening');
  const count=async n=>eq('[data-count]',n?String(n):'');
  const edit=()=>tap('[data-has-plan] [data-edit]');
  const clearToast=async()=>{if(await evaluate(()=>!!document.querySelector('.toast:not([hidden])'))) await tap('[data-dismiss-toast]')};
  await go('index');
  await count(0);
  check(await evaluate(()=>document.querySelector('audio').paused),'Silent on first load');
  if(full) {
    if(width<600) {
      await tap('.menu-toggle');
      check(await evaluate(()=>!document.querySelector('#mobile-navigation').hidden),'Mobile navigation opened');
      await key('Escape');
      await active('.menu-toggle');
    }
    await tap('.poster-plan a');
    await tap('[data-scroll="1"]');
    check(await evaluate(()=>document.querySelector('.film').scrollLeft>0),'Next artists');
    await tap('[data-scroll="-1"]');
    check(await evaluate(()=>document.querySelector('.film').scrollLeft===0),'Previous artists');
    await tap('#lineup .artist-link[href^="sola-venn.html"]','sola-venn');
    await tap('.profile-actions .save');
    await count(1);
    await clearToast();
    await tap('.preview');
    await until(()=>evaluate(()=>!document.querySelector('audio').paused && document.querySelector('audio').currentTime>.04),'audio start');
    await tap('[data-player-toggle]');
    check(await evaluate(()=>document.querySelector('audio').paused),'Pause');
    await tap('.player input');
    check(await evaluate(()=>document.querySelector('audio').currentTime>5),'Seek');
    await tap('[data-player-prev]');
    await eq('[data-player-artist]','Soft Relay');
    await tap('[data-player-next]');
    await eq('[data-player-artist]','Sola Venn');
    await tap('[data-player-close]');
    check(await evaluate(()=>document.querySelector('.player').hidden && document.querySelector('audio').paused),'Close stops playback');
    await pocket();
    await eq('[data-summary]','1 set · No clashes');
    await edit();
    for (const id of ['soft-relay','kito-vale','glass-index','eri-fold']) await tick(id);
    await eq('[data-draft-summary]','5 sets · 2 clashes');
    await tap('[data-cancel]');
    await eq('[data-summary]','1 set · No clashes');
    await edit();
    for (const id of ['soft-relay','kito-vale','glass-index','eri-fold']) await tick(id);
    await tap('[data-apply]');
    await eq('[data-summary]','5 sets · 2 clashes');
    await reload('evening');
    await count(5);
    const sorted = await evaluate(()=>[...document.querySelectorAll('.set-list-mine [data-row]:not([hidden])')].map(el=>el.dataset.row));
    check(sorted.join(',')===shows.slice(1).map(s=>s.id).join(','),'Saved order');
    await tap('[data-remove="kito-vale"]');
    await eq('[data-summary]','4 sets · 1 clash');
    await tap('[data-undo]');
    await eq('[data-summary]','5 sets · 2 clashes');
    await edit();
    for (const s of shows.slice(1)) await tick(s.id);
    await tap('[data-apply]');
    await count(0);
    await clearToast();
  }
  await nav('lineup');
  await tap('[data-stage="Yard"]');
  check(await evaluate(()=>document.querySelectorAll('[data-in-stage]:not([hidden])').length===3),'Three artists on one stage');
  await tap('.artist-link[href^="kito-vale.html"]','kito-vale');
  await tap('.save-full');
  await count(1);
  await clearToast();
  await tap('.profile-info a[href^="timetable.html"]','timetable');
  await count(1);
  await add('soft-relay');
  check(await evaluate(()=>document.querySelector('dialog').open),'Clash opens');
  await key('Escape');
  await active('#list-view [data-save="soft-relay"]');
  await count(1);
  await add('soft-relay');
  await tap('[data-keep]');
  await count(2);
  await clearToast();
  await tap('[data-view="stage"]');
  await tap('#stage-view [data-save="glass-index"]');
  await count(3);
  await clearToast();
  await tap('#stage-view [data-save="eri-fold"]');
  await tap('[data-swap]');
  await count(3);
  await tap('[data-undo]');
  check(await evaluate(()=>document.querySelector('[data-block="glass-index"]').hasAttribute('data-chosen')),'Undo the replacement');
  await tap('#stage-view [data-save="eri-fold"]');
  await tap('[data-swap]');
  await clearToast();
  await pocket();
  await eq('[data-summary]','3 sets · 1 clash');
  await edit();
  await tick('soft-relay');
  await tick('mara-hush');
  await tap('[data-apply]');
  await eq('[data-summary]','3 sets · No clashes');
  await reload('evening');
  await eq('[data-summary]','3 sets · No clashes');
  if(full) {
    const second=await setup(browserContextId,width,height,mode);
    await second.go('timetable');
    await second.eq('[data-count]','3');
    await second.tap('#list-view [data-save="sola-venn"]');
    await until(()=>evaluate(()=>document.querySelector('[data-count]').textContent==='4'),'cross-tab update');
    await second.close();
    await nav('lineup');
    await tap('[data-stage="Hall"]');
    await tap('.artist-link[href^="eri-fold.html"]','eri-fold');
    await evaluate(()=>history.back());
    await t.ready('lineup');
    check(await evaluate(()=>document.querySelector('[data-stage="Hall"]').getAttribute('aria-pressed')==='true'),'Stage retained after Back');
    await active('a[href^="eri-fold.html"]');
    await tap('.brand','index');
    await tap('#info + section details summary');
    check(await evaluate(()=>document.querySelector('details').open),'Information opens');
    for(const s of shows) {
      await tap('[data-play="'+s.id+'"]');
      await until(()=>evaluate(id=>{const a=document.querySelector('audio');return a.currentSrc.endsWith('/'+id+'.mp3') && a.duration>20 && a.currentTime>0 && !a.paused},s.id),'clip '+s.id);
    }
    await tap('.player input');
    await tap('[data-player-artist]','sola-venn');
    await until(()=>evaluate(()=>document.querySelector('audio').paused && document.querySelector('audio').currentTime>5),'player retains time');
    await tap('[data-player-close]');
  }
  await close();
  await browser.call('Target.disposeBrowserContext',{browserContextId});
  console.log('Passed',width+' × '+height,mode);
}
async function checkCombinations() {
  const {browserContextId}=await browser.call('Target.createBrowserContext');
  const t=await setup(browserContextId,390,844,'subfolder');
  await t.go('evening');
  const errors=await t.evaluate(()=>{
    const wanted=JSON.parse(document.querySelector('#festival-data').textContent).shows;
    const q=sel=>document.querySelector(sel);
    const ids=a=>a.map(s=>s.id).join(',');
    const problems=[];
    for(let mask=0;mask<64;mask++) {
      const list=wanted.filter((s,i)=>mask & (1<<i));
      const clashes=list.flatMap((s,i)=>list.slice(i+1).filter(b=>s.from<b.to && b.from<s.to)).length;
      const summary=list.length+(list.length===1?' set':' sets')+' · '+(clashes===0?'No clashes':clashes===1?'1 clash':'2 clashes');
      q('[data-saved] section:not([hidden]) [data-edit]').click();
      const inputs=[...document.querySelectorAll('[data-editor] input[type="checkbox"]')];
      inputs.forEach((input,i)=>{if(input.checked!==!!(mask & (1<<i))) input.click();});
      if(q('[data-draft-summary]').textContent!==summary) problems.push([mask,'draft summary']);
      q('[data-apply]').click();
      const rows=[...document.querySelectorAll('.set-list-mine [data-row]:not([hidden])')];
      if(rows.map(r=>r.dataset.row).join(',')!==ids(list)) problems.push([mask,'order or content']);
      if(q('[data-summary]').textContent!==summary) problems.push([mask,'total']);
      if(q('[data-empty]').hidden!==(mask!==0)) problems.push([mask,'state']);
      if(document.querySelectorAll('.set-list-mine .overlap:not([hidden])').length!==clashes) problems.push([mask,'clash warnings']);
      if(Number(q('[data-count]').textContent)!==list.length) problems.push([mask,'menu']);
    }
    return problems;
  });
  assert.deepEqual(errors,[]);
  console.log('Passed all 64 evening combinations, including all six sets and the empty plan.');
  await t.close();
  await browser.call('Target.disposeBrowserContext',{browserContextId});
}

async function keyboard(width,height) {
  const {browserContextId}=await browser.call('Target.createBrowserContext');
  const t=await setup(browserContextId,width,height,'subfolder');
  const {go,key,active,evaluate,eq,call}=t;
  async function tabTo(selector,max=35) {
    for(let i=0;i<max;i++) {
      if(await evaluate(s=>document.activeElement.matches(s),selector)) return active(selector);
      await key('Tab');
    }
    throw new Error('Could not reach '+selector+' using Tab');
  }
  await go('timetable');
  await tabTo('#list-view [data-save="soft-relay"]');
  await key('Space');
  await eq('[data-count]','1');
  await tabTo('#list-view [data-save="kito-vale"]');
  await key('Enter');
  check(await evaluate(()=>document.querySelector('dialog').open),'Enter opens clash');
  await key('Escape');
  await active('#list-view [data-save="kito-vale"]');
  await key('Enter');
  await tabTo('[data-keep]',4);
  await key('Enter');
  await eq('[data-count]','2');
  await active('#list-view [data-save="kito-vale"]');
  const undo={key:'z',code:'KeyZ',modifiers:2,windowsVirtualKeyCode:90};
  await call('Input.dispatchKeyEvent',{type:'keyDown',...undo});
  await call('Input.dispatchKeyEvent',{type:'keyUp',...undo});
  await eq('[data-count]','1');
  await go('evening');
  await tabTo('[data-has-plan] [data-edit]');
  await key('Enter');
  await tabTo('input[value="mara-hush"]');
  await key('Space');
  await eq('[data-draft-summary]','2 sets · No clashes');
  await key('Escape');
  await eq('[data-summary]','1 set · No clashes');
  await active('[data-has-plan] [data-edit]');
  await key('Enter');
  await tabTo('input[value="kito-vale"]');
  await key('Space');
  await tabTo('input[value="sola-venn"]');
  await key('Space');
  await tabTo('[data-apply]');
  await key('Enter');
  await eq('[data-summary]','3 sets · 1 clash');
  await active('[data-has-plan] [data-edit]');
  console.log('Keyboard checks passed at '+width+'px.');
  await t.close();
  await browser.call('Target.disposeBrowserContext',{browserContextId});
}

// Follow the walkthrough in NOTES.md while the player remains open, with
// the browser's ordinary motion preferences and short phone screen.
async function walkthrough(width,height) {
  const {browserContextId}=await browser.call('Target.createBrowserContext');
  const {go,tap,eq,evaluate,nav,reload,close}=await setup(browserContextId,width,height,'subfolder','no-preference');
  await go('index');
  await nav('lineup');
  await tap('.artist-link[href="soft-relay.html"]','soft-relay');
  await tap('.profile-actions .preview');
  await until(()=>evaluate(()=>document.querySelector('audio').currentTime>0),'playing Interchange');
  await tap('.profile-actions .save');
  await tap('.profile-info a[href="timetable.html"]','timetable');
  check(await evaluate(()=>!document.querySelector('#player').hidden && document.querySelector('audio').paused),'Paused cue kept open');
  const add=id=>tap('#list-view [data-save="'+id+'"]');
  await add('kito-vale');
  await eq('#clash-detail','Kito Vale and Soft Relay overlap for 20 minutes, from 18:25 to 18:45.');
  await tap('[data-keep]');
  await add('glass-index');
  await add('eri-fold');
  await eq('#clash-detail','Eri Fold and Glass Index overlap for 30 minutes, from 20:00 to 20:30.');
  await tap('[data-keep]');
  await tap('.my-link','evening');
  await eq('[data-summary]','4 sets · 2 clashes');
  for (const action of ['cancel','apply']) {
    await tap('[data-has-plan] [data-edit]');
    for (const id of ['soft-relay','glass-index','sola-venn']) await tap('label[data-row="'+id+'"]');
    await eq('[data-draft-summary]','3 sets · No clashes');
    await tap('[data-'+action+']');
    await eq('[data-summary]',action==='cancel'?'4 sets · 2 clashes':'3 sets · No clashes');
  }
  await reload('evening');
  const names=await evaluate(()=>[...document.querySelectorAll('.set-list-mine [data-row]:not([hidden]) strong')].map(n=>n.textContent));
  assert.deepEqual(names,['Kito Vale','Eri Fold','Sola Venn']);
  await tap('[data-remove="eri-fold"]');
  await eq('[data-summary]','2 sets · No clashes');
  await tap('[data-undo]');
  await eq('[data-summary]','3 sets · No clashes');
  await tap('[data-player-close]');
  console.log('Walkthrough with open player passed at '+width+' × '+height);
  await close();
  await browser.call('Target.disposeBrowserContext',{browserContextId});
}

try {
  await browser.ready;
  await walkthrough(320,568);
  await walkthrough(1366,768);
  await checkCombinations();
  await keyboard(1440,900);
  await keyboard(390,844);
  await one(1440,900,'subfolder',true);
  await one(390,844,'subfolder',true);
  await one(375,812,'file',false);
  await one(1280,800,'unavailable',false);
  assert.deepEqual(events,[]);
  console.log('Passed',assertions,'checks. No external requests, failed resources or script exceptions.');
} finally {
  await browser.close();await fixture.close();
}
