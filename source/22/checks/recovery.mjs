// State, privacy, rapid changes and unavailable resources.
import assert from 'node:assert/strict'
import {run,sleep} from './chrome.mjs'
import {driver,withSubfolder} from './interaction.mjs'
await withSubfolder(async base=>run(async browser=>{
  const {viewport,go,call,evaluate,until,issues}=browser
  const {click,get,set,view,path}=driver(browser,false)
  await viewport(1280,840)
  const previous='anfrage.html?zimmer=see&anreise=2031-07-10&abreise=2031-07-14'
  for(const location of [base,'']){
    await go(location+previous)
    await view('[data-total]','584 €')
    await set('#zimmerwahl','dach')
    await set('#abreise','2031-07-12')
    await view('[data-total]','184 €')
    const stamp=await evaluate(()=>performance.timeOrigin)
    await call('Page.reload')
    await until(t=>performance.timeOrigin>t && document.readyState==='complete',stamp)
    await view('[data-total]','184 €')
    assert.equal(await get('#zimmerwahl'),'dach')
    assert.equal(await get('#abreise'),'2031-07-12')
    await set('#wunsch','Anmerkung von Testgast')
    await click('#entwurf-erstellen')
    const text=await get('#anfragetext')
    await set('#anfragetext',text+'\nVon Hand ergänzt.')
    await click('#bearbeiten')
    await click('#entwurf-erstellen')
    assert((await get('#anfragetext')).endsWith('Von Hand ergänzt.'))
    await click('#bearbeiten')
    await set('#zimmerwahl','see')
    await click('#entwurf-erstellen')
    await view('#vorheriger-entwurf')
    await click('#vorheriger-entwurf summary')
    await view('#vorheriger-entwurf pre','Von Hand ergänzt.')
    assert((await get('#anfragetext')).includes('292 €'))
    assert(await evaluate(()=>!JSON.stringify([location.href,history.state,localStorage,sessionStorage,...Array.from(document.links,a=>a.href)]).includes('Testgast')))
    console.log(location?'Subfolder':'Direct file','reload, private data, previous text and updated quote OK.')
  }

  // Simulate unavailable web storage but retain explicit link parameters.
  const injection=await call('Page.addScriptToEvaluateOnNewDocument',{source:'Object.defineProperty(window,"sessionStorage",{get(){throw new Error("Blocked")}});'})
  await go(base+'index.html?zimmer=see&anreise=2032-07-01&abreise=2032-07-05')
  await click('.intro .button')
  await click('.room-actions [data-detail]')
  await path('zimmer-see.html')
  await view('[data-total]','584 €')
  await click('.room-planner [data-continue]')
  await path('anfrage.html')
  await view('[data-total]','584 €')
  await call('Page.removeScriptToEvaluateOnNewDocument',injection)
  console.log('Selection with sessionStorage blocked OK.')

  // Force decoding to fail locally. Nothing must replace the last good image.
  await go(base+'index.html?zimmer=garten')
  await click('.intro .button')
  await until(()=>document.querySelector('.room-art .ts-window img').naturalWidth>0)
  await evaluate(()=>{
    const decode=HTMLImageElement.prototype.decode
    HTMLImageElement.prototype.decode=function(){
      return this.src.endsWith('/zimmer.jpg') ? Promise.reject(Error('Unavailable image')) : decode.call(this)
    }
  })
  await click('input[value="see"]')
  await until(()=>document.querySelector('[data-announcement]').textContent.includes('nicht verfügbar'))
  assert(await evaluate(()=>document.querySelector('.room-art .ts-window img').src.endsWith('maulbeerzimmer.jpg')))
  await click('input[value="dach"]')
  await until(()=>document.querySelector('.room-art .ts-window img').src.endsWith('/garten.jpg'))
  assert.equal(issues.length,0)
  console.log('Old image is kept on decode failure, next selection recovers.')
}))
