import {readFile} from 'node:fs/promises'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {results} from '../browser.mjs'
export const selectable='#output'
export async function test({p,c,expect,mark,press,record,burst,back,settle,text,check,path}){
 const el=s=>p.locator(s).first(),click=async(s,ms=450)=>{await el(s).click();await settle(ms)}
 const content=s=>el(s).textContent()
 const example=async id=>await readFile(results+'/source/25/inputs/'+id+'.html','utf8')
 const raw=await example('roles'),exportsSource=await example('exports')
 await c.context.grantPermissions(['clipboard-read','clipboard-write'],{origin:new URL(c.base).origin})
 const copied=async(selector,expected)=>{
  await click(selector)
  return await p.evaluate(async value=>await navigator.clipboard.readText()===value,expected)
 }
 await click('#run',780)
 const first=JSON.parse(await content('#output'))
 expect(first.title==='Export your workspace'&&first.updated_at==='2026-05-12'&&exportsSource.includes(first.updated_at)&&first.description&&exportsSource.includes(first.description),'Export date and description agree with the supplied source',{title:first.title,date:first.updated_at,description:first.description})
 await click('#show-samples');await click('#option-roles')
 await press(el('#run'),'Enter');await settle(480)
 const roles=JSON.parse(await content('#output'))
 expect(roles.title==='Account roles'&&roles.description===null&&roles.updated_at===null&&(await text('#run-credit'))==='1 credit','Both absent JSON fields remain present with null values for one credit',{title:roles.title,description:roles.description,date:roles.updated_at})
 const inspect=el('#output [title="Inspect missing updated_at"]')
 await inspect.scrollIntoViewIfNeeded()
 await burst('Follow the missing update date to its explanation',()=>inspect.click(),740)
 const details=await text('#fields details[open]')
 expect(details.includes('no time element'),'Field inspector explains the null timestamp',details.slice(0,300))
 await click('#fields details[open] .trace-field')
 const html=await content('#source-html code')
 expect(html===raw&&!/<time[\s>]|<meta[^>]*name=["']description/i.test(html),'Source display matches the original undated HTML byte for byte',{matched:html===raw,characters:html.length})
 await click('.source-note button')
 expect(await p.evaluate(()=>document.activeElement.closest('details')?.dataset.field==='updated_at'),'Source return restores the selected field')
 await click('#tab-response')
 const previous=await content('#output')
 await el('#source-url').fill('https://sample.invalid/unsupported')
 await click('#run',710)
 expect((await text('#run-credit'))==='0 credits'&&(await content('#output'))===previous&&await el('[data-copy=request]').isDisabled(),'Unsupported input retains previous output and uses no credits',await text('#run-credit'))
 await click('.run-error [data-sample=roles]')
 await click('.format-select label:has([value=markdown])')
 const md=(await content('#output')).trim()
 expect(md.startsWith('# Account roles')&&md.includes('## Change a role'),'Switch to Markdown',md.slice(0,155))
 await click('#tab-request')
 const command=await content('#request [data-command]')
 const expected='Rill.convert({\n  url: "https://help.example.org/roles",\n  format: "markdown"\n});'
 const match=command===expected&&await copied('[data-copy=request]',expected)
 const actual=await p.evaluate(()=>window.Rill.convert({url:'https://help.example.org/roles',format:'markdown'}))
 expect(match&&actual===md,'The copied browser request is the displayed local call and reproduces the Markdown',{match,outputMatches:actual===md})
 await click('a[href*="quickstart.html"]:visible')
 await record('inside',750)
 expect(path().includes('quickstart.html')&&await el('#quick-page').inputValue()==='roles','Quickstart carries the Roles choice',path())
 await click('#quick-run',730)
 expect((await content('#quick-payload')).trim()===md,'Running the browser example returns identical Markdown')
 await click('#close-answer');await click('#lang-curl')
 const endpoint=new URL('api/roles.md',c.base).href
 const curl=await content('#guide-command')
 const ok=await copied('[data-copy=quick]',curl)
 expect(ok&&curl.replace(/\\\n/g,'').replace(/\s+/g,' ').trim()==='curl --fail --silent --show-error "'+endpoint+'"','The copied cURL example targets the exact loopback response',{copied:ok,path:new URL(endpoint).pathname})
 const {stdout}=await promisify(execFile)('curl',['--disable','--noproxy','*','--max-time','5','--fail','--silent','--show-error',endpoint])
 expect(stdout.trim()===md,'Local cURL returns the same full Markdown',{characters:md.length,exactAfterTrim:true})
 await back(/index\.html/)
 await click('a[href*="usage.html"]:visible');await mark('Usage and pricing')
 for(const [n,cost,paid] of [[500,'$0.00','0'],[501,'$0.002','1'],[10000,'$19.00','9,500']]){
  if(n===501)await click('.add')
  else await click('.presets [data-volume="'+n+'"]')
  const seen={cost:await text('#total-cost'),paid:await text('#paid-pages')}
  expect(seen.cost===cost&&seen.paid===paid,'Monthly usage at '+n+' successful pages',seen)
 }
 check.changedChoice={from:'Exports JSON',to:'Roles Markdown',volumes:[500,501,10000]}
}
