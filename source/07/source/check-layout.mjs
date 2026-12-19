// Check for overflow and intersecting text or controls on all four pages.
import {startChrome,openTab,CPU_GL} from '../.agents/skills/design-taste-frontend/scripts/lib/browser.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
import {setTimeout as delay} from 'node:timers/promises';
const browser = startChrome({args:[...CPU_GL,'--disable-background-networking','--disable-extensions']});
const table = [];
const report = new URL('../.taste-skill/oria/sweep.json',import.meta.url);
await mkdir(new URL('.',report),{recursive:true});
try {
 await browser.ready;
 const tab=await openTab(browser);
 await tab.call('Network.enable');
 await tab.call('Network.setBlockedURLs',{urls:['http://*','https://*']});
 for(const name of ['index','biancolilla','tonda-iblea','bag']){
   await tab.call('Page.navigate',{url:new URL('../site/'+name+'.html?oils=2.3',import.meta.url).href});
   for(let n=0;n<100;n++){
     if (await tab.evaluate(name=>document.readyState==='complete'&&location.pathname.endsWith('/'+name+'.html'),name)) break;
     await delay(50);
   }
   if(!await tab.evaluate(name=>!!document.querySelector('main') && location.pathname.endsWith('/'+name+'.html'),name)) throw Error('Could not open '+name);
   await tab.evaluate(async()=>{
     await document.fonts.ready;
     if(document.querySelector('.filled')?.hidden)throw Error('Expected a populated bag');
     document.documentElement.style.scrollBehavior='auto';
     await Promise.allSettled(Array.from(document.images).map(i=>{i.loading='eager';return i.decode()}));
   });
   for(const size of [16,20,32]){
     await tab.call('Page.setFontSizes',{fontSizes:{standard:size,fixed:Math.round(13*size/16)}});
     for(const [width,height] of [[280,653],[320,568],[320,720],[359,669],[360,740],[370,780],[375,667],[375,812],[390,844],[412,915],[430,932],[480,829],[510,852],[568,320],[600,904],[640,360],[678,750],[700,904],[740,1100],[760,1000],[761,1024],[768,1024],[770,360],[810,1080],[820,1180],[821,1180],[850,1100],[880,768],[881,768],[930,768],[959,768],[960,768],[961,768],[990,900],[999,760],[1000,760],[1001,760],[1024,768],[1060,820],[1061,820],[1090,820],[1091,820],[1152,768],[1221,784],[1280,800],[1366,768],[1440,900],[1536,864],[1680,900],[1920,1080],[2100,980]]){
       await tab.call('Emulation.setDeviceMetricsOverride',{width,height,mobile:width<601,deviceScaleFactor:1});
       await tab.call('Emulation.setTouchEmulationEnabled',{enabled:width<601});
       const info=await tab.evaluate(async()=>{
         await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
         const rect=e=>e.getBoundingClientRect();
         const visible=e=>e.getClientRects().length&&!e.closest('[inert]')&&e.checkVisibility({visibilityProperty:true});
         const clipped=[];
         const conflicts=[];
         const primary=Array.from(document.querySelectorAll('h1,h2,h3,nav a,nav button,.line-total,.line-info p,.line-controls button,.grand-total,.specification,.choice-actions a,.choice-actions button,.hero-oil,.opening .ts-button,.delivery-link,.purchase .add,.stepper,.price,.summary .demo-note,.bottle')).filter(visible);
         for(const el of primary){
           const b=rect(el);
           const name=e=>e.tagName+'.'+Array.from(e.classList).join('.')+':'+e.textContent.trim().slice(0,12);
           if(b.left<-.1 || b.right>innerWidth+.1 || (!el.matches(".bottle") && el.scrollWidth>el.clientWidth+1))clipped.push([name(el),b.left,b.right,el.scrollWidth-el.clientWidth]);
           for(const other of primary){
             if(el.contains(other)||other.contains(el)||primary.indexOf(el)<primary.indexOf(other))continue;
             const c=rect(other);
             if(Math.min(c.bottom,b.bottom)-Math.max(c.top,b.top)>1.1&&Math.min(c.right,b.right)-Math.max(c.left,b.left)>1.1)conflicts.push([name(el),name(other)]);
           }
         }
         if(document.querySelector('.opening .still')){
           const artwork = rect(document.querySelector('.opening .still'));
           const back = rect(document.querySelector('.still .lemon'));
           if (back.right > artwork.right - (back.bottom-artwork.top)/artwork.height*artwork.width*.2) conflicts.push('bottle-clipped');
         }
         return {overflow:document.documentElement.scrollWidth-innerWidth,clipped,conflicts,hero:document.querySelector('.opening')?.offsetHeight};
       });
       const data={name,width,height,font:size,...info};
       if(info.overflow>0 || info.clipped.length || info.conflicts.length) {
         process.exitCode=1;
         console.error(JSON.stringify(data));
       }
       table.push(data);
     }
   }
 }
}finally{
 await writeFile(report,JSON.stringify(table));
 console.log('Checked',table.length,'layouts');
 await browser.close();
}
