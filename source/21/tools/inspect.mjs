// Offline view checks, with Chrome from the supplied local design skill.
// Arguments are a file, width, height, output name, scroll position or selector,
// then optional CSS for trying a crop without changing the actual storefront.
import { startChrome, openTab } from "../.agents/skills/design-taste-frontend/scripts/lib/browser.mjs";
import { resolve } from "node:path";
import { mkdirSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { setTimeout as wait } from "node:timers/promises";
const [path = "site/index.html", w = 1440, h = 900, name = "inspect", anchor = "0", css = ""] = process.argv.slice(2);
const page = path.split("#")[0];
const url = pathToFileURL(resolve(page)).href + path.slice(page.length);
const width = Number(w), height = Number(h);
const browser = startChrome({base: ".taste-skill/chrome", args: ["--disable-background-networking"]});
mkdirSync(".taste-skill/tests",{recursive:true});
try {
  await browser.ready;
  const tab = await openTab(browser);
  await tab.call("Page.enable");
  await tab.call("Runtime.enable");
  await tab.call("Network.enable");
  await tab.call("Network.setBlockedURLs", {urls: ["http://*", "https://*"]});
  browser.on(e => {
    if(e.method==="Runtime.exceptionThrown") console.error(e.params.exceptionDetails.exception?.description);
  });
  await tab.call("Emulation.setDeviceMetricsOverride", {width, height, deviceScaleFactor:1, mobile:width<=580});
  const load = new Promise(resolve => {const off = browser.on(e=>{if(e.method==="Page.loadEventFired"&&e.sessionId===tab.sessionId){off();resolve();}});});
  await tab.call("Page.navigate", {url});
  await load;
  await tab.evaluate(async ({anchor,css})=>{
    await document.fonts?.ready;
    if(css) {
      const s = document.createElement("style");
      s.textContent=css;
      document.documentElement.append(s);
    }
    if (anchor === "full") document.querySelectorAll("img").forEach(i=>i.loading="eager");
    else if (Number.isFinite(Number(anchor))) scrollTo({top:+anchor,behavior:"instant"});
    else document.querySelector(anchor)?.scrollIntoView({behavior:"instant"});
    await Promise.allSettled([...document.querySelectorAll("img")].filter(i=>i.offsetWidth && (i.getBoundingClientRect().top<innerHeight || anchor==="full")).map(i=>i.decode()));
  },{anchor,css});
  await wait(550);
  const metrics = await tab.evaluate(()=>({w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight,y:window.scrollY}));
  const image = await tab.call("Page.captureScreenshot", {format:"png", ...(anchor==="full"? {captureBeyondViewport:true, clip:{x:0,y:0,width,height:metrics.h,scale:1}}:{})});
  const output=".taste-skill/tests/"+name+".png";
  writeFileSync(output, Buffer.from(image.data,"base64"));
  console.log(output,metrics);
  await tab.close();
} finally {await browser.close();}
