// Run from the repository root with Node 22+ and a local Chrome or Edge.
// Tests text scaling independently of viewport zoom. No server or screenshots.
import assert from 'node:assert/strict';
import {readdir} from 'node:fs/promises';
import {setTimeout as pause} from 'node:timers/promises';
import {startChrome,openTab} from '../.agents/skills/design-taste-frontend/scripts/lib/browser.mjs';

const site = new URL('../site/',import.meta.url);
const pages = (await readdir(site)).filter(name=>name.endsWith('.html'));
const viewports = [
  [280,680],[320,568],[360,800],[375,667],[390,844],[430,932],
  [540,720],[568,320],[650,546],[650,880],[651,820],[740,390],[760,650],
  [768,1024],[799,800],[800,1024],[801,830],[820,390],[821,618],[850,375],
  [920,880],[982,720],[1024,768],[1080,1920],[1100,440],[1180,740],
  [1280,720],[1366,768],[1440,900],[1536,864],[1920,1080],[2300,1440],
  [2520,1080],[4250,960],
  ...[20,24,32].flatMap(size=>[320,375,393,540,568,630,650,651,740,761,768,800,
    870,982,1024,1200,1280,1440].map(w=>[w,900,size])),
];
const browser = startChrome();
const failures = [];

function inspect() {
  const issues = new Set();
  if (document.documentElement.scrollWidth>innerWidth+1) issues.add('horizontal overflow');
  for (const node of document.querySelectorAll('a,button,label,h1,h2,h3,p,li,span,dt,dd')) {
    if (!node.offsetWidth || node.closest('[hidden]')) continue;
    // A few one-pixel labels are intentionally reserved for assistive tech.
    if (node.offsetWidth===1 && getComputedStyle(node).clipPath==='inset(50%)') continue;
    const rect = node.getBoundingClientRect();
    if (rect.right>innerWidth+2 || rect.left< -2 || node.scrollWidth>node.clientWidth+3) {
      issues.add('clipped '+(node.id||node.className||node.tagName));
    }
  }
  const title = document.querySelector('.project-name');
  if (title) {
    const a = title.getBoundingClientRect();
    const b = document.querySelector('.step-back').getBoundingClientRect();
    if (a.left<b.right && a.right>b.left && a.top<b.bottom && a.bottom>b.top) issues.add('overlapping controls');
  }
  return [...issues];
}

try {
  await browser.ready;
  const tab = await openTab(browser);
  const {call,evaluate} = tab;
  await call('Page.enable');
  const resize = async (width,height,standard=16)=>{
    await call('Page.setFontSizes',{fontSizes:{standard,fixed:Math.round(standard*.8125)}});
    await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
  };
  const load = async name=>{
    await call('Page.navigate',{url:new URL(name,site).href});
    const limit = Date.now()+6500;
    while(Date.now()<limit){
      const state=await evaluate(file=>location.pathname.endsWith('/'+file)&&document.readyState==='complete',name).catch(()=>false);
      if(state)return;
      await pause(30);
    }
    throw Error('Page did not load '+name);
  };
  for(const name of pages) {
    await resize(1280,720);
    await load(name);
    for(const [width,height,size=16] of viewports){
      await resize(width,height,size);
      await evaluate(async()=>{
        await document.fonts.ready;
        await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
      });
      const errors = await evaluate(inspect);
      if(errors.length) failures.push({name,width,height,size,errors});
    }
    console.log(name,viewports.length,'layout checks');
  }

  // Disable page scripting before navigation, then inspect the fallback markup.
  await call('Emulation.setScriptExecutionDisabled',{value:true});
  for(const width of [375,1440]){
    await resize(width,850);
    for(const name of pages){
      await load(name);
      const fallback=await evaluate(()=>{
        const visible=s=>!!document.querySelector(s)?.getClientRects().length;
        return {
          nav:[...document.querySelectorAll('header nav a')].filter(a=>a.offsetWidth>0).length,
          links:document.querySelectorAll('.index-list a').length,
          direct:visible('[data-large][href]'),
          plan:visible('.plan-picker label'),
          template:visible('#anfrage noscript p'),
          editor:visible('#editor'),
          overflow:document.documentElement.scrollWidth>innerWidth+1,
        };
      });
      assert.equal(fallback.nav,4);
      assert(!fallback.overflow,'Fallback overflow '+name+' '+width);
      if(name==='index.html') assert.equal(fallback.links,3);
      else if(name==='studio.html') assert(fallback.template&&!fallback.editor,'Missing copyable enquiry');
      else assert(fallback.direct&&fallback.plan,'Missing project fallback');
    }
  }
  await tab.close();
  console.log('PASS No-script navigation, project links, plans, enquiry template.');
  if(failures.length){
    console.error(failures);
    throw Error(failures.length+' layout problems');
  }
  console.log('PASS',pages.length*viewports.length,'responsive layouts including enlarged browser text.');
} finally {
  await browser.close();
}
