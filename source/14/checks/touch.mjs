import { chromium } from 'playwright-core';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';

const base=pathToFileURL(path.resolve('site')+'/').href;
const browser=await chromium.launch({channel:'chrome'});
async function test(width,height) {
  const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const page=await context.newPage();
  const session=await context.newCDPSession(page);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const loc=selector=>page.locator(selector).first();
  const tap=selector=>loc(selector).tap();
  const settle=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  async function swipe(selector,start,end) {
    await loc(selector).evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
    await settle();
    const box=await loc(selector).boundingBox();
    const touch=async(type,t)=>{
      const x=box.x+(start[0]+t*(end[0]-start[0]))*box.width;
      const y=box.y+(start[1]+t*(end[1]-start[1]))*box.height;
      await session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]});
    };
    await touch('touchStart',0);
    for(let n=1;n<=6;n++) await touch('touchMove',n/6);
    await touch('touchEnd',1);
    await settle();
  }
  await page.goto(base+'index.html');
  await loc('.ts-stage').scrollIntoViewIfNeeded();
  await loc('.ts-stage img').evaluate(img=>img.decode());
  await swipe('.ts-stage',[.8,.44],[.22,.46]);
  assert.equal(await loc('.ts-stage .dish').getAttribute('data-dish'),'silt');
  await swipe('.ts-stage',[.24,.4],[.73,.38]);
  assert.equal(await loc('.ts-stage .dish').getAttribute('data-dish'),'gravel');
  await swipe('.ts-stage',[.24,.4],[.73,.38]);
  assert.equal(await loc('.ts-stage .dish').getAttribute('data-dish'),'clay');
  await tap('.ts-stage');
  await page.waitForURL(/specimen\.html\?sample=clay/);
  assert.equal(await loc('h1').textContent(),'Buff clay');
  await tap('[data-return]');
  await page.waitForURL(/index\.html/);
  await settle();
  assert.equal(await loc('.ts-stage .dish').getAttribute('data-dish'),'clay');
  await page.goto(base+'bank.html');
  await tap('[data-tool=in]');
  await settle();
  const getArt=()=>page.evaluate(()=>Silt.visit.view.art);
  const previous=await getArt();
  await swipe('.lens',[.39,.57],[.56,.46]);
  const next=await getArt();
  assert.ok(next.x>previous.x && next.y<previous.y,'Pan did not change both axes');
  await tap('[data-tool=reset]');
  await tap('[data-pin="1"]');
  await tap('[data-tool=expand]');
  await settle();
  for (const [w,h] of [[width,height],[667,375],[812,375],[568,320],[844,390],[width,height]]) {
    await page.setViewportSize({width:w,height:h});
    await settle();
    const test=await page.evaluate(()=>{
      const q=s=>document.querySelector('dialog '+s);
      const inside=s=>{
        const b=q(s).getBoundingClientRect();
        return b.width>0 && b.height>0 && b.left>=-1 && b.right<=innerWidth+1 && b.top>=-1 && b.bottom<=innerHeight+1;
      };
      const tools=['.observation','.lens','.tools','[data-tool="close"]','[data-tool="dismiss"]'];
      const label=q('.photo-label');
      const range=document.createRange();
      range.selectNodeContents(label);
      const bounds=range.getBoundingClientRect();
      const collision=[...document.querySelectorAll('dialog .pin:not([hidden]) span')].some(el=>{
        const p=el.getBoundingClientRect();
        return p.left<bounds.right&&p.right>bounds.left&&p.top<bounds.bottom&&p.bottom>bounds.top;
      });
      return {offScreen:tools.filter(s=>!inside(s)), collision};
    });
    assert.deepEqual(test,{offScreen:[],collision:false},w+' × '+h+' '+JSON.stringify(test));
  }
  await tap('[data-tool="close"]');
  await settle();
  assert.equal(await loc('.zoom-level').textContent(),'2×');
  assert.equal(await loc('.observation h3').textContent(),'A dark seam');
  assert.deepEqual(errors,[]);
  await context.close();
  console.log('Pass '+width+'px · swipe in both directions, tap, return, pan, rotate, close and recover');
}
try{
  for(const size of [[390,844],[320,568]]) await test(...size);
} finally {await browser.close()}
