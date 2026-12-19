/* Sweep the responsive boundaries and user font preferences with local
   Chrome. Check readable content, the two formats and both sample states. */
import { startChrome, openTab, CPU_GL } from '../.agents/skills/design-taste-frontend/scripts/lib/browser.mjs'
import { setTimeout as wait } from 'node:timers/promises'

const sizes=process.env.QUICK ? [320,390,768,1024,1440] : [320,340,360,375,390,412,430,480,490,491,540,600,601,660,720,760,761,768,810,870,871,900,940,941,980,1024,1060,1061,1120,1280,1366,1440,1536,1920]
const cases=[16,20,24,32].map(type=>{
  const boundaries=[320,360,390,490,600,760,870,940,1020,1060].flatMap(px=>{
    const adjusted=Math.round(px*type/16)
    return [adjusted,adjusted+1]
  })
  const widths=process.env.QUICK?sizes:[...new Set([...sizes,...boundaries])].sort((a,b)=>a-b)
  return [type,widths]
})
const failures={}, warnings={}
function record(map,issue,size){
  if (!map[issue]) map[issue]=[]
  if(!map[issue].includes(size)) map[issue].push(size)
}

const browser=startChrome([...CPU_GL,'--disable-background-networking'])
try{
  await browser.ready
  const tab=await openTab(browser)
  const {call,evaluate}=tab
  await call('Page.enable')
  await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'},{name:'prefers-color-scheme',value:'dark'}]})
  let count=0
  for(const page of ['index','quickstart','usage']){
    const url=new URL('../site/'+page+'.html',import.meta.url)
    url.searchParams.set('page','roles')
    await call('Page.navigate',{url:url.href})
    await wait(160)
    for (const [type,widths] of cases) {
      await call('Page.setFontSizes',{fontSizes:{standard:type,fixed:Math.round(type*.8125)}})
      for (const width of widths){
        await call('Emulation.setDeviceMetricsOverride',{width,height:width<600?844:900,mobile:width<600,deviceScaleFactor:1})
        const stats=await evaluate(async({page,width})=>{
          await document.fonts.ready
          await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
          const $=s=>document.querySelector(s)
          const call=s=>$(s).click()
          const name=el=>el.tagName.toLowerCase()+(el.id?'#'+el.id:'.'+(el.classList[0]||el.parentNode.classList[0]||el.textContent.trim().slice(0,12)))
          const errors=new Set(),notes=new Set()
          const check=()=>{
            if(document.documentElement.scrollWidth>width+2) errors.add('Whole page overflows')
            for(const el of document.querySelectorAll('h1,h2,h3,article,p,button,summary,label,dd,dt,td,th,output,nav,a,pre,.editor,.controls,.pane-head,.view-tabs,.format-select,.entry-wrap,.foot-inner,.question-list,.ts-button,.guide-code,.request-settings,.console-foot,.estimate,.total-wrap')){
              if(el.matches('.sr,.skip')||!el.getClientRects().length||!el.clientWidth||el.closest('[aria-hidden=true]'))continue
              const r=el.getBoundingClientRect()
              if(r.width<8||r.height<8||getComputedStyle(el).visibility==='hidden')continue
              if(el.scrollWidth>el.clientWidth+3) {
                if(el.matches('p,a,h1,h2,button,pre,summary,th,dt,dd,output,.editor,.controls,.pane-head,.view-tabs,.entry-wrap,.request-settings'))errors.add(name(el)+' intrinsic overflow')
                else notes.add(name(el)+' intrinsic overflow')
              }
              if(r.left< -2||r.right>width+2) errors.add(name(el)+' outside viewport')
              if(el.matches('button,label,.pane-head,.view-tabs,.format-select') && el.scrollHeight>el.clientHeight+3)errors.add(name(el)+' exceeds height')
            }
          }
          check()
          if(page==='index') {
            for(const key of ['fields','request','response']){
              call('#tab-'+key)
              check()
            }
            if(width<=760||getComputedStyle($('#tab-source')).display!=='none'){
              call('#tab-source')
              check()
              call('#tab-response')
            }
            call('[data-format][value="markdown"]')
            check()
            call('.question-list [data-sample="exports"]')
            check()
            call('[data-format][value="json"]')
            check()
            call('.question-list [data-sample="roles"]')
            call('#show-samples')
            check()
            if(!$('#sample-menu').hidden)call('#show-samples')
          }
          if(!$('.ts-fold').hidden) {
            call('.ts-fold')
            check()
            if(document.querySelector('nav [popover]:popover-open'))call('.ts-fold')
          }
          if(page==='quickstart'){
            for(const lang of ['node','curl','browser']){$('#lang-'+lang).click();check()}
            $('#quick-run').click()
            check()
            $('#close-answer').click()
          }
          return {errors:[...errors],notes:[...notes]}
        },{page,width})
        for(const e of stats.errors) record(failures,page+' '+type+'px '+e,width)
        for(const e of stats.notes) record(warnings,page+' '+type+'px '+e,width)
        count++
      }
    }
  }
  console.log('Checked '+count+' page, width and base font combinations.')
  if(Object.keys(warnings).length) console.log('Review',warnings)
  console.log('Clipping issues',failures)
  if(Object.keys(failures).length)process.exitCode=1
  await tab.close()
} finally {
  await browser.close()
}
