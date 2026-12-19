// Probe the completed layouts at viewport boundaries, landscape sizes and
// enlarged default type, including a filled bag and its modal.
import {startChrome, openTab} from "../.agents/skills/design-taste-frontend/scripts/lib/browser.mjs";
import {serveFolder} from "../.agents/skills/design-taste-frontend/scripts/lib/serve.mjs";
import {writeFileSync,mkdirSync} from "node:fs";
import {setTimeout as wait} from "node:timers/promises";
const sizes=[
 [320,568],[320,720],[360,800],[375,667],[390,844],[414,896],[430,932],[540,720],
 [568,320],[667,375],[719,960],[720,980],[721,971],[740,990],[760,1080],
 [761,960],[768,1024],[820,1180],[844,390],[912,1368],[965,720],[966,724],
 [1024,768],[1024,1366],[1100,780],[1140,806],[1141,728],[1280,720],[1366,768],
 [1440,900],[1536,864],[1600,900],[1920,1080],[2560,1080]
];
const larger=[[320,720],[375,812],[390,844],[414,896],[640,800],[768,1024],[1024,768],[1280,850],[1440,900]];
const outlet=".taste-skill/tests/layout";
mkdirSync(outlet,{recursive:true});
const server=await serveFolder("site",{from:0});
const browser=startChrome({base:".taste-skill/chrome",args:["--disable-background-networking"]});
const report=[];
async function sample(tab,page,size,font) {
  const [width,height]=size;
  await tab.call("Emulation.setDeviceMetricsOverride",{width,height,mobile:width<=580,deviceScaleFactor:1});
  await tab.call("Page.setFontSizes",{fontSizes:{standard:font,fixed:Math.round(13*font/16)}});
  const result=await tab.evaluate(async ()=>{
    await document.fonts.ready;
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    const issues=[];
    const rect=el=>el.getBoundingClientRect();
    const root=document.documentElement;
    const width=innerWidth;
    const label=el=>(el.id?"#"+el.id:el.tagName+"."+el.className).slice(0,45);
    if (root.scrollWidth>width+1) issues.push("Page exceeds viewport by "+(root.scrollWidth-width));
    for(const el of document.querySelectorAll('a,button,h1,h2,h3,summary,.facts,.buy,.bag-row,.stepper,.context,.row-controls,.compare-link,.tp-choose,.bag-link,dd')) {
      if(!el.offsetWidth||el.closest("[hidden],.sr-only")||el.classList.contains("skip")) continue;
      const b=rect(el);
      if(b.right>width+2 || b.left<-2) issues.push(label(el)+" offscreen "+Math.round(b.left)+"…"+Math.round(b.right));
      else if(el.scrollWidth>el.clientWidth+3 && el.clientWidth>0 && !el.matches(".choice-photo,.sunlit a,.brand")) issues.push(label(el)+" contents overflow "+(el.scrollWidth-el.clientWidth));
    }
    const header = document.querySelector(".opening");
    if (header) {
      const work=rect(header.querySelector(".work")),photo=rect(header.querySelector(".sunlit"));
      const yellow=rect(header.querySelector(".second-bottle")),blue=rect(header.querySelector(".front-bottle"));
      if(photo.right < work.right-2 || photo.left > work.left+2) issues.push("Photo ends inside mask");
      for(const [name,b] of [["yellow",yellow],["blue",blue]]) {
        for(const [x,y] of [[.21,.39],[.81,.39],[.2,.76],[.8,.76],[.36,.04],[.65,.04]]) {
          let point=[b.x+x*b.width,b.y+y*b.height];
          if(point[1]>innerHeight-1) continue;
          const el=document.elementFromPoint(...point);
          if(!el?.closest(".sunlit a")){issues.push(name+" clipped at "+x+","+y);break;}
        }
      }
      const h1=header.querySelector("h1");
      const h=rect(h1),style=getComputedStyle(h1);
      if(h.height>2.2*parseFloat(style.lineHeight)) issues.push("Headline exceeds two lines");
    }
    return [...new Set(issues)];
  });
  report.push({page,width,height,font,result});
  const screens=process.argv.includes("--screens");
  if (screens && (result.length||[320,820,1024,1440].includes(width))) {
    const {data}=await tab.call("Page.captureScreenshot",{format:"jpeg",quality:86});
    writeFileSync(outlet+"/"+page+"-"+width+"x"+height+"-"+font+".jpg",Buffer.from(data,"base64"));
  }
}
try{
  await browser.ready;
  const tab=await openTab(browser);
  await tab.call("Page.enable");
  await tab.call("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:"reduce"}]});
  const onPage=async page=>{
    const load=new Promise(resolve=>{const remove=browser.on(e=>{if(e.sessionId===tab.sessionId&&e.method==="Page.loadEventFired"){remove();resolve();}});});
    await tab.call("Page.navigate",{url:server.url("site/"+page+".html")});
    await load;await wait(50);
  };
  for(const page of ["index","biancolilla","tonda-iblea","bag","review"]){
    if(page!=="review") await onPage(page);
    else await tab.evaluate(()=>document.querySelector("[data-review]").click());
    const mark=report.length;
    for(const font of [16,20,32]) for(const size of font===16?sizes:larger) await sample(tab,page,size,font);
    const batch=report.slice(mark);
    const failed=batch.filter(t=>t.result.length);
    console.log(page, "checked",batch.length,"review",failed.length);
    for (const t of failed) console.log(t.width+"x"+t.height+"@"+t.font,t.result.join(", "));
    if(page==="index") await tab.evaluate(()=>document.querySelector('[data-add="both"]').click());
  }
  await tab.close();
} finally {
  await browser.close(); await server.close();
}
writeFileSync(outlet+"/results.json",JSON.stringify(report,null,2));
if(report.some(r=>r.result.length)) process.exitCode=1;
