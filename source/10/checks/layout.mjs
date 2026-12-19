import {session} from './session.mjs';
import {writeFileSync} from 'node:fs';
const cases=[[1920,1080],[1600,1050],[1440,900],[1366,768],[1280,720],[1152,700],[1080,810],[1024,768],[955,698],[888,802],[851,630],[850,1080],[768,1024],[700,820],[610,800],[500,780],[430,932],[390,844],[375,667],[360,692],[320,568],[320,670],[844,390],[915,412]];
const output=[];
const screens=process.argv.slice(2).map(Number);
const wanted=(w)=>!screens.length||screens.includes(w);
await session(async open=>{
  const tab=await open();
  try {
    await tab.go();
    for(const [width,height] of cases) {
      if(!wanted(width))continue;
      const code=width+'x'+height;
      const issues=[];
      await tab.resize(width,height);
      await tab.run(()=>{
        // Start each viewport from a fresh queue.
        sessionStorage.removeItem(Spindle.store.key);
        history.replaceState(null,'',location.href);
      });
      await tab.go();
      await tab.settle();
      const basic=await tab.run(()=>{
        const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
        const r=sel=>$(sel).getBoundingClientRect();
        const sel=['.title-line','.queue-toolbar','.queue-summary','.main-nav','.topbar','.search-line','.tabs','.queue-list'];
        const problems=sel.filter(s=>$(s).scrollWidth>$(s).clientWidth+1);
        const top=Math.round(r('.queue-list').height);
        if(document.documentElement.scrollWidth>innerWidth) problems.push('wide page');
        if(top<120)problems.push('short list '+top+'px');
        if(r('.map-pane').width&&r('.card-tools').width>r('.inspect-body').width*.51)problems.push('wide tools');
        if(r('.quick-assign').right>r('#pick-SP-1049 .km').left+3)problems.push('link intersects');
        if($$('.tabs button').some(e=>e.scrollWidth>e.clientWidth+1))problems.push('status width');
        if(r('.title-line').height>48)problems.push('tall title');
        if(r('.search-line').bottom>r('.tabs').top+5)problems.push('search overlap');
        if(r('.main-nav').right>innerWidth)problems.push('long nav');
        return problems;
      });
      if(basic.length)issues.push(...basic);
      if(process.env.CAPTURE&&screens.length)await tab.shot('audit-'+code+'-queue');
      const count=await tab.run(()=>document.querySelectorAll('.delivery').length);
      for(let idx=0;idx<count;idx++) {
        await tab.run(i=>{
          const button=document.querySelector('.preview-open [data-action="next"]')||document.querySelectorAll('.delivery-select')[i];
          button.click();
        },idx);
        await tab.settle();
        if(process.env.CAPTURE&&screens.length&&(idx<2||process.env.ALL))await tab.shot('audit-'+code+'-'+idx);
        const problems=await tab.run(()=>{
          const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
          const r=sel=>$(sel).getBoundingClientRect();
          const overlaps=(a,b)=>a.top<b.bottom-1 && a.bottom>b.top+1 && a.left<b.right-1 && a.right>b.left+1;
          const out=[];
          for(const s of ['.map-pane','.inspect-head','.inspect-body','.inspector','.card-tools','.rider-block','.stops']){
            if($(s).scrollWidth>$(s).clientWidth+2)out.push('wide '+s);
          }
          if(Math.min(r('.city').height,r('.inspector').left>=r('.city').right-2?Infinity:r('.inspector').top-r('.city').top)<192)out.push('map short');
          if(r('.card-tools .button').bottom>innerHeight+2)out.push('below');
          const controls=['.map-tools','.recenter','.layer'].map(r);
          const pt=$$('.point:not(.other)');
          const map=r('.city');
          const rects=[];
          for(const m of pt){
            const q=m.classList[1],box=m.getBoundingClientRect();
            if(m.hidden) {out.push(q+' hidden');continue}
            if(box.top<map.top||box.top>map.bottom||box.left<map.left||box.right>map.right+1) out.push(q+' outside');
            if(overlaps(box,r('.inspector')))out.push(q+' card');
            if(controls.some(c=>overlaps(c,box)))out.push(q+' control');
            if(rects.some(r=>overlaps(r,box)))out.push(q+' pin collision');
            const hit=document.elementFromPoint(box.left+box.width/2,box.top+box.height/2);
            if(!m.contains(hit))out.push(q+' untappable');
            const tag=m.querySelector('.eta-tag:not([hidden])');
            if(tag&&rects.some(r=>overlaps(r,tag.getBoundingClientRect())))out.push(q+' tag collision');
            rects.push(box);
          }
          return out;
        });
        if(problems.length)issues.push(idx+': '+problems.join(', '));
      }
      output.push([code,issues]);
      console.log(code,issues.length?issues.join(' | '):'OK');
    }
  } finally {await tab.finish()}
});
writeFileSync('.taste-skill/events/audit.json',JSON.stringify(output,null,2));

if(output.some(([,problems])=>problems.length)) process.exitCode=1;
