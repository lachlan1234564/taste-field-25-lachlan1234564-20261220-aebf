/* Sample the actual photo behind the overview text. A CSS-only contrast
   check sees the page under the absolutely positioned header instead.
   Screenshots are decoded in memory in the same isolated, local tab. */
import assert from 'node:assert/strict';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {setTimeout as wait} from 'node:timers/promises';
import {startChrome,openTab,CPU_GL} from '../.agents/skills/design-taste-frontend/scripts/lib/browser.mjs';
const browser=startChrome({args:[...CPU_GL,'--disable-background-networking','--disable-component-update','--disable-sync','--disable-default-apps']});
await browser.ready;
try{
const {evaluate,call}=await openTab(browser);
await call('Page.enable');
for(const [width,height] of [[1440,900],[390,844],[320,568],[768,1024],[844,390],[1366,768]]) {
 await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<600});
 await call('Page.navigate',{url:pathToFileURL(path.resolve('site/index.html')).href});
 let ready=false;
 for(let i=0;i<150;i++) {
   if(await evaluate(()=>document.readyState==='complete'&&!!document.querySelector('[data-light-switch]')).catch(()=>false)){
     ready=true;
     break;
   }
   await wait(100);
 }
 assert(ready,'Overview did not load');
 for(const finish of ['poppy','cobalt']) {
 await evaluate(id=>document.querySelector('.hero input[value="'+id+'"]').click(),finish);
 for(const lit of [false,true]){
   await evaluate(lit=>{
     const button=document.querySelector('[data-light-switch]');
     if(button.getAttribute('aria-checked')!==String(lit))button.click();
   },lit);
   let loaded=false;
   for(let i=0;i<100;i++){
     loaded=await evaluate(({lit,finish})=>{
       const img=document.querySelector('[data-photo="hero"]');
       const compact=matchMedia(document.querySelector('.studio-view source').media).matches;
       const name=lit?(compact?'evening':'lit'):(compact?'mobile':'hero');
       return img.complete&&img.naturalWidth&&img.currentSrc.endsWith(name+'-'+finish+'.webp')&&!document.querySelector('.studio-view .image-wash');
     },{lit,finish});
     if(loaded)break;
     await wait(60);
   }
   assert(loaded,'Expected photo did not load');
   await wait(400);
   const areas=await evaluate(async ()=>{
    await document.fonts.ready;
    const result=[];
    for(const element of document.querySelectorAll('.site-header .brand,.main-nav a,.bag-button,[data-count],.light-switch,.hero .current-finish,.starting-price,.explore,.hero h1')){
      const {x,y,width:w,height:h}=element.getBoundingClientRect();
      if(!w||!h||y+h>innerHeight)continue;
      const label=element.matches('[data-count]')?'count':element.matches('.brand')?'brand':element.textContent.trim().split(' ')[0];
      result.push({label,x:Math.ceil(x),y:Math.ceil(y),w:Math.floor(w),h:Math.floor(h),rgb:getComputedStyle(element).color.match(/\d+/g).slice(0,3).map(Number)});
    }
    document.querySelectorAll('.site-header > *,.hero-tools,.hero-content > *').forEach(el=>el.style.visibility='hidden');
    return result;
   });
   const {data}=await call('Page.captureScreenshot',{format:'png'});
   const scores=await evaluate(async({data,areas})=>{
    const img=new Image();img.src='data:image/png;base64,'+data;await img.decode();
    const canvas=document.createElement('canvas');canvas.width=img.width;canvas.height=img.height;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0);
    const linear=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4;
    const lum=(r,g,b)=>.2126*linear(r/255)+.7152*linear(g/255)+.0722*linear(b/255);
    const report={};
    for(const {label,x,y,w,h,rgb} of areas){
      const p=ctx.getImageData(x,y,w,h).data;
      const a=lum(...rgb);let min=22;
      for(let i=0;i<p.length;i+=4){
        if(!p[i+3])continue;
        const b=lum(p[i],p[i+1],p[i+2]);
        min=Math.min(min,(Math.max(a,b)+.05)/(Math.min(a,b)+.05));
      }
      report[label]=Number(min.toFixed(2));
    }
    document.querySelectorAll('.site-header > *,.hero-tools,.hero-content > *').forEach(el=>el.style.removeProperty('visibility'));
    return report;
   },{data,areas});
   assert('count' in scores);
   console.log(width,finish,lit?'night':'day','minimum',Math.min(...Object.values(scores)),'bag count',scores.count);
   for(const [label,ratio] of Object.entries(scores))assert(ratio>=4.5,label+' at '+width+'px, ratio '+ratio);
  }
 }
}
}finally{await browser.close()}
