import { chromium, firefox, webkit } from 'playwright-core';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

const suite=process.argv[2]||'chromium';
const engine={chromium,webkit,firefox}[suite];
assert.ok(engine, 'Choose chromium, webkit or firefox');
const folder=path.resolve('site');
const base=process.env.FILES? pathToFileURL(folder+'/').href:'https://offline.invalid/museum/river/silt/';
const results=[];
const browser=await engine.launch({...(suite==='chromium'? {channel:'chrome'} : {}),headless:true});
async function test(w,h) {
 const phone=w<700;
 const context=await browser.newContext({viewport:{width:w,height:h},hasTouch:phone,isMobile:phone && suite!=='firefox',deviceScaleFactor:1,reducedMotion:process.env.MOTION?'no-preference':'reduce'});
 const errors=[];
 if(!process.env.FILES){
   await context.route('**/*',async route=>{
     const url=route.request().url();
     if(!url.startsWith(base)){errors.push('Unexpected request '+url);return route.abort();}
     const raw=decodeURIComponent(new URL(url).pathname.slice(new URL(base).pathname.length))||'index.html';
     const absolute=path.resolve(folder,raw);
     if(!absolute.startsWith(folder+path.sep)) return route.abort();
     try{await route.fulfill({path:absolute});}catch{errors.push('Unresolved '+raw);await route.abort().catch(()=>{});}
   });
 }
 const page=await context.newPage();
 page.setDefaultTimeout(6200);
 page.on('pageerror',error=>errors.push(error.message));
 const loc=sel=>page.locator(sel).first();
 const txt=async sel=>(await loc(sel).textContent()).trim();
 const get=async(sel,attr)=>(await loc(sel).getAttribute(attr))||'';
 const tap=async sel=>phone?loc(sel).tap():loc(sel).click();
 async function loaded(file) {
   await page.waitForURL(url=>url.pathname.endsWith('/'+file+'.html'),{waitUntil:'load'});
   await page.evaluate(()=>document.fonts.ready);
   await page.waitForTimeout(process.env.MOTION?330:80);
   await page.waitForFunction(()=>!!globalThis.Silt?.visit);
   const layout=await page.evaluate(()=>({viewport:document.documentElement.clientWidth,width:document.documentElement.scrollWidth}));
   assert(layout.width<=layout.viewport+1,'Overflow '+file+' '+JSON.stringify(layout));
   assert.deepEqual(errors,[]);
 }
 async function move(sel,file) { await tap(sel); await loaded(file); }
 const open=async file=>{await page.goto(base+file+'.html');await loaded(file)};
 const position=async()=>page.evaluate(()=>scrollY);
 async function remember(trigger) {
   await loc(trigger).evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
   await page.waitForTimeout(210);
   return position();
 }
 let step='';
 const mark=name=>{step=name;console.log(suite,w,step)};
 try{
  mark('Start');
  await open('index');
  assert.equal(await loc('#continue').isVisible(),false);
  if (phone) {
    await tap('.ts-fold');
    assert(await loc('.nav-notebook').isVisible());
    await page.keyboard.press('Escape');
    assert(!(await loc('.nav-notebook').isVisible()));
  }
  await tap('.ts-mosaic .primary');
  await page.waitForFunction(()=>!!location.hash && location.hash==='#studies');
  await page.waitForTimeout(process.env.MOTION?1250:80);
  assert(Math.abs(await loc('#studies').evaluate(el=>el.getBoundingClientRect().top))<75);
  mark('Open study and inspect');
  const start=await remember('#study-channel .text-link');
  await move('#study-channel .text-link','channel');
  assert.match(await txt('h1'),/Braided/);
  await tap('[data-pin="0"]');
  assert.equal(await txt('.zoom-level'),'2×');
  assert.equal(await txt('.observation h3'),'A gravel bar');
  await tap('[data-tool=expand]');
  assert(await loc('dialog[open]').isVisible());
  await tap('[data-tool=in]');
  assert.equal(await txt('.zoom-level'),'3×');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(120);
  assert(!(await loc('dialog').isVisible()));
  assert.equal(await page.evaluate(()=>document.activeElement?.dataset.tool),'expand');
  await tap('[data-tool=reset]');
  assert.equal(await txt('.zoom-level'),'1×');
  await loc('.lens').focus();
  await page.keyboard.press('+');await page.keyboard.press('ArrowRight');
  assert.equal(await txt('.zoom-level'),'1.5×');
  await tap('[data-pin="0"]');
  mark('Study to sample');
  const trigger='.mini-samples .sample-chip:nth-child(2)';
  const readerY=await remember(trigger);
  const original=await page.evaluate(()=>Silt.visit.view.art);
  await move(trigger,'specimen');
  assert.equal(await txt('h1'),'Pale silt');
  assert.match(await txt('[data-return]'),/Braided/);
  await tap('[data-select=ochre]');
  assert.equal(await txt('h1'),'Rust sand');
  await loc('[data-select=ochre]').focus();
  await page.keyboard.press('ArrowRight');
  assert.equal(await txt('h1'),'Black sand');
  await tap('[data-select=quartz]');
  await tap('[data-select=clay]');
  await tap('[data-select=quartz]');
  assert.equal(await txt('h1'),'Quartz sand');
  assert.match(page.url(),/sample=quartz/);
  const specimenY=await remember('[data-this-sample]');
  mark('Compare choices');
  await move('[data-this-sample]','compare');
  assert.equal(await loc('#choose-left').inputValue(),'quartz');
  assert.equal(await loc('#choose-right').inputValue(),'clay');
  assert.match(await txt('#difference'),/360 times/);
  await loc('#choose-right').selectOption('silt');
  assert.equal(await txt('[data-value=right-size]'),'0.024 mm');
  await loc('#choose-left').selectOption('black');
  assert.match(await txt('#difference'),/15 times/);
  await tap('#swap');
  assert.equal(await loc('#choose-left').inputValue(),'silt');
  assert.equal(await loc('#choose-right').inputValue(),'black');
  assert.match(page.url(),/left=silt&right=black/);
  await page.reload(); await loaded('compare');
  assert.equal(await loc('#choose-left').inputValue(),'silt');
  assert.equal(await loc('#choose-right').inputValue(),'black');
  assert.match(await txt('[data-return]'),/Quartz sand/);
  mark('Return to chosen specimen after reload');
  await move('[data-return]','specimen');
  assert.equal(await txt('h1'),'Quartz sand');
  assert(Math.abs((await position())-specimenY)<5,'Specimen reading offset changed. Expected '+specimenY+' got '+await position());
  assert(await page.evaluate(()=>document.activeElement.matches('[data-this-sample]')),'Wrong focus at specimen');
  mark('Recover study point and scroll');
  await move('[data-return]','channel');
  assert.equal(await txt('.zoom-level'),'2×');
  assert.equal(await txt('.observation h3'),'A gravel bar');
  const recovered=await page.evaluate(()=>Silt.visit.view.art);
  assert.deepEqual(recovered,original);
  assert(Math.abs((await position())-readerY)<4,'Study scroll expected '+readerY+' got '+await position());
  assert(await page.evaluate(()=>document.activeElement.matches('.sample-chip')),'Wrong focus at study');
  mark('Home scroll and resume');
  await move('[data-return]','index');
  const result=await position();
  assert(Math.abs(result-start)<5,'Expected home scroll '+start+' got '+result);
  assert(await loc('#continue').isVisible());
  await move('#continue','channel');
  assert.equal(await txt('.zoom-level'),'2×');
  assert.equal(await txt('.observation h3'),'A gravel bar');
  mark('Second and third scales');
  await move('.study-switch a[href="bank.html"]','bank');
  await tap('[data-pin="1"]'); assert.match(await txt('.observation h3'),/dark seam/);
  await move('.study-switch a[href="grains.html"]','grains');
  await tap('[data-pin="1"]');
  assert.match(await txt('.observation h3'),/round grain/);
  mark('Notebook to comparison');
  await move('.observation-story .text-link','notebook');
  assert(page.url().endsWith('#grains'));
  await page.waitForTimeout(process.env.MOTION?900:100);
  const note=await remember('#bank .field-compare');
  await move('#bank .field-compare','compare');
  assert.equal(await loc('#choose-left').inputValue(),'ochre');
  assert.equal(await loc('#choose-right').inputValue(),'black');
  await tap('#swap');
  await move('[data-return]','notebook');
  assert(Math.abs((await position())-note)<5,'Expected notebook position '+note+' got '+await position());
  mark('Header, navigation and remembered pair');
  await move('.masthead .brand','index');
  if(!(await loc('.nav-compare').isVisible())) await tap('.ts-fold');
  await move('.nav-compare','compare');
  assert.equal(await loc('#choose-left').inputValue(),'black');
  assert.equal(await loc('#choose-right').inputValue(),'ochre');
  await move('.masthead .brand','index');
  await move('#continue','compare');
  assert.equal(await loc('#choose-left').inputValue(),'black');
  assert.equal(await loc('#choose-right').inputValue(),'ochre');
  mark('History back and forward');
  await move('.image-left','specimen');
  assert.equal(await txt('h1'),'Black sand');
  await page.goBack(); await loaded('compare');
  assert.equal(await loc('#choose-right').inputValue(),'ochre');
  await page.goForward(); await loaded('specimen');
  assert.equal(await txt('h1'),'Black sand');
  mark('Reopen from a new tab');
  const other=await context.newPage();
  await other.goto(base+'index.html');
  assert.match(await other.locator('#continue').innerText(),/Black sand/);
  await other.close();
  assert.deepEqual(errors,[]);
  results.push('Pass '+w+'px');
 }catch(e){
  console.log('FAILED',suite,w,step,page.url(),e.message,errors);
  const state=await page.evaluate(()=>({x:scrollX,y:scrollY,h:document.documentElement.scrollHeight,name:document.title,active:document.activeElement?.className, history:history.state,urls:[...document.querySelectorAll('[data-return],#continue')].map(el=>el.href)})).catch(()=>null);
  await fs.mkdir('checks/results',{recursive:true});
  await fs.writeFile('checks/results/'+suite+w+'-fail.json',JSON.stringify(state,null,2));
  await page.screenshot({path:'checks/results/'+suite+w+'-fail.png'});
  results.push('Failed '+w+'px '+step);process.exitCode=1;
 }finally{await context.close()}
}
try{
 await Promise.all([[1440,900],[390,844],[320,720]].map(v=>test(...v)));
 console.log(suite,results);
}finally{await browser.close()}
