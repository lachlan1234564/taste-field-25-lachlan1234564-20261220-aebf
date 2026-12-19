// End-to-end smoke tests. Run from the project root with Node 22+ and local Chrome.
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { pathToFileURL } from 'node:url'
import { setTimeout as pause } from 'node:timers/promises'
import { startChrome, openTab } from '../.agents/skills/design-taste-frontend/scripts/lib/browser.mjs'
import { staticHandler, listenLocal } from '../.agents/skills/design-taste-frontend/scripts/lib/serve.mjs'
import { localRequests } from '../.agents/skills/design-taste-frontend/scripts/lib/look-task.mjs'

const prefix = '/shops/oria/'
const files = staticHandler('site')
const server = createServer((req,res)=>{
  if (!req.url.startsWith(prefix)) {res.writeHead(404); res.end(); return}
  req.url=req.url.slice(prefix.length-1)
  files(req,res)
})
const port=await listenLocal(server,0)
const shopURL='http://127.0.0.1:'+port+prefix
const browser=startChrome({args:['--disable-gpu','--disable-extensions','--disable-background-networking']})
const failures=[]
const modes = [
  {width:1440,height:900,touch:false},
  {width:390,height:844,touch:true},
  {width:320,height:640,touch:true,blocked:true},
  {width:1280,height:720,touch:false,file:true},
]

