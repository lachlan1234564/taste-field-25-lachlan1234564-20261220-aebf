/* Run from the project directory with Node 22+ and a local Chrome/Edge.
   Only the site directory is served, under a temporary loopback subfolder.
   The test clipboard is private. No real user clipboard or files are changed. */
import assert from 'node:assert/strict'
import {readFileSync, existsSync} from 'node:fs'
import {resolve,dirname} from 'node:path'
import {pathToFileURL, fileURLToPath} from 'node:url'
import {createRequire} from 'node:module'
import {createServer} from 'node:http'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {setTimeout as wait} from 'node:timers/promises'
import {startChrome,openTab,CPU_GL} from '../.agents/skills/design-taste-frontend/scripts/lib/browser.mjs'
import {staticHandler,listenLocal} from '../.agents/skills/design-taste-frontend/scripts/lib/serve.mjs'

const exec=promisify(execFile)
const cwd=resolve(dirname(fileURLToPath(import.meta.url)),'..')
const site=resolve(cwd,'site')
const read = file=>readFileSync(resolve(site,file),'utf8')
const app=createRequire(import.meta.url)('../site/rill.js')
const check=assert.ok
const addresses=['exports','roles'].map(key=>'https://help.example.org/'+key)
assert.deepEqual(app.pages.map(page=>page.url),addresses)
for (const [i,page] of app.pages.entries()) {
  assert.equal(page.html,readFileSync(resolve(cwd,'inputs',page.id+'.html'),'utf8'))
  const url=page.url
  const data=app.convert({url,format:'json'})
  const md=app.convert({url,format:'markdown'})
  assert.deepEqual(JSON.parse(read('api/'+page.id+'.json')),data)
  assert.equal(read('api/'+page.id+'.md'),md+'\n')
  assert.equal(data.title, i===0?'Export your workspace':'Account roles')
  assert.equal(data.description,i===0?'Download a copy of your workspace as CSV or JSON.':null)
  assert.equal(data.updated_at,i===0?'2026-05-12':null)
  assert.equal(data.url,url)
  assert.equal(data.links[0].url,addresses[1-i])
  check(md.startsWith('# '+page.title+'\n\n'))
  check(md.includes(']('+addresses[1-i]+')'))
  check(md.includes(i===0?'3. Select Create export.':'- Members create and edit projects.'))
  // Every visible word of the supplied body survives in both formats.
  const plain=page.html.split('<main>')[1].split('</main>')[0].replace(/<[^>]*>/g,'').trim().replace(/\s+/g,' ')
  const strip = s=>s.replace(/^#{1,2} |^(- |\d+\. )/gm,'').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').trim().replace(/\s+/g,' ')
  assert.equal(strip(md),plain)
  assert.equal(strip(data.title+'\n'+data.text),plain)
}
assert.throws(()=>app.convert({url:'https://example.invalid',format:'json'}),RangeError)
assert.throws(()=>app.convert({url:addresses[0],format:'html'}),RangeError)
assert.throws(()=>app.convert(),RangeError)
for(const file of ['index','quickstart','usage']) {
  const html=read(file+'.html')
  check(html.includes('<html lang="en">'))
  check(html.includes("connect-src 'none'"))
  for(const [,asset] of html.matchAll(/\b(?:href|src)="([^"]+)"/g)){
    if(asset.startsWith('#')) continue
    check(!asset.startsWith('/')&&!asset.includes('://'),'Nonrelative asset '+asset)
    check(existsSync(resolve(site,asset.split(/[?#]/)[0])),'Missing '+asset)
  }
}
console.log('Two original inputs, four exact responses, complete text, relative URLs, rejection paths: passed.')

const prefix='/examples/support/rill/'
const serve=staticHandler(site)
const server=createServer((req,res)=>{
  if(!req.url.startsWith(prefix)){res.writeHead(404);res.end();return}
  req.url='/'+req.url.slice(prefix.length)
  serve(req,res)
})
const port=await listenLocal(server,0)
const httpBase='http://127.0.0.1:'+port+prefix
const fileBase=pathToFileURL(site+'/').href
const browser=startChrome([...CPU_GL,'--disable-background-networking'])
const errors=[]
try {
  await browser.ready
  const tab=await openTab(browser)
  const {call,evaluate}=tab
  await call('Network.enable')
  await call('Log.enable')
  await call('Runtime.enable')
  await call('Fetch.enable')
  await call('Page.enable')
  await call('Page.addScriptToEvaluateOnNewDocument',{source:
    'window.__copied=null;Object.defineProperty(navigator,"clipboard",{value:{writeText:async text=>window.__copied=text},configurable:true})'})
  const off=browser.on(({sessionId,method,params})=>{
    if(sessionId!==tab.sessionId)return
    if(method==='Fetch.requestPaused'){
      const {url,method:verb}=params.request
      const local=url.startsWith(fileBase)||url.startsWith(httpBase)||url.startsWith('data:')
      if(!local||!['GET','HEAD'].includes(verb))errors.push('Unexpected resource '+verb+' '+url)
      call(local?'Fetch.continueRequest':'Fetch.failRequest',local?{requestId:params.requestId}:{requestId:params.requestId,errorReason:'BlockedByClient'}).catch(()=>{})
    }
    if(method==='Runtime.exceptionThrown')errors.push(params.exceptionDetails.exception?.description||params.exceptionDetails.text)
    if(method==='Log.entryAdded'&&params.entry.level==='error')errors.push(params.entry.text)
    if(method==='Network.responseReceived'&&params.response.status>=400)errors.push(params.response.url+' '+params.response.status)
  })
  const device = async (width,height,reduced=false)=>{
    await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<600})
    await call('Emulation.setEmulatedMedia',{features:[
      {name:'prefers-reduced-motion',value:reduced?'reduce':'no-preference'},
      {name:'prefers-color-scheme',value:reduced?'dark':'light'}
    ]})
  }
  async function ready(expected){
    for(let i=0;i<80;i++){
      if(await evaluate(page=>document.body?.dataset.page===page&&document.readyState==='complete'&&Boolean(window.RillUI),expected).catch(()=>false))break
      await wait(30)
    }
    const info=await evaluate(async()=>{
      await document.fonts.ready
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
      const allIds=Array.from(document.querySelectorAll('[id]'),e=>e.id)
      const links=Array.from(document.querySelectorAll('a[href]'),a=>a.getAttribute('href'))
      return {
        page:document.body?.dataset.page, app:!!window.RillUI, font:document.fonts.check('630 18px "Public Sans"'),
        overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,
        duplicate:allIds.filter((id,i)=>allIds.indexOf(id)!==i),
        broken:links.filter(href=>href.startsWith('#')&&!document.getElementById(href.slice(1))),
        controls:Array.from(document.querySelectorAll('[aria-controls]'),n=>n.getAttribute('aria-controls')).filter(id=>!document.getElementById(id))
      }
    })
    assert.equal(info.page,expected)
    assert.ok(info.app,'The application loaded')
    assert.ok(info.font,'Local Public Sans loaded')
    assert.ok(info.overflow<2,'No horizontal overflow on '+expected)
    assert.deepEqual(info.duplicate,[])
    assert.deepEqual(info.broken,[])
    assert.deepEqual(info.controls,[])
    assert.deepEqual(errors,[])
  }
  const go=async(base,page,params='')=>{
    await call('Page.navigate',{url:base+page+'.html'+params})
    await ready(page)
  }
  const click=selector=>evaluate(s=>document.querySelector(s).click(),selector)
  const focus=selector=>evaluate(s=>document.querySelector(s).focus({preventScroll:true}),selector)
  const text=selector=>evaluate(s=>document.querySelector(s).textContent,selector)
  const press=async(key,code)=>{
    for (const type of ['rawKeyDown','keyUp'])await call('Input.dispatchKeyEvent',{type,key,code:key,windowsVirtualKeyCode:code})
    await wait(30)
  }
  const copied=async selector=>{
    await evaluate(s=>{window.__copied=null;document.querySelector(s).click()},selector)
    const result=await evaluate(()=>window.__copied)
    assert.ok(result,'Copied from '+selector)
    return result
  }
  const loadLink=async (selector,page)=>{
    const url=await evaluate(s=>document.querySelector(s).href,selector)
    check(url.startsWith(httpBase)||url.startsWith(fileBase))
    await click(selector)
    await ready(page)
  }

  for(const [base,width,height] of [[httpBase,1440,900],[httpBase,390,844],[fileBase,320,720]]){
    await device(width,height,width===320)
    await go(base,'index')
    if(width<600){
      assert.ok(await evaluate(()=>!document.querySelector('.ts-fold').hidden))
      await click('.ts-fold')
      assert.ok(await evaluate(()=>!!document.querySelector('[popover]:popover-open')))
      await press('Escape',27)
      check(await evaluate(()=>!document.querySelector('[popover]:popover-open')))
    }
    await focus('#source-url')
    await press('ArrowDown',40)
    await press('ArrowDown',40)
    await press('Enter',13)
    assert.equal(await evaluate(()=>RillUI.current.source.id),'roles')
    await click('#run')
    assert.equal(JSON.parse(await text('#output')).updated_at,null)
    await click('#output [title="Inspect missing updated_at"]')
    assert.equal(await evaluate(()=>document.activeElement.closest('details')?.dataset.field),'updated_at')
    check((await text('#fields [data-field="updated_at"]')).includes('no time element'))
    await click('#fields details[open] .trace-field')
    assert.match(await text('.source-note span'),/no time element/)
    assert.equal(await text('#source-html code'),read('../inputs/roles.html'))
    await click('.source-note button')
    assert.equal(await evaluate(()=>document.activeElement.closest('details')?.dataset.field),'updated_at')
    await click('#fields [data-inspect]')
    assert.equal(await evaluate(()=>RillUI.current.source.id),'exports')
    check((await text('#fields [data-field="description"]')).includes('name="description"'))
    await click('#fields details[open] .trace-field')
    assert.match(await text('#source-html [data-match]'),/name="description"/)
    await click('.source-note button')
    await click('#tab-response')
    await focus('#tab-response')
    await press('ArrowRight',39)
    assert.equal(await evaluate(()=>document.activeElement.id),'tab-request')
    assert.equal(await copied('[data-copy="panel"]'),await text('#request [data-command]'))
    await click('#tab-response')
    const original=await text('#output')
    await evaluate(()=>{
      const el=document.querySelector('#source-url')
      el.value='https://not-a-sample.invalid/anything'
      el.dispatchEvent(new Event('input',{bubbles:true}))
    })
    await click('#run')
    assert.equal(await text('#run-credit'),'0 credits')
    check(await evaluate(()=>document.querySelector('[data-copy="request"]').disabled))
    assert.equal(await text('#output'),original)
    assert.equal(await evaluate(()=>document.querySelector('#source-url').getAttribute('aria-invalid')),'true')
    await click('.run-error [data-sample="roles"]')
    await click('[data-format][value="markdown"]')
    assert.equal(await text('#output'),read('api/roles.md').trimEnd())
    const snippet=await copied('[data-copy="request"]')
    assert.ok(snippet.includes('help.example.org/roles') && snippet.includes('markdown'))
    const result=await call('Runtime.evaluate',{expression:snippet,returnByValue:true})
    assert.equal(result.result.value,read('api/roles.md').trimEnd())
    assert.equal(await copied('[data-copy="panel"]'),read('api/roles.md').trimEnd())
    if(width<600) await click('#tab-source')
    await click('#html-toggle')
    assert.equal(await text('#source-html code'),read('../inputs/roles.html'))
    await click('#html-toggle')
    await click('#source-preview a')
    assert.equal(await evaluate(()=>RillUI.current.source.id),'exports')
    assert.equal(await text('#reply-stamp'),'Updated 12 May 2026')
    assert.ok((await copied('[data-copy="reply"]')).includes('Updated 12 May 2026'))
    assert.ok(await evaluate(()=>!document.querySelector('#meta-explanation').hidden))
    await click('.question-list [data-sample="roles"]')
    const reply=await copied('[data-copy="reply"]')
    assert.ok(reply.endsWith(addresses[1]))
    assert.doesNotMatch(reply,/Updated|2026|null/)
    assert.ok(await evaluate(()=>document.querySelector('#reply-stamp').hidden))
    assert.ok(await evaluate(()=>!document.querySelector('#missing-explanation').hidden))
    await click('#attach-source')
    assert.ok(await evaluate(()=>document.querySelector('#reply-citation').hidden))
    assert.ok(!(await copied('[data-copy="reply"]')).includes('https://'))
    assert.equal(await copied('[data-copy="output"]'),read('api/roles.md').trimEnd())
    assert.equal(await evaluate(()=>document.querySelector('[data-file]').download),'roles.md')
    assert.equal(await evaluate(()=>document.querySelector('[data-file]').getAttribute('href')),'api/roles.md')

    // Resize through the breakpoint in both directions and preserve one source.
    await device(width<600?1024:390,height,true)
    await wait(110)
    assert.equal(await evaluate(()=>document.querySelectorAll('#source-pane').length),1)
    await device(width,height,width===320)
    await wait(110)
    assert.equal(await text('#output'),read('api/roles.md').trimEnd())

    await loadLink('.piece-6 a','quickstart')
    assert.equal(await evaluate(()=>document.querySelector('#quick-page').value),'roles')
    assert.equal(await text('#guide-command'),snippet)
    await click('#quick-run')
    assert.equal(await text('#quick-payload'),read('api/roles.md').trimEnd())
    await click('#close-answer')
    for(const sample of ['exports','roles']){
      await evaluate(value=>{
        const select=document.querySelector('#quick-page')
        select.value=value
        select.dispatchEvent(new Event('change',{bubbles:true}))
      },sample)
      for(const format of ['json','markdown']){
        await click('[data-format][value="'+format+'"]')
        const target='api/'+sample+'.'+(format==='json'?'json':'md')
        await click('#lang-browser')
        const expression=await copied('[data-copy="quick"]')
        const copyResult=await call('Runtime.evaluate',{expression,returnByValue:true})
        const rendered=copyResult.result.value
        assert.equal(format==='json'?JSON.stringify(rendered,null,2):rendered,read(target).trimEnd())
        await click('#lang-node')
        const code=await copied('[data-copy="quick"]')
        const {stdout}=await exec(process.execPath,['-e',code],{cwd:site})
        assert.equal(stdout,read(target))
        await click('#lang-curl')
        const curl=await copied('[data-copy="quick"]')
        if(base===httpBase) {
          const address=curl.match(/"([^"]+)"/)[1]
          assert.equal(address,base+target)
          const {stdout}=await exec('curl',['--fail','--silent','--show-error',address])
          assert.equal(stdout,read(target))
        }else{
          assert.ok(curl.includes('http://127.0.0.1:8000/'+target))
          assert.equal(await evaluate(()=>document.querySelector('#curl-setup').hidden),false)
        }
      }
    }
    await loadLink('.guide-last a[data-route="usage.html"]','usage')
    const prices=[
      ['0','$0.00','0','0'],['1','$0.00','1','0'],['499','$0.00','499','0'],
      ['500','$0.00','500','0'],['501','$0.002','500','1'],['505','$0.01','500','5'],
      ['1,000','$1.00','500','500'],['10000','$19.00','500','9,500'],
      ['1000000','$1,999.00','500','999,500'],
      ['999999999999999','$1,999,999,999,998.998','500','999,999,999,999,499']
    ]
    const volume=n=>evaluate(value=>{
      const input=document.querySelector('#monthly-count')
      input.value=value
      input.dispatchEvent(new Event('input',{bubbles:true}))
      return ['#total-cost','#free-pages','#paid-pages'].map(sel=>document.querySelector(sel).textContent)
    },n)
    for (const [n,...expected] of prices)assert.deepEqual(await volume(n),expected,n)
    for (const bad of ['','-1','1.2','1e6','10,00','abcd','1000000000000000']){
      assert.equal((await volume(bad))[0],'—')
      assert.ok(await evaluate(()=>document.querySelector('#monthly-count').getAttribute('aria-invalid')==='true'))
    }
    await click('.presets [data-volume="500"]')
    await click('.add')
    assert.equal(await text('#total-cost'),'$0.002')
    await click('.subtract')
    assert.equal(await text('#total-cost'),'$0.00')
    await focus('#page-range')
    await press('ArrowRight',39)
    assert.equal(await text('#total-cost'),'$0.002')
    await volume('1524')
    await loadLink('.guide-last [data-route="index.html#playground"]','index')
    assert.equal(await text('#output'),read('api/roles.md').trimEnd())
    assert.equal(await text('#total-cost'),'$2.048')
    assert.equal(await evaluate(()=>document.querySelector('#monthly-count').value),'1,524')
    // Exercise the manual clipboard fallback in an isolated, permission-denied document.
    await evaluate(()=>{
      Object.defineProperty(navigator,'clipboard',{value:undefined,configurable:true})
      document.execCommand=()=>false
    })
    await click('[data-copy="request"]')
    assert.equal(await evaluate(()=>document.querySelector('#copy-dialog[open] textarea')?.value),snippet)
    await press('Escape',27)
    assert.equal(await evaluate(()=>document.querySelector('#copy-dialog').open),false)
    await click('#reset')
    assert.equal(await text('#output'),read('api/exports.json').trimEnd())
    assert.equal(await evaluate(()=>document.querySelector('#attach-source').checked),true)
    console.log((base===httpBase?'Nested HTTP':'Direct file')+' '+width+'px, keyboard, output, nulls, copy, reply, resize, linked guides and exact billing: passed.')
  }
  await call('Emulation.setScriptExecutionDisabled',{value:true})
  for (const page of ['index','quickstart','usage']) {
    await call('Page.navigate',{url:httpBase+page+'.html'})
    await wait(150)
    const {root}=await call('DOM.getDocument')
    const {nodeId}=await call('DOM.querySelector',{nodeId:root.nodeId,selector:'.static-example'})
    check(nodeId>0,'No-script fallback exists on '+page)
    const {model}=await call('DOM.getBoxModel',{nodeId})
    check(model.height>20 && model.width<=320,'No-script fallback fits on '+page)
  }
  console.log('Static alternatives at phone width with page JavaScript off: passed.')
  assert.deepEqual(errors,[])
  off()
  await tab.close()
  console.log('No runtime errors or unexpected network requests.')
} catch (error){
  console.error(errors)
  throw error
} finally {
  await browser.close()
  await new Promise(resolve=>{server.close(resolve);server.closeAllConnections()})
}
