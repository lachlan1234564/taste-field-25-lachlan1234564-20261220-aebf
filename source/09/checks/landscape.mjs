import {strict as assert} from 'node:assert'
import {start,fixture} from './browser.mjs'

const browser=await start()
try {
  for(const [width,height] of [[568,320],[640,390],[844,390],[932,430],[390,844]]) {
    const {page,goto,expectClean}=await fixture(browser,width,height,{file:true,reduced:true})
    await goto('index.html')
    const get = selector=>page.locator(selector).first()
    const tap = selector=>get(selector).tap()
    const fits = async selector=>get(selector).evaluate(e=>e.getBoundingClientRect().bottom<=innerHeight+1 && e.getBoundingClientRect().top>=0)
    assert(await fits('.hero-cta'))
    await tap('.location')
    await get('.photo-dialog[open]').waitFor()
    await tap('.photo-dialog [data-close]')
    assert(await get('.location:focus').count())
    await tap('.hero-cta')
    await tap('[data-compare]')
    await get('.comparison[open]').waitFor()
    await tap('.comparison tfoot [data-for=loop]')
    await page.waitForURL('**/reserve.html?walk=loop&party=2')
    await tap('[data-step="1"]')
    await tap('a.review-link')
    await page.waitForURL('**/review.html?walk=loop&party=3')
    assert.equal(await get('[data-total]').textContent(),'£168')
    await expectClean()
    await tap('.menu-toggle')
    await tap('.menu-pages a:nth-child(2)')
    await page.waitForURL('**/route.html?walk=loop&party=3')
    assert.equal(await get('#walk-title').textContent(),'Stackpole Head')
    await expectClean()
    console.log('PASS',browser.browserType().name(),width,height,'photo, compare, three walkers, review and route menu')
    await page.close()
  }
} finally {await browser.close()}