async function run({width,height,touch,blocked,file}){
  const base=file ? pathToFileURL('site/').href : shopURL
  const prefix=new URL(base).pathname
  const {browserContextId}=await browser.call('Target.createBrowserContext')
  const tab=await openTab(browser,browserContextId)
  const {call,evaluate}=tab
  const intercept=await localRequests(browser,tab,base)
  const off=browser.on(({method,params,sessionId})=>{
    if(sessionId!==tab.sessionId)return
    if(method==='Runtime.exceptionThrown') failures.push(params.exceptionDetails.exception?.description || params.exceptionDetails.text)
    if(method==='Network.responseReceived' && params.response.status>=400) failures.push([params.response.status,params.response.url])
  })
  await call('Runtime.enable')
  await call('Page.enable')
  await call('Network.enable')
  await call('Network.setCacheDisabled',{cacheDisabled:true})
  await call('Emulation.setTouchEmulationEnabled',{enabled:touch,maxTouchPoints:touch ? 2 : 1})
  await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:touch})
  await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
  if(blocked) await call('Page.addScriptToEvaluateOnNewDocument',{
    source:`for (const k of ['localStorage','sessionStorage']) Object.defineProperty(window,k,{get(){throw Error('disabled for test')}})`
  })

  async function until(fn,arg,reason){
    for(let i=0;i<130;i++){
      try{if(await evaluate(fn,arg))return}catch{}
      await pause(25)
    }
    throw Error(width+'px: '+(reason||fn.name)+' '+JSON.stringify(arg)+' failed at '+await evaluate(()=>location.href))
  }
  async function loaded(page) {
    await until(path=>document.readyState==='complete' && location.pathname===path,prefix+page+'.html','open page')
    await evaluate(async()=>{await document.fonts.ready})
    assert.equal(await evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,page+' overflows at '+width)
  }
  async function navigate(page) {
    await call('Page.navigate',{url:base+page+'.html'})
    await loaded(page)
  }
  async function tap(selector){
    const hit=await evaluate(async selector=>{
      const node=document.querySelector(selector)
      if(!node?.getClientRects().length) return {error:'missing or hidden'}
      node.scrollIntoView({block:'center',behavior:'instant'})
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
      const box=node.getBoundingClientRect()
      const x=box.x+box.width/2,y=box.y+box.height/2
      const front=document.elementFromPoint(x,y)
      if(!node.contains(front))return {error:'obstructed',by:front?.outerHTML.slice(0,120),x,y}
      return {x,y}
    },selector)
    assert(!hit.error,width+'px '+selector+' '+JSON.stringify(hit))
    if(touch){
      await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[hit]})
      await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    } else {
      for (const type of ['mousePressed','mouseReleased']) {
        await call('Input.dispatchMouseEvent',{...hit,type,button:'left',clickCount:1})
      }
    }
    await pause(50)
  }
  async function text(selector,expected) {
    await until(([s,t])=>document.querySelector(s)?.textContent.trim()===t,[selector,expected],'wrong text')
  }
  async function pressed(selector){await until(s=>document.querySelector(s)?.getAttribute('aria-pressed')==='true',selector,'button state')}
  async function key(key,keyCode){
    for (const type of ['keyDown','keyUp']) {
      await call('Input.dispatchKeyEvent',{type,key,code:key,windowsVirtualKeyCode:keyCode,nativeVirtualKeyCode:keyCode,
        ...(type==='keyDown' && key==='Enter' ? {text:'\r'} : {})})
    }
    await pause(65)
  }
  async function swipe(direction) {
    const {x,y}=await evaluate(()=>{
      const image=document.querySelector('.product-image')
      image.scrollIntoView({block:'center'})
      const r=image.getBoundingClientRect()
      return {x:r.x+r.width/2,y:r.y+r.height/2}
    })
    for (let i=-5;i<=5;i++){
      await call('Input.dispatchTouchEvent',{type:i===-5?'touchStart':'touchMove',touchPoints:[{x:x+direction*i*12,y}]})
    }
    await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  }
  async function reload(page) {
    const previous=await evaluate(()=>performance.timeOrigin)
    await call('Page.reload',{ignoreCache:true})
    await until(old=>performance.timeOrigin!==old,previous,'reload')
    await loaded(page)
  }
  async function total(count,subtotal,shipping,delivered){
    await text('[data-bag-count]',String(count))
    await text('[data-subtotal]','€'+subtotal)
    await text('[data-delivery]',shipping ? '€'+shipping:'Free')
    await text('[data-total]','€'+delivered)
  }
  const b='[data-item=biancolilla]',t='[data-item=tonda-iblea]'
  const plus=' [data-step="1"]',minus=' [data-step="-1"]'
  const bagOpen=()=>until(()=>document.querySelector('.bag-drawer')?.open,undefined,'panel did not open')
  const closed=()=>until(()=>!document.querySelector('dialog[open]'),undefined,'dialog stayed open')

  try {
    await navigate('index')
    await text('[data-bag-count]','0')
    assert.equal(await evaluate(()=>document.querySelectorAll('main section').length),8)
    if(touch){
      await tap('.menu-toggle')
      await tap('#routes [href="#pairings"]')
      await until(()=>location.hash==='#pairings'&&document.querySelector('.menu-toggle').getAttribute('aria-expanded')==='false',null,'mobile menu')
    }
    // Fail a cold swap, then reverse a slow one. Both must leave the first dish usable.
    const swap = await evaluate(async () => {
      const next=document.querySelector('[data-pair="tonda-iblea"] img')
      const buttons=document.querySelectorAll('.tp-choose button')
      const selected=()=>document.querySelector('[data-tp-current]').dataset.pair
      next.decode=()=>Promise.reject(Error('simulated decode failure'))
      buttons[1].click()
      await Promise.resolve()
      const failed=selected()
      let resume
      next.decode=()=>new Promise(resolve=>{resume=resolve})
      buttons[1].click()
      buttons[0].click()
      resume()
      await Promise.resolve()
      delete next.decode
      return [failed,selected()]
    })
    assert.deepEqual(swap,['biancolilla','biancolilla'])
    await tap('.tp-choose button:nth-child(2)')
    await pressed('.tp-choose button:nth-child(2)')
    assert.equal(await evaluate(()=>document.querySelector('[data-tp-current] a').pathname),prefix+'tonda-iblea.html')
    await reload('index')
    await pressed('.tp-choose button:nth-child(2)')
    await tap('.tp-choose button:first-child')
    await pressed('.tp-choose button:first-child')
    await tap('.opening .ts-button')
    await until(()=>location.hash==='#oils',null,'comparison link')
    await tap('.choice:first-child'+plus)
    await text('.choice:first-child [data-line-total]','€48')
    await tap('.choice:first-child .details-link')
    await loaded('biancolilla')
    await text('[data-estimate]','€53')
    await tap('[data-buy]'+minus)
    await text('[data-estimate]','€29')
    await tap('[data-photo="1"]')
    await pressed('[data-photo="1"]')
    await reload('biancolilla')
    await pressed('[data-photo="1"]')
    await text('[data-estimate]','€29')
    await tap('[data-photo="0"]')
    await pressed('[data-photo="0"]')
    if (touch) {
      await swipe(-1)
      await pressed('[data-photo="1"]')
      await swipe(1)
      await pressed('[data-photo="0"]')
    }
    await tap('[data-buy]'+plus)
    await text('[data-estimate]','€53')
    assert.match(await evaluate(()=>document.querySelector('[data-shop-status]').textContent),/Total with delivery €53/)
    await tap('[data-buy] .add')
    await bagOpen()
    await total(2,48,5,53)
    await tap(b+minus)
    await total(1,24,5,29)
    await tap('.drawer-lines [data-add="tonda-iblea"]')
    await total(2,53,5,58)
    await tap('.drawer-end .ts-button')
    await loaded('bag')
    await total(2,53,5,58)
    await tap(b+plus)
    await total(3,77,0,77)
    await tap('[data-open-review]')
    await text('dialog[open] [data-total]','€77')
    await key('Escape',27)
    await closed()
    assert(await evaluate(()=>document.activeElement.matches('[data-open-review]')),'review focus return')
    await tap('[data-remove="biancolilla"]')
    await total(1,29,5,34)
    await tap('[data-undo]')
    await total(3,77,0,77)
    await tap('[data-remove="biancolilla"]')
    await tap(t+plus)
    await total(2,58,5,63)
    await tap(t+plus)
    await total(3,87,0,87)
    await tap(t+minus)
    await total(2,58,5,63)
    await evaluate(s=>{const input=document.querySelector(s+' input');input.focus();input.select()},t)
    await call('Input.insertText',{text:'4'})
    await total(4,116,0,116)
    await evaluate(s=>{const input=document.querySelector(s+' input');input.select()},t)
    await call('Input.insertText',{text:'0'})
    await key('Enter',13)
    assert.equal(await evaluate(s=>document.querySelector(s+' input').value,t),'4','invalid value recovery')
    await reload('bag')
    await total(4,116,0,116)
    await tap('[data-remove=tonda-iblea]')
    await text('[data-bag-count]','0')
    assert(await evaluate(()=>!!document.querySelector('.empty-bag').getClientRects().length))
    await tap('.empty-bag .ts-button')
    await loaded('index')
    await tap('.standing.rear')
    await loaded('tonda-iblea')
    await text('[data-estimate]','€34')
    await tap('[data-buy]'+plus)
    await tap('.flavours a:first-child')
    await loaded('biancolilla')
    await text('[data-estimate]','€53')
    await tap('.back-link')
    await loaded('index')
    await tap('[data-add=both]')
    await bagOpen()
    await total(2,53,5,58)
    await key('Escape',27)
    await closed()
    await text('[data-bag-summary]','2 bottles · €58 with delivery')
    await tap('.menu .bag-link')
    await loaded('bag')
    await total(2,53,5,58)
    if(!touch) {
      await evaluate(()=>document.querySelector('[data-open-review]').focus())
      await key('Enter',13)
      await text('dialog[open] [data-total]','€58')
      assert(await evaluate(()=>document.activeElement.matches('dialog[open] [data-dismiss]')))
      await key('Tab',9)
      assert(await evaluate(()=>document.activeElement.matches('.review .ts-button')))
      await key('Enter',13)
      await closed()
      assert(await evaluate(()=>document.activeElement.matches('[data-open-review]')))
    }
    assert.equal(intercept.blocked(),0,'non-local request')
    console.log(width+'px '+(touch?'touch':'mouse')+(blocked?', storage unavailable':'')+(file?', file://':'')+' — passed')
  } finally {
    off()
    intercept.stop()
    await browser.call('Target.disposeBrowserContext',{browserContextId})
  }
}
async function staticCatalogue(){
  const {browserContextId}=await browser.call('Target.createBrowserContext')
  const {call,evaluate}=await openTab(browser,browserContextId)
  try {
    await call('Emulation.setScriptExecutionDisabled',{value:true})
    for(const width of [320,1440]) {
      await call('Emulation.setDeviceMetricsOverride',{width,height:820,deviceScaleFactor:1,mobile:width<600})
      for (const page of ['index','biancolilla','tonda-iblea','bag']) {
        await call('Page.navigate',{url:shopURL+page+'.html'})
        await pause(150)
        const ok=await evaluate(async()=>{
          await document.fonts.ready
          const visible=el=>el.getClientRects().length>0
          return {
            note:!!document.querySelector('.script-note'),
            deadControls:[...document.querySelectorAll('button,input')].filter(visible).length,
            overflow:document.documentElement.scrollWidth>innerWidth,
            compare:!!document.querySelector('#site-links a[href="index.html#oils"]')
          }
        })
        assert.deepEqual(ok,{note:true,deadControls:0,overflow:false,compare:true},page+' at '+width+' without JavaScript')
      }
    }
    console.log('Browsing with scripts disabled passed on desktop and phone.')
  } finally {
    await browser.call('Target.disposeBrowserContext',{browserContextId})
  }
}
try {
  await browser.ready
  for(const mode of modes) await run(mode)
  await staticCatalogue()
  assert.deepEqual(failures,[])
  console.log('All four pages passed under '+prefix+' and file://. No failed responses, page exceptions or external requests.')
} finally {
  await browser.close()
  server.closeAllConnections()
  server.close()
}
