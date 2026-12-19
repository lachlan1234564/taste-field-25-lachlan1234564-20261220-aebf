/* Optional end-to-end test. Uses an existing Playwright Core + Chrome installation. */
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { join,resolve } = require('node:path');
const root = resolve(__dirname,'../site');
const folder = 'https://example.invalid/local/demo/seitensprung/';
const localFile = pathToFileURL(root + '/').href;
const clean = text => text.trim().replace(/\s+/g,' ');
const messages = [];
const errors = [];
let browser;

async function inspect({width,height,touch=false,base=folder,motion='reduce',colorScheme='light'}) {
  const context = await browser.newContext({
    viewport:{width,height},isMobile:touch, hasTouch:touch, reducedMotion:motion,
    locale:'de-DE',timezoneId:'Australia/Sydney',colorScheme, serviceWorkers:'block'
  });
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  const id=width+'px, '+(base===folder?'subfolder':'disk');
  const report = message=>messages.push(id+' / '+message);
  const fail = message=>errors.push(id+' / '+message);
  page.on('console',entry=>{if(entry.type()==='error')fail(entry.text())});
  page.on('pageerror',error=>fail(error.message));
  page.on('request',request=>{
    const url=request.url();
    if (!url.startsWith('data:') && (!url.startsWith(base)||request.method()!=='GET')) fail('Non-local request: '+url);
  });
  // Intercept the entire test host. No server, DNS lookup or live requests.
  await context.route('**/*',async route=>{
    const url=route.request().url();
    if (base===folder && url.startsWith(folder)) {
      const pathname=new URL(url).pathname.slice(new URL(folder).pathname.length);
      return route.fulfill({path:join(root,decodeURIComponent(pathname))});
    }
    if (url.startsWith(localFile) || url.startsWith('data:')) return route.continue();
    return route.abort();
  });
  const el=selector=>page.locator(selector);
  const go=async url=>{await page.goto(base+url);await page.evaluate(()=>document.fonts.ready)};
  async function activate(selector) {
    const item=el(selector);
    if(touch) await item.tap(); else await item.click();
  }
  const textOf=async selector=>clean(await el(selector).innerText());
  const read=async selector=>clean(await el(selector).textContent());
  async function validScreen() {
    assert(await page.evaluate(()=> document.fonts.check('560 18px Figtree') && document.documentElement.scrollWidth <= innerWidth+1), 'Type or viewport');
    const photos=await page.evaluate(async()=>{
      const elements=[...document.images].filter(i=>!i.classList.contains('ts-paint'));
      await Promise.all(elements.map(im=>{im.loading='eager';return im.decode().catch(()=>null)}));
      return elements.filter(i=>!i.naturalWidth).map(i=>i.src);
    });
    assert.deepEqual(photos,[]);
  }
  async function selected(service,barber,day=null) {
    const expected=service==='bart'?'48 €':'34 €';
    assert(await el('input[name="leistung"][value="'+service+'"]').isChecked());
    assert(await el('input[name="barbier"][value="'+barber+'"]').isChecked());
    assert((await textOf('.service-choice-label:has(input:checked)')).includes(expected));
    assert.equal(await read('[data-price]'),expected);
    assert((await read('[data-mobile-name]')).includes(expected));
    if (day) assert.equal(await el('.days [aria-pressed=true]').getAttribute('data-day'),day);
  }
  async function clickMenu(link) {
    if(await el('.menu-toggle').isVisible()) await activate('.menu-toggle');
    await activate('#nav-links a[href*="'+link+'"]');
  }
  try {
    await go('index.html');
    await validScreen();
    assert((await textOf('.offer-prices')).includes('34 €'));
    assert((await textOf('.offer-prices')).includes('48 €'));
    if(touch){
      await activate('.menu-toggle');
      assert(await el('#nav-links').isVisible());
      await page.keyboard.press('Escape');
      assert(!(await el('#nav-links').isVisible()));
      assert(await el('.menu-toggle:focus').count());
    }
    await activate('.gallery-step.next');
    await page.waitForSelector('.frames:not(.moving) [aria-current="true"] [data-photo="bart"]');
    await el('.gallery-step.next').focus();
    await page.keyboard.press('ArrowLeft');
    await page.waitForSelector('.frames:not(.moving) [aria-current="true"] [data-photo="schnitt"]');
    if (touch) {
      const session=await context.newCDPSession(page);
      const rect=await el('.proof-stage').boundingBox();
      const y=Math.round(rect.y+rect.height*.55);
      const gesture = (type,x) => session.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x:Math.round(x),y}]:[]});
      await gesture('touchStart',width*.7);
      await gesture('touchMove',width*.5);
      await gesture('touchMove',width*.28);
      await gesture('touchEnd');
      await page.waitForSelector('.frames:not(.moving) [aria-current="true"] [data-photo="bart"]');
    }
    report('gallery and menu');
    await clickMenu('preise');
    await el('.prices').scrollIntoViewIfNeeded();
    await activate('.price-row [data-service="bart"]');
    await page.waitForURL(/termin\.html/);
    await selected('bart','alle');
    await activate('.barber-options label:has(input[value=malik])');
    await activate('.time-slots button:first-child');
    await activate('.days button:nth-child(2)');
    await selected('bart','malik');
    assert.equal(await el('.time-slots button[aria-pressed=true]').count(),0);
    assert(await el('.book-demo').isDisabled());
    await activate('.next-days');
    await activate('.days button:last-child');
    const day=await el('.days button:last-child').getAttribute('data-day');
    await selected('bart','malik',day);
    await page.reload();
    await selected('bart','malik',day);
    await activate('.time-slots button:last-child');
    const time=await textOf('.time-slots button:last-child');
    const forward=width<=850?'.mobile-next':'.book-demo';
    await activate(forward);
    await page.waitForSelector('[data-step="review"]');
    assert.equal(await textOf('[data-name]'),'Haarschnitt + Bart');
    assert.equal(await textOf('[data-price]'),'48 €');
    assert.equal(await textOf('[data-duration]'),'45 Min.');
    assert.equal(await textOf('[data-who]'),'bei Malik');
    assert((await textOf('[data-time]')).startsWith(time));
    await validScreen();
    await page.keyboard.press('Escape');
    await selected('bart','malik',day);
    assert.equal(await el('.time-slots button:focus[aria-pressed=true]').count(),1);
    await activate(forward);
    await activate('.book-demo');
    assert.equal(await textOf('.book-intro h1'),'Demo abgeschlossen');
    await activate('.ts-terms a');
    assert.equal(await textOf('.book-intro h1'),'Demo abgeschlossen');
    await page.reload();
    assert.equal(await textOf('.book-intro h1'),'Demo abgeschlossen');
    assert.equal(await textOf('[data-price]'),'48 €');
    await activate('.edit-demo');
    await selected('bart','malik',day);
    assert.equal(await textOf('.time-slots button[aria-pressed=true]'),time);
    await activate('.prev-days');
    await selected('bart','malik');
    report('€48, barber, date, live summary, reload, review, edit and local finish');

    await clickMenu('team.html');
    await page.waitForURL(/team\.html/);
    await validScreen();
    assert.equal(await el('section.profile').count(),2);
    for(const key of ['toni','malik']){
      assert(await el('#'+key).evaluate(e=>{
        const a=e.querySelector('.bio p').getBoundingClientRect();
        const b=e.querySelector('.profile-example img').getBoundingClientRect();
        return b.bottom<=a.top || b.top>=a.bottom || b.left>=a.right || b.right<=a.left;
      }), 'profile picture clear of biography');
    }
    await activate('#toni a[data-person=toni]');
    await page.waitForURL(/termin\.html/);
    await selected('bart','toni');
    await el('input[name=leistung]:checked').focus();
    await page.keyboard.press('ArrowUp');
    await selected('schnitt','toni');
    await activate('.days button:nth-child(4)');
    await activate('.time-slots button:first-child');
    await selected('schnitt','toni');
    await activate(forward);
    assert.equal(await textOf('[data-name]'),'Haarschnitt');
    assert.equal(await textOf('[data-price]'),'34 €');
    assert.equal(await textOf('[data-who]'),'bei Toni');
    assert.equal(await textOf('[data-duration]'),'30 Min.');
    await page.goBack();
    await page.waitForSelector('[data-step="choose"]');
    await selected('schnitt','toni');
    await page.goForward();
    await page.waitForSelector('[data-step="review"]');
    await activate('.book-demo');
    await activate('.book-demo');
    await selected('schnitt','alle');
    assert.equal(await el('.time-slots [aria-pressed=true]').count(),0);
    await page.goBack();
    await page.waitForSelector('[data-step=done]');
    assert.equal(await textOf('[data-who]'),'bei Toni');
    await page.goForward();
    await page.waitForSelector('[data-step=choose]');
    report('profiles, keyboard, €34, back, forward and reset');

    await activate('.main-nav .brand');
    await page.waitForURL(/index\.html/);
    await activate('button[data-quick=bart]');
    await activate('.quick-days button:nth-child(3)');
    const quickDay=await el('.quick-days [aria-pressed=true]').getAttribute('data-day');
    await activate('.time-preview [data-book]');
    await page.waitForURL(/termin\.html/);
    await selected('bart','alle',quickDay);
    await go('termin.html?leistung=falsch&barbier=unbekannt&tag=1970-01-01&zeit=04:30');
    await selected('schnitt','alle');
    assert(await el('.book-demo').isDisabled());
    await validScreen();
    report('home preview, invalid URL defaults and no external actions');
  } catch (error) {
    fail(page.url()+' '+error.stack);
  } finally {
    await context.close();
  }
}
(async()=>{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL || 'chrome',args:['--disable-background-networking','--no-first-run','--disable-component-update']});
  try {
    for(const options of [
      [{width:1440,height:900,motion:'no-preference'},{width:390,height:844,touch:true}],
      [{width:320,height:670,touch:true,base:localFile},{width:1024,height:768,base:localFile,colorScheme:'dark'}]
    ]) await Promise.all(options.map(inspect));
  } finally {await browser.close()}
  for(const result of messages)console.log('PASS',result);
  if(errors.length){for(const error of errors)console.error('FAIL',error);process.exitCode=1}
})().catch(error=>{console.error(error);process.exitCode=1});
