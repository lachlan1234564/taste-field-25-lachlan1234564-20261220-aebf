// Offline browser checks for the distributable. Uses the browser driver already
// in the supplied skill, with a disposable Chrome profile and a loopback origin.
import assert from 'node:assert/strict';
import {readFile, readdir} from 'node:fs/promises';
import {createServer} from 'node:http';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {resolve,relative} from 'node:path';
import {setTimeout as pause} from 'node:timers/promises';
import {startChrome,openTab} from '../.agents/skills/design-taste-frontend/scripts/lib/browser.mjs';
import {staticHandler,listenLocal} from '../.agents/skills/design-taste-frontend/scripts/lib/serve.mjs';
import {projects} from '../src/data.mjs';

const site = fileURLToPath(new URL('../site/',import.meta.url));
const files = await readdir(site,{recursive:true,withFileTypes:true});
const assets = new Set(files.filter(f=>f.isFile()).map(f=>resolve(f.parentPath,f.name)));
const visited = new Set();
const html = [...assets].filter(f=>f.endsWith('.html'));
assert.equal(html.length,5);
for (const file of assets) {
  if (!/\.(?:html|css)$/.test(file)) continue;
  const source = await readFile(file,'utf8');
  const links = [...source.matchAll(/(?:href|src|data-src)="([^"]+)"/g)].map(m=>m[1]);
  const sets = [...source.matchAll(/srcset="([^"]+)"/g)].flatMap(m=>m[1].split(',').map(x=>x.trim().split(' ')[0]));
  const styles = [...source.matchAll(/url\((?:["']?)([^)"']+)/g)].map(m=>m[1]);
  const ids = [...source.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length,'Duplicate IDs in '+file);
  for (const ref of [...links,...sets,...styles]) {
    if (ref.startsWith('data:font/woff2;')) continue;
    assert(!/^(?:[a-z]+:|\/)/i.test(ref),'Non-relative asset '+ref);
    const uri = new URL(ref,pathToFileURL(file));
    const target = fileURLToPath(uri);
    assert(assets.has(target), 'Missing '+ref+' from '+file);
    visited.add(target);
    if (uri.hash) {
      const body=await readFile(target,'utf8');
      assert(body.includes('id="'+uri.hash.slice(1)+'"'), 'Missing target '+ref+' from '+file);
    }
  }
}
const unused=[...assets].filter(f=>!visited.has(f)&&!f.endsWith('OFL.txt')).map(f=>relative(site,f));
assert.deepEqual(unused,[]);
console.log(assets.size+' local files. Every link, fragment, srcset candidate and stylesheet asset resolves.');

const prefix='/demo/architektur/graz/';
const local=staticHandler(site);
const server=createServer((request,response)=>{
  if (!request.url.startsWith(prefix)) {response.writeHead(404);response.end();return;}
  request.url=request.url.slice(prefix.length-1);
  local(request,response);
});
const port=await listenLocal(server,0);
const base='http://127.0.0.1:'+port+prefix;
const fileRoot=pathToFileURL(site).href;
const browser=startChrome();
const failures=[];

async function run({width,height,root=base,reduce=false,dark=false}) {
  const phone=width<600;
  const label=width+'×'+height+' '+(root===base?'subfolder':'local files')+(reduce?' reduced motion':'')+(dark?' dark preference':'');
  const tab=await openTab(browser);
  const {call,evaluate:js}=tab;
  const off=browser.on(({method,params,sessionId})=>{
    if(sessionId!==tab.sessionId)return;
    if(method==='Runtime.exceptionThrown') failures.push(label+' '+params.exceptionDetails.exception?.description);
    if(method==='Network.requestWillBeSent'){
      const {url,method:verb}=params.request;
      if (!url.startsWith(root)&&!url.startsWith('data:')) failures.push(label+' unexpected resource '+url);
      if(verb!=='GET')failures.push('Unexpected method '+verb);
    }
    if (method==='Network.responseReceived'&&params.response.status>=400) failures.push(params.response.url+' '+params.response.status);
    if (method==='Log.entryAdded'&&params.entry.level==='error') failures.push(label+' '+params.entry.text.slice(0,280));
  });
  const until=async (fn,arg,reason)=>{
    const end=Date.now()+5500;
    do {
      try {if(await js(fn,arg))return;} catch(error) {
        if(!/context|navigate|Measurement failed/i.test(error.message))throw error;
      }
      await pause(40);
    }while(Date.now()<end);
    throw Error(label+' timed out waiting for '+(reason||fn.toString())+' '+JSON.stringify(arg));
  };
  const visible=selector=>until(s=>!!document.querySelector(s)?.getClientRects().length,selector,'visible');
  const ready=async file=>{
    await until(f=>location.pathname.endsWith('/'+f)&&document.readyState==='complete',file,'page load');
    await js(async()=>{await document.fonts.ready;});
    assert.equal(await js(()=>document.documentElement.scrollWidth>innerWidth+1),false,label+' overflow '+file);
    assert.equal(await js(()=>document.documentElement.lang),'de-AT');
  };
  const go=async file=>{
    await call('Page.navigate',{url:root+file});
    await ready(file.split(/[?#]/)[0]);
  };
  async function point(selector){
    await visible(selector);
    return js(async s=>{
      const target=document.querySelector(s);
      target.scrollIntoView({block:'center',behavior:'instant'});
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      const b=target.getBoundingClientRect();
      const x=b.x+b.width/2, y=b.y+b.height/2;
      return {x,y,valid:target.contains(document.elementFromPoint(x,y))};
    },selector);
  }
  async function tap(selector) {
    const {x,y,valid}=await point(selector);
    assert(valid,'Covered control '+selector+' in '+label);
    if(phone) {
      await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
      await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    }else{
      for(const type of ['mousePressed','mouseReleased'])await call('Input.dispatchMouseEvent',{type,x,y,button:'left',clickCount:1});
    }
    await pause(65);
  }
  async function swipe(selector,dx){
    const {x,y}=await point(selector);
    for(let j=0;j<=6;j++){
      await call('Input.dispatchTouchEvent',{type:j?'touchMove':'touchStart',touchPoints:[{x:x+dx*(j/6-.5),y}]});
      await pause(20);
    }
    await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }
  const key=async name=>{
    const code={Escape:27,ArrowLeft:37,ArrowRight:39,Tab:9,Enter:13}[name];
    for(const type of ['keyDown','keyUp'])await call('Input.dispatchKeyEvent',{type,key:name,code:name,windowsVirtualKeyCode:code});
    await pause(70);
  };
  const textAt=selector=>js(s=>document.querySelector(s)?.textContent.trim(),selector);
  const chosen=async p=>{
    await until(name=>document.querySelector('[data-title]')?.textContent===name,p.name,'project');
    assert.equal(await js(()=>document.querySelector('[data-work]').getAttribute('href')),p.id+'.html');
    assert.equal(await js(()=>document.querySelector('.pick[aria-current]').dataset.id),p.id);
    assert.equal(await js(()=>document.querySelector('[data-elevation]:not([hidden])').dataset.elevation),p.id);
    const current=await js(()=>document.querySelector('[data-work] img').currentSrc);
    assert(current.includes(phone?p.main.split('-')[0]+'-hoch':p.main),label+' wrong source '+current);
  };
  try {
    for(const api of ['Page','Runtime','Log','Network'])await call(api+'.enable');
    await call('Network.setCacheDisabled',{cacheDisabled:true});
    await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:phone});
    await call('Emulation.setTouchEmulationEnabled',{enabled:phone});
    await call('Emulation.setEmulatedMedia',{features:[
      {name:'prefers-color-scheme',value:dark?'dark':'light'},
      {name:'prefers-reduced-motion',value:reduce?'reduce':'no-preference'},
    ]});
    // Do not touch the user's clipboard. Exercise the success and fallback paths.
    await call('Page.addScriptToEvaluateOnNewDocument',{source:`
      Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{
        if(window.testDenied)throw new Error('denied');
        window.testCopy=text;
      }}});
    `});
    const [library,court,house]=projects;
    await go('index.html');
    await chosen(library);
    assert.equal(await js(()=>document.querySelector('.nav-enquiry').getAttribute('href')),'studio.html#anfrage');
    const paired = await js(()=>document.querySelector('.prints').hasAttribute('data-tc-run'));
    assert.equal(paired,!phone&&!reduce);
    if (paired) {
      for (const [index,position] of [[0,0],[1,100],[0,0]]) {
        await js(i=>document.querySelectorAll('.tc-copy')[i].scrollIntoView({block:'center'}),index);
        await until(amount=>parseFloat(document.querySelector('.prints').style.getPropertyValue('--turn'))===amount,
          position,'reading room image transition');
      }
    } else {
      assert(await js(()=>{
        const [first,second] = document.querySelectorAll('.tc-art');
        return first.getBoundingClientRect().bottom < second.getBoundingClientRect().top;
      }),'Both reading room images should be available without animation');
    }
    await js(()=>scrollTo(0,0));
    await tap('.step-back');
    await chosen(house);
    await tap('.step-next');
    await chosen(library);
    if (phone) await swipe('[data-work]',-120);
    else await key('ArrowRight');
    await chosen(court);
    await tap('.pick:nth-child(3)');
    await chosen(house);
    assert(await js(id=>[...document.querySelectorAll('a[href^="studio.html"]')].every(a=>new URL(a.href).searchParams.get('bezug')===id),house.id));
    await tap('.contact-strip .enquire');
    await ready('studio.html');
    assert.equal(await js(()=>document.getElementById('bezug').value),house.id);
    await call('Runtime.evaluate',{expression:'history.back()'});
    await ready('index.html');
    await chosen(house);
    await tap('[data-work]');
    await ready(house.id+'.html');
    assert.equal(await textAt('h1'),house.name);
    await call('Runtime.evaluate',{expression:'history.back()'});
    await ready('index.html');
    await chosen(house);
    // A fast reversal and a failed decode must leave the correct project linked.
    await js(()=>{document.querySelector('.step-next').click();document.querySelector('.step-back').click()});
    await chosen(house);
    await js(()=>{
      const decode=HTMLImageElement.prototype.decode;
      HTMLImageElement.prototype.decode=function(){
        HTMLImageElement.prototype.decode=decode;
        return Promise.reject(new Error('simulated failed image'));
      };
      document.querySelector('.step-next').click();
    });
    await until(()=>!!document.querySelector('.image-status').textContent);
    await chosen(house);
    await tap('.step-next');
    await chosen(library);
    await tap('.showcase-base a');
    await until(()=>location.hash==='#projekte');
    assert.equal(await js(()=>document.querySelectorAll('.index-link').length),3);

    for (const [i,project] of projects.entries()) {
      if(i>0)await go('index.html#projekte');
      await tap('.index-list li:nth-child('+(i+1)+') a');
      await ready(project.id+'.html');
      assert.equal(await textAt('h1'),project.name);
      assert(await js(id=>[...document.querySelectorAll('a[href^="studio.html"]')].every(a=>new URL(a.href).searchParams.get('bezug')===id),project.id));
      await tap('[data-large="0"]');
      await visible('.lightbox[open] img[data-index="0"]');
      if (phone) await swipe('.viewer-image',-115);
      else await key('ArrowRight');
      await visible('.lightbox[open] img[data-index="1"]');
      await tap('[data-next]');
      await visible('.lightbox[open] img[data-index="2"]');
      await tap('[data-prev]');
      await visible('.lightbox[open] img[data-index="1"]');
      if(phone) await tap('[data-close]'); else await key('Escape');
      await until(()=>!document.querySelector('dialog[open]'));
      assert.equal(await js(()=>document.activeElement?.dataset.large),'0','Return focus after close');
      await tap('.lead-words .text-link');
      await until(()=>location.hash==='#plan');
      await tap('label[for="zuvor"]');
      await visible('.change-description .before');
      assert.equal(await textAt('.change-description .before'),project.options[0][1]);
      await until(()=>getComputedStyle(document.querySelector('.cad .before')).opacity==='1');
      if (phone) await tap('label[for="danach"]');
      else await key('ArrowRight');
      await visible('.change-description .after');
      assert.equal(await textAt('.change-description .after'),project.options[1][1]);
      await until(()=>getComputedStyle(document.querySelector('.cad .after')).opacity==='1');
      await tap('.project-enquiry .text-link');
      await ready('studio.html');
      assert.equal(await js(()=>document.getElementById('bezug').value),project.id);
      assert.equal(await js(()=>document.getElementById('art').value),project.enquiry);
      assert.equal(await textAt('.chosen-project a:not([hidden])'),project.name);
      await tap('#create');
      assert.equal(await js(()=>document.querySelectorAll('[aria-invalid=true]').length),3);
      assert.equal(await js(()=>document.activeElement.id),'vorhaben');
      await tap('#example');
      const email=await js(()=>document.querySelector('#email').value);
      await js(()=>document.querySelector('#email').value='nicht-gueltig');
      await tap('#create');
      await visible('#email-fehler');
      assert.equal(await js(()=>document.activeElement.id),'email');
      await js(address=>{
        document.querySelector('#email').value=address;
        document.querySelector('#vorhaben').value+=' <b>Nur Text</b>';
      },email);
      await tap('#create');
      await visible('#review');
      const draft=await textAt('#message');
      assert(draft.includes(project.name) && draft.includes(email));
      assert(draft.includes('<b>Nur Text</b>'));
      assert.equal(await js(()=>document.querySelector('#message').childElementCount),0);
      await tap('#copy');
      assert((await js(()=>window.testCopy)).endsWith(draft));
      await js(()=>window.testDenied=true);
      await tap('#copy');
      await visible('#copy-text');
      assert(await js(()=>document.querySelector('#copy-text').value===window.testCopy));
      await tap('#edit');
      assert((await js(()=>document.getElementById('vorhaben').value)).includes('Nur Text'));
      assert.equal(await js(()=>document.getElementById('bezug').value),project.id);
      await tap('#create');
      await tap('#clear');
      await tap('#keep');
      assert.equal(await textAt('#message'),draft);
      await tap('#clear');
      await tap('#discard');
      await visible('#editor');
      assert(await js(()=>[...document.querySelectorAll('input,textarea,#bezug')].every(field=>!field.value)));
      assert.equal(await textAt('#message'),'');
      assert.equal(await js(()=>location.search),'?bezug='+project.id);
      assert.equal(await js(()=>localStorage.length+sessionStorage.length),0);
    }
    await go('index.html');
    if (phone) {
      await tap('.ts-fold');
      await visible('.ts-routes:popover-open');
      await key('Escape');
      await until(()=>!document.querySelector('.ts-routes:popover-open'));
      await tap('.ts-fold');
    }
    await tap('.nav-link[href="studio.html"]');
    await ready('studio.html');
    await tap('.studio-head a');
    await until(()=>location.hash==='#anfrage');
    assert.equal(await js(()=>document.querySelector('#bezug').value),'');
    // Choosing a project can suggest a type. Preserve a deliberate override and
    // any previously typed text when the reference or example changes.
    const change = (id,value)=>js(([id,value])=>{
      const field=document.getElementById(id);
      field.value=value;
      field.dispatchEvent(new Event('change',{bubbles:true}));
    },[id,value]);
    await change('bezug',house.id);
    assert.equal(await js(()=>document.querySelector('#art').value),house.enquiry);
    await change('art',court.enquiry);
    await change('bezug',library.id);
    assert.equal(await js(()=>document.querySelector('#art').value),court.enquiry);
    assert.equal(await textAt('.chosen-project a:not([hidden])'),library.name);
    await change('ort','Deutschlandsberg');
    await tap('#example');
    assert.equal(await js(()=>document.querySelector('#ort').value),'Deutschlandsberg');
    await js(()=>document.querySelector('#email').focus());
    await key('Enter');
    await visible('#review');
    assert.equal(await textAt('#subject'),'Projektanfrage · Freiraum in Deutschlandsberg');
    assert((await textAt('#message')).includes(library.name));
    await tap('.to-top');
    if (phone) await tap('.ts-fold');
    await tap('nav.menu a[aria-current="page"]');
    await tap('.studio-head a');
    assert.equal(await textAt('#subject'),'Projektanfrage · Freiraum in Deutschlandsberg');
    console.log('PASS',label,'— carousel, failure recovery, history, all projects, image viewer, plans, drafts, navigation');
  } finally {off();await tab.close();}
}

try {
  await browser.ready;
  await run({width:1440,height:900});
  await run({width:390,height:844,reduce:true,dark:true});
  await run({width:1280,height:720,root:fileRoot,dark:true});
  await run({width:375,height:667,root:fileRoot});
  assert.deepEqual(failures,[],'No console errors or unexpected requests. '+failures.join('; '));
  console.log('PASS No unexpected requests or console errors.');
} finally {
  await browser.close();
  server.closeAllConnections();
  server.close();
}
