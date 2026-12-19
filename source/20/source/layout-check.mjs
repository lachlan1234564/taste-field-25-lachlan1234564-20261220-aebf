/* Responsive layout and accessible-name checks. Run with Node 22+ from
   the project root. Pass --shots to save any failing view for inspection. */
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {setTimeout as wait} from 'node:timers/promises';
import {startChrome,openTab,CPU_GL} from '../.agents/skills/design-taste-frontend/scripts/lib/browser.mjs';
const browser=startChrome({args:[...CPU_GL,'--disable-background-networking','--disable-component-update','--disable-sync','--disable-default-apps']});
await browser.ready;
const sizes=['320x568','360x640','390x844','430x932','500x650','568x320','667x375','740x940','760x900','768x1024','812x375','853x985','861x960','990x768','1024x768','1180x820','1280x720','1366x768','1440x900','1920x1080'];
const names=['button','link','radio','textbox','switch','image','img','slider'];
const mode=process.argv.includes('--shots');
if(mode)fs.mkdirSync('.work/checks',{recursive:true});
const pages=['index','configure','fitting-guide'];
let count=0,errors=0;
try{
 for(const page of pages){
  const {evaluate,call,close}=await openTab(browser);
  await call('Page.enable');await call('Runtime.enable');await call('Accessibility.enable');
  await call('Page.navigate',{url:pathToFileURL(path.resolve('site/'+page+'.html')).href});
  let loaded=false;
  for(let i=0; i<150; i++){
    if(await evaluate(name=>location.pathname.endsWith('/'+name+'.html')&&document.readyState==='complete',page).catch(()=>false)){
      loaded=true;
      break;
    }
    await wait(100);
  }
  if(!loaded) throw Error('Page load failed for '+page);
  await evaluate(async()=>{await document.fonts.ready;document.documentElement.style.scrollBehavior="auto"});
  const metrics=async (spec)=>{
    const [width,height]=spec.split('x').map(Number);
    await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
    await wait(48);
    return {width,height};
  };
  for(const style of [16,20,32]) {
    await call('Page.setFontSizes',{fontSizes:{standard:style,fixed:Math.round(13*style/16)}});
    for(const size of sizes) {
      const {width,height}=await metrics(size);
      const data=await evaluate(()=>{
        const one=s=>document.querySelector(s),width=document.documentElement.clientWidth;
        const issues=[];
        if (document.documentElement.scrollWidth>width+2)issues.push('overflow +'+(document.documentElement.scrollWidth-width));
        for(const node of document.querySelectorAll('label,a,button,.hero h1,.config-summary,.total-row,h1,h2,legend,p,.current-finish')) {
          const rect=node.getBoundingClientRect();
          if(rect.width<4||node.closest('.skip,dialog:not([open]),[hidden]')||node.closest('.visually-hidden'))continue;
          if(rect.right>width+2||rect.left<-6) issues.push('outside '+node.textContent.trim().replace(/\s+/g,' ').slice(0,22));
          if(node.scrollWidth>node.clientWidth+4&&node.clientWidth>2)issues.push('oversize '+node.textContent.trim().replace(/\s+/g,' ').slice(0,22));
        }
        const overlaps=(a,b)=>{
          let x=one(a)?.getBoundingClientRect(),y=one(b)?.getBoundingClientRect();
          if(x?.width&&y?.width&&x.right>y.left+1&&x.left<y.right-1&&x.bottom>y.top+1&&x.top<y.bottom-1)issues.push('overlap '+a+' '+b)
        };
        overlaps('.site-header .brand','.main-nav');
        overlaps('.site-header .brand','.utilities');
        overlaps('.main-nav','.utilities');
        overlaps('.hero h1','.site-header');
        overlaps('.hero .primary','.explore');
        overlaps('.hero .primary','.light-switch');
        overlaps('.hero .current-finish','.light-switch');
        overlaps('.config-mount legend','.fit-link');
        overlaps('.config-mount .options','.fit-link');
        overlaps('.thumbs','.gallery-navigation .icon-button');
        return [...new Set(issues)];
      });
      count++;
      if(data.length) {
        console.log(page,size,style,data.join(' | '));errors++;
        if(mode) {
          const {data}=await call('Page.captureScreenshot',{format:'jpeg',quality:90,captureBeyondViewport:false});
          fs.writeFileSync('.work/checks/'+page+'-reflow-'+size+'-'+style+'.jpg',Buffer.from(data,'base64'));
        }
      }
      if(style===16&&[1440,390].includes(width)) {
        const {nodes}=await call('Accessibility.getFullAXTree');
        const controls=nodes.filter(n=>!n.ignored&&names.includes(n.role.value));
        const missing=controls.filter(n=>!n.name?.value);
        if(missing.length || !controls.length)errors++;
        console.log(page,width,controls.length,'controls and images, unnamed',missing.map(n=>n.role.value));
      }
    }
  }
  await close();
 }
 console.log('sampled',count,'layouts,',errors,'to review');
 if(errors)process.exitCode=1;
}finally{await browser.close()}
