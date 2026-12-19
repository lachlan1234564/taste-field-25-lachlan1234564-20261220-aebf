// Offline interaction checks for the static demo. Local Chrome via the supplied skill.
// The only optional server is a short-lived loopback fixture restricted to /site/.
import {startChrome, openTab, CPU_GL} from '../.agents/skills/design-taste-frontend/scripts/lib/browser.mjs';
import {serveFolder} from '../.agents/skills/design-taste-frontend/scripts/lib/serve.mjs';
import {mkdir, writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {setTimeout as wait} from 'node:timers/promises';
const here = new URL('../',import.meta.url);
const out = new URL('.taste-skill/checks/',here);
const basePath = 'site/';
await mkdir(out,{recursive:true});

export async function launch({hosted=false}={}) {
  const chrome = startChrome({args:[...CPU_GL,'--hide-scrollbars','--disable-extensions','--mute-audio','--disable-background-networking']});
  await chrome.ready;
  const server = hosted ? await serveFolder(fileURLToPath(here),{from:0}) : null;
  const base = server ? server.url(fileURLToPath(new URL('site/index.html',here))).replace('index.html','') : new URL(basePath,here).href;
  async function context(width=1440,height=900,{touch=width<600,reduced=false,standard=16,dark=false}={}) {
    const {browserContextId} = await chrome.call('Target.createBrowserContext');
    const {sessionId,call,evaluate:js} = await openTab(chrome,browserContextId);
    const errors = [];
    const requests = [];
    const listen = chrome.on(e => {
      if (sessionId !== e.sessionId) return;
      const {method,params:p} = e;
      if (method === 'Runtime.exceptionThrown') errors.push(p.exceptionDetails.exception?.description || p.exceptionDetails.text);
      if (method === 'Network.requestWillBeSent') {
        const {url,method:verb} = p.request;
        if (url.startsWith('data:')) return;
        requests.push(url);
        if (!url.startsWith(base) || verb !== 'GET') errors.push(verb + ' ' + url);
      }
      if (method === 'Network.responseReceived' && p.response.status >= 400) errors.push(p.response.url+' '+p.response.status);
      if (method === 'Log.entryAdded' && p.entry.level === 'error') errors.push(p.entry.text);
    });
    await Promise.all(['Page.enable','Runtime.enable','Network.enable','Log.enable'].map(name=>call(name)));
    // No real system clipboard writes. Test success and refusal by changing the local stub.
    await call('Page.addScriptToEvaluateOnNewDocument',{source:`Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText: async text=>{ if(window.refuseCopy) throw new Error('Copy not permitted'); window.copiedText=text; }}});`});
    const size = (w,h) => call('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:touch});
    await size(width,height);
    await call('Emulation.setTouchEmulationEnabled',{enabled:touch});
    await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:reduced?'reduce':'no-preference'},{name:'prefers-color-scheme',value:dark?'dark':'light'}]});
    if (standard !== 16) await call('Page.setFontSizes',{fontSizes:{standard,fixed:Math.round(13*standard/16)}});
    const until = async (fn,arg,ms=5000) => {
      let r;
      for(let n=0;n<=ms;n+=33) {
        try { r = await js(fn,arg); if(r) return r; } catch { /* navigation still in progress */ }
        await wait(33);
      }
      throw Error(`Timed out waiting for ${fn} ${JSON.stringify(arg)} on ${await js(()=>location.href)}. ${errors.join('\n')}`);
    };
    const ready = async (name='') => {
      await until(n => document.readyState === 'complete' && location.pathname.endsWith(n) && !!window.Ufer, name);
      await js(async()=>{await document.fonts.ready; await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});
    };
    const go = async file => {
      const r = await call('Page.navigate',{url:base+file});
      if (r.errorText) throw new Error(r.errorText);
      await ready(file.split(/[?#]/)[0]);
    };
    const center = async selector => {
      const result = await js(async s => {
        const el = document.querySelector(s);
        if(!el) return null;
        el.scrollIntoView({block:'center',inline:'center',behavior:'instant'});
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
        const b=el.getBoundingClientRect();
        const x=Math.round(b.left+b.width/2), y=Math.round(b.top+b.height/2);
        const top = document.elementFromPoint(x,y);
        return {x,y,hit:el===top || el.contains(top) || top?.contains(el),visible:b.height>0&&b.width>0,top:top?.outerHTML.slice(0,180)};
      },selector);
      assert.ok(result?.visible && result.hit,`${selector} is not clickable at ${width}px ${JSON.stringify(result)}`);
      return {x:result.x,y:result.y};
    };
    const tap = async selector => {
      const pt = await center(selector);
      if (touch) {
        await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pt]});
        await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      } else {
        await call('Input.dispatchMouseEvent',{type:'mouseMoved',...pt});
        for (const type of ['mousePressed','mouseReleased']) await call('Input.dispatchMouseEvent',{type,...pt,button:'left',clickCount:1});
      }
      await wait(touch ? 120 : 70);
    };
    const input = async (selector,value) => {
      await js(s=>{const el=document.querySelector(s);el.focus();el.select();},selector);
      await call('Input.insertText',{text:value});
      await wait(35);
    };
    const key = async (key,modifiers=0) => {
      const num = {ArrowLeft:37,ArrowUp:38,ArrowRight:39,ArrowDown:40,Tab:9,Enter:13,Escape:27,' ':32,Home:36,End:35,PageUp:33,PageDown:34}[key];
      for(const type of ['keyDown','keyUp']) await call('Input.dispatchKeyEvent',{type,key,code:key===' '?'Space':key,windowsVirtualKeyCode:num,nativeVirtualKeyCode:num,modifiers,...(type==='keyDown'&&key==='Enter'?{text:'\r'}:{})});
      await wait(45);
    };
    const text = s => js(q=>document.querySelector(q).textContent.trim(),s);
    const value = s => js(q=>document.querySelector(q).value,s);
    const focus = s => js(q=>document.querySelector(q).focus(),s);
    const focused = s => js(q=>document.activeElement.matches(q),s);
    const visible = s => js(q=>!!document.querySelector(q)?.checkVisibility({opacityProperty:true}),s);
    const shot = async (name,full=false) => {
      await wait(370);
      let clip;
      if (full) {
        const b=await js(()=>({height:document.documentElement.scrollHeight,width:innerWidth}));
        clip={...b,x:0,y:0,scale:1};
      }
      const {data} = await call('Page.captureScreenshot',{format:'jpeg',quality:93,...(clip?{clip,captureBeyondViewport:true}:{})});
      await writeFile(new URL(name+'.jpg',out),Buffer.from(data,'base64'));
    };
    const close = async () => {listen();await chrome.call('Target.disposeBrowserContext',{browserContextId});};
    return {call,js,go,ready,until,tap,center,input,key,focus,focused,visible,text,value,shot,close,size,errors,requests};
  }
  return {context,base,close:async()=>{ await chrome.close(); await server?.close(); }};
}

export {wait, assert};
