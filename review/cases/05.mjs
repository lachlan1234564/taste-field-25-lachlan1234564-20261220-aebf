import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {results} from '../browser.mjs'
import pathmod from 'node:path'
export const selectable='#code'
async function demo(){
 const api=spawn(process.execPath,[pathmod.join(results,'sites','05','assets','rill-demo.js')],{stdio:['ignore','pipe','pipe'],env:{PATH:process.env.PATH}})
 try{
  const ready=await Promise.race([once(api.stdout,'data').then(([data])=>String(data)),once(api,'exit').then(()=>''),new Promise(r=>setTimeout(()=>r(''),5500))])
  if(!ready.includes('127.0.0.1:8787'))throw Error('Loopback fixture did not start')
  const resp=await fetch('http://127.0.0.1:8787/v1/convert',{method:'POST',body:JSON.stringify({url:'https://help.example.org/roles',format:'markdown'}),headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(3000)})
  const reply=await resp.text()
  return {status:resp.status,credit:resp.headers.get('X-Rill-Credits'),heading:reply.split('\n')[0]}
 } finally {if(api.exitCode===null){api.kill('SIGTERM');await once(api,'exit').catch(()=>{})}}
}
export async function test({p,c,expect,log,mark,press,record,burst,back,settle,text,check,path}){
 const el=s=>p.locator(s).first(),click=async s=>{await el(s).click();await settle(350)}
 await c.context.grantPermissions(['clipboard-read','clipboard-write'],{origin:new URL(c.base).origin})
 await click('#run');await settle(500)
 const exported=await text('#code')
 expect(exported.includes('Export your workspace')&&exported.includes('2026-05-12'),'Convert exports to JSON',exported.slice(0,310))
 await click('#choose-url');await click('#option-roles');await click('#run');await settle(450)
 const roles=await text('#code')
 expect(roles.includes('Account roles')&&roles.includes('null'),'Change to Roles and see missing fields',roles.slice(0,350))
 await burst('Open the inspector from the null JSON field',()=>el('.inspect-value').click())
 const detail=await text('#inspector')
 expect(detail.includes('no meta description'),'Explain the missing description',detail.slice(0,350))
 await mark('Missing-field inspector')
 await p.keyboard.press('Escape');await settle()
 log('Escape returns focus to the missing field',await p.evaluate(()=>document.activeElement.className))
 await click('.controls .format-toggle label:nth-of-type(2)')
 await press(el('#run'));await settle(500)
 const md=await text('#code');expect(md.includes('# Account roles'),'Render Markdown for Roles',md.slice(0,140))
 check.changedChoice={from:'Export your workspace · JSON',to:'Account roles · Markdown'}
 await click('#request-tab')
 const curl=await text('#code')
 await click('#editor [data-copy="request"]')
 const copied=await p.evaluate(async command=>(await navigator.clipboard.readText()).trim()===command.trim(),curl)
 const normalized=curl.replace(/\\\s+/g,' ').replace(/\s+/g,' ').trim()
 const valid=normalized===`curl -sS -X POST http://127.0.0.1:8787/v1/convert -H 'Content-Type: application/json' -d '{"url":"https://help.example.org/roles","format":"markdown"}'`
 expect(copied&&valid,'Copy exact loopback cURL command',{copied,valid,request:curl})
 const response=await demo()
 expect(response.status===200&&response.credit==='1'&&response.heading==='# Account roles','Send equivalent request to included loopback fixture',response)
 await el('a[href*="quickstart.html"]:visible').click();await record('inside',850)
 expect(path().includes('quickstart.html')&&(await text('main')).includes('127.0.0.1'),'Read developer quickstart',path())
 await back(/index\.html/)
 await click('a[href*="usage.html"]:visible');await mark('Usage')
 for(const [number,sum] of [['500','$0.00'],['501','$0.002'],['10000','$19.00']]){
  await el('#pages').fill(number);await el('#pages').press('Tab');await settle(420)
  const total=await text('#total')
  expect(total===sum,'Price for '+number+' successful pages',total)
 }
}
