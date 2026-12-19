import { start,fixture } from './browser.mjs'
import {createRequire} from 'node:module'
const axe=createRequire(import.meta.url).resolve('axe-core/axe.min.js')
const browser=await start()
let failures=0
async function scan(width,height) {
  const {page,goto,expectClean} = await fixture(browser,width,height,{reduced:true,dark:true})
  async function audit(where) {
    const result=await page.evaluate(async ()=>{
      await Promise.all(document.getAnimations().map(a=>a.finished.catch(()=>{})))
      const audit=await axe.run(document, {runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}})
      return audit.violations.map(v=>[v.id,v.impact,v.nodes.length,v.nodes.slice(0,3).map(n=>n.target+' '+n.failureSummary).join(' / ')])
    })
    console.log(result.length?'FAIL':'PASS', width,where,JSON.stringify(result))
    failures+=result.length
  }
  for (const pageName of ['index','reserve','review','packing','route']) {
    await goto(pageName+'.html?walk=loop&party=3')
    await page.addScriptTag({path:axe})
    await audit(pageName)
    if(pageName==='index') {
      if(width <= 920) {
        await page.locator('.menu-toggle').click()
        await audit('menu')
        await page.keyboard.press('Escape')
      }
      for (const [name,selector] of [['comparison','[data-compare]'],['photo','.location'],['map','.map-open']]) {
        await page.locator(selector).click()
        await page.locator('dialog[open]').waitFor()
        await audit(name)
        await page.keyboard.press('Escape')
      }
    }
    await expectClean()
  }
  await page.close()
}
try {for(const size of [[390,844],[1440,900]]) await scan(...size)}
finally {await browser.close()}
if (failures) process.exitCode=1
