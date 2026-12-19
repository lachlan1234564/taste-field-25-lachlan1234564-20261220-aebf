// Optional smoke tests. They use Chrome and playwright-core but ship no browser code.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {readdir, readFile, stat} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {join, extname} from 'node:path'
import {courses, capacity} from './data.mjs'

const {chromium} = createRequire(import.meta.url)('playwright-core')
const base = new URL('../site/', import.meta.url)
const pages = (await readdir(base)).filter(file => file.endsWith('.html'))
const html = new Map(await Promise.all(pages.map(async file => [file, await readFile(new URL(file, base), 'utf8')])))
assert.equal(pages.length, 4)
assert.deepEqual(courses.map(c=>c.price), [68,82])
assert.equal(courses.filter(c=>c.vegetarian).length,1)
for (const course of courses) {
  assert.equal(new Set(course.slots.map(slot=>slot.date)).size,course.slots.length)
  for (const slot of course.slots) {
    assert(slot.free > 0 && slot.free <= capacity)
    assert.equal(new Date(slot.date).toISOString().slice(0,10),slot.date)
  }
}
for (const [file, source] of html) {
  const ids = [...source.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1])
  assert.equal(new Set(ids).size, ids.length, 'Repeated ID: '+file)
  const paths = [...source.matchAll(/\s(?:src|href)="([^"]+)"/g)].map(m=>m[1])
  for (const [,group] of source.matchAll(/srcset="([^"]+)"/g)) {
    paths.push(...group.split(',').map(entry => entry.trim().split(' ')[0]))
  }
  for (const ref of paths) {
    assert(!/^(?:\/|[a-z]+:)/i.test(ref), 'Non-relative link: '+ref)
    const dest = new URL(ref, new URL(file,base))
    assert(dest.href.startsWith(base.href))
    assert((await stat(dest)).isFile())
    if (dest.hash) {
      const target = html.get(dest.pathname.split('/').at(-1))
      assert(target?.includes(`id="${dest.hash.slice(1)}"`), 'Missing fragment: '+ref)
    }
  }
}
console.log('Checked page links, fragments, image candidates, prices and dates.')

// This fake subpath is intercepted in memory. No server and no real requests.
const mount = 'https://example.invalid/kurse/wien/morgenrot/'
const mimeTypes = {'.html':'text/html; charset=utf-8', '.svg':'image/svg+xml', '.css':'text/css', '.js':'text/javascript', '.webp':'image/webp'}
const browser = await chromium.launch(process.env.CHROME_PATH ?
  {executablePath:process.env.CHROME_PATH} : {channel:'chrome'})
