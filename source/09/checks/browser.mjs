// Local test fixture. Intercept every HTTP request and fulfil it from the nested build.
// No HTTP server, live domain, network connection or browser profile is used.
import { chromium, webkit } from 'playwright-core'
import { fileURLToPath } from 'node:url'
import { extname, resolve, sep } from 'node:path'
import { strict as assert } from 'node:assert'
export const root = new URL('../site/',import.meta.url)
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2'}
// The default browser is Playwright's matching headless Chromium build.
export function start() {
  if (process.env.TEST_ENGINE==='webkit') return webkit.launch({headless:true})
  if (process.env.TEST_ENGINE==='chrome') return chromium.launch({headless:true,channel:'chrome'})
  return chromium.launch({headless:true})
}
export async function fixture(browser,width,height,{file=false,reduced=false,dark=false}={}) {
  const base = file ? root.href : 'http://lowtide.test/preview/guides/low-tide/'
  const phone = width<=600 || (width<=944 && height<=500)
  const page = await browser.newPage({
    viewport:{width,height}, isMobile:phone, hasTouch:phone || width<=920,
    locale:'en-GB', colorScheme:dark?'dark':'light',reducedMotion:reduced?'reduce':'no-preference',deviceScaleFactor:1
  })
  const errors=[]
  const requests=[]
  page.setDefaultTimeout(12500)
  page.on('pageerror',err=>errors.push(err.message))
  page.on('console',msg=>{if (msg.type()==='error') errors.push(msg.text())})
  page.on('request',req=>{
    const link = req.url()
    if(req.method()!=='GET' || !(link.startsWith(base)||link.startsWith('data:'))) errors.push('Unexpected request '+req.method()+' '+link)
    requests.push(link)
  })
  if (!file) {
    await page.route('**/*',async route=>{
      const url = route.request().url()
      if (!url.startsWith(base)) return route.abort()
      const name = decodeURIComponent(url.slice(base.length).split(/[?#]/)[0] || 'index.html')
      const path = resolve(fileURLToPath(root),name)
      assert(path.startsWith(resolve(fileURLToPath(root))+sep))
      await route.fulfill({path,contentType:types[extname(path)]})
    })
  } else if(browser.browserType().name()==='webkit') {
    // WebKit's offline switch also cancels file:// navigations.
    // Block actual network URLs and still exercise local files in that engine.
    await page.route(/^https?:\/\//i,route=>route.abort('internetdisconnected'))
  } else {
    await page.context().setOffline(true)
  }
  const goto = async url => {
    await page.goto(base+url)
    await page.evaluate(()=>document.fonts.ready.then(()=>{}))
  }
  const expectClean = async () => {
    assert.deepEqual(errors,[],'No script, network or missing asset errors')
    assert(requests.length>0)
    assert.equal(await page.evaluate(()=>document.querySelectorAll('form, [formaction], iframe, object, embed, input[type=email], input[type=password]').length),0)
    assert.equal(await page.evaluate(()=>document.fonts.check('16px "Instrument Sans"')),true)
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'No horizontal overflow on '+page.url())
  }
  return {page,goto,errors,expectClean,requests}
}
