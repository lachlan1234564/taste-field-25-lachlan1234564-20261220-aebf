import { chromium } from 'playwright-core';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs/promises';
const browser=await chromium.launch({channel:'chrome',headless:true});
const base=pathToFileURL(path.resolve('site')+'/').href;
const tested=[];
const limit=parseInt(process.env.MAX||0);
const widths=[280,320,360,375,390,430,520,600,740,760,761,768,800,801,820,851,900,940,1024,1152,1280,1366,1440,1536,1920].slice(0,limit||undefined);
const urls=['index.html','channel.html','bank.html','grains.html','specimen.html?sample=quartz','notebook.html','compare.html?left=quartz&right=black'];
try{
 const ctx=await browser.newContext({reducedMotion:'reduce',colorScheme:'dark'});
 for(const url of urls) {
  const p=await ctx.newPage();
  const cdp=await ctx.newCDPSession(p);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto(base+url);
  await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode()}))});
  for(const font of [16,20,32]){
   await cdp.send('Page.setFontSizes',{fontSizes:{standard:font,fixed:Math.round(font*13/16)}});
   for(const width of (font===16 ? widths : [320,390,768,1024,1440])){
    const height=width===760 ? 360:width>760&&width<900?420:width<500?780:900;
    await p.setViewportSize({width,height});
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
    const check=await p.evaluate(()=>{
      const issues=[];
      const box=el=>el.getBoundingClientRect();
      if (document.documentElement.scrollWidth>innerWidth+1) issues.push(['page',document.documentElement.scrollWidth-innerWidth]);
      const nodes=[...document.querySelectorAll('h1,h2,h3,p,a,button,dd,dt,th,td,select,.zoom-level,.width-key,.nav-compare,.ts-work,.sample-choice')].filter(el=>el.offsetWidth && el.offsetHeight && !el.closest('[aria-hidden],.sr-only,.skip,[hidden]'));
      for(const el of nodes) {
        const {left,right,width,height}=box(el);
        const name=el.tagName.toLowerCase()+'.'+el.className+' '+el.innerText.slice(0,30);
        if (left<-2||right>innerWidth+2) issues.push(['offscreen',name,Math.round(left),Math.round(right)]);
        if (getComputedStyle(el).display!=='inline' && el.scrollWidth>el.clientWidth+2 && el.clientWidth>0 && !el.matches('select')) issues.push(['text spills',name,Math.round(el.scrollWidth-el.clientWidth)]);
        if (el.matches('select')) {
          const style=getComputedStyle(el);
          const span=document.createElement('span');
          Object.assign(span.style,{position:'fixed',visibility:'hidden',fontFamily:style.fontFamily,fontSize:style.fontSize,fontWeight:style.fontWeight,letterSpacing:style.letterSpacing,width:'auto',whiteSpace:'nowrap'});
          document.body.append(span);span.innerText=el.selectedOptions[0].innerText;
          const needs=box(span).width+parseFloat(style.paddingRight);
          span.remove();
          if (needs>width+.5) issues.push(['select too small',name,Math.round(needs-width)]);
        }
      }
      const detectOverlap=selector=>{
        const entries=[...document.querySelectorAll(selector)].filter(n=>n.getBoundingClientRect().width);
        for(let i=0; i<entries.length-1;++i) {
          const a=box(entries[i]),b=box(entries[i+1]);
          if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2) issues.push(['overlap',selector,entries[i].innerText]);
        }
      };
      detectOverlap('.sample-choice');
      detectOverlap('.menu a,.menu button');
      detectOverlap('.tools button');
      detectOverlap('.ts-titles a');
      return issues;
    });
    tested.push({url,width,font,check});
   }
  }
  if(errors.length) { console.log('JS',url,errors); process.exitCode=1; }
  const all=tested.filter(t=>t.url===url&&t.check.length>0);
  console.log(url,all.length+' problems');
  if(all.length) { console.log(all.slice(0,3)); process.exitCode=1; }
  await p.close();
 }
 await fs.mkdir('checks/results',{recursive:true});
 await fs.writeFile('checks/results/layout.json',JSON.stringify(tested,null,2));
 console.log('Completed',tested.length,'layouts');
} finally {await browser.close()}
