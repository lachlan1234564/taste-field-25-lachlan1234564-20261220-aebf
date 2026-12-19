import { start, fixture } from './browser.mjs'
import {strict as assert} from 'node:assert'
const browser = await start()
const pages = ['index','reserve','review','route','packing']
const sizes = [[320,568],[320,720],[360,800],[375,811],[390,844],[412,915],[430,932],[480,800],[521,770],[568,320],[600,900],[640,390],[720,870],[760,1024],[761,1024],[768,1024],[800,800],[820,1180],[821,850],[844,390],[920,790],[921,760],[943,1024],[945,1024],[960,820],[1024,768],[1060,600],[1100,730],[1280,720],[1366,768],[1440,900],[1536,1024],[1728,1117],[1920,1080],[2560,1080]]
const failures=[]
const {page,goto,expectClean}=await fixture(browser,1440,900,{reduced:true})
const cdp = await page.context().newCDPSession(page)
const inspect=()=> {
  const errors=[]
  const all=selector=>[...document.querySelectorAll(selector)]
  const box=node=>node.getBoundingClientRect()
  const visible=node=>node.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}) && box(node).width>0
  const r=Math.round
  function check(name, nodes) {
    const visibleNodes=nodes.filter(visible)
    for(let i=0;i<visibleNodes.length;i++) for(let j=i+1;j<visibleNodes.length;j++) {
      const a=box(visibleNodes[i]),b=box(visibleNodes[j])
      if (Math.min(a.right,b.right) > Math.max(a.left,b.left)+2 && Math.min(a.bottom,b.bottom) > Math.max(a.top,b.top)+2)
        errors.push(name+' overlap between '+visibleNodes[i].innerText+' and '+visibleNodes[j].innerText)
    }
  }
  if (document.documentElement.scrollWidth>document.documentElement.clientWidth+1) errors.push('Overflow by '+(document.documentElement.scrollWidth-document.documentElement.clientWidth))
  check('nav',all('header a, header button'))
  check('footer nav',all('footer a'))
  check('walk',all('.walk-option, .compare-head'))
  check('route',all('.route-switch label'))
  check('review',all('.review-lines dt,.review-lines dd'))
  check('info',all('.booking-details .departure, .booking-details .party-row, .review-link, .price-row'))
  check('hero',all('header a, .hero-copy h1, .hero-copy p, .hero-cta, .hero-foot'))
  for(const element of all('h1,h2,h3,p,button,a,.departure, .route-switch label, td, dd, dt, .foot-links nav a, label[for], .stepper, .btn, .hero-content')) {
    if(!visible(element)||element.classList.contains('skip')) continue
    const rect=box(element)
    const name=element.className||element.tagName
    if(r(rect.right)>innerWidth+1||r(rect.left)<-1) errors.push(name+' has out-of-bounds content')
    if(element.scrollWidth>element.clientWidth+4 && element.clientWidth>10) errors.push(name+' has '+(element.scrollWidth-element.clientWidth)+'px text overflow')
  }
  return errors
}
try {
  for (const name of pages) {
    await goto(name+'.html?walk=loop&party=8')
    await page.evaluate(()=>Promise.all([...document.images].map(async i=>{
      i.loading='eager'
      await i.decode()
    })))
    let count=0
    for(const font of [16,20,32]) {
      await cdp.send('Page.setFontSizes',{fontSizes:{standard:font}})
      for(const [width,height] of (font===16?sizes:[[320,720],[390,844],[600,900],[768,1024],[1024,768],[1440,900]])) {
        await page.setViewportSize({width,height})
        await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
        const issues=await page.evaluate(inspect)
        if(issues.length) { failures.push({page:name,width,height,font,issues}); console.log(JSON.stringify(failures.at(-1))) }
        count++
      }
    }
    await cdp.send('Page.setFontSizes',{fontSizes:{standard:16}})
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
    await expectClean()
    console.log('Checked '+name+' in '+count+' layouts')
  }
  assert.equal(failures.length,0,'Viewport checks that need review')
} finally{await browser.close()}
