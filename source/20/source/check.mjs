/* Local interaction checks. Requires Node 22+, the supplied skill and Chrome.
   Uses an isolated browser profile and only project files or a loopback URL. */
import assert from 'node:assert/strict';
import {existsSync, mkdirSync, writeFileSync, readFileSync, readdirSync} from 'node:fs';
import path from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {setTimeout as delay} from 'node:timers/promises';
import {startChrome,openTab,CPU_GL} from '../.agents/skills/design-taste-frontend/scripts/lib/browser.mjs';
import {serveFolder} from '../.agents/skills/design-taste-frontend/scripts/lib/serve.mjs';

const cwd=fileURLToPath(new URL('../',import.meta.url));
const site=path.join(cwd,'site');
const snapshots=path.join(cwd,'.work','checks');
mkdirSync(snapshots,{recursive:true});
const debug=process.argv.includes('--debug');

// The renderer writes single-frame VP8 WebPs. Verify both the names and the
// frame dimensions, including the otherwise easy-to-miss portrait variants.
function verifyImages() {
  const folder=path.join(site,'assets','images');
  const expected=new Map();
  for(const finish of ['poppy','cobalt']) {
    for(const mode of ['hero','lit'])expected.set(mode+'-'+finish,[3024,2043]);
    for(const mode of ['mobile','evening'])expected.set(mode+'-'+finish,[1120,1982]);
    for(const mount of ['base','clamp']) {
      for(const arm of ['short','long'])expected.set(['lamp',finish,arm,mount].join('-'),[1600,1600]);
      expected.set('mount-'+finish+'-short-'+mount,[1360,1360]);
    }
    expected.set('head-'+finish,[1456,1456]);
    expected.set('hinge-'+finish,[1536,1536]);
    expected.set('room-'+finish,[1860,1563]);
  }
  const images=readdirSync(folder).filter(name=>name.endsWith('.webp'));
  assert.equal(images.length,expected.size);
  const previous=[];
  for(const [name,size] of expected) {
    const bytes=readFileSync(path.join(folder,name+'.webp'));
    assert.equal(bytes.toString('ascii',8,16),'WEBPVP8 ',name);
    assert.equal(bytes.readUInt32LE(4)+8,bytes.length,name);
    assert.deepEqual([bytes.readUInt16LE(26),bytes.readUInt16LE(28)],size,name);
    assert(!previous.some(other=>other.equals(bytes)),'Duplicate image '+name);
    previous.push(bytes);
  }
  console.log('Verified all '+expected.size+' distinct local renders.');
}

verifyImages();
const browser=startChrome({args:[...CPU_GL,'--disable-background-networking','--disable-component-update','--disable-sync','--disable-default-apps']});
const local=await serveFolder(cwd,{from:0,page:path.join(site,'index.html')});
const errors=[],external=[], failures=[];
await browser.ready;
browser.on(m=>{
  if(m.method==='Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  if(m.method==='Network.requestWillBeSent') {
    const {url,method}=m.params.request;
    if(!url.startsWith('file:///') && !url.startsWith('http://127.0.0.1:') && !url.startsWith('data:')) external.push(url);
    if(method!=='GET') external.push(method+' '+url);
  }
  if (m.method==='Network.responseReceived' && m.params.response.status>=400) failures.push(m.params.response.url+' '+m.params.response.status);
});

