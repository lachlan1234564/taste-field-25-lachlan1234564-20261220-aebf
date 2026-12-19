import {setup,sizes,admin,results,root,urlpath,metrics,scroll,settle,interactive,delay} from './browser.mjs'
import path from 'node:path'
import os from 'node:os'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { createHash } from 'node:crypto'
const id=process.argv[2],quick=process.argv.includes('--trial'),onlyPhone=process.argv.includes('--phone'),onlyDesktop=process.argv.includes('--desktop')
if(!/^\d{2}$/.test(id))throw Error('ID required')
const scenario=await import(pathToFileURL(path.join(admin,'cases',id+'.mjs')))
const app=await setup(id)
const folder=fs.mkdtempSync(path.join(os.tmpdir(),'taste-replay-'+id+'-'))
console.log('New local evidence directory',folder)
fs.mkdirSync(folder,{recursive:true})
const report={id,browser:'Chrome '+app.browser.version(),method:'Fresh temporary profile and new context for each viewport and motion preference. Subdirectory HTTP. Only local GET and HEAD requests allowed. Inputs use fictitious data.',date:new Date().toISOString(),views:{},interaction:null,checks:[],exceptions:[]}
const out=()=>fs.writeFileSync(path.join(folder,'checks.json'),JSON.stringify(report,null,2)+'\n')
const normalise=s=>String(s).replaceAll(app.base,'./').replaceAll(new URL(app.base).origin,'').replace(/\u001b\[[\d;]*m/g,'').replaceAll(root,'[work area]').replace(/\/Users\/[^/\n]+\/[^\n ]*/g,'[local path]').slice(0,520)
const shot=async(p,name,record=true)=>{
 if(quick)return
 const file=path.join(folder,name+'.jpg')
 const buffer=await p.screenshot({type:'jpeg',quality:91,path:file,fullPage:false,scale:'css',timeout:9000})
 if(record){const m=await metrics(p);report.views[name]={path:name+'.jpg',...m,sha256:createHash('sha256').update(buffer).digest('hex')}}
}
async function keyCheck(page){
 const tab=[]
 for(let n=0;n<4;n++){
  await page.keyboard.press('Tab')
  tab.push(await page.evaluate(()=>{const e=document.activeElement,r=e.getBoundingClientRect(),s=getComputedStyle(e);return {tag:e.tagName.toLowerCase(),name:(e.getAttribute('aria-label')||e.innerText||e.name||e.title||e.id||'').trim().replace(/\s+/g,' ').slice(0,60),focusVisible:e.matches(':focus-visible'),inView:r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight,outline:s.outlineStyle+' '+s.outlineWidth}}))
 }
 await page.keyboard.press('Shift+Tab')
 return {tab,reverse:await page.evaluate(()=>{const e=document.activeElement;return (e.getAttribute('aria-label')||e.innerText||e.name||e.title||e.id||'').trim().replace(/\s+/g,' ').slice(0,60)})}
}
async function runSize(size){
 const phone=size.width===390
 const c=await app.fresh(size),p=c.page
 const check={width:size.width,height:size.height,task:'untested',events:[],pages:[],reduced:[],problems:c.problems,failed:[]}
 report.checks.push(check)
 const mark=async label=>{const m=await metrics(p);check.pages.push({label,...m});return m}
 const log=(action,evidence)=>{check.events.push({action,evidence,url:urlpath(p.url())});console.log(id,size.width,action,typeof evidence==='string'?evidence.slice(0,220):evidence)}
 const expect=(cond,label,evidence)=>{log(label,evidence??Boolean(cond));if(!cond){check.failed.push(label);throw Error('Check failed: '+label)}}
 const record=async (name,ms=450)=>{
  await settle(p,ms)
  if(name==='inside'&&!phone)await shot(p,name)
  if(name==='middle'||name==='end'){
   if(phone&&name==='middle')await shot(p,'phone')
   else if(!phone)await shot(p,name)
  }
  return mark(name)
 }
 const burst=async(label,action,ms=650)=>{
  if(!phone&&!quick){
   await settle(p,160)
   await shot(p,'interaction-1',false)
   const from=urlpath(p.url())
   await action();await shot(p,'interaction-2',false)
   await settle(p,ms);await shot(p,'interaction-3',false)
   report.interaction={label,from,to:urlpath(p.url()),frames:['interaction-1.jpg','interaction-2.jpg','interaction-3.jpg'],sequence:'Immediately before input, after the action, then after the view settles.'}
  }else{await action();await settle(p,quick?180:ms)}
  log(label,urlpath(p.url()))
 }
 const press=async (locator,key='Enter')=>{
  await locator.focus();assert(await locator.evaluate(e=>e===document.activeElement))
  const href=await locator.evaluate(e=>e.tagName==='A'?e.href:null)
  await p.keyboard.press(key)
  if(href&&key==='Enter')await p.waitForURL(href,{timeout:2500,waitUntil:'domcontentloaded'}).catch(()=>{})
  await delay(160);await settle(p,300)
  check.keyboardAction={key,after:urlpath(p.url())}
 }
 const back=async (test)=>{
  const before=urlpath(p.url());await p.goBack({waitUntil:'domcontentloaded',timeout:5500}).catch(()=>{});await settle(p,500)
  const after=urlpath(p.url()),ok=typeof test==='function'?await test(after):test instanceof RegExp?test.test(after):before!==after
  check.back={before,after,ok};log('Browser Back',check.back)
  if(!ok)check.failed.push('Browser Back did not restore the expected page or state')
  return ok
 }
 const text=async(locator='body')=>await (typeof locator==='string'?p.locator(locator):locator).innerText({timeout:3500})
 const common={p,page:p,c,phone,expect,log,mark,press,record,burst,back,settle:(ms=350)=>settle(p,ms),text,delay,go:c.go,check,controls:()=>interactive(p),scroll:async x=>scroll(p,x),path:()=>urlpath(p.url())}
 try{
  await c.go('index.html',quick?350:1100)
  const first=await mark('home')
  if(!phone)await shot(p,'home')
  if(scenario.fixedShell&&first.maxScroll===1){
   check.fixedWorkflow=true
   check.captureNote='The fixed dashboard has one pixel of document scroll. The gallery shows workflow states. Additional scroll-* files retain the literal scroll positions.'
  }
  if(!quick){
   await p.evaluate(async()=>{const max=document.documentElement.scrollHeight-innerHeight;for(let y=0;y<max;y+=Math.max(300,Math.floor(innerHeight*.8))){window.scrollTo({top:y,behavior:'instant'});await new Promise(r=>setTimeout(r,55))}})
   await scroll(p,1,620)
   if(!phone&&first.maxScroll>0)await shot(p,check.fixedWorkflow?'scroll-end':'end')
   await scroll(p,.5,850)
   if(first.maxScroll>0)await shot(p,(check.fixedWorkflow?'scroll-':'')+(phone?'phone':'middle'))
   await mark('halfway')
   await scroll(p,0,450)
   check.reverseScroll={from:'end via middle',backAtTop:await p.evaluate(()=>scrollY<2)}
  }
  if(first.maxScroll===0){check.noVerticalScroll=true}
  if(scenario.selectable){
   const target=p.locator(scenario.selectable).first()
   if(await target.count())check.selectableText=await target.evaluate(e=>{const r=document.createRange(),s=getSelection();r.selectNodeContents(e);s.removeAllRanges();s.addRange(r);const len=s.toString().length;s.removeAllRanges();return {characters:len,userSelect:getComputedStyle(e).userSelect}})
  }
  await scenario.test(common)
  await mark('task result')
  check.task='passed'
 }catch(e){check.task='failed or incomplete';check.failed.push(normalise(e.message));console.error('Failed',size.width,normalise(e.message))
   await p.screenshot({path:path.join(folder,id+'-'+size.width+'-debug.jpg'),type:'jpeg',quality:80}).catch(()=>{})
   if(quick)console.log('At',urlpath(p.url()),(await text().catch(()=>'' )).slice(-1300),(await interactive(p).catch(()=>[])).slice(-12))
 }
 await c.close()
 if(quick)return
 const k=await app.fresh(size,true),kp=k.page
 check.reducedProblems=k.problems
 try{
  const urls=[...new Set([app.base+'index.html',...check.pages.filter(o=>o.url&&!['halfway','home'].includes(o.label)).map(o=>new URL(o.url,app.base).href)])]
  const visited=new Set()
  for(const url of urls){
   let key=new URL(url).pathname
   if(visited.has(key))continue;visited.add(key)
   await k.go(url,450)
   const m=await metrics(kp)
   if(visited.size===1)check.keyboard=await keyCheck(kp)
   await scroll(kp,.5,250);const mid=await metrics(kp);await scroll(kp,0,200)
   check.reduced.push({url:m.url,viewport:m.viewport,deviceScaleFactor:m.scale,enabled:m.reducedMotion,overflowX:m.overflowX,midpointOverflowX:mid.overflowX,activeAnimationsAtRest:mid.activeAnimations,scrollReturned:await kp.evaluate(()=>scrollY<2),brokenImages:m.brokenImages})
  }
 }catch(e){check.failed.push('Reduced motion / keyboard visit: '+normalise(e.message))}
 await k.close()
}
try{
 for(const size of sizes){
  if((onlyPhone&&size.width!==390)||(onlyDesktop&&size.width===390))continue
  await runSize(size)
  if(!quick)out()
 }
 if(!quick){
  for(const check of report.checks){
   if(check.noVerticalScroll)report.exceptions.push('No home scroll at '+check.width+'px. Workflow states are used where supplied.')
   if(!check.back)check.failed.push('Browser back was not verified.')
   if(!check.keyboardAction)check.failed.push('Only keyboard traversal recorded; no separate keyboard activation.')
   if(!check.changedChoice)check.failed.push('No changed choice marked.')
   if(check.pages.some(o=>o.overflowX>0))report.exceptions.push('Horizontal overflow at '+check.width+'px.')
  }
  for(const key of ['home','middle','end','inside','phone'])if(!report.views[key])report.exceptions.push('Missing '+key+' view.')
  if(!report.interaction)report.exceptions.push('Missing interaction capture.')
  out()
 }
 console.log('RESULT',id,report.checks.map(q=>[q.width,q.task,q.failed,Array.from(new Set(q.pages.map(m=>m.url))),q.problems]),report.exceptions)
}finally{await app.close()}
process.exit(report.checks.some(x=>x.task!=='passed' || x.failed.length>0)?1:0)
