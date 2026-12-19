// End-to-end smoke tests for the editable static build. The only server is a
// temporary loopback listener for the site/ files, mounted below two directories.
import assert from 'node:assert/strict';
import http from 'node:http';
import {mkdir,writeFile} from 'node:fs/promises';
import {setTimeout as delay} from 'node:timers/promises';
import {fileURLToPath} from 'node:url';
import {startChrome,openTab,CPU_GL} from '../.agents/skills/design-taste-frontend/scripts/lib/browser.mjs';
import {listenLocal,staticHandler} from '../.agents/skills/design-taste-frontend/scripts/lib/serve.mjs';

const directory = new URL('../site/',import.meta.url);
const proof = new URL('../.taste-skill/oria/checks/',import.meta.url);
await mkdir(proof,{recursive:true});
const prefix = '/samples/oria/';
const serve = staticHandler(fileURLToPath(directory));
const errors = [];
const server = http.createServer((req,res)=>{
  if (req.url==='/favicon.ico') return res.writeHead(204).end();
  if (!req.url.startsWith(prefix) || req.method !== 'GET') {
    errors.push(req.method + ' ' + req.url);
    return res.writeHead(404).end();
  }
  req.url = req.url.slice(prefix.length-1);
  serve(req,res);
});
const port = await listenLocal(server,0);
const base = 'http://127.0.0.1:'+port+prefix;
const chrome = startChrome({args:[...CPU_GL,'--disable-extensions','--disable-background-networking','--mute-audio']});
const check = (test,desc) => assert.ok(test,desc);