async function check(width,height,offline=false,storageBlocked=false) {
  const {browserContextId}=await browser.call('Target.createBrowserContext');
  const tab=await openTab(browser,browserContextId);
  const {call,evaluate}=tab;
  const tag=width+(offline?'-file':'-hosted')+(storageBlocked?'-no-storage':'');
  const touch=width<600 || height<500;
  const portrait=width<=height;
  const url=file=>offline ? pathToFileURL(path.join(site,file)).href : local.url(path.join(site,file));
  const go=async file=>{
    await call('Page.navigate',{url:url(file)});
    await ready(file);
  };
  const wait=async (fn,arg,timeout=6500)=>{
    const until=Date.now()+timeout;
    let result;
    while(Date.now()<until){
      try{ result=await evaluate(fn,arg); }catch{}
      if(result)return result;
      await delay(50);
    }
    throw Error('Timeout '+tag+' '+fn+' '+JSON.stringify(arg)+' got '+JSON.stringify(result));
  };
  const ready=async (file)=>{
    await wait(f=>location.pathname.endsWith('/'+f)&&document.readyState==='complete',file,20000);
    await evaluate(async()=>{await document.fonts.ready;document.documentElement.style.scrollBehavior='auto'});
    await delay(80);
    assert.equal(await evaluate(()=>document.body.scrollWidth),width,tag+' overflow on '+file);
  };
  async function shot(label) {
    await delay(480);
    const {data}=await call('Page.captureScreenshot',{format:'png',fromSurface:true,captureBeyondViewport:false});
    writeFileSync(path.join(snapshots,tag+'-'+label+'.png'),Buffer.from(data,'base64'));
  }
  async function key(code,keyCode,modifiers=0) {
    const args={key:code==='Space'?' ':code,code,windowsVirtualKeyCode:keyCode,nativeVirtualKeyCode:keyCode,modifiers};
    for(const type of ['keyDown','keyUp'])await call('Input.dispatchKeyEvent',{type,...args});
  }
  async function tap(selector) {
    if(debug) console.log('tap',tag,selector);
    await wait(s=>document.querySelector(s)?.getBoundingClientRect().width>0,selector);
    const point=await evaluate(async s=>{
      const el=document.querySelector(s);
      const b=el.getBoundingClientRect();
      if (b.bottom>innerHeight||b.top<0||!el.contains(document.elementFromPoint(b.left+b.width/2,b.top+b.height/2))) {
        el.scrollIntoView({block:'center',behavior:'instant'});
      }
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      const rect=el.getBoundingClientRect();
      const x=rect.left+rect.width/2, y=rect.top+rect.height/2;
      const target=document.elementFromPoint(x,y);
      return {x,y,blocked:el.contains(target)?false:target?.outerHTML.slice(0,90)||'offscreen'};
    },selector);
    assert.equal(point.blocked,false,tag+' blocked '+selector+' by '+point.blocked);
    const {x,y}=point;
    if(touch) {
      await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
      await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    } else {
      for(const type of ['mousePressed','mouseReleased'])await call('Input.dispatchMouseEvent',{type,x,y,button:'left',clickCount:1});
    }
    await delay(60);
  }
  async function field(selector,value){
    await tap(selector);
    await evaluate(s=>document.querySelector(s).select(),selector);
    await call('Input.insertText',{text:String(value)});
  }
  const text=selector=>evaluate(s=>document.querySelector(s).textContent.trim(),selector);
  const see=async (selector,value)=>wait(([s,t])=>document.querySelector(s)?.textContent.includes(t),[selector,value]);
  const state=async()=>evaluate(()=>Object.fromEntries([...document.querySelectorAll('[data-option]:checked')].map(i=>[i.dataset.option,i.value])));
  const choose=value=>tap('label:has(input[value="'+value+'"])');
  const photo=async (id,name)=>wait(([id,name])=>{
    const el=document.querySelector('[data-photo="'+id+'"]');
    return el?.complete && el.naturalWidth>0 && el.currentSrc.endsWith(name+'.webp');
  },[id,name],12000);
  const bagOpen=async()=>{await wait(()=>document.querySelector('#bag').open);await delay(390)};
  const escape=async()=>{await key('Escape',27);await delay(90)};
  try {
    await call('Page.enable');
    await call('Runtime.enable');
    await call('Network.enable');
    await call('Network.setCacheDisabled',{cacheDisabled:true});
    if(storageBlocked) {
      await call('Page.addScriptToEvaluateOnNewDocument',{
        source:"Object.defineProperty(window,'sessionStorage',{get(){throw new DOMException('Unavailable','SecurityError')}});"
      });
    }
    await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:touch});
    await call('Emulation.setTouchEmulationEnabled',{enabled:touch,maxTouchPoints:5});
    if(offline) await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'},{name:'prefers-color-scheme',value:'dark'}]});
    await go('index.html');
    await photo('hero',portrait?'mobile-poppy':'hero-poppy');
    if (offline) {
      assert.equal(await evaluate(()=>document.querySelector('#details').hasAttribute('data-tc-run')),false,'Reduced motion uses a static column');
    }
    await shot('home');
    await tap('.hero .swatch-option:has([value="cobalt"])');
    await photo('hero',portrait?'mobile-cobalt':'hero-cobalt');
    assert.equal(await text('.hero [data-finish]'),'Cobalt blue');
    await shot('cobalt');
    await tap('[data-light-switch]');
    await photo('hero',portrait?'evening-cobalt':'lit-cobalt');
    await shot('night');
    if(width===390) {
      await call('Emulation.setDeviceMetricsOverride',{width:height,height:width,deviceScaleFactor:1,mobile:true});
      await photo('hero','lit-cobalt');
      await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});
      await photo('hero','evening-cobalt');
    }
    await tap('.hero .swatch-option:has([value="poppy"])');
    await photo('hero',portrait?'evening-poppy':'lit-poppy');
    await tap('[data-light-switch]');
    await tap('.hero .swatch-option:has([value="cobalt"])');
    await photo('hero',portrait?'mobile-cobalt':'hero-cobalt');
    await tap('.hero .primary');
    await ready('configure.html');
    assert.deepEqual(await state(),{finish:'cobalt',arm:'short',mount:'base'});
    await choose('long');
    await choose('clamp');
    await photo('gallery','lamp-cobalt-long-clamp');
    await see('[data-total]','$180 USD');
    await see('[data-summary]','Cobalt blue · 50 cm arm · Desk clamp');
    await shot('configure');
    await evaluate(()=> {
      for (const k of ['poppy','cobalt','poppy','cobalt','poppy','cobalt']) document.querySelector('input[value="'+k+'"]').click();
    });
    await photo('gallery','lamp-cobalt-long-clamp');
    await delay(300);
    assert.equal(await text('[data-summary]'),'Cobalt blue · 50 cm arm · Desk clamp');
    await tap('[data-add]');
    await bagOpen();
    await see('[data-bag-total]','$180 USD');
    await tap('[data-delta="1"]');
    await see('[data-bag-total]','$360 USD');
    await shot('bag');
    await tap('[data-delta="-1"]');
    await see('[data-bag-total]','$180 USD');
    await tap('[data-edit]');
    await wait(()=>location.search.includes('edit=')&&document.querySelector('[data-add-label]')?.textContent==='Update bag');
    await ready('configure.html');
    await choose('poppy');
    await choose('short');
    await choose('base');
    await tap('[data-add]');
    await bagOpen();
    await see('[data-bag-total]','$150 USD');
    assert.equal(await text('[data-count]'),'1');
    assert.equal(await text('[data-line-options]'),'Poppy red · 35 cm arm · Desk base');
    await escape();
    assert.equal(await evaluate(()=>document.activeElement.matches('[data-add]')),true,'Restore focus to Add to bag');
    await tap('.fit-link');
    await ready('fitting-guide.html');
    await tap('[data-check]');
    assert.equal(await evaluate(()=>document.activeElement.id),'thickness');
    await field('#thickness','23');
    await field('#clearance','80');
    await tap('[data-check]');
    await see('[data-verdict]','fits these measurements');
    await shot('guide-result');
    await tap('[data-fit-result]');
    await ready('configure.html');
    assert.deepEqual(await state(),{finish:'poppy',arm:'short',mount:'clamp'});
    assert.equal(await text('[data-count]'),'1');
    await tap('[data-add]');
    await bagOpen();
    assert.equal(await text('[data-bag-total]'),'$300 USD');
    assert.equal(await evaluate(()=>document.querySelectorAll('.bag-item').length),2);
    await tap('[data-remove]');
    await tap('[data-remove]');
    assert.equal(await text('[data-count]'),'0');
    await escape();
    if(touch) {
      const center=await evaluate(()=>{
        const el=document.querySelector('.photo-stage');
        el.scrollIntoView({block:'center',behavior:'instant'});
        const {x,y,width,height}=el.getBoundingClientRect();
        return [x+width*.72,y+height*.45,width];
      });
      const [x,y,w]=center;
      const touchMove=(type,offset)=>call('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x-w*offset,y}]});
      await touchMove('touchStart',0);
      await touchMove('touchMove',.16);
      await touchMove('touchMove',.4);
      await touchMove('touchEnd',.4);
      await photo('gallery','head-poppy');
      await tap('[data-view="lamp"]');
    }
    await allCombinations();
    if (!touch) await previewFailure();
    await guideCases();
    await keyboard();
    await editAndCombine();
    console.log('All flows passed',tag);
  } catch(error) {
    await shot('failure').catch(()=>{});
    console.error(tag,await evaluate(()=>[location.href,document.activeElement.outerHTML.slice(0,140)]).catch(()=>{}),errors);
    throw error;
  } finally {
    await browser.call('Target.disposeBrowserContext',{browserContextId});
  }

  async function previewFailure(){
    // Block exactly one local image and confirm the prior decoded view stays visible.
    await call('Network.setBlockedURLs',{urls:['*lamp-poppy-long-base.webp']});
    try {
      await choose('poppy');
      await see('[data-photo-message]','previous view');
      await photo('gallery','lamp-cobalt-long-base');
      assert.equal(await text('[data-total]'),'$180 USD');
    } finally {
      await call('Network.setBlockedURLs',{urls:[]});
    }
    await choose('cobalt');
    await choose('poppy');
    await photo('gallery','lamp-poppy-long-base');
    assert.equal(await text('[data-photo-message]'),'','Dismiss the warning after a successful retry');
    await choose('cobalt');
    await photo('gallery','lamp-cobalt-long-base');
  }
  async function editAndCombine() {
    const add=async()=>{await tap('[data-add]');await bagOpen()};
    const edit=async()=>{
      await tap('[data-edit]');
      await wait(()=>location.search.includes('edit=')&&document.querySelector('[data-add-label]')?.textContent==='Update bag');
      await ready('configure.html');
    };
    await add();
    await tap('[data-delta="1"]');
    await see('[data-bag-total]','$360 USD');
    await edit();
    await choose('short');
    await tap('[data-cancel-edit]');
    await bagOpen();
    assert.equal(await text('[data-count]'),'2');
    assert.equal(await text('[data-bag-total]'),'$360 USD');
    await tap('.bag-footer [data-close]');
    await wait(()=>!document.querySelector('#bag').open);
    await choose('short');
    await add();
    assert.equal(await text('[data-bag-total]'),'$510 USD');
    await edit();
    await choose('short');
    await add();
    assert.equal(await text('[data-bag-total]'),'$450 USD');
    assert.equal(await text('[data-count]'),'3');
    assert.equal(await evaluate(()=>document.querySelectorAll('.bag-item').length),1,'Equal configurations merge');
    await tap('[data-remove]');
    assert.equal(await text('[data-count]'),'0');
    await tap('[data-empty] a');
    await wait(()=>!document.querySelector('dialog[open]'));
    await ready('configure.html');
    await tap('.site-header .brand');
    await ready('index.html');
    assert.equal(await text('[data-count]'),'0');
    await tap('.hero .primary');
    await ready('configure.html');
    assert.equal(await text('[data-count]'),'0');
  }

  async function allCombinations() {
    for(const finish of ['poppy','cobalt']) {
      for(const arm of ['short','long']) {
        for(const mount of ['base','clamp']) {
          const current=await state();
          for(const [k,v] of Object.entries({finish,arm,mount}))if(current[k]!==v)await choose(v);
          const price=arm==='short'?'$150 USD':'$180 USD';
          assert.equal(await text('[data-total]'),price);
          if (portrait) assert(await evaluate(()=>document.querySelector('[data-total]').getBoundingClientRect().bottom<=innerHeight),'Total visible on mobile');
          assert.deepEqual(await state(),{finish,arm,mount});
          await photo('gallery','lamp-'+finish+'-'+arm+'-'+mount);
        }
      }
    }
    for(const view of ['head','hinge','mount','lamp']) {
      await tap('[data-view="'+view+'"]');
      const expected={head:'head-cobalt',hinge:'hinge-cobalt',mount:'mount-cobalt-short-clamp',lamp:'lamp-cobalt-long-clamp'};
      await photo('gallery',expected[view]);
    }
    await tap('.expand');
    await key('ArrowRight',39);
    await photo('gallery','head-cobalt');
    await shot('viewer');
    await tap('#viewer .zoom');
    await wait(()=>document.querySelector('.viewer.zoomed') && document.querySelector('.viewer-image img').width > Math.min(innerWidth,innerHeight));
    await shot('zoomed');
    if(!touch) {
      const start=await evaluate(()=>document.querySelector('.viewer-image').scrollLeft);
      const drag=(type,dx)=>call('Input.dispatchMouseEvent',{type,x:width/2-dx,y:height/2,button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1});
      await drag('mousePressed',0);
      await drag('mouseMoved',38);
      await drag('mouseMoved',75);
      await drag('mouseReleased',75);
      await wait(left=>document.querySelector('.viewer.zoomed .viewer-image')?.scrollLeft>left+35,start);
    }
    await tap('#viewer .zoom');
    await wait(()=>!document.querySelector('.viewer.zoomed'));
    await escape();
    assert.equal(await evaluate(()=>document.activeElement.matches('.expand')),true);
    await choose('base');
    await photo('gallery','lamp-cobalt-long-base');
    await call('Page.reload',{});
    await delay(270);
    await ready('configure.html');
    assert.deepEqual(await state(),{finish:'cobalt',arm:'long',mount:'base'});
  }
  async function guideCases(){
    await tap('.fit-link');
    await ready('fitting-guide.html');
    await field('#thickness','-1');
    await field('#clearance','invalid');
    await tap('[data-check]');
    assert.equal(await evaluate(()=>document.querySelectorAll('[aria-invalid="true"]').length),2);
    for(const [a,b,ok] of [[15,60,true],[50,60,true],[14,70,false],[51,62,false],[29,59,false],[29,0,false],[28,90,true]]) {
      await field('#thickness',a);
      await field('#clearance',b);
      await tap('[data-check]');
      assert.equal(await evaluate(()=>document.querySelector('[data-fit-result]').dataset.chooseMount),ok?'clamp':'base');
    }
    await choose('in');
    await field('#thickness','1.5');
    await field('#clearance','3');
    await tap('[data-check]');
    await see('[data-verdict]','fits these measurements');
    await choose('mm');
    assert.equal(await evaluate(()=>document.querySelector('#thickness').value),'38.1');
    await choose('short');
    await see('[data-total]','$150 USD');
    await tap('[data-choose-mount=base]');
    await ready('configure.html');
    assert.deepEqual(await state(),{finish:'cobalt',arm:'short',mount:'base'});
  }
  async function keyboard() {
    await evaluate(()=>document.querySelector('[value="short"]').focus());
    await key('ArrowRight',39);
    await see('[data-total]','$180 USD');
    await key('ArrowLeft',37);
    await see('[data-total]','$150 USD');
    if (width<=760) {
      await tap('.menu-button');
      await delay(420);
      await shot('menu');
      await escape();
      assert.equal(await evaluate(()=>document.activeElement.matches('.menu-button')),true);
    }
    await tap('.site-header .brand');
    await ready('index.html');
    if (!touch) {
      await tap('.explore');
      await wait(()=>location.hash==='#details'&&document.querySelector('[data-tc-run]'));
      for(const index of [0,1,2,1]) {
        await evaluate(i=>document.querySelectorAll('.tc-copy')[i].scrollIntoView({block:'center',behavior:'instant'}),index);
        await wait(i=>getComputedStyle(document.querySelectorAll('.tc-art')[i]).opacity==='1'&&
          document.querySelectorAll('.tc-art')[i].style.getPropertyValue('--tc-live')==='1',index);
      }
    }
    await choose('long');
    await choose('clamp');
    await tap('.room .swatch-option:has(input[value="poppy"])');
    await photo('room','room-poppy');
    await tap('.room .swatch-option:has(input[value="cobalt"])');
    await photo('room','room-cobalt');
    await evaluate(()=>document.querySelector('.your-lamp').scrollIntoView({block:'center'}));
    await see('.your-lamp [data-total]','$180 USD');
    await photo('lamp','lamp-cobalt-long-clamp');
    await tap('.your-lamp .primary');
    await ready('configure.html');
    assert.deepEqual(await state(),{finish:'cobalt',arm:'long',mount:'clamp'});
  }
}

try {
  for(const file of ['index.html','configure.html','fitting-guide.html']) {
    const src=readFileSync(path.join(site,file),'utf8');
    for(const match of src.matchAll(/\s(?:href|src|srcset)="([^"?#]+)/g)) {
      assert(!match[1].startsWith('/') && !match[1].includes('://'),match[1]);
      assert(existsSync(path.join(site,match[1])),'Missing '+match[1]);
    }
  }
  if(!process.argv.includes('--landscape')) {
    await check(1440,900);
    await check(390,844);
    await check(360,740,true);
    await check(320,568,false,true);
  }
  await check(844,390);
  assert.deepEqual(external,[],'Nonlocal or non-GET requests');
  assert.deepEqual(errors,[],'Browser exceptions');
  assert.deepEqual(failures,[],'Failed network requests');
  console.log('No external requests or browser exceptions.');
} finally {
  await browser.close();
  await local.close();
}

