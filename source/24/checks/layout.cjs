'use strict';
const {run}=require('./support.cjs');
const assert=require('node:assert/strict');
const widths=[320,346,360,375,390,412,430,480,530,575,590,621,669,670,671,728,768,810,811,820,821,855,880,881,910,960,1024,1120,1121,1170,1250,1280,1366,1440,1536,1599,1600,1601,1728,1920,2160];
run(async({make})=>{
  const {page,goto,shot,close,wait}=await make(1440,900,false,false,{reducedMotion:'reduce'});
  for(const type of ['index','editor','export']){
    const failures=[];
    await goto(type+'.html');
    if(type!=='export')await wait();
    await page.evaluate(()=>document.fonts.ready);
    const view=async(width,height,focus=false)=>{
      await page.setViewportSize({width,height});
      const issues=await page.evaluate(async ({type,focus})=>{
        if(type==='editor'){
          if(focus)document.querySelector('.cue-time').focus();else document.activeElement?.blur();
        }
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
        const problems=[];
        const check=(e,i)=>{
          const rect=e.getBoundingClientRect(),tag=e.localName+'.'+String(e.className||'').split(' ')[0]+'#'+(e.id||'');
          if(!rect.width||!rect.height||getComputedStyle(e).visibility==='hidden')return;
          if(rect.left<-2||rect.right>innerWidth+2)problems.push([tag,'outside',rect.left,rect.width]);
          if(e.matches('button,.appbar a,.item-info,input[type=text],h1,h2,.metadata,.item-label strong,textarea,.caption,.readout,.timing') && e.scrollWidth>e.clientWidth+2 && e.clientWidth>0){
            problems.push([tag,'x overflow',e.scrollWidth,e.clientWidth]);
          }
          if(e.matches('textarea,.caption')&&e.scrollHeight>e.clientHeight+2)problems.push([tag,'y overflow',e.scrollHeight,e.clientHeight]);
        };
        document.querySelectorAll('button,a:not(.skip),input,h1,h2,.metadata,.item-info,.item-label strong,.caption,textarea,.timeline,.readout,.timing').forEach(check);
        if(document.documentElement.scrollWidth>innerWidth+1)problems.push(['body','horizontal scroll']);
        const image=document.querySelector('.artboard img'),scene=document.querySelector('.scene');
        if(image){
          const a=image.getBoundingClientRect(),b=scene.getBoundingClientRect();
          if(a.top>b.top+.5||a.bottom<b.bottom-.5||a.left>b.left+.5||a.right<b.right-.5)problems.push(['artwork','letterbox',Math.round(a.top-b.top),Math.round(a.bottom-b.bottom)]);
        }
        return problems;
      },{type,focus});
      if(issues.length)failures.push({width,height,focus,issues:[...new Set(issues.map(p=>p.join(' ')))].slice(0,6)});
    };
    for(const w of widths){
      const h=w<600?790:w>=1280?850:768;
      await view(w,h);
      if(type==='editor'&&w<=390)await view(w,h,true);
      if([320,671,768,821,881,1024,1280,1600,1920].includes(w))await shot(type+'-'+w+'w');
    }
    await view(844,390);
    await shot(type+'-landscape');
    console.log(type,'widths',widths.length, 'layout findings:', JSON.stringify(failures));
    if(failures.length)process.exitCode=1;
  }
  await close();
}).catch(e=>{console.error(e);process.exitCode=1;});