async function run({width,height,disk=false,disabled=false,motion=false}) {
  const start = disk?directory.href:base;
  const label = width+(disk?'-disk':disabled?'-restricted':'-host');
  const mobile = width <= 600;
  const {browserContextId} = await chrome.call('Target.createBrowserContext');
  const tab = await openTab(chrome,browserContextId);
  const {call,evaluate} = tab;
  const unlisten = chrome.on(msg => {
    if(msg.sessionId !== tab.sessionId) return;
    const {method,params} = msg;
    if (method === 'Runtime.exceptionThrown') errors.push(params.exceptionDetails.exception?.description || params.exceptionDetails.text);
    if (method === 'Network.requestWillBeSent') {
      const {url,method:verb} = params.request;
      if ((!url.startsWith(start) && !url.startsWith('data:') && !url.endsWith('/favicon.ico')) || verb!=='GET') errors.push(verb+' '+url);
    }
    if (method === 'Network.responseReceived' && params.response.status>=400) errors.push(params.response.url+' '+params.response.status);
  });
  const until = async (fn, arg, description, timeout=4000) => {
    const deadline = Date.now()+timeout;
    while(Date.now() < deadline) {
      try { if(await evaluate(fn,arg)) return; }catch{}
      await delay(35);
    }
    throw Error(label+' timeout waiting for '+description);
  };
  const waitForPage = async name => {
    await until(name=>location.pathname.endsWith('/'+name+'.html') && document.readyState==='complete',name,name);
    await evaluate(async()=>{ await document.fonts.ready; });
    await delay(60);
    await sizeCheck();
  };
  const sizeCheck=async()=>{
    const info=await evaluate(()=>({
      file:location.pathname.split('/').pop(),w:innerWidth,
      scroll:document.documentElement.scrollWidth,
      overflow:[...document.querySelectorAll('main,h1,h2,nav,.summary,.purchase,.line-controls,.stepper')].filter(el=>{
        const b = el.getBoundingClientRect();
        return b.width && (b.right>innerWidth+.5 || b.left<-.5);
      }).map(el=>el.className)
    }));
    check(info.scroll<=info.w+1&&!info.overflow.length, 'Horizontal overflow at '+label+' '+JSON.stringify(info));
  };
  const shot=async name=>{
    if (disabled || disk) return;
    await delay(90);
    const {data}=await call('Page.captureScreenshot',{format:'jpeg',quality:92,captureBeyondViewport:false});
    await writeFile(new URL(label+'-'+name+'.jpg',proof),Buffer.from(data,'base64'));
  };
  const key = async (value,shift=false) => {
    const keycode = {Tab:9,Enter:13,Escape:27,ArrowRight:39,ArrowLeft:37,ArrowUp:38,ArrowDown:40,Home:36,End:35}[value];
    for (const type of ['keyDown','keyUp']) await call('Input.dispatchKeyEvent',{
      type, key:value, code:value, windowsVirtualKeyCode:keycode, modifiers:shift?8:0,
      text:type==='keyDown' && value==='Enter' ? '\r' : undefined
    });
    await delay(50);
  };
  const tap=async(selector,scroll=true) => {
    const pos=await evaluate(async ({selector,scroll})=>{
      const found=[...document.querySelectorAll(selector)].filter(el=>el.getClientRects().length && el.checkVisibility({visibilityProperty:true}) && !el.closest('[inert]'));
      if(found.length!==1) return {error:'found '+found.length};
      const el=found[0];
      if (el.disabled) return {error:'disabled'};
      const b=el.getBoundingClientRect();
      if (scroll && (b.top<0 || b.bottom>innerHeight)) el.scrollIntoView({block:'center',behavior:'instant'});
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      const r=el.getBoundingClientRect(), x=r.left+r.width/2, y=r.top+r.height/2;
      const target = document.elementFromPoint(x,y);
      if (!el.contains(target)) return {error:'obstructed by '+target?.outerHTML.slice(0,100),x,y};
      return {x,y};
    },{selector,scroll});
    check(!pos.error,label+' '+selector+' '+JSON.stringify(pos));
    if(mobile){
      await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...pos,id:1}]});
      await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    }else{
      await call('Input.dispatchMouseEvent',{type:'mouseMoved',...pos});
      for (const type of ['mousePressed','mouseReleased'])
        await call('Input.dispatchMouseEvent',{type,...pos,button:'left',clickCount:1});
    }
    await delay(75);
  };
  const countIs = async count => {
    await until(n=>[...document.querySelectorAll('[data-count]')].every(el=>el.textContent===String(n)),count,'bag count '+count);
  };
  const totals = async (bianco,tonda) => {
    const sum=bianco*24 + tonda*29, fee=sum && sum<60 ? 5 : 0;
    const expected = [bianco,tonda,'€'+sum,fee || !sum?'€'+fee:'Free','€'+(sum+fee),sum===0];
    await countIs(bianco+tonda);
    const actual=await evaluate(()=>[
      ...[...document.querySelectorAll('[data-line]')].map(el=>el.hidden?0:+el.querySelector('input').value),
      ...['subtotal','delivery','total'].map(k=>document.querySelector('.summary [data-'+k+']').textContent),
      document.querySelector('.filled').hidden
    ]);
    assert.deepEqual(actual,expected,label+' totals');
    await sizeCheck();
  };
  const input=async(selector,value)=>{
    await tap(selector);
    await call('Input.insertText',{text:value});
    await key('Enter');
  };
  const jump = async(selector,page) => {await tap(selector);await waitForPage(page);};
  const previous = async name => {
    const history=await call('Page.getNavigationHistory');
    await call('Page.navigateToHistoryEntry',{entryId:history.entries[history.currentIndex-1].id});
    await waitForPage(name);
  };
  try {
    await call('Network.enable');
    await call('Runtime.enable');
    await call('Page.enable');
    await call('Network.setBlockedURLs',{urls:['https://*']});
    await call('Emulation.setDeviceMetricsOverride',{width,height,mobile,deviceScaleFactor:1});
    await call('Emulation.setTouchEmulationEnabled',{enabled:mobile});
    await call('Emulation.setEmulatedMedia',{media:'screen',features:[{name:'prefers-reduced-motion',value:motion?'no-preference':'reduce'},{name:'prefers-color-scheme',value:'dark'}]});
    if(disabled) await call('Page.addScriptToEvaluateOnNewDocument',{source:`for (const key of ['localStorage','sessionStorage']) Object.defineProperty(window,key,{get(){throw new DOMException('Blocked','SecurityError')}})`});
    await call('Page.navigate',{url:start+'index.html'});
    await waitForPage('index');
    await countIs(0);
    if (mobile) {
      await evaluate(()=>document.querySelector('button.ts-fold').focus());
      await key('Enter');
      await until(()=>!!document.querySelector('nav :popover-open'),null,'open phone menu');
      await key('Tab');
      check(await evaluate(()=>document.activeElement.matches('nav :popover-open a[href="#oils"]')),'Phone menu first item');
      await key('Escape');
      check(await evaluate(()=>!document.querySelector(':popover-open') && document.activeElement.matches('button.ts-fold')),'Phone menu focus return');
    }
    await tap('.opening .ts-button');
    await until(()=>Math.abs(document.querySelector('#oils').getBoundingClientRect().top)<3,null,'comparison');
    await tap('[data-add=biancolilla]');
    await countIs(1);
    await shot('added');
    if (!mobile) {
      await key('Tab');
      check(await evaluate(()=>document.activeElement.matches('#notice a')),'Next tab goes to View bag');
      await key('Tab',true);
      check(await evaluate(()=>document.activeElement.matches('[data-add=biancolilla]')),'Shift Tab returns to the add button');
      await key('Tab');
      await key('Escape');
      check(await evaluate(()=>document.querySelector('#notice').hidden && document.activeElement.matches('[data-add=biancolilla]')),'Escape dismisses and restores focus');
    }
    await tap('[data-add=tonda-iblea]');
    await countIs(2);
    await jump('#notice a','bag');
    await totals(1,1);
    await shot('bag');
    await tap('[data-line=biancolilla] [data-change="1"]');
    await totals(2,1);
    await shot('free');
    await tap('[data-open-review]');
    await until(()=>document.querySelector('dialog').open,null,'order review');
    assert.equal(await evaluate(()=>document.querySelector('dialog [data-total]').textContent),'€77');
    await shot('review');
    await key('Escape');
    check(await evaluate(()=>!document.querySelector('dialog').open && document.activeElement.matches('[data-open-review]')),'review did not return focus');
    await tap('[data-line=biancolilla] [data-change="-1"]');
    await totals(1,1);
    await tap('[data-line=biancolilla] [data-remove]');
    await totals(0,1);
    await shot('removed');
    await tap('.undo button');
    await totals(1,1);
    await tap('[data-line=biancolilla] [data-remove]');
    await input('[data-line=tonda-iblea] input','2');
    await totals(0,2);
    await input('[data-line=tonda-iblea] input','-3');
    await totals(0,2);
    await call('Page.reload');
    await delay(240);
    await waitForPage('bag');
    await totals(0,2);
    await tap('[data-line=tonda-iblea] [data-remove]');
    await totals(0,0);
    await shot('empty');
    await jump('.empty .ts-button','index');
    if(width===390 || width===1440){
      // Artificially delay one decode and then reject a separate one. A stale
      // image must never overwrite the current bottle, description or shop link.
      const results=await evaluate(async()=>{
        const image=document.querySelector('#pairings article.lemon img');
        const choose=tone=>document.querySelector('.tp-choose button.' + tone).click();
        const selected=()=>document.querySelector('[data-tp-current] .text-link').getAttribute('href');
        let finish;
        image.decode=()=>new Promise(resolve=>{finish=resolve;});
        choose('lemon');
        const pending=selected();
        choose('sky');
        finish();
        await Promise.resolve();
        const after=selected();
        image.decode=()=>Promise.reject(new Error('Test failure'));
        choose('lemon');
        await Promise.resolve();
        const error=!!document.querySelector('#pairings .photo-error')?.offsetWidth;
        delete image.decode;
        return [pending,after,selected(),error];
      });
      assert.deepEqual(results,['biancolilla.html','biancolilla.html','biancolilla.html',true]);
      await tap('.tp-choose button.lemon');
      await until(()=>document.querySelector('[data-tp-current] .text-link').getAttribute('href')==='tonda-iblea.html'&&!document.querySelector('.photo-error'),null,'retry after a failed photograph');
      await evaluate(()=>document.querySelector('.tp-choose button.lemon').focus());
      await key('ArrowLeft');
      await until(()=>!!document.querySelector('button.sky[aria-pressed=true]:focus') && !!document.querySelector('article.sky[data-tp-current]'),null,'keyboard pairing');
    }
    await jump('.choice.lemon .text-link','tonda-iblea');
    await tap('[aria-controls="serving"]');
    await until(()=>!document.getElementById('serving').hidden,null,'serving view');
    await shot('serving');
    if (!mobile) {
      await key('ArrowLeft');
      await until(()=>document.activeElement.matches('[aria-controls=bottle]') && document.getElementById('serving').hidden,null,'gallery left arrow');
      await key('ArrowRight');
      await until(()=>document.activeElement.matches('[aria-controls=serving]') && !document.getElementById('serving').hidden,null,'gallery right arrow');
    }
    if (width===390 || width===1440) {
      for(const value of ['-3','1.5','0','']) {
        const invalid=await evaluate(value=>{
          const field=document.querySelector('.purchase input');
          field.value=value;
          field.dispatchEvent(new Event('input',{bubbles:true}));
          field.blur();
          const add=document.querySelector('.purchase .add');
          add.click();
          return add.disabled && !document.querySelector('.quantity-error').hidden;
        },value);
        check(invalid,'Invalid quantity disables adding');
        await countIs(0);
      }
    }
    await tap('[data-change="1"]');
    assert.equal(await evaluate(()=>document.querySelector('[data-add-total]').textContent),'€58');
    await tap('.purchase .add');
    await countIs(2);
    await shot('detail');
    await jump('#notice a','bag');
    await totals(0,2);
    await previous('tonda-iblea');
    await countIs(2);
    check(await evaluate(()=>document.querySelector('[aria-controls=serving]').getAttribute('aria-pressed')==='true' && document.querySelector('input').value==='2'),'Product view and quantity on return');
    await jump('.other-choice a','biancolilla');
    await tap('.purchase .add');
    await countIs(3);
    await jump('#notice a','bag');
    await totals(1,2);
    await jump('.more a','index');
    await countIs(3);
    await tap('[data-add=both]');
    await countIs(5);
    await jump('#notice a','bag');
    await totals(2,3);
    if (width===1440) {
      const sibling=await openTab(chrome,browserContextId);
      try {
        await sibling.call('Page.navigate',{url:base+'index.html'});
        const end=Date.now()+4000;
        while(Date.now()<end && !await sibling.evaluate(()=>document.querySelector('[data-count]')?.textContent==='5')) await delay(30);
        check(await sibling.evaluate(()=>document.querySelector('[data-count]')?.textContent==='5'),'Second tab picks up the same bag');
        await sibling.evaluate(()=>document.querySelector('[data-add=biancolilla]').click());
        await totals(3,3);
      } finally { await sibling.close(); }
    }
    check(!errors.length,errors.join('\n'));
    console.log('PASS',label,'compare, add, delivery, review, remove, undo, reload, back, gallery, pair, keyboard');
  } catch(error) {
    console.error('Failure at',label,await evaluate(()=>({href:location.href,focus:document.activeElement?.outerHTML.slice(0,120),url:location.pathname,scroll:scrollY,notice:document.querySelector('#notice')?.textContent})));
    await shot('failed');
    throw error;
  } finally {unlisten();await chrome.call('Target.disposeBrowserContext',{browserContextId});}
}

try {
  await chrome.ready;
  for (const options of [
    {width:1440,height:900,motion:true}, {width:390,height:844}, {width:320,height:720},
    {width:1024,height:768,disk:true}, {width:360,height:740,disk:true}, {width:375,height:730,disabled:true}
  ]) await run(options);
  assert.deepEqual(errors,[]);
  console.log('PASS No script exceptions, external requests, form submissions or HTTP errors');
} finally {
  await chrome.close();
  server.close();
  server.closeAllConnections();
}
