// Check the normal, expanded, error and large-type layouts at and around breakpoints.
import {startChrome,openTab,CPU_GL} from '../.agents/skills/design-taste-frontend/scripts/lib/browser.mjs';
import {pathToFileURL} from 'node:url';
import {writeFileSync} from 'node:fs';
const browser = startChrome({args:CPU_GL});
const pause = t=>new Promise(resolve=>setTimeout(resolve,t));
const findings = [], inputs = [];
let total = 0;
function inspect(){
  const w = document.documentElement.clientWidth;
  const errors=[], inputs=[];
  if (document.documentElement.scrollWidth > w + 1) errors.push('page +'+(document.documentElement.scrollWidth-w)+'px');
  const label = el=>el.tagName+' '+(el.id||el.className||el.textContent.trim().slice(0,14));
  for(const el of document.querySelectorAll('a,button,select,summary,td,th,output,.tc-copy,.combo,.notice,.option-sheet,.field-options,.sheet-dialog,.guide-console,.guide-intro,.receipt,.number-controls,.footer-inner,.response-code,.request-code,input,.panel-actions,.status,.ts-title')){
    if(!el.checkVisibility()||el.closest('[hidden]')||el.classList.contains('skip'))continue;
    const r=el.getBoundingClientRect();
    if(r.width<3) continue;
    if (r.right>w+2||r.left<-2) errors.push('offscreen '+label(el)+' '+r.left.toFixed(1)+' '+r.right.toFixed(1));
    if (el instanceof HTMLInputElement && el.scrollWidth > el.clientWidth+2 && el.value) {
      inputs.push(label(el)+' '+el.scrollWidth+' needs '+el.clientWidth);
    } else if (el.scrollWidth > el.clientWidth+3 && el.clientWidth>2 && el.tagName!=='INPUT') errors.push('clipped '+label(el)+' '+el.scrollWidth+' > '+el.clientWidth);
  }
  const title = document.querySelector('.chapter-heading');
  const front=document.querySelector('.td-card[data-hit]');
  if (front?.checkVisibility() && w<701){
    const overlap=title.getBoundingClientRect().bottom-front.getBoundingClientRect().top;
    if(overlap>0) errors.push('illustration over heading by '+overlap);
  }
  return {errors:[...new Set(errors)],inputs};
}
try {
  await browser.ready;
  const tab=await openTab(browser);
  await tab.call('Page.enable');
  await tab.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  const capture = async (page,font,width,kind)=>{
    total++;
    const result=await tab.evaluate(inspect);
    if(result.errors.length) findings.push({page,font,width,kind,errors:result.errors});
    if(result.inputs.length) inputs.push({page,font,width,kind,inputs:result.inputs});
  };
  const click = selector=>tab.evaluate(s=>document.querySelector(s)?.click(),selector);
  for(const page of ['index','quickstart','usage']){
    const url=pathToFileURL('site/'+page+'.html').href;
    await tab.call('Page.navigate',{url});
    const deadline=Date.now()+35_000;
    while(Date.now()<deadline){
      await pause(60);
      if (await tab.evaluate(url=>location.href===url&&document.readyState==='complete'&&Boolean(window.RillUI),url).catch(()=>false)) break;
    }
    if (Date.now()>=deadline) throw Error('The layout page did not load: '+page);
    await tab.evaluate(async()=>{await document.fonts.ready;});
    const sizes=[320,340,360,374,375,380,389,390,393,410,430,431,480,500,540,580,600,640,660,661,672,700,701,750,768,800,801,820,840,841,890,900,959,999,1024,1050,1051,1099,1100,1120,1199,1280,1440,1536,1728,1920];
    for(const font of [16,20,32]){
      await tab.call('Page.setFontSizes',{fontSizes:{standard:font,fixed:Math.round(13*font/16)}});
      for(const width of (font===16?sizes:[320,375,390,430,500,600,700,768,801,850,960,1024,1280,1440])){
        await tab.call('Emulation.setDeviceMetricsOverride',{width,height:width<=600?775:900,deviceScaleFactor:1,mobile:width<=600});
        await tab.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))));
        if(page==='index')await tab.evaluate(()=>{window.RillUI.state.format='json';window.RillUI.choose('exports');});
        if(page==='usage')await click('[data-count="10000"]');
        if(page==='quickstart')await click('[data-language=js]');
        await capture(page,font,width,'initial');
        if(page==='index') {
          await click('.combo-toggle');
          await capture(page,font,width,'options');
          await click('#option-roles');
          await capture(page,font,width,'roles');
          await click('.null');
          await capture(page,font,width,'inspector');
          await click('#inspect [data-close]');
          await click('#request-tab');await click('[data-language=curl]');
          await capture(page,font,width,'curl');
          await click('#source-tab');await click('[data-source-mode=html]');
          await capture(page,font,width,'source');
        }
        if(page==='quickstart'){
          await click('[data-language=curl]');
          await capture(page,font,width,'curl');
        }
        if (page==='usage'||page==='index'){
          await tab.evaluate(()=>{const input=document.querySelector('#page-count');input.value='999999999999999';input.dispatchEvent(new Event('input'));});
          await capture(page,font,width,'extreme');
          await click('[data-count="10000"]');
          if(page==='index')await tab.evaluate(()=>{const input=document.querySelector('#page-count');input.value='10000';input.dispatchEvent(new Event('input'));});
        }
      }
    }
    await tab.call('Page.setFontSizes',{fontSizes:{standard:16,fixed:13}});
  }
  writeFileSync('checks/layout.json',JSON.stringify({total,findings,inputs},null,2));
  console.log(total+' views, '+findings.length+' layouts with warnings, '+inputs.length+' with longer input values.');
  for(const font of [16,20,32]) for(const page of ['index','quickstart','usage']){
    const rows=findings.filter(r=>r.font===font&&r.page===page);
    console.log(page,font,rows.length,'warnings at',[...new Set(rows.map(r=>r.width))].join(','),[...new Set(rows.map(r=>r.errors.join(', ')))].slice(0,3));
  }
  console.log('Default type, initial screen input fit:',inputs.filter(r=>r.kind==='initial'&&r.font===16).slice(0,20));
  if(findings.length) process.exitCode=1;
  await tab.close();
} finally { await browser.close(); }
