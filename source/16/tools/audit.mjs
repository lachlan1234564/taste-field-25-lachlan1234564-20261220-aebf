// Verify the deliverable by itself, including the file:// experience and text zoom.
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { relative, resolve, dirname } from 'node:path'
import { pathToFileURL } from 'node:url'
import { startChrome, openTab } from '../.agents/skills/design-taste-frontend/scripts/lib/browser.mjs'
import { setTimeout as delay } from 'node:timers/promises'

const root=resolve('site')
const paths=readdirSync(root,{recursive:true}).map(f=>resolve(root,f))
const pages=paths.filter(file=>file.endsWith('.html'))
const errors=[]
let links=0, layouts=0

function checkLink(file,ref){
  if(ref.startsWith('data:')) return
  assert(!/^(?:[a-z]+:|\/)/i.test(ref),'absolute link in '+file+': '+ref)
  const [asset,anchor]=ref.split('#')
  const to=asset ? resolve(dirname(file),asset) : file
  assert(!relative(root,to).startsWith('..') && existsSync(to),'broken '+file+' → '+ref)
  if(anchor && to.endsWith('.html')) assert(readFileSync(to,'utf8').includes('id="'+anchor+'"'),'unknown target '+anchor)
  ++links
}
for(const file of paths.filter(f=>/\.(css|html|svg)$/.test(f))){
  const data=readFileSync(file,'utf8')
  if(file.endsWith('.html')){
    assert(!/<form\b|<iframe\b|\s(?:action|formaction)=/i.test(data),'unexpected submission control')
    const ids=Array.from(data.matchAll(/\sid="([^"]+)"/g),m=>m[1])
    assert.equal(new Set(ids).size,ids.length,'duplicate id in '+file)
    for(const [,srcset] of data.matchAll(/srcset="([^"]+)"/g)) {
      for(const item of srcset.split(','))checkLink(file,item.trim().split(' ')[0])
    }
  }
  for(const [,ref] of data.matchAll(/(?:\s(?:src|href)=|url\()["']?([^'"\s)]+)["']?/g)) checkLink(file,ref)
}
console.log('All '+links+' internal links, fragments and asset references resolved.')
const browser=startChrome({args:['--disable-gpu','--disable-background-networking','--disable-extensions']})
try {
  await browser.ready
  const tab=await openTab(browser)
  await tab.call('Page.enable')
  await tab.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'},{name:'prefers-color-scheme',value:'dark'}]})
  for(const file of pages){
    await tab.call('Page.navigate',{url:pathToFileURL(file).href})
    await delay(150)
    const ids=await tab.evaluate(async()=>{
      await document.fonts.ready
      return [document.querySelectorAll('h1').length,[...document.images].filter(img=>!img.hasAttribute('alt')).length,!!document.querySelector('[data-catalogue], #catalogue')]
    })
    assert.deepEqual(ids,[1,0,true],file)
    const name=relative(root,file)
    await tab.evaluate(()=>{
      // Include priced bag rows and the delivery summary in the layout sweep.
      if(document.body.classList.contains('bag-page')){
        for(const btn of document.querySelectorAll('[data-suggest]:not([hidden]) button')) btn.click()
      }
    })
    for(const font of [16,20,32]){
      await tab.call('Page.setFontSizes',{fontSizes:{standard:font}})
      for(const width of font===16 ? [280,320,360,375,390,414,480,568,600,650,699,700,701,720,721,760,761,768,800,801,820,844,860,861,900,935,999,1000,1020,1021,1024,1050,1051,1100,1200,1280,1366,1440,1600,1920] : [320,390,540,700,760,768,960,1024,1280,1440]){
        const height=width<=414?780:width<=600?740:width===844?390:width<=860?960:Math.round(width*.63)
        await tab.call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<600})
        const findings=await tab.evaluate(()=>{
          const issues=[]
          const overflow=document.documentElement.scrollWidth-innerWidth
          if(overflow>1) issues.push('page +'+overflow+'px')
          const select=s=>document.querySelector(s)
          const visible=el=>el.getClientRects().length && getComputedStyle(el).visibility!=='hidden'
          const box=el=>el.getBoundingClientRect()
          const controls=[...document.querySelectorAll('button,a:not(.skip-link),input')].filter(visible)
          function overlaps(a,b){
            return Math.min(a.right,b.right)-Math.max(a.left,b.left)>3 && Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>3
          }
          for(const [i,el] of controls.entries()) {
            const r=box(el)
            const label = el.getAttribute('aria-label') || el.textContent.trim() || el.className
            if(r.left< -1 || r.right>innerWidth+1) issues.push('outside '+label)
            for(const next of controls.slice(i+1)){
              if(el.closest('article[inert]') || next.closest('article[inert]')) continue
              if(overlaps(r,box(next))) issues.push('overlap '+label+' & '+(next.getAttribute('aria-label')||next.textContent.trim()))
            }
          }
          if(select('.opening')){
            const bag=box(select('.bag-link'))
            const title=box(select('#main-title'))
            const intro=box(select('.intro'))
            if(overlaps(bag,title))issues.push('heading/bag')
            if (innerWidth>760 && intro.y<bag.bottom)issues.push('short hero')
            if(overlaps(box(select('.opening .ts-button')),box(select('.shipping-link'))))issues.push('hero order links')
          }
          return issues
        })
        if(findings.length)errors.push([name,width,font,findings])
        layouts++
      }
    }
  }
  if(errors.length) console.log(JSON.stringify(errors,null,1).slice(0,8000))
  console.log(layouts+' page, width and text size combinations checked. '+errors.length+' with findings.')
  if(errors.length) process.exitCode=1
} finally { await browser.close() }
