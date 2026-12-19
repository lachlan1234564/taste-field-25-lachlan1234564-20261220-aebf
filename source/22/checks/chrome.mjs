// Local, disposable Chrome profile from the supplied skill. Only inspect our own files.
import {startChrome, openTab} from '../.agents/skills/design-taste-frontend/scripts/lib/browser.mjs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
export const sleep = ms => new Promise(r=>setTimeout(r,ms))

export async function run(tests) {
  const browser = startChrome({ args:['--disable-background-networking','--disable-extensions','--mute-audio','--disable-gpu','--lang=de-AT'] })
  try {
    await browser.ready
    const tab = await openTab(browser)
    const {call,evaluate} = tab
    const issues = []
    browser.on(packet => {
      if(packet.sessionId !== tab.sessionId) return
      if(packet.method==='Runtime.exceptionThrown') issues.push(packet.params.exceptionDetails.exception?.description)
      if(packet.method==='Log.entryAdded' && packet.params.entry.level==='error') issues.push(packet.params.entry.text)
      if(packet.method==='Network.requestWillBeSent' && /^https?:/.test(packet.params.request.url) && !/^http:\/\/127.0.0.1/.test(packet.params.request.url)) issues.push('External request on page: '+packet.params.request.url)
    })
    await Promise.all(['Page','Runtime','Network','Log'].map(domain=>call(domain+'.enable')))
    await call('Emulation.setLocaleOverride',{locale:'de-AT'})
    async function viewport(width=1440,height=900,mobile=width<650,pixel=1) {
      await call('Emulation.setDeviceMetricsOverride',{width,height,mobile,deviceScaleFactor:pixel,screenWidth:width,screenHeight:height})
      await call('Emulation.setTouchEmulationEnabled',{enabled:mobile})
    }
    async function until(fn, arg, limit=4000) {
      const end=Date.now()+limit
      while (Date.now()<end) {
        try{ if (await evaluate(fn,arg)) return }catch{}
        await sleep(35)
      }
      throw Error('Timed out waiting for '+fn+' '+arg)
    }
    async function go(path='index.html') {
      const url=path.startsWith('http://127.0.0.1')?path:pathToFileURL(resolve('site',path.split(/[?#]/)[0])).href+path.substring(path.split(/[?#]/)[0].length)
      const response=await call('Page.navigate',{url})
      if(response.errorText) throw Error(response.errorText)
      await until(u=>location.href===u && document.readyState==='complete',url)
      await evaluate(async()=>{await document.fonts.ready; await Promise.all([...document.images].filter(im=>im.loading!=='lazy').map(im=>im.decode().catch(()=>null)))})
      await sleep(70)
    }
    async function shot(name, options={}) {
      const {data}=await call('Page.captureScreenshot',{format:'jpeg',quality:91, ...options})
      mkdirSync('.taste-skill/qa',{recursive:true})
      writeFileSync('.taste-skill/qa/'+name+'.jpg', Buffer.from(data,'base64'))
    }
    await tests({call,evaluate,viewport,go,shot,until,issues})
    if(issues.length) throw Error('Page errors: '+issues.join('\n'))
    await tab.close()
  } finally {
    await browser.close()
  }
}
