'use strict';
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const { pathToFileURL }=require('node:url');
const assert=require('node:assert/strict');
const launch=require('../studio/browser.cjs');
const root=path.resolve(__dirname,'../site');
const work=path.resolve(__dirname,'../.taste-skill/checks');
fs.mkdirSync(work,{recursive:true});
const folder='/demo/short-clips/';
async function run(callback) {
  const {staticHandler}=await import('../.agents/skills/design-taste-frontend/scripts/lib/serve.mjs');
  const local=staticHandler(root);
  const server=http.createServer((req,res)=>{
    if(!req.url.startsWith(folder)){res.writeHead(404);return res.end();}
    req.url='/'+req.url.slice(folder.length);
    local(req,res);
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const origin='http://127.0.0.1:'+server.address().port, base=origin+folder;
  const browser=await launch();
  async function make(width=1440,height=900,file=false,touch=width<600,extra={}) {
    const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,acceptDownloads:true,locale:'en-US',colorScheme:'light',...extra});
    const errors=[];
    await context.route('**/*',route=>{
      const url=route.request().url();
      if(url.startsWith(base)||url.startsWith('blob:')||url.startsWith('data:')||url.startsWith(pathToFileURL(root).href))return route.continue();
      errors.push('Off-site request '+url);
      return route.abort();
    });
    const page=await context.newPage();
    page.setDefaultTimeout(5500);
    page.on('pageerror',e=>{errors.push(e.message);console.log('Script error',e.message);});
    page.on('console',msg=>{if(msg.type()==='error'&&!msg.text().includes('Failed to load resource'))errors.push(msg.text());});
    page.on('response',r=>{if(r.status()>=400 && !r.url().endsWith('favicon.ico'))errors.push(r.status()+' '+r.url());});
    const goto=async (rel='index.html')=>page.goto((file?pathToFileURL(root+'/').href:base)+rel);
    const shot=async name=>{await page.evaluate(()=>document.fonts.ready);await page.screenshot({animations:"disabled",path:path.join(work,name+'.png')});};
    const act=async sel=>{
      const l=typeof sel==='string'?page.locator(sel):sel;
      return touch?l.tap():l.click();
    };
    const wait=async id=>page.waitForFunction(id=>window.Passage?.player?.project?.id && (!id||Passage.player.project.id===id),id||null);
    const fit=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'page wider than '+width);
    const close=async()=>{await context.close();assert.deepEqual(errors,[]);};
    return {context,page,goto,shot,act,wait,fit,close,errors};
  }
  try{ await callback({make,origin,base,work}); }
  finally {await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
}
async function verifyFile(page,trigger,filename) {
  const result=page.waitForEvent('download');
  await trigger();
  const item=await result;
  if(filename)assert.equal(item.suggestedFilename(),filename);
  const failure=await item.failure();
  assert.equal(failure,null,'download failed');
  const text=fs.readFileSync(await item.path(),'utf8');
  assert(text.startsWith('WEBVTT\n\n'),'Missing WebVTT signature');
  assert.equal(text,await page.locator('#code').textContent(),'Preview and download differ');
  const parsed=await page.evaluate(async text=>{
    const source=URL.createObjectURL(new Blob([text],{type:'text/vtt;charset=utf-8'}));
    const video=document.createElement('video'),track=document.createElement('track');
    document.body.append(video);
    track.kind='captions';track.srclang='en';track.src=source;
    const wait=new Promise((resolve,reject)=>{
      track.onload=resolve;
      track.onerror=()=>reject(new Error('WebVTT parser rejected the file.'));
      setTimeout(()=>reject(new Error('WebVTT took too long to load.')),3000);
    });
    video.append(track);track.track.mode='hidden';await wait;
    const result=Array.from(track.track.cues,c=>({id:c.id,text:c.getCueAsHTML().textContent,start:Math.round(c.startTime*1000),end:Math.round(c.endTime*1000)}));
    video.remove();URL.revokeObjectURL(source);
    return result;
  },text);
  return {text,parsed};
}
module.exports={run,work,verifyFile};
