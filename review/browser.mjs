import { chromium } from 'playwright-core'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {serve} from './http.mjs'
export const admin=path.dirname(fileURLToPath(import.meta.url))
export const root=path.join(admin,'..')
export const results=path.resolve(process.env.REVIEW_ROOT||root)
export const sizes=[{width:1440,height:900},{width:390,height:844}]
export const delay=ms=>new Promise(r=>setTimeout(r,ms))
export async function settle(page,pause=350){
 await page.waitForLoadState('domcontentloaded',{timeout:6000}).catch(()=>{})
 await page.evaluate(async()=>{await Promise.race([Promise.allSettled([document.fonts.ready,...[...document.images].filter(e=>e.currentSrc||e.src).filter(e=>e.complete||(e.getClientRects().length>0&&e.getBoundingClientRect().top<innerHeight*1.2&&e.getBoundingClientRect().bottom>0)).map(img=>img.decode())]),new Promise(r=>setTimeout(r,4500))]);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))})
 await delay(pause)
}
export function urlpath(u){
 try{const url=new URL(u);return /^https?:$/.test(url.protocol)?url.pathname+url.search+url.hash:url.protocol}catch{return null}
}
export async function setup(id){
 const http=await serve(results,'/sites/'+id+'/')
 const browser=await chromium.launch({headless:true,channel:'chrome',args:['--disable-background-networking','--no-first-run','--disable-default-apps','--disable-sync','--no-default-browser-check','--disable-extensions','--disable-component-update']})
 const base=http.origin+'/sites/'+id+'/'
 const contexts=[]
 async function fresh(viewport,reduce=false){
  const mobile=viewport.width===390
  const context=await browser.newContext({viewport,deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,reducedMotion:reduce?'reduce':'no-preference',colorScheme:'light',serviceWorkers:'block',acceptDownloads:true,locale:'en-GB',timezoneId:'Australia/Sydney',permissions:[]})
  contexts.push(context)
  const problems={failedRequests:[],pageErrors:[],blocked:[]}
  const clean=s=>String(s).replaceAll(http.origin,'').slice(0,300)
  await context.route('**/*',route=>{
    const req=route.request(),u=new URL(req.url())
    if((req.url().startsWith(base)&&['GET','HEAD'].includes(req.method()))||['data:','blob:'].includes(u.protocol))return route.continue()
    problems.blocked.push(req.method()+' '+(u.origin===http.origin?u.pathname:u.protocol+'//'+u.host))
    return route.abort('blockedbyclient')
  })
  await context.routeWebSocket('**/*',ws=>{problems.blocked.push('WebSocket');ws.close()})
  context.on('response',r=>{if(r.status()>=400)problems.failedRequests.push(r.status()+' '+urlpath(r.url()))})
  context.on('page',p=>p.on('pageerror',e=>problems.pageErrors.push(clean(e.message))))
  context.setDefaultTimeout(4500);context.setDefaultNavigationTimeout(9000)
  const page=await context.newPage()
  const go=async(u='index.html',ms=450)=>{const r=await page.goto(new URL(u,base).href,{waitUntil:'domcontentloaded'});if(!r?.ok())throw Error('Navigation failed '+String(r?.status())+' '+urlpath(page.url()));await settle(page,ms)}
  return {page,context,go,problems,base,clean,close:()=>context.close()}
 }
 async function close(){
  http.close()
  let timer
  try{await Promise.race([browser.close(),new Promise(resolve=>{timer=setTimeout(()=>{console.warn('Browser close timeout after all contexts closed');resolve()},12500)})])}finally{clearTimeout(timer)}
 }
 return {browser,base,fresh,close}
}
export async function metrics(page){
 return page.evaluate(()=>{
  const d=document.documentElement,b=document.body,v=innerWidth
  const visible=el=>el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden'
  const clipped=[],small=[]; const text=[]
  for(const el of b.querySelectorAll('h1,h2,h3,h4,p,a,li,button,label,select,input,summary,td,th,code,pre,figcaption,output')){
   if(!visible(el))continue
   const t=(el.textContent||el.value||'').trim().replace(/\s+/g,' ').slice(0,65)
   if(!t)continue
   const c=getComputedStyle(el),size=parseFloat(c.fontSize),r=el.getBoundingClientRect()
   if(r.width<3||r.height<3||c.opacity==='0')continue
   if(size<12&&small.length<8)small.push([el.localName,t,size])
   if(['hidden','clip'].includes(c.overflowX)&&el.clientWidth>6&&el.scrollWidth>el.clientWidth+2&&clipped.length<8)clipped.push([el.localName,t,el.scrollWidth-el.clientWidth])
   if(['p','li','button','h1','h2','code','td'].includes(el.localName))text.push(size)
  }
  return {url:location.pathname+location.search+location.hash,title:document.title,viewport:[innerWidth,innerHeight],scale:devicePixelRatio,reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches,scrollY,maxScroll:Math.max(0,d.scrollHeight-innerHeight),overflowX:Math.max(0,d.scrollWidth-d.clientWidth),bodyOverflow:Math.max(0,b.scrollWidth-v),loadedFonts:document.fonts.status,brokenImages:[...document.images].filter(x=>x.complete&&!x.naturalWidth&&x.getAttribute('src')).map(e=>e.getAttribute('src').slice(0,100)).slice(0,6),smallText:small,clippingCandidates:clipped,smallestSampledTextPx:text.length?Math.min(...text):null,activeAnimations:document.getAnimations().filter(x=>x.playState==='running').length}
 })
}
export async function scroll(page,fraction,ms=600){
 await page.evaluate(x=>window.scrollTo({top:Math.round(x*Math.max(0,document.documentElement.scrollHeight-innerHeight)),behavior:'instant'}),fraction)
 await settle(page,ms)
 const delta=await page.evaluate(x=>Math.abs(scrollY-Math.round(x*(document.documentElement.scrollHeight-innerHeight))),fraction)
 if(delta>1){await page.evaluate(x=>window.scrollTo({top:Math.round(x*(document.documentElement.scrollHeight-innerHeight)),behavior:'instant'}),fraction);await settle(page,ms)}
}
export async function interactive(page){
 return page.evaluate(()=>[...document.querySelectorAll('a[href],input,button,textarea,select,[role=button],summary,[contenteditable=true],audio,video')].filter(e=>e.getClientRects().length).map(el=>{let t=el.innerText||el.getAttribute('aria-label')||el.title||el.placeholder||el.textContent||'';let keys=[...el.attributes].filter(x=>['type','name','id','value','aria-label','href','disabled'].includes(x.name)||x.name.startsWith('data-')).map(x=>x.name+'='+x.value.slice(0,48));return [el.localName,keys.join(' '),t.trim().replace(/\s+/g,' ').slice(0,72)].filter(Boolean).join(' ')}))
}
