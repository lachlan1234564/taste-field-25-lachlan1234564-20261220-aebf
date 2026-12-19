// Reproducible, local-only end-to-end checks. No test dependencies beyond the
// supplied skill's Chrome helper and Node 22+. All browser profiles are temporary.
import assert from "node:assert/strict";
import http from "node:http";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { mkdirSync, writeFileSync, readFileSync, readdirSync, existsSync } from "node:fs";
import { setTimeout as wait } from "node:timers/promises";
import { startChrome, openTab } from "../.agents/skills/design-taste-frontend/scripts/lib/browser.mjs";
import { staticHandler, listenLocal } from "../.agents/skills/design-taste-frontend/scripts/lib/serve.mjs";
import "../site/js/catalogue.js";

const output = ".taste-skill/tests";
mkdirSync(output,{recursive:true});
const folder = "/market/oria/";
const handle = staticHandler("site");
const server = http.createServer((req,res) => {
  if (!req.url.startsWith(folder)) {res.writeHead(404); res.end(); return;}
  req.url = req.url.slice(folder.length - 1);
  handle(req,res);
});
const port = await listenLocal(server, 0);
const served = "http://127.0.0.1:" + port + folder;
const fileRoot = pathToFileURL(resolve("site") + "/").href;
const browser = startChrome({base: ".taste-skill/chrome",args:["--disable-background-networking"]});
let failures = 0;
const scenarios = [
  ["desktop",1440,900], ["phone",390,844], ["small",320,720],
  ["file",1024,768], ["blocked",375,812]
];
function amounts() {
  const catalogue=globalThis.Oria;
  assert.deepEqual([0,1,59,60,61].map(price=>catalogue.deliveryFor(price)),[0,5,5,0,0]);
  for(let a=0;a<=10;a++) for(let b=0;b<=10;b++) {
    const subtotal=a*24+b*29;
    const fee=subtotal>0&&subtotal<60?5:0;
    assert.deepEqual(catalogue.totals({biancolilla:a,"tonda-iblea":b}),
      {count:a+b,subtotal,fee,total:subtotal+fee});
  }
  console.log("PASS 121 bag combinations, empty bag and €60 shipping boundary");
}
function links() {
  for (const path of readdirSync("site",{recursive:true})) {
    if (!/\.(html|css)$/.test(path)) continue;
    const contents = readFileSync("site/" + path,"utf8");
    const refs = [...contents.matchAll(/(?:\b(?:src|href)="|url\(["']?)([^"')]+)[\)"']/g)].map(m=>m[1]);
    for (const srcset of contents.matchAll(/srcset="([^"]+)"/g)) {
      srcset[1].split(",").forEach(item=>refs.push(item.trim().split(" ")[0]));
    }
    for(const ref of refs) {
      if(ref.startsWith("data:")) continue;
      assert(!ref.startsWith("/") && !ref.includes("://"),"Not a relative reference " + ref);
      const target = new URL(ref,new URL(path,fileRoot));
      assert(target.href.startsWith(fileRoot) && existsSync(target),"Missing local reference " + path + " to " + ref);
      if(target.hash) {
        assert(readFileSync(target,"utf8").includes('id="'+target.hash.slice(1)+'"'),"Missing target " + ref);
      }
    }
  }
  console.log("PASS local links, image variants, scripts, style sheets and anchors");
}
async function exercise([name,width,height]) {
  const dir = name === "file" ? fileRoot : served;
  const context = await browser.call("Target.createBrowserContext");
  const tab = await openTab(browser,context.browserContextId);
  const mobile = width < 600;
  const {call,evaluate:run} = tab;
  const errors = [];
  const off = browser.on(({method,params,sessionId})=>{
    if(sessionId!==tab.sessionId) return;
    if(method==="Runtime.exceptionThrown") errors.push(params.exceptionDetails.exception?.description || params.exceptionDetails.text);
    if(method==="Network.responseReceived"&&params.response.status >= 400) errors.push(params.response.url + " " + params.response.status);
    if(method==="Network.requestWillBeSent") {
      const {url,method:verb}=params.request;
      if (!(url.startsWith(dir)||url.startsWith("data:")) || verb!=="GET") errors.push("Unexpected request " + verb + " " + url);
    }
  });
  async function until(fn,parameter,description) {
    const end = Date.now()+6500;
    let value, error;
    do {
      try {value=await run(fn,parameter); if (value) return value;}
      catch(e) {error=e;}
      await wait(45);
    } while(Date.now()<end);
    throw new Error("Timeout waiting for " + description + (error ? " (" + error + ")" : "") + ". " + JSON.stringify(errors));
  }
  async function loaded(page) {
    await until(p=>location.pathname.endsWith(p)&&document.readyState==="complete",page,page);
    await run(()=>document.fonts.ready.then(()=>true));
    await wait(80);
    const metrics=await run(()=>[innerWidth,document.documentElement.scrollWidth]);
    assert.equal(metrics[0],metrics[1],"page is wider than viewport at " + page);
  }
  async function back(page) {
    const {currentIndex,entries} = await call("Page.getNavigationHistory");
    await call("Page.navigateToHistoryEntry",{entryId:entries[currentIndex-1].id});
    await loaded(page);
    await wait(260);
  }
  async function navigate(page) {await call("Page.navigate",{url:dir+page}); await loaded(page);}
  async function shot(label) {
    await wait(300);
    const {data} = await call("Page.captureScreenshot",{format:"png"});
    writeFileSync(output+"/"+name+"-"+label+".png",Buffer.from(data,"base64"));
  }
  async function tap(selector,page) {
    const p = await run(async s => {
      const node = document.querySelector(s);
      if (!node?.getClientRects().length || node.disabled) return {error:"missing or disabled"};
      let box = node.getBoundingClientRect();
      if (box.bottom > innerHeight-2 || box.top < 74 && !node.closest("nav,dialog,.notice")) {
        node.scrollIntoView({block:"center",behavior:"instant"});
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
        box = node.getBoundingClientRect();
      }
      const x=box.x+box.width/2,y=box.y+box.height/2;
      const hit=document.elementFromPoint(x,y);
      if (!node.contains(hit)) return {error:"covered by " + hit?.outerHTML.slice(0,130),x,y};
      return {x,y};
    }, selector);
    assert(!p.error,selector+" "+p.error);
    if (mobile) {
      await call("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[p]});
      await call("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    } else {
      await call("Input.dispatchMouseEvent",{type:"mouseMoved",...p});
      await call("Input.dispatchMouseEvent",{type:"mousePressed",button:"left",clickCount:1,...p});
      await call("Input.dispatchMouseEvent",{type:"mouseReleased",button:"left",clickCount:1,...p});
    }
    if(page) await loaded(page); else await wait(85);
  }
  async function key(code,number) {
    const event={key:code,code,windowsVirtualKeyCode:number,nativeVirtualKeyCode:number};
    await call("Input.dispatchKeyEvent",{type:"keyDown",...event,text:code==="Enter"?"\r":""});
    await call("Input.dispatchKeyEvent",{type:"keyUp",...event});
    await wait(60);
  }
  async function checkNames(view) {
    if(name!=="desktop" && name!=="phone") return;
    const {nodes}=await call("Accessibility.getFullAXTree");
    const controls=nodes.filter(n=>!n.ignored && ["button","link","spinbutton","DisclosureTriangle","dialog"].includes(n.role.value));
    assert(controls.length>0,"No controls on "+view);
    for(const n of controls) assert(n.name?.value.trim(),"Unnamed "+n.role.value+" on "+view);
    if(view==="order review") assert(controls.some(n=>n.role.value==="dialog" && n.name.value==="Your order"));
    if(view==="home") assert.equal(controls.filter(n=>n.role.value==="spinbutton").length,2);
  }
  async function swipeTo(index) {
    const {x,y,dx}=await run(i=>{
      const r=document.querySelector(".photos").getBoundingClientRect();
      return {x:r.left+r.width*(i ? .77 : .23),y:r.top+r.height*.4,dx:r.width*(i ? -.54 : .54)};
    },index);
    for(let step=0;step<=6;step++) {
      await call("Input.dispatchTouchEvent",{
        type:step?"touchMove":"touchStart",touchPoints:[{x:x+dx*step/6,y}]
      });
      await wait(18);
    }
    await call("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    await until(i=>!document.querySelector('[data-view="'+i+'"]').hidden,index,"swipe to photo "+index);
  }
  const contents = selector=>run(sel=>document.querySelector(sel)?.textContent.trim(),selector);
  const see = async (selector,expected)=>assert.equal(await contents(selector),String(expected),selector);
  const visible = async selector=>assert(await run(sel=>!!document.querySelector(sel)?.getClientRects().length,selector),"Expected visible " + selector);
  const confirm = async (n,subtotal,fee,total)=>{
    await see(".shop-nav [data-bag-count]",n);
    await see(".summary [data-subtotal]","€"+subtotal);
    await see(".summary [data-delivery]",fee===0?"Free":"€"+fee);
    await see(".summary [data-total]","€"+total);
  };
  const row = id=>'[data-row="'+id+'"]';
  const a="biancolilla",b="tonda-iblea";
  const more=' [data-step="1"]', less=' [data-step="-1"]';
  async function type(id,value) {
    const input=row(id)+" input";
    await run(s=>{const i=document.querySelector(s);i.focus({preventScroll:true});i.select();},input);
    await call("Input.insertText",{text:String(value)});
    await key("Enter",13);
    return run(s=>document.querySelector(s).value,input);
  }
  try {
    await call("Page.enable");await call("Runtime.enable");await call("Network.enable");
    await call("Emulation.setDeviceMetricsOverride",{width,height,deviceScaleFactor:1,mobile});
    if(mobile) await call("Emulation.setTouchEmulationEnabled",{enabled:true});
    await call("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:name==="small"?"reduce":"no-preference"},{name:"prefers-color-scheme",value:name==="small"?"dark":"light"}]});
    if(name==="blocked") await call("Page.addScriptToEvaluateOnNewDocument",{source:'for(const k of ["localStorage","sessionStorage"]) Object.defineProperty(window,k,{get(){throw new Error("Storage unavailable")}});'});
    await navigate("index.html");
    await checkNames("home");
    await see(".opening [data-bag-count]",0);
    await tap(".opening .action a");
    await wait(810);
    await visible("#oils .choice-photo");
    assert(await run(()=>Math.abs(document.querySelector("#oils").getBoundingClientRect().top - document.querySelector(".shop-nav").getBoundingClientRect().height)<3),"Anchor covered");
    await tap(".choice.work .text-link",a+".html");
    await checkNames("Biancolilla");
    await see("h1","Biancolilla");
    if(name==="desktop"||name==="phone") {
      const draft=".buy input";
      await run(s=>{const i=document.querySelector(s);i.focus({preventScroll:true});i.select();},draft);
      await call("Input.insertText",{text:"0"});
      await tap(".buy-button");
      await see(".shop-nav [data-bag-count]",0);
      await see("[data-notice-text]","Enter a whole number of bottles, starting at one.");
      await key("Escape",27);
      await run(s=>{const i=document.querySelector(s);i.focus({preventScroll:true});i.select();},draft);
      await call("Input.insertText",{text:"1"});
      await key("Enter",13);
    }
    await tap('[data-photo="1"]');
    await until(()=>!document.querySelector('[data-view="1"]').hidden,null,"serving view");
    await wait(540);
    await shot("serving");
    await tap('[data-photo="0"]');
    await until(()=>!document.querySelector('[data-view="0"]').hidden,null,"studio view");
    if(mobile) {
      await swipeTo(1);
      await swipeTo(0);
      console.log("PASS",name,"gallery swipes in both directions");
    }
    await tap(".buy"+more);
    await see("[data-value]","€48");
    await tap(".buy"+less);
    await tap(".buy-button");
    await see(".shop-nav [data-bag-count]",1);
    await shot("added");
    await tap("[data-dismiss]");
    await tap(".alternative a",b+".html");
    await checkNames("Tonda Iblea");
    await see("h1","Tonda Iblea");
    await see(".shop-nav [data-bag-count]",1);
    await tap(".buy-button");
    await tap("[data-view-bag]","bag.html");
    await confirm(2,53,5,58);
    await checkNames("bag");
    await shot("mixed");
    await tap(row(b)+more);
    await confirm(3,82,0,82);
    await tap(row(a)+more);
    await confirm(4,106,0,106);
    await tap(row(b)+less);
    await confirm(3,77,0,77);
    await shot("free");
    await call("Page.reload",{ignoreCache:true});await wait(250);await loaded("bag.html");
    await confirm(3,77,0,77);
    await tap("[data-review]");
    await visible("dialog[open]");
    await checkNames("order review");
    await see("dialog [data-total]","€77");
    await shot("review");
    await key("Escape",27);
    assert(await run(()=>!document.querySelector("dialog").open),"Review stayed open");
    if(!mobile) assert(await run(()=>document.activeElement.matches("[data-review]")),"Lost return focus");
    assert.equal(await type(a,3),"3");await confirm(4,101,0,101);
    assert.equal(await type(a,0),"3");await confirm(4,101,0,101);
    assert.equal(await type(a,1.5),"3");await confirm(4,101,0,101);
    assert.equal(await type(a,1),"1");await confirm(2,53,5,58);
    await tap('[data-remove="biancolilla"]');
    await confirm(1,29,5,34);
    await tap("[data-undo]");await confirm(2,53,5,58);
    await tap('[data-remove="biancolilla"]');
    await tap('[data-dismiss]');
    await tap(row(b)+more);
    await confirm(2,58,5,63);
    await tap(row(b)+more); await confirm(3,87,0,87);
    await tap('[data-remove="tonda-iblea"]');
    await visible("[data-empty]");
    await checkNames("empty bag");
    await see(".shop-nav [data-bag-count]",0);
    await tap("[data-undo]");await confirm(3,87,0,87);
    await tap('[data-remove="tonda-iblea"]');
    await tap("[data-dismiss]");
    await tap("[data-empty] a","index.html");
    await wait(580);
    await tap('[data-add="both"]');
    await tap("[data-view-bag]","bag.html");
    await confirm(2,53,5,58);
    await tap(".bag-grid > .compare-link","index.html");
    await wait(650);
    await tap(".choice.work [data-add]");
    await see(".shop-nav [data-bag-count]",3);
    await tap('[data-view-bag]',"bag.html");
    await confirm(3,77,0,77);
    // Exercise real browser history with an edit on a different page.
    await tap(row(b)+more);
    if (name !== "blocked") {
      await back("index.html");
      await see(".shop-nav [data-bag-count]",4);
      await see("[data-bag-cost]","4 bottles · €106 including delivery");
      await tap("[data-inline-bag]","bag.html");
      await confirm(4,106,0,106);
    }
    if(name==="desktop" || name==="phone") {
      await navigate("index.html");
      await tap(".second-bottle","tonda-iblea.html");
      await back("index.html");
      await tap(".front-bottle","biancolilla.html");
      await back("index.html");
      // Abruptly change dishes as images decode. Only the last choice should win.
      await run(()=>{
        const buttons=document.querySelectorAll("[data-dish]");
        for(const n of [0,1,0,1,0]) buttons[n].click();
      });
      await until(()=>document.querySelector('[data-dish="0"]').ariaPressed==="true",null,"latest dish");
      await tap("#dish-0 a","biancolilla.html");
      await back("index.html");
      await until(()=>document.querySelector('[data-dish="0"]').ariaPressed==="true",null,"restored dish");
      // Changing one's mind about quantities on the detail page should
      // follow the shopper back to the comparison without adding a bottle.
      await tap(".choice.work"+more);
      await tap(".choice.work .text-link","biancolilla.html");
      await see("[data-value]","€48");
      await tap(".buy"+more);
      await back("index.html");
      await see(".choice.work [data-value]","€72");
      await see(".shop-nav [data-bag-count]",4);
      await run(()=>{
        const button=document.querySelector(".choice.work .buy-button");
        button.scrollIntoView({block:"center",behavior:"instant"});
        button.focus({preventScroll:true});
      });
      await key("Enter",13);
      assert(await run(()=>document.activeElement.matches("[data-view-bag]")),"Keyboard bag action missing");
      await key("Escape",27);
      assert(await run(()=>document.activeElement.matches(".choice.work .buy-button")),"Lost focus after quantity change");
      await see(".shop-nav [data-bag-count]",7);
      await see("[data-bag-cost]","7 bottles · €178 including delivery");
      await tap("[data-inline-bag]","bag.html");
      await confirm(7,178,0,178);
      await tap("[data-review]");
      await tap("dialog .ts-button");
      assert(await run(()=>!document.querySelector("dialog").open),"Review stayed open on return");
      await navigate("index.html");
      // Simulate an unreadable image locally. Its dish, caption and shopping
      // destination must all stay on the previous choice, then recover together.
      await run(()=>{
        const img=document.querySelector("#dish-0 img");
        img.decode=()=>Promise.reject(new Error("Test image unavailable"));
        document.querySelector('[data-dish="0"]').click();
      });
      await visible("#dish-1 a");
      await see("#dish-1 a","Shop Tonda Iblea · €29");
      await run(()=>{
        delete document.querySelector("#dish-0 img").decode;
        document.querySelector('[data-dish="0"]').click();
      });
      await until(()=>!document.querySelector("#dish-0").hidden,null,"recovered selection");
      console.log("PASS", name, "both bottle links, rapid switches, return focus, draft and back navigation");
    }
    if(name==="desktop") {
      const second=await openTab(browser,context.browserContextId);
      try {
        await second.call("Page.enable");
        const load=new Promise(resolve=>{
          const stop=browser.on(e=>{
            if(e.sessionId===second.sessionId&&e.method==="Page.loadEventFired") {stop();resolve();}
          });
        });
        await second.call("Page.navigate",{url:dir+"bag.html"});
        await load;
        assert.equal(await second.evaluate(()=>document.querySelector(".summary [data-total]").textContent),"€178");
        await second.evaluate(()=>document.querySelector('[data-row="tonda-iblea"] [data-step="1"]').click());
        await until(()=>document.querySelector(".shop-nav [data-bag-count]").textContent==="8",null,"other tab updated");
        await see("[data-bag-cost]","8 bottles · €207 including delivery");
        console.log("PASS desktop live bag update across two tabs");
      } finally {await second.close();}
    }
    assert.deepEqual(errors,[]);
    console.log("PASS",name,width+"×"+height,"bottle photos, quantities, bag, reload, delivery, review, invalid input, remove, undo, empty, add both, continue shopping");
  } catch (error) {
    failures++;
    console.error("FAIL",name,error.message,errors);
    await shot("failure").catch(()=>{});
  } finally {
    off();
    await tab.close();
    await browser.call("Target.disposeBrowserContext",context);
  }
}
try {
  amounts();
  links();
  await browser.ready;
  const selected = scenarios.filter(([name])=>!process.argv[2]||process.argv.slice(2).includes(name));
  assert(selected.length,"Choose a defined scenario.");
  for(let i=0; i<selected.length; i+=2) await Promise.all(selected.slice(i,i+2).map(exercise));
} finally {
  await browser.close();
  server.closeAllConnections();
  server.close();
}
if(failures) process.exitCode=1;