const issues = []
const clean = str=>str.replace(/\s+/g,' ').trim()
try {
  for (const [width, height, useFiles] of [[1440,900,false],[390,844,false],[320,720,true],[1024,768,true]]) {
    const start = useFiles ? base.href : mount
    const phone = width<600
    const page = await browser.newPage({
      viewport:{width,height}, hasTouch:phone, isMobile:phone, locale:'de-AT',
      reducedMotion:width===320?'reduce':'no-preference',
      colorScheme:[390,1024].includes(width)?'dark':'light', serviceWorkers:'block'
    })
    page.setDefaultTimeout(4000)
    page.on('pageerror', err=>issues.push(err.message))
    page.on('console', msg=>{ if(msg.type()==='error') issues.push(msg.text()) })
    page.on('request', req=>{
      if(!req.url().startsWith(start) || req.method()!=='GET') issues.push('Unexpected request '+req.url())
    })
    if (!useFiles) await page.route('**/*', async route=>{
      const target = new URL(route.request().url())
      if (!target.href.startsWith(mount)) return route.abort()
      const file = join(fileURLToPath(base), target.pathname.slice(new URL(mount).pathname.length))
      const contentType=mimeTypes[extname(file)]
      if (!contentType) return route.abort()
      await route.fulfill({body:await readFile(file),contentType})
    })

    const el = selector=>page.locator(selector)
    const tap = async selector => phone ? el(selector).tap() : el(selector).click()
    const text = async selector => clean(await el(selector).innerText())
    const view = async name=>{
      await page.goto(start+name)
      await page.evaluate(()=>document.fonts.ready)
      assert.equal(await page.locator('h1').count(),1)
      assert((await page.evaluate(()=>document.scrollingElement.scrollWidth))<=width+1)
    }
    const more = 'button[data-delta="1"]'
    const less = 'button[data-delta="-1"]'

    await view('index.html')
    assert(await el('.intro .ts-button').isVisible())
    if (phone) {
      await tap('.menu .ts-fold')
      assert(await el('.menu .ts-routes').isVisible())
      await page.keyboard.press('Escape')
      assert(!await el('.menu .ts-routes').isVisible())
    } else {
      // Read the kitchen sequence in both directions.
      for (const i of [0,1,2,1,0]) {
        await el('.tc-copy').nth(i).evaluate(item=>item.scrollIntoView({block:'center'}))
        await page.waitForFunction(i=>document.querySelectorAll('.school-step')[i].hasAttribute('data-active'),i)
      }
      await page.evaluate(()=>scrollTo(0,0))
    }
    await tap('.intro .ts-button')
    await page.waitForURL("**/index.html#kurse")
    assert(await el('#kurse .course-open').count()===2)
    await tap('.course-open[href="pasta-von-hand.html"]')
    await page.waitForURL('**/pasta-von-hand.html')
    assert.equal(await text('h1'),'Pasta von Hand')
    const stage = el('.course-gallery .scene-stage')
    if (phone) {
      const cdp = await page.context().newCDPSession(page)
      const bounds = await stage.boundingBox()
      const touch = (type,offset) => cdp.send('Input.dispatchTouchEvent', {
        type, touchPoints: offset === null ? [] :
          [{x: bounds.x + offset * bounds.width, y:bounds.y + bounds.height/2}]
      })
      await touch('touchStart',.8)
      await touch('touchMove',.55)
      await touch('touchMove',.2)
      await touch('touchEnd',null)
      await page.waitForSelector('[data-view="1"][aria-pressed="true"]')
      await cdp.detach()
    }
    await el('[data-view="0"]').focus()
    await page.keyboard.press('End')
    await page.waitForSelector('[data-view="2"][aria-pressed="true"]')
    for (const key of ['ArrowLeft','ArrowRight','Home']) await page.keyboard.press(key)
    await page.waitForSelector('[data-view="0"][aria-pressed="true"]')
    assert.equal(await stage.locator('img[data-active]').count(),1)
    await tap(more)
    assert.equal(await text('.total [data-total]'),'136 €')
    await tap('.date-choice:nth-child(2)')
    assert(await el('[name=termin][value="2027-01-23"]').isChecked())
    await tap('[data-ingredients-link]')
    await el('.ingredients-toggle[open]').waitFor()
    assert((await text('.ingredients-toggle')).includes('Blattspinat'))
    await page.waitForFunction(()=>document.querySelector('.ingredients-toggle').getBoundingClientRect().top<65)
    await tap('[data-prepare]')
    assert.equal(await text('dialog [data-date-text]'),'Samstag, 23. Jänner 2027')
    assert.equal(await text('dialog [data-seats-text]'),'2 Plätze')
    assert.equal(await text('dialog [data-total]'),'136 €')
    assert((await text('dialog .ingredients')).includes('Weizen (Gluten)'))
    assert((await text('dialog .allergens')).includes('Eier und Milch'))
    assert(await el('dialog .ingredients').evaluate(node => node.firstElementChild.matches('.allergens')))
    const review = el('.review-body')
    await review.focus()
    await page.keyboard.press('End')
    await page.waitForFunction(() => {
      const body = document.querySelector('.review-body')
      return body.scrollHeight - body.scrollTop <= body.clientHeight + 2
    })
    await page.keyboard.press('Escape')
    await page.waitForSelector('[data-prepare]:focus')
    assert(await el('.ingredients-toggle').evaluate(d=>d.open))
    await tap('[data-prepare]')
    assert.equal(await review.evaluate(body=>body.scrollTop),0)
    await tap('[data-simulate]')
    assert.equal(await text('dialog h2'),'Anfrage simuliert')
    await tap('dialog .review-actions [data-close]')
    await page.waitForSelector('.date-choice input:checked:focus')
    assert.equal(await text('.total [data-total]'),'136 €')

    // If a larger party no longer fits, never move it to a different day silently.
    await tap(more)
    assert(await el('[data-prepare]').isDisabled())
    assert.equal(await el('input[name=termin]:checked').count(),0)
    assert(await el('[data-notice]').isVisible())
    await tap(less)
    assert(await el('[name=termin][value="2027-01-23"]').isChecked())
    await page.reload()
    assert(await el('[name=termin][value="2027-01-23"]').isChecked())
    assert.equal(await text('.total [data-total]'),'136 €')

    await view('index.html#zutaten')
    await tap('.pantry details:first-of-type summary')
    assert((await text('.pantry details:first-of-type')).includes('Ricotta'))
    await tap('.pantry details:first-of-type summary')
    await tap('.planner [data-view="1"]')
    await page.waitForSelector('.planner [data-view="1"][aria-pressed="true"]')
    await tap('.planner [data-view="0"]')
    await page.waitForSelector('.planner [data-view="0"][aria-pressed="true"]')
    await tap(more)
    assert((await text('[data-totals]')).includes('204 €'))
    await tap(less)
    await tap('[data-plan-link]')
    await page.waitForURL('**/termine.html?plaetze=2')
    assert.equal(await text('[data-results]'),'6 Termine für 2 Plätze')
    assert.equal(await el('.slot a:visible').count(),6)
    await tap('.course-filter label:has([value="wien"])')
    assert.equal(await el('.slot a:visible').count(),3)
    await tap('a[href^="wiener-klassiker.html?termin=2027-02-06"]')
    await page.waitForURL('**/wiener-klassiker.html?*')
    assert.equal(await text('h1'),'Wiener Klassiker')
    assert.equal(await text('.total [data-total]'),'164 €')
    assert(await el('[name=termin][value="2027-02-06"]').isChecked())
    await tap('.ingredients-toggle summary')
    assert((await text('.ingredients-toggle')).includes('Kalbfleisch'))
    await tap('[data-prepare]')
    assert.equal(await text('dialog [data-date-text]'),'Samstag, 6. Februar 2027')
    assert.equal(await text('dialog [data-total]'),'164 €')
    await tap('dialog .close')
    await page.goBack()
    assert.equal(await text('[data-results]'),'3 Termine für 2 Plätze · Wiener Klassiker')

    await view('termine.html?plaetze=8')
    assert.equal(await el('.slot a:visible').count(),2)
    assert(await el(more).isDisabled())
    await view('wiener-klassiker.html?termin=unbekannt&plaetze=3')
    assert(await el('[data-prepare]').isDisabled())
    await tap('.date-choice:last-child')
    assert(await el('[data-prepare]').isEnabled())
    assert.equal(await text('.total [data-total]'),'246 €')
    await view('pasta-von-hand.html?termin=2027-02-04&plaetze=2')
    assert(await el('[data-prepare]').isDisabled())
    assert(await el('.date-choice:nth-child(3) input').isDisabled())
    await tap('.date-choice:last-child')
    assert.equal(await text('.total [data-total]'),'136 €')
    await view('pasta-von-hand.html?plaetze=-4')
    assert(await el(less).isDisabled())
    assert.equal(await text('.total [data-total]'),'68 €')
    // Native keyboard controls, including skipping the disabled one-seat date.
    await el(more).focus()
    for (const key of ['Space','Tab','ArrowDown','ArrowDown','Tab','Enter']) await page.keyboard.press(key)
    assert(await el('.date-choice:last-child input').isChecked())
    assert(await el('.ingredients-toggle').evaluate(item=>item.open))
    await page.keyboard.press('Tab')
    await page.keyboard.press('Enter')
    await page.waitForSelector('dialog[open]')
    assert.equal(await text('dialog [data-total]'),'136 €')
    await page.keyboard.press('Escape')
    await page.waitForSelector('[data-prepare]:focus')
    // A queued close event must not undo the user's next focus move.
    assert(await page.evaluate(async()=>{
      const gallery = document.querySelector('[data-view="0"]')
      const dialog = document.querySelector('dialog')
      document.querySelector('[data-prepare]').click()
      const closed = new Promise(resolve=>dialog.addEventListener('close',resolve,{once:true}))
      dialog.close()
      gallery.focus()
      await closed
      return document.activeElement===gallery
    }))
    // Simulate a decode error, then navigate through the remaining pictures.
    await stage.locator('img').nth(1).evaluate(image=>{
      image.decode = () => Promise.reject(new Error('test-only: image unavailable'))
    })
    await el('[data-view="0"]').focus()
    await page.keyboard.press('ArrowRight')
    await page.waitForSelector('[data-view="1"]:disabled')
    assert(await el('[data-view="0"]:focus[aria-pressed=true]').count())
    assert(await stage.locator('img').first().isVisible())
    await page.keyboard.press('ArrowRight')
    await page.waitForSelector('[data-view="2"][aria-pressed=true]')
    await page.keyboard.press('ArrowLeft')
    await page.waitForSelector('[data-view="0"][aria-pressed=true]')
    await page.close()
    console.log(`Passed ${width} × ${height}, ${useFiles?'direct files':'mock subfolder'}, ${phone?'touch':'mouse'}.`)
  }
  // The course and menu information remains usable when scripting is disabled.
  for (const width of [320,1440]) {
    const off = await browser.newPage({javaScriptEnabled:false,viewport:{width,height:800}})
    off.setDefaultTimeout(3000)
    off.on('request', req=>{ if (!req.url().startsWith(base.href)) issues.push('Non-local request '+req.url()) })
    for (const file of pages) {
      await off.goto(base.href+file)
      assert(await off.locator('.menu a[href="termine.html"]').isVisible())
      assert.equal(await off.locator('button:visible, input:visible').count(),0)
      assert(await off.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1))
      if (file==='termine.html') {
        assert.equal(await off.locator('.slot:visible').count(),8)
      } else {
        await off.locator('summary').first().click()
        assert(await off.locator('details[open] .allergens').isVisible())
        if (file!=='index.html') assert.equal(await off.locator('.date-choice:visible').count(),4)
      }
    }
    await off.close()
    console.log(`Static fallback passed at ${width}px.`)
  }
} finally { await browser.close() }
assert.deepEqual(issues, [])
console.log('No unexpected requests or browser errors.')
