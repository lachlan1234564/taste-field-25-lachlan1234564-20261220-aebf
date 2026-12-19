import { chromium } from 'playwright-core';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const base=pathToFileURL(path.resolve('site')+'/').href;
const browser=await chromium.launch({channel:'chrome'});
try{
for (const width of [320,1440]) {
 const phone=width<600;
 const context=await browser.newContext({viewport:{width,height:phone?720:900},isMobile:phone,hasTouch:phone});
 const p=await context.newPage();
 const errors=[];
 p.on('pageerror',error=>errors.push(error.message));
 await p.goto(base+'compare.html');
 const samples=await p.evaluate(()=>Silt.samples);
 let total=0;
 for (const a of samples) {
  for(const b of samples){
   if(a===b) continue;
   await p.evaluate(({a,b})=>{
    const left=document.querySelector('#choose-left'), right=document.querySelector('#choose-right');
    function set(el,val) {el.value=val;el.dispatchEvent(new Event('change',{bubbles:true}));}
    if(right.value===a.id) document.querySelector('#swap').click();
    set(left,a.id);
    set(right,b.id);
   },{a,b});
   const shown=await p.evaluate(()=>{
    const out={ratio:document.querySelector('#difference').textContent};
    for (const s of ['left','right']) {
     const data={};
     for (const [key,val] of Object.entries({size:1,place:1,shade:1,texture:1,name:1})){
       data[key]=document.querySelector('[data-value="'+s+'-'+key+'"]').textContent;
     }
     data.url=new URL(location.href).searchParams.get(s);
     data.active=document.querySelector('#choose-'+s).value;
     data.other=document.querySelector('#choose-'+s+' option:disabled').value;
     data.id=document.querySelector('[data-image="'+s+'"] .dish').dataset.dish;
     data.code=document.querySelector('[data-image="'+s+'"]').innerText.trim();
     data.link=document.querySelector('[data-image="'+s+'"]').getAttribute('href');
     data.study=document.querySelector('[data-study-link="'+s+'"]').getAttribute('href');
     out[s]=data;
    }
    return out;
   });
   for (const [side,item] of [['left',a],['right',b]]){
     const exp={size:item.size+' mm',place:item.place,shade:item.shade,texture:item.texture,name:item.name,url:item.id,active:item.id,other:side==='left'?b.id:a.id,id:item.id,code:item.code,link:'specimen.html?sample='+item.id,study:item.study+'.html'};
     assert.deepEqual(shown[side],exp);
   }
   const big=a.size>b.size?a:b, small=big===a?b:a;
   const multiple=big.size/small.size;
   const rounded=new Intl.NumberFormat('en',{maximumFractionDigits:1}).format(multiple);
   assert(shown.ratio.includes(rounded+' times'),shown.ratio);
   assert(shown.ratio.indexOf(big.name.toLowerCase()) < shown.ratio.indexOf(small.name.toLowerCase()));
   total++;
  }
 }
 console.log(width,'passed all',total,'ordered pairs');
 await p.goto(base+'compare.html?left=clay&right=clay');
 assert.equal((await p.locator('#choose-left').inputValue()),'clay');
 assert.notEqual(await p.locator('#choose-right').inputValue(),'clay');
 await p.goto(base+'specimen.html?sample=invalid');
 assert.equal(await p.locator('h1').innerText(),'Bar gravel');
 const positions=[];
 for(const s of samples) {
   await p.locator('[data-select='+s.id+']').click();
   assert.equal(await p.locator('h1').innerText(),s.name);
   assert.equal(await p.locator('[data-select='+s.id+']').getAttribute('aria-pressed'),'true');
   const state=await p.evaluate(()=>({y:document.querySelector('.sample-switch').getBoundingClientRect().top+scrollY,plate:document.querySelector('.display .dish').dataset.dish,study:document.querySelector('[data-related]:not([hidden])').dataset.related,href:document.querySelector('[data-this-sample]').href}));
   assert.equal(state.plate,s.id);assert.equal(state.study,s.study);assert(state.href.includes('left='+s.id));positions.push(Math.round(state.y));
 }
 console.log(width,'thumbnail Y',positions);
 assert(Math.max(...positions)-Math.min(...positions)<2);
 assert.deepEqual(errors,[]);
 await context.close();
}
}finally{await browser.close()}
