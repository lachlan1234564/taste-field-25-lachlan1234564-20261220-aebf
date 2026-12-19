// Local project screenshots via the browser utilities that ship with the supplied skill.
import { startChrome, openTab } from '../.agents/skills/design-taste-frontend/scripts/lib/browser.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const files=process.argv.slice(2)
const dir='.taste-skill/checks'
mkdirSync(dir,{recursive:true})
const browser=startChrome({args:['--disable-gpu','--disable-background-networking','--disable-extensions']})
const hold=ms=>new Promise(resolve=>setTimeout(resolve,ms))
try {
  await browser.ready
  const tab=await openTab(browser)
  await tab.call('Page.enable')
  await tab.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
  for(const spec of files) {
    const [address,view,tag,ops]=spec.split(',')
    const [file,anchor]=address.split('#')
    const [width,height,deviceScaleFactor=1,fontSize=16]=view.split('x').map(Number)
    await tab.call('Page.setFontSizes',{fontSizes:{standard:fontSize}})
    await tab.call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor,mobile:width<600})
    await tab.call('Page.navigate',{url:pathToFileURL('site/'+file+'.html').href})
    await hold(180)
    const info=await tab.evaluate(async ({anchor,ops})=>{
      await document.fonts.ready
      if (ops){
        for(const action of ops.split('|')){
          if(action.startsWith('~'))window.scrollBy(0,Number(action.slice(1)))
          else if(action.startsWith('!'))document.querySelector(action.slice(1)).focus()
          else document.querySelector(action)?.click()
          await new Promise(r=>setTimeout(r,80))
        }
      }
      if (anchor) document.querySelector('#'+anchor)?.scrollIntoView()
      const images=[...document.images].filter(img=>img.getClientRects().length && img.getBoundingClientRect().top<innerHeight)
      await Promise.allSettled(images.map(img=>img.decode()))
      return { overflow:document.documentElement.scrollWidth - innerWidth, height:document.documentElement.scrollHeight }
    },{anchor,ops})
    await hold(110)
    const jpg=await tab.call('Page.captureScreenshot',{format:'jpeg',quality:93})
    const output=dir+'/'+(tag||file+'-'+view)+'.jpg'
    writeFileSync(output,Buffer.from(jpg.data,'base64'))
    console.log(output,info)
  }
} finally {await browser.close()}
