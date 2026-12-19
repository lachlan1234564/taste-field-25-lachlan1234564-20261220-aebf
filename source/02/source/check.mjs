/*
 * Local smoke tests for the delivered pages. Run node source/check.mjs.
 * Uses the supplied skill's Chrome driver. Neither the helper nor this script
 * is needed by the deployed HTML. The clipboard is replaced inside the test tab.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {setTimeout as wait} from 'node:timers/promises';
import {startChrome,openTab,CPU_GL} from '../.agents/skills/design-taste-frontend/scripts/lib/browser.mjs';
import {staticHandler,listenLocal} from '../.agents/skills/design-taste-frontend/scripts/lib/serve.mjs';
import {projects} from './projects.mjs';

process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const folder='/example/portfolio/radio%20post/';
const site=staticHandler('site');
const problems=[];
const server=http.createServer((req,res)=>{
  if (!req.url.startsWith(folder) || !['GET','HEAD'].includes(req.method)) {
    problems.push('Unexpected request '+req.method+' '+req.url);
    res.writeHead(404);res.end();return;
  }
  req.url='/'+req.url.slice(folder.length);
  site(req,res);
});
const port=await listenLocal(server,0);
const base='http://127.0.0.1:'+port+folder;
const disk=pathToFileURL(path.resolve('site')+'/').href;
const browser=startChrome({args:[...CPU_GL,'--mute-audio','--disable-background-networking']});
let checks=0;
const check=(result,what)=>{assert.ok(result,what);checks++;};
const q=JSON.stringify;
const fl = ms => wait(ms);

async function test({width,height,touch=false,reduced=false,local=false,block=false,dark=false}){
  const prefix=local?disk:base;
  const context=await browser.call('Target.createBrowserContext');
  const page=await openTab(browser,context.browserContextId);
  const {call,sessionId}=page;
  const off=browser.on(({sessionId:id,method,params})=>{
    if (id!==sessionId) return;
    if (method==='Runtime.exceptionThrown') problems.push(params.exceptionDetails.exception?.description||params.exceptionDetails.text);
    if (method==='Network.responseReceived' && params.response.status>=400) problems.push(params.response.url+' '+params.response.status);
    if (method==='Network.requestWillBeSent') {
      const {url,method:verb}=params.request;
      if (!url.startsWith(prefix)&&!url.startsWith('data:')) problems.push('Outside site '+url);
      if (verb!=='GET') problems.push('Unexpected method '+verb);
    }
  });
  const run=async expression=>{
    const message=await call('Runtime.evaluate',{expression,userGesture:true,returnByValue:true,awaitPromise:true});
    if(message.exceptionDetails)throw Error(expression+'\n'+message.exceptionDetails.exception?.description);
    return message.result.value;
  };
  const el=sel=>'document.querySelector('+q(sel)+')';
  const until=async (exp,timeout=4700)=>{
    const end=Date.now()+timeout;
    do{
      try {if(await run(exp)){checks++;return;}} catch{}
      await fl(40);
    }while(Date.now()<end);
    throw Error('Timed out at '+await run('location.href')+' waiting for '+exp);
  };
  const ready=async file=>{
    await until('location.pathname.endsWith('+q(file)+') && document.readyState==="complete" && !!window.RadioPost');
    await run('document.fonts.ready.then(()=>true)');
    await fl(45);
    check(await run('document.documentElement.scrollWidth<=innerWidth+1'),'Overflow at '+width+' in '+file);
  };
  const visit=async file=>{await call('Page.navigate',{url:prefix+file});await ready(file.split(/[?#]/)[0]);};
  const coords=async(sel,fraction=.5)=>{
    const box=await page.evaluate(([sel,fraction])=>{
      const target=document.querySelector(sel);
      if(!target) return {missing:true};
      target.scrollIntoView({block:'center',behavior:'instant'});
      const b=target.getBoundingClientRect();
      const x=Math.round(b.left+b.width*fraction),y=Math.round(b.top+b.height/2);
      const hit=document.elementFromPoint(x,y);
      return {x,y,hit:hit!==null&&target.contains(hit),tag:hit?.outerHTML.slice(0,120)};
    },[sel,fraction]);
    check(box.hit,'Cannot hit '+sel+' at '+width+' '+q(box));
    return {x:box.x,y:box.y};
  };
  const tap=async(sel,fraction=.5)=>{
    const pt=await coords(sel,fraction);
    if(touch) {
      await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pt]});
      await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    }else{
      await call('Input.dispatchMouseEvent',{type:'mouseMoved',...pt});
      for(const type of ['mousePressed','mouseReleased'])await call('Input.dispatchMouseEvent',{type,button:'left',clickCount:1,...pt});
    }
    await fl(touch?80:28);
  };
  const key=async (key,code,modifiers=0)=>{
    const opts={key,code:key===' '?'Space':key,windowsVirtualKeyCode:code,nativeVirtualKeyCode:code,modifiers};
    const text=key==='Enter'?'\r':key===' '?' ':'';
    await call('Input.dispatchKeyEvent',{...opts,type:text?'keyDown':'rawKeyDown',text});
    await call('Input.dispatchKeyEvent',{...opts,type:'keyUp'});
  };
  const choose=async slug=>{
    await run(el('#reference')+'.value='+q(slug)+';'+el('#reference')+'.dispatchEvent(new Event("change",{bubbles:true}));true');
  };
  const playing=async player=>{
    await until(el(player)+'.hasAttribute("data-playing") && [...'+el(player)+'.querySelectorAll("audio")].some(a=>!a.paused&&a.currentTime>0)');
    check(await run('[...document.querySelectorAll("audio")].filter(a=>!a.paused).length===1'),'Overlapping clips');
  };
  const allStopped=async()=>until('[...document.querySelectorAll("audio")].every(a=>a.paused)');
  const meta=async()=>{
    const issues=await page.evaluate(async()=>{
      const errors=[];
      const ids=[...document.querySelectorAll('[id]')].map(a=>a.id);
      if(ids.length!==new Set(ids).size)errors.push('duplicate IDs');
      const media=[...document.querySelectorAll('img[src]')];
      await Promise.all(media.map(img=>{img.loading='eager';return img.decode().catch(()=>errors.push(img.src+' did not decode'));}));
      for(const el of document.querySelectorAll('img, button, input, select, textarea, audio')) {
        if (el.tagName==='IMG') {
          if(!el.hasAttribute('alt'))errors.push('missing alt');
        }else if(!el.textContent.trim() && !el.getAttribute('aria-label') && !el.labels?.length) errors.push('No accessible label on '+el.outerHTML.slice(0,115));
      }
      for(const a of document.querySelectorAll('a[href],link[href],script[src],audio[src],img[src]')){
        const url=a.getAttribute('href')||a.getAttribute('src');
        if(!url||/^(\/|[a-z]+:|\.\.)/i.test(url))errors.push('Non-relative URL '+url);
      }
      return errors;
    });
    check(!issues.length,issues.join('; '));
  };
  try{
    console.log(width+'×'+height,(touch?'touch':'mouse'),(local?'file':'subfolder'),(reduced?'reduced motion':''),(block?'storage off':''),(dark?'dark system colours':''));
    for(const domain of ['Page','Network','Runtime'])await call(domain+'.enable');
    await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:touch});
    await call('Emulation.setTouchEmulationEnabled',{enabled:touch});
    await call('Emulation.setEmulatedMedia',{media:'screen',features:[
      {name:'prefers-reduced-motion',value:reduced?'reduce':'no-preference'},
      {name:'prefers-color-scheme',value:dark?'dark':'light'}]});
    await call('Page.addScriptToEvaluateOnNewDocument',{source:
      'Object.defineProperty(navigator,"clipboard",{value:{async writeText(t){if(window.denyCopy)throw Error("Unavailable");window.lastCopy=t;}}});'+
      (block?'for (const key of ["sessionStorage","localStorage"])Object.defineProperty(window,key,{get(){throw new DOMException("Off");}});':'')
    });
    await visit('index.html');
    await meta();await allStopped();
    check(await run('[...document.querySelectorAll("audio")].every(a=>a.preload==="none")'),'The home page requested audio too early');
    if(!touch) {
      await key('Tab',9);
      check(await run('document.activeElement.matches(".skip")'),'Skip link missing from tab order');
      await key('Enter',13);
      await key('Tab',9);
      check(await run('document.activeElement.matches(".reel .play")'),'Skip did not lead to the play button');
      await key(' ',32);await playing('.reel');
      await key('Enter',13);await allStopped();
      await key('Tab',9);
      check(await run('document.activeElement.matches(".reel input")'),'Tab to timeline');
      await key('Home',36);
      await key('ArrowRight',39,8);
      check(await run(el('.reel input')+'.value==="2"'),'Two-second keyboard step failed');
      await key('Home',36);
    }
    await tap('.reel .play');
    await playing('.reel');
    check(await run(el('.listening')+'.classList.contains("on-air")'),'Reel reaction did not start');
    await tap('.reel input',.55);
    await until('Number('+el('.reel input')+'.value)>13');
    await tap('.reel .play');await allStopped();
    check(await run('!'+el('.listening')+'.classList.contains("on-air")'),'Reel did not reset');
    for(const p of projects) {
      const player='.mini[data-track="'+p.slug+'"]';
      await tap(player+' .play');await playing(player);
      check(await run(el('.enquire-link')+'.href.includes('+q(p.slug)+')'),'Wrong reference on homepage');
    }
    await tap('.mini[data-track="pocket-orbit"] .play');await allStopped();
    for(const slug of ['dial','tune','bird']) {
      const sample='.sample[data-track="'+slug+'"]';
      await tap(sample+' .play');await playing(sample);
      await until(el('.workbench')+'.dataset.part==='+q(slug));
    }
    await until('!'+el('.workbench')+'.hasAttribute("data-part")');
    await tap('.harbour .play');await playing('.harbour .player');
    await tap('.harbour input',.4);
    await tap('.harbour [data-mix="before"]');await playing('.harbour .player');
    check(await run(el('.harbour .player')+'.dataset.take==="before"'),'Incorrect harbour mix');
    const transform=await run(el('.moving-ship')+'.getAttribute("transform")');
    check((transform==='translate(0.00 0)')===reduced,'Unexpected motion setting '+transform);
    await tap('.harbour .play');await allStopped();
    const harbourAt=Number(await run(el('.harbour input')+'.value'));
    check(await run(el('.harbour .text-link')+'.href==='+el('#work-night-ferry')+'.href'),'Home project links disagree');
    await tap('.harbour .text-link');await ready('night-ferry.html');await allStopped();
    check(await run(el('.full')+'.dataset.take==="before"'),'Opening a project lost the chosen mix');
    check(Math.abs(harbourAt-Number(await run(el('.full input')+'.value')))<.2,'Opening a project lost the selected time');
    await tap('.back');await ready('index.html');
    await tap('.main-nav a[href="#about"]');
    await tap('.piece-7 details:nth-of-type(2) summary');
    check(await run(el('.piece-7 details:nth-of-type(2)')+'.open'),'Service disclosure');
    for(const p of projects) {
      await tap('#work-'+p.slug);await ready(p.slug+'.html');
      await meta();await allStopped();
      check(await run('document.querySelector("h1").textContent==='+q(p.name)),'Wrong linked title');
      await tap('.full .play');await playing('.full');
      await tap('.full input',.36);
      await until('Number('+el('.full input')+'.value)>'+p.duration*.23);
      const time=await run('Number('+el('.full input')+'.value)');
      await tap('[data-mix=before]');await playing('.full');
      const after=await run('Number('+el('.full input')+'.value)');
      check(after>=time-.11 && after<time+.9,'Timeline jumped '+time+' to '+after);
      check(await run('!document.querySelectorAll("audio")[1].paused'),'Before mix was not audible');
      await tap('.full .play');await allStopped();
      const paused=await run('Number('+el('.full input')+'.value)');
      await tap('[data-mix=after]');await allStopped();
      check(Math.abs(paused-Number(await run(el('.full input')+'.value')))<.1,'Paused switch moved position');
      await run('for(let i=0;i<14;i++)document.querySelectorAll("[data-mix]")[i%2].click();true');
      await tap('.cue-list li:nth-child(3) .cue');await playing('.full');
      await until('Number('+el('.full input')+'.value)>='+p.cues[2][0]);
      await tap('.cue-list li:nth-child(3) .cue');await allStopped();
      await run(el('.full input')+'.focus()');
      const beforeKey=await run('Number('+el('.full input')+'.value)');
      await key('ArrowRight',39);
      check(Number(await run(el('.full input')+'.value'))-beforeKey>.38,'Keyboard seeking failed');
      if (p!==projects.at(-1)) {
        await tap('.back');await ready('index.html');
        await until('location.hash==='+q('#work-'+p.slug));
        check(await run('document.activeElement.id==='+q('work-'+p.slug)),'Cover focus not restored');
      }
    }
    await tap('[data-mix=before]');
    await tap('.project-enquiry');await ready('enquire.html');
    await meta();
    await until(el('#reference')+'.value==="pocket-orbit" && '+el('.ref-detail')+'.textContent.includes("Before mix at")');
    await until(el('#thumbnail')+'.naturalWidth>0');
    check(await run(el('#review')+'.href.includes("mix=before")'),'Review link missing mix');
    const reviewAt=Number(await run('new URL('+el('#review')+'.href).searchParams.get("at")'));
    await tap('#review');await ready('pocket-orbit.html');await allStopped();
    check(Math.abs(Number(await run(el('.full input')+'.value'))-reviewAt)<.08,'Review link lost the chosen cue');
    check(await run(el('.full')+'.dataset.take==="before"'),'Review link lost the chosen mix');
    await tap('.closing-note .cta');await ready('enquire.html');
    check(await run(el('#reference')+'.value==="pocket-orbit"'),'Reference missing after review');
    await tap('#prepare');
    await until('document.activeElement.id==="message" && '+el('#detail-error')+'.textContent.length>0');
    await call('Input.insertText',{text:'A two-minute animation about birds. Keep <this> as text.'});
    await tap('#person');await call('Input.insertText',{text:'Sam'});
    await tap('#email');await call('Input.insertText',{text:'sam@example.com'});
    await run(el('#email')+'.value="missing-at"');
    await tap('#prepare');
    await until('document.activeElement.id==="email" && '+el('#result')+'.hidden');
    await run(el('#email')+'.value="sam@example.com"');
    await tap('#timing');await call('Input.insertText',{text:'Late May'});
    await tap('#prepare');
    await until('!'+el('#result')+'.hidden && document.activeElement.id==="draft-title"');
    const value=await run(el('#preview')+'.value');
    check(['Sam','sam@example.com','<this>','Pocket Orbit','before mix','Preferred timing\nLate May'].every(s=>value.includes(s)),'Incomplete draft '+value);
    await tap('#copy');await until('window.lastCopy==='+q(value));
    await run('window.denyCopy=true');await tap('#copy');
    await until(el('#preview')+'.selectionEnd==='+value.length+' && '+el('.copy-status')+'.textContent.includes("selected")');
    await tap('#edit');await until('document.activeElement.id==="message"');
    await choose('night-ferry');await until(el('#thumbnail')+'.src.includes("night-ferry")');
    await call('Page.reload');await fl(160);await ready('enquire.html');
    check(await run(el('#reference')+'.value==="night-ferry"'),'Selection did not survive reload');
    if (!block) {
      check(await run(el('#message')+'.value.includes("animation")'),'Lost draft after reload');
      await visit('enquire.html');
      check(await run(el('#reference')+'.value==="night-ferry"'),'Selection did not survive return');
    }
    await choose('');await until(el('.thumbnail')+'.hidden && '+el('.ref-detail')+'.hidden');
    check(!(await run('location.search.includes("sam")')),'Field contents entered the URL');
    await visit('enquire.html?project=invalid&mix=before&at=11111');
    check(await run(el('#reference')+'.value==="" && '+el('.thumbnail')+'.hidden'),'Invalid reference was accepted');
    if(width===320 || width===1440) {
      await call('Emulation.setScriptExecutionDisabled',{value:true});
      for(const file of ['index.html','good-reception.html','enquire.html']) {
        await call('Page.navigate',{url:prefix+file});
        await until('location.pathname.endsWith('+q(file)+') && document.readyState==="complete" && !window.RadioPost');
        check(await run('document.documentElement.scrollWidth<=innerWidth+1'),'No-script overflow on '+file);
        check(await run('[...document.querySelectorAll("button")].every(b=>b.disabled || b.offsetHeight===0)'),'Inert button visible without scripting');
        if(file==='enquire.html') {
          check(await run('document.body.innerText.includes("Turn on JavaScript")'),'No-script enquiry instructions missing');
        } else {
          check(await run('document.querySelectorAll("audio").length>0&&[...document.querySelectorAll("audio")].every(a=>a.controls&&a.offsetWidth>=200)'),'Narrow or hidden native player');
        }
      }
    }
    console.log('  passed');
  }finally{
    off();await page.close();await browser.call('Target.disposeBrowserContext',context);
  }
}

try{
  await browser.ready;
  for (const f of fs.readdirSync('site').filter(name=>name.endsWith('.html'))) {
    const html=fs.readFileSync('site/'+f,'utf8');
    for(const match of html.matchAll(/\b(?:href|src)="([^"]+)"/g)){
      const [url,hash]=match[1].split('#');
      const target=path.resolve('site',url.split('?')[0]||f);
      check(target.startsWith(path.resolve('site')+'/')&&fs.existsSync(target),'Broken link '+match[1]+' in '+f);
      if(hash) check(fs.readFileSync(target,'utf8').includes('id="'+hash+'"'),'Missing #'+hash+' in '+target);
    }
  }
  await test({width:1440,height:900});
  await test({width:390,height:844,touch:true});
  await test({width:844,height:390,touch:true,dark:true});
  await test({width:320,height:720,touch:true,reduced:true,block:true,dark:true});
  await test({width:1024,height:768,local:true,reduced:true});
  check(!problems.length,problems.join('\n'));
  console.log(checks+' checks passed. All test requests stayed within the local site.');
} finally {
  await browser.close();server.closeAllConnections();server.close();
}
