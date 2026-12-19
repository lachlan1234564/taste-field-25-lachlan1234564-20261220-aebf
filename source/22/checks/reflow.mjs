import {run,sleep} from './chrome.mjs'
import assert from 'node:assert/strict'
await run(async ({viewport,go,call,shot,evaluate})=>{
  const issues=[]
  for(const w of [320,390,540,768,1024,1440]){
    for (const size of [16,20,32]) {
      await viewport(w,Math.round(w>680?980:780))
      await call('Page.setFontSizes',{fontSizes:{standard:size,fixed:Math.round(size*.8)}})
      for (const page of ['index','zimmer-garten','anfrage','bildnachweise']) {
        await go(page+'.html')
        await sleep(50)
        const result=await evaluate(()=>{
          const scroll=document.documentElement.scrollWidth-innerWidth
          const list=Array.from(document.querySelectorAll('a, h1, h2, button, p, label, .main-nav, span, .field, .picture-tools, .actions, header, .sum-top, .figures, .figures div, .controls, .tc-copy, li, .date-control, .date-display, .wordmark, .icon')).filter(el=>{
            if(el.closest('dialog, .sr-only') || !el.checkVisibility() || el.classList.contains('skip') || el.classList.contains('photo-button')) return false
            const rect=el.getBoundingClientRect()
            return rect.left< -1 || rect.right>innerWidth+1 || !el.matches('.site-header,.picture-tools') && el.scrollWidth>el.clientWidth+3 && el.clientWidth>2
          }).map(el=>[el.className.baseVal||el.className||el.tagName,(el.innerText||'').slice(0,25),Math.round(el.getBoundingClientRect().right),el.clientWidth,el.scrollWidth])
          return {scroll,list}
        })
        if(result.scroll>1||result.list.length){
          console.log([page,w,size].join(' '),JSON.stringify(result))
          if(result.scroll>1) issues.push([page,w,size])
        }
        if(size>16 && w===320) await shot(page+'-type'+size)
      }
    }
  }
  assert(!issues.length, 'Found horizontal scrolling '+JSON.stringify(issues))
  console.log('No page overflow across 72 layouts and font sizes.')
})
