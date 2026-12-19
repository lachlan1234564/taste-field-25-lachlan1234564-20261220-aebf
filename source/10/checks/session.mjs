// Local verification only. The deployed site uses none of this code.
import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import { mkdirSync,writeFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import { setTimeout as delay } from 'node:timers/promises';
import { startChrome, openTab } from '../.agents/skills/design-taste-frontend/scripts/lib/browser.mjs';
import { listenLocal, staticHandler } from '../.agents/skills/design-taste-frontend/scripts/lib/serve.mjs';
import { localRequests } from '../.agents/skills/design-taste-frontend/scripts/lib/look-task.mjs';

export async function session(callback) {
  mkdirSync('.taste-skill/events',{recursive:true});
  const handler=staticHandler('site');
  const prefix='/demo/spindle/';
  const server=createServer((req,res)=>{
    if(!req.url.startsWith(prefix)) { res.writeHead(404); res.end(); return; }
    req.url='/'+req.url.slice(prefix.length);
    handler(req,res);
  });
  const port=await listenLocal(server,0);
  const browser=startChrome({args:['--disable-background-networking','--disable-sync']});
  const errors=[];
  const logStop=browser.on(({method,params})=>{
    if(method==='Runtime.exceptionThrown') errors.push(params.exceptionDetails.exception?.description||params.exceptionDetails.text);
    if(method==='Network.responseReceived'&&params.response.status>=400) errors.push(params.response.status+' '+params.response.url);
    if(method==='Network.requestWillBeSent'&&(!['GET','HEAD'].includes(params.request.method)||!['data:','file:','http://127.0.0.1:'].some(x=>params.request.url.startsWith(x)))) errors.push('Unexpected request '+params.request.url);
  });
  try {
    await browser.ready;
    const root='http://127.0.0.1:'+port+prefix;
    const offline=pathToFileURL('site/').href;
    async function open({width=1440,height=900,file=false,touch=width<=600,context}={}) {
      const id=context||(await browser.call('Target.createBrowserContext')).browserContextId;
      const tab=await openTab(browser,id);
      const {call,evaluate:run}=tab;
      const base=file?offline:root;
      const guard=await localRequests(browser,tab,base);
      await Promise.all(['Runtime','Page','Network'].map(domain=>call(domain+'.enable')));
      async function resize(w,h,isTouch=w<=600) {
        await call('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:isTouch});
        await call('Emulation.setTouchEmulationEnabled',{enabled:isTouch});
        touch=isTouch;
        await settle();
      }
      async function settle() {
        await run(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
      }
      async function waitFor(fn,arg,t=4500) {
        const until=Date.now()+t;
        let result;
        do {
          try {result=await run(fn,arg);if(result)return result}catch{}
          await delay(60);
        } while(Date.now()<until);
        throw Error('Check timed out. '+String(fn).slice(0,120)+' '+JSON.stringify(arg)+' '+JSON.stringify(errors).slice(0,420));
      }
      async function ready(name) {
        await waitFor(name=>document.readyState==='complete'&&document.body?.dataset.page&&(!name||document.body.dataset.page===name)&&document.querySelector('h1'),name);
        await run(async()=>{await document.fonts.ready;return true});
        await settle();
      }
      async function go(path='index.html') {
        await call('Page.navigate',{url:base+path});
        await waitFor(url=>location.href.startsWith(url),base+path);
        await ready();
      }
      async function shot(name) {
        await settle();
        const {data}=await call('Page.captureScreenshot',{format:'png'});
        writeFileSync('.taste-skill/events/'+name+'.png',Buffer.from(data,'base64'));
      }
      async function tap(selector) {
        await waitFor(s=>{const el=document.querySelector(s);return el&&el.getClientRects().length&&!el.disabled},selector);
        const target=await run(async s=>{
          const el=document.querySelector(s);
          if(el.closest('a')&&(!el.closest('a').href.startsWith(new URL('.',location.href).href)||el.closest('a').download)) return {error:'External link'};
          const area=()=>{
            const r=el.getBoundingClientRect(); const x=r.left+r.width/2,y=r.top+r.height/2;
            const hit=document.elementFromPoint(x,y);
            return el.contains(hit)?{x,y}:{error:hit?.outerHTML.slice(0,180)||'Outside viewport',x,y};
          };
          if(area().error) {
            el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
            await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
          }
          return area();
        },selector);
        if(target.error) throw Error('Cannot tap '+selector+' '+JSON.stringify(target));
        if(touch) {
          await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[target]});
          await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
        } else {
          await call('Input.dispatchMouseEvent',{type:'mouseMoved',...target});
          await call('Input.dispatchMouseEvent',{type:'mousePressed',...target,button:'left',clickCount:1});
          await call('Input.dispatchMouseEvent',{type:'mouseReleased',...target,button:'left',clickCount:1});
        }
        await delay(55);
      }
      async function key(key) {
        const codes={Enter:13,Escape:27,Tab:9,ArrowDown:40,ArrowUp:38,'/':191,Home:36,End:35};
        const base={key,code:key==='/'?'Slash':key,windowsVirtualKeyCode:codes[key]};
        await call('Input.dispatchKeyEvent',{type:'keyDown',...base,text:key==='Enter'?'\r':key==='/'?'/':''});
        await call('Input.dispatchKeyEvent',{type:'keyUp',...base});
        await delay(30);
      }
      async function text(selector) {return run(s=>document.querySelector(s)?.textContent.trim().replace(/\s+/g,' '),selector)}
      async function see(selector,part) {assert.ok((await text(selector))?.includes(part),'Expected '+selector+' to include “'+part+'”, got “'+(await text(selector))+'”')}
      async function afterLink(selector,name) {
        const prev=await run(()=>performance.timeOrigin);
        await tap(selector);
        await waitFor(then=>performance.timeOrigin!==then,prev);
        await ready(name);
        if(!file) assert((await run(()=>location.href)).startsWith(base),'Subfolder lost');
      }
      async function finish() {
        assert.equal(guard.blocked(),0,'Blocked requests');
        guard.stop();
        await tab.close();
      }
      await resize(width,height,touch);
      return {run,call,resize,tap,key,waitFor,settle,go,ready,afterLink,shot,see,text,finish,context:id,base,errors};
    }
    await callback(open);
    assert.deepEqual(errors,[],'Unexpected script or request errors');
  } finally {
    logStop();
    await browser.close();
    server.closeAllConnections();
    await new Promise(r=>server.close(r));
  }
}
