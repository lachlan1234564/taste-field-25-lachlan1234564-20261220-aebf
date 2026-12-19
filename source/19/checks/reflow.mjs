// Load each page straight from disk. Test with all six sets saved so the
// count, stage badges, selected states and both overlap messages are present.
import assert from 'node:assert/strict';
import { setTimeout as wait } from 'node:timers/promises';
import { startChrome,openTab } from '../.agents/skills/design-taste-frontend/scripts/lib/browser.mjs';
import { shows } from '../source/festival.mjs';

const widths = [320,360,375,380,381,390,413,430,490,560,580,625,660,700,701,
  720,755,756,768,790,791,810,811,850,851,880,900,901,920,921,960,961,990,
  1000,1001,1024,1080,1120,1180,1250,1280,1366,1440,1920];
const sizes = [16,20,24,32];
const states = ['index','lineup','timetable','stages','empty','evening','edit', ...shows.map(s=>s.id)];
const browser = startChrome({args:['--mute-audio']});
let measurements=0;
const issues=[];
try {
  await browser.ready;
  const { browserContextId } = await browser.call('Target.createBrowserContext');
  for(const state of states) {
    const {call,evaluate,close}=await openTab(browser,browserContextId);
    const page=({stages:'timetable',edit:'evening',empty:'evening'})[state]||state;
    const url=new URL('../site/'+page+'.html?sets='+(state==='empty'?0:63),import.meta.url).href;
    await call('Page.enable');
    await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    await call('Page.navigate',{url});
    for(let retries=0;retries<=100;retries++) {
      const ready=await evaluate(url=>location.href===url && document.readyState==='complete',url).catch(()=>false);
      if(ready) break;
      if (retries===100) throw Error('Could not open '+state);
      await wait(50);
    }
    const images=await evaluate(async which=>{
      if(which==='edit') document.querySelector('[data-has-plan] [data-edit]').click();
      if(which==='stages') document.querySelector('[data-view=stage]').click();
      const imgs=Array.from(document.images).filter(i=>i.hasAttribute('src'));
      imgs.forEach(img=>img.loading='eager');
      await document.fonts.ready;
      await Promise.all(imgs.map(i=>i.decode()));
      return imgs.every(i=>i.naturalWidth>0);
    },state);
    assert(images,'Could not decode an image on '+state);
    for(const standard of sizes) {
      await call('Page.setFontSizes',{fontSizes:{standard,fixed:Math.floor(standard*.81)}});
      for(const width of widths) {
        await call('Emulation.setDeviceMetricsOverride',{width,height:860,deviceScaleFactor:1,mobile:false});
        const problems=await evaluate(()=>{
          const selectors=['.header-row','.set-row','.timeline-head','.block','.stage-sets','.edit-dock','.mix-play',
            '.profile-actions','.stage-filter','.gallery-head','.footer-row','.closing-copy','.evening-head',
            '.practical','.artist-way','.mini-plan','.filter-row','.empty-actions'];
          const clipped=new Set();
          if(document.documentElement.scrollWidth>innerWidth+1) clipped.add('page');
          for (const el of document.querySelectorAll(selectors.map(s=>s+' *').join(','))) {
            const r=el.getBoundingClientRect();
            if(r.width>1 && (r.right>innerWidth+1 || r.left<-1) && !el.closest('svg')) clipped.add(el.tagName+'.'+el.className);
          }
          for (const el of document.querySelectorAll('.block')) {
            const box=el.getBoundingClientRect();
            const b=el.querySelector('button').getBoundingClientRect();
            const s=el.querySelector('.time').getBoundingClientRect();
            if(s.right>box.right+1 || (s.right>b.left+1 && s.bottom>b.top+1 && s.left<b.right-1 && s.top<b.bottom-1)) clipped.add('set time / bookmark');
          }
          return Array.from(clipped);
        });
        measurements++;
        if (problems.length) issues.push({state,standard,width,problems});
      }
    }
    console.log('Measured',state);
    await close();
  }
  assert.equal(issues.length,0,'Layout issues '+JSON.stringify(issues.slice(0,8)));
  console.log('Passed',measurements,'measurements across',widths.length,'widths,',sizes.length,'font settings and',states.length,'pages and states. All images decoded.');
} finally {
  await browser.close();
}
