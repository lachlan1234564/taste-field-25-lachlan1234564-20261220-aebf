// Offline acceptance checks. Playwright Core is only used here, never in the site.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import '../site/assets/programm.js';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const chromePath = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const site = fileURLToPath(new URL('../site/', import.meta.url));
const local = pathToFileURL(site).href;
const nested = 'http://127.0.0.1:43453/spielorte/bremen/kino-nord/';
const { days, films, shows, prices, seats } = globalThis.KinoNord;
const problems=[];
const q = '?vorstellung=fr-gegenstrom#regulaer=1&ermaessigt=1&plaetze=C3.C4';
const clean = s => s.replace(/\s+/g,' ').trim();
const text = async (page, selector)=>clean(await page.locator(selector).innerText());
const visible = (page,selector)=>page.locator(selector).isVisible();
const paused = (page, condition) => page.waitForFunction(condition, undefined, {timeout:4500});
const navigate = (page, path) => page.goto(path, {waitUntil:'load'});
const allPages = readdirSync(site).filter(f=>f.endsWith('.html'));

function staticChecks() {
  assert.equal(days.length,2);
  assert.equal(films.length,3);
  assert.deepEqual(prices,{regular:10,reduced:7});
  assert.equal(shows.filter(s=>s.captions).length,1);
  for (const day of days) {
    const schedule=shows.filter(s=>s.day===day);
    assert.deepEqual(new Set(schedule.map(s=>s.film.id)),new Set(films.map(f=>f.id)));
    assert.equal(new Date(day.iso).toLocaleDateString('de-DE',{weekday:'long',timeZone:'UTC'}),day.name);
    for (const [i,s] of schedule.entries()) {
      if(i>0) assert.ok(s.time>schedule[i-1].finish);
      assert.equal(new Set(s.taken).size,s.taken.length);
      assert.ok(s.taken.every(id=>seats.includes(id)));
      const minutes=t=>Number(t.slice(0,2))*60+Number(t.slice(3));
      assert.equal(minutes(s.finish)-minutes(s.time),s.film.minutes);
    }
  }
  for (const file of allPages) {
    const html=readFileSync(site+file,'utf8');
    assert.ok(html.includes('<html lang="de">'));
    assert.doesNotMatch(html,/<form|<iframe|<base\s|<\/?object\b|http[s]?:\/\//i);
    const links=[...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(m=>m[1]);
    for (const set of html.matchAll(/srcset="([^"]+)"/g))
      links.push(...set[1].split(',').map(s=>s.trim().split(' ')[0]));
    const ids=[...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(ids.length,new Set(ids).size,file+' has duplicate IDs');
    for (const ref of links) {
      assert.doesNotMatch(ref,/^([a-z]+:|\/|\.\.)/i);
      const target=new URL(ref,local+file);
      const path=fileURLToPath(target);
      assert.ok(path.startsWith(site) && existsSync(path),`${file} -> ${path}`);
      if(target.hash) assert.ok(readFileSync(path,'utf8').includes(`id="${target.hash.slice(1)}"`),ref+' missing');
    }
  }
  console.log('✓ Static pages, language, IDs, links, files, dates, availability, runtimes and fares');
}

staticChecks();
const browser=await chromium.launch({headless:true,executablePath:chromePath});
async function tab(width,root=nested,options={}) {
  const phone=width<600;
  const context=await browser.newContext({
    viewport:{width, height:phone?844:900}, locale:'de-DE', deviceScaleFactor:1,
    isMobile:phone,hasTouch:phone,serviceWorkers:'block',colorScheme:phone?'dark':'light',
    reducedMotion:width===320?'reduce':'no-preference', ...options
  });
  const page=await context.newPage();
  page.setDefaultTimeout(5000);
  // All HTTP is intercepted, even the loopback address. No live server or outgoing traffic.
  await context.route(/^https?:/, async route=>{
    const request=route.request();
    if (/[?&](?:regulaer|ermaessigt|plaetze)=/.test(request.url())) problems.push('Ticket details in a request');
    if(request.url().startsWith(nested) && root===nested && request.method()==='GET') {
      const filename=decodeURIComponent(request.url().split('?')[0].slice(nested.length));
      const dest=resolve(site,filename || 'index.html');
      if(dest.startsWith(site) && existsSync(dest)) return route.fulfill({path:dest});
    }
    problems.push(`Unexpected request: ${request.url()}`);
    return route.abort();
  });
  page.on('pageerror',err=>problems.push(err.message));
  page.on('requestfailed',req=>{ if(!req.failure().errorText?.includes('ABORTED')) problems.push(req.url()+' '+req.failure().errorText) });
  return page;
}
async function inspect(page,relax=false) {
  // After a resize Chromium can cancel one srcset candidate and begin the next.
  await page.evaluate(async()=>{
    for (const image of document.images) if (image.getClientRects().length && image.loading==='lazy') image.loading='eager';
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  });
  await page.waitForFunction(()=>[...document.images].every(img=>!img.getClientRects().length || (img.complete && img.naturalWidth>0)));
  const stats=await page.evaluate(async()=>{
    await document.fonts.ready;
    const images=Array.from(document.images).filter(img=>img.getClientRects().length);
    if(images.length) await Promise.all(images.map(img=>img.decode()));
    return { width:document.documentElement.scrollWidth, window:innerWidth,
      failed:images.filter(img=>!img.naturalWidth).map(img=>img.currentSrc),
      missing:[...document.querySelectorAll('button,a')].filter(el=>el.getClientRects().length && !el.hasAttribute('aria-label') && !el.textContent.trim() && !el.querySelector('img') && !el.hasAttribute('aria-hidden')).map(el=>el.outerHTML),
      loaded: document.fonts.check('16px "Public Sans"') && [...document.fonts].some(face=>face.family.includes('Public Sans') && face.status==='loaded'), h1:[...document.querySelectorAll('h1')].filter(el=>el.checkVisibility({visibilityProperty:true})).length
    };
  });
  assert.equal(stats.width,stats.window,'Overflow at '+stats.window+'px in '+page.url());
  assert.deepEqual(stats.failed,[],'Image unavailable at '+page.url());
  assert.deepEqual(stats.missing,[]);
  assert.equal(stats.loaded,true);
  if (!relax) assert.equal(stats.h1,1);
}

async function flow(width,root) {
  const page=await tab(width,root);
  try {
    const act=selector=>page.locator(selector)[width<600?'tap':'click']();
    const clickAndVisit=async(selector, path)=>{
      await Promise.all([page.waitForURL(u=>u.pathname.endsWith('/'+path)),act(selector)]);
      await page.waitForLoadState('load');
      assert.ok(page.url().startsWith(root));
    };
    await navigate(page,root+'index.html');
    await inspect(page);
    assert.equal(await page.locator('.screening:visible').count(),3);
    assert.equal(await text(page,'.feature-copy:visible h1'),'Gegenstrom');
    if(width<600) {
      await act('.nav-toggle');
      assert.ok(await visible(page,'#menu'));
      await page.keyboard.press('Escape');
      assert.equal(await visible(page,'#menu'),false);
      assert.ok(await page.locator('.nav-toggle:focus').count());
    }
    await act('[data-next]');
    await paused(page,()=>!document.querySelector('[data-feature="1"]').inert);
    await act('[data-next]');
    await paused(page,()=>!document.querySelector('[data-feature="2"]').inert);
    assert.equal(await text(page,'.feature-copy:visible h1'),'Null Uhr');
    await act('[data-prev]');
    await paused(page,()=>!document.querySelector('[data-feature="1"]').inert);
    await act('[data-poster="0"]');
    await paused(page,()=>!document.querySelector('[data-feature="0"]').inert);
    await act('[data-day="sa"]');
    assert.equal(await page.locator('.screening:visible').count(),3);
    assert.equal(await page.locator('.screening:visible .captions').count(),0);
    assert.match(await page.locator('.feature-actions:visible .btn').getAttribute('href'),/sa-gegenstrom/);
    assert.equal(await text(page,'.feature-copy:visible time'),'17:30 Uhr');
    await act('#untertitel');
    assert.ok(await visible(page,'.nothing'));
    await act('[data-clear-filter]');
    assert.equal(await page.locator('.screening:visible').count(),3);
    await act('#untertitel');
    await act('[data-caption-day]');
    assert.equal(await page.locator('.screening:visible').count(),1);
    assert.equal(await page.locator('.screening:visible .captions').count(),1);
    await clickAndVisit('[data-show="fr-gegenstrom"] h3 a','gegenstrom.html');
    await inspect(page);
    assert.equal(await page.locator('.film-show').count(),2);
    assert.equal(await page.locator('.film-show .captions').count(),1);
    await clickAndVisit('.film-show:first-child .btn','tickets.html');
    assert.match(page.url(),/fr-gegenstrom/);
    await inspect(page);
    assert.equal(await page.locator('.seat').count(),48);
    assert.ok(await page.locator('[data-seat="C2"]').isDisabled());
    assert.ok(await page.locator('#check').isDisabled());
    assert.equal(await text(page,'[data-total]'),'0 €');
    await act('[data-kind="regular"][data-adjust="1"]');
    await act('[data-kind="reduced"][data-adjust="1"]');
    assert.equal(await text(page,'[data-total]'),'17 €');
    await act('[data-seat="C3"]');
    assert.ok(await page.locator('#check').isDisabled());
    await act('[data-seat="C4"]');
    assert.equal(await text(page,'[data-chosen]'),'C3, C4');
    assert.ok(await page.locator('#check').isEnabled());
    await act('[data-seat="D3"]');
    assert.ok(await page.locator('#check').isDisabled());
    await act('[data-seat="D3"]');
    await act('[data-kind="regular"][data-adjust="-1"]');
    assert.equal(await text(page,'[data-total]'),'7 €');
    assert.ok(await page.locator('#check').isDisabled());
    await act('[data-kind="regular"][data-adjust="1"]');
    await page.reload();
    assert.equal(await text(page,'[data-chosen]'),'C3, C4');
    assert.equal(await text(page,'[data-total]'),'17 €');
    await clickAndVisit('#check','auswahl.html');
    assert.match(new URL(page.url()).hash, /plaetze=C3.C4/);
    await inspect(page);
    assert.equal(await text(page,'[data-seats-long]'),'Reihe C, Plätze 3 und 4');
    assert.equal(await text(page,'[data-price="regular"]'),'10 €');
    assert.equal(await text(page,'[data-price="reduced"]'),'7 €');
    assert.equal(await text(page,'[data-total]'),'17 €');
    assert.equal(await text(page,'[data-title]'),'Gegenstrom');
    assert.equal(await text(page,'[data-date]'),'Freitag, 15. Januar 2027');
    assert.equal(await text(page,'[data-time]'),'17:00 bis 18:42 Uhr');
    assert.ok(await visible(page,'[data-cc]'));
    assert.match(await text(page,'.demo-notice'),/nichts gebucht oder bezahlt/);
    await clickAndVisit('[data-edit]','tickets.html');
    assert.equal(await text(page,'[data-chosen]'),'C3, C4');
    await act('[data-seat="C4"]');
    await act('[data-seat="D4"]');
    await clickAndVisit('#check','auswahl.html');
    assert.match(await text(page,'[data-seats-long]'),/Reihe C, Platz 3.*Reihe D, Platz 4/);
    await clickAndVisit('.after-review .line-link','index.html');
    if(root===nested) {
      assert.equal(await page.locator('.screening:visible').count(),1);
      await clickAndVisit('.nav-tickets','auswahl.html');
      assert.equal(await text(page,'[data-total]'),'17 €');
      await act('[data-remove]');
      await page.keyboard.press('Escape');
      assert.equal(await visible(page,'dialog'),false);
      await act('[data-remove]');
      await Promise.all([page.waitForURL(/geloescht/),act('[data-confirm]')]);
      assert.match(await text(page,'[data-message]'),/gelöscht/);
      await clickAndVisit('[data-recover]','tickets.html');
      assert.ok(await visible(page,'#choose-show'));
    }
    console.log(`✓ Film → time → seats → €17 → review → edit at ${width}px (${root===local?'file':'nested folder'})`);
  } finally { await page.context().close() }
}

async function boundaries() {
  const page=await tab(1270);
  try {
    const load=path=>navigate(page,nested+path);
    for(const s of shows) {
      await load(s.film.id+'.html');
      await inspect(page);
      await page.locator(`.film-show .btn[href$="${s.id}"]`).click();
      await page.waitForLoadState('load');
      assert.equal(await text(page,'[data-title]'),s.film.title);
      assert.equal(await visible(page,'[data-cc]'),s.captions);
      assert.equal(await text(page,'[data-time]'),`${s.time} bis ${s.finish} Uhr`);
      assert.equal(await page.locator('.seat:disabled').count(),s.taken.length);
      assert.equal(await text(page,'[data-total]'),'0 €');
      const spot=seats.findLast(id=>!s.taken.includes(id));
      await page.locator(`[data-seat="${spot}"]`).click();
      assert.ok(await page.locator('#check').isDisabled());
      await page.locator('[data-kind="reduced"][data-adjust="1"]').click();
      await page.locator('#check').click();
      await page.waitForLoadState('load');
      assert.equal(await text(page,'[data-total]'),'7 €');
      assert.equal(await text(page,'[data-seats-long]'),`Reihe ${spot[0]}, Platz ${spot[1]}`);
      assert.equal(await visible(page,'[data-cc]'),s.captions);
    }
    for(const query of [q.replace('C3.C4','A2.C4'),q.replace('C3.C4','C3.C3'),q.replace('C3.C4','C4'),q.replace('=1','=-1'),q.replace('=1','=-5.3'),q.replace('=1','='+Number.MAX_SAFE_INTEGER),q.replace('fr-gegenstrom','unbekannt')]){
      await load('auswahl.html'+query);
      assert.equal(await visible(page,'#review'),false);
      assert.ok(await visible(page,'#no-selection'));
    }
    await load('tickets.html?vorstellung=fehlt');
    assert.ok(await visible(page,'.error-text'));
    await load('tickets.html?vorstellung=fr-gegenstrom#regulaer=0&ermaessigt=0&plaetze=');
    await page.locator('[data-kind="regular"][data-adjust="1"]').focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Space');
    await page.locator('[data-seat="A1"]').focus();
    await page.keyboard.press('ArrowRight');
    assert.ok(await page.locator('[data-seat="A4"]:focus').count(),'Skip blocked seats');
    await page.keyboard.press('Space');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    assert.ok(await page.locator('#check:focus').count());
    await page.keyboard.press('Enter');
    await page.waitForURL(/auswahl.html/);
    assert.equal(await text(page,'[data-total]'),'20 €');
    assert.match(await text(page,'[data-seats-long]'),/Reihe A, Platz 4.*Reihe B, Platz 4/);
    console.log('✓ All six shows, seats first, keyboard navigation, occupied, duplicate and invalid input');
  } finally { await page.context().close() }
}
async function interactions() {
  const phone=await tab(390);
  const go=route=>navigate(phone,nested+route);
  try {
    await go('index.html');
    await phone.evaluate(()=>Promise.all(Array.from(document.images).filter(img=>img.closest('.covers')).map(img=>img.decode())));
    const start=await phone.locator('.gallery-controls').boundingBox();
    const cdp=await phone.context().newCDPSession(phone);
    const swipe=async(x,dx)=>{
      const touch=async(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points});
      await touch('touchStart',[{x,y:246}]);
      for (let i=1;i<=8;i++) await touch('touchMove',[{x:x+dx*i/8,y:246}]);
      await touch('touchEnd',[]);
    };
    await swipe(125,-90);
    await paused(phone,()=>!document.querySelector('[data-feature="1"]').inert);
    assert.equal(await text(phone,'.feature-copy:visible h1'),'Hitzefrei');
    await swipe(125,120);
    await paused(phone,()=>!document.querySelector('[data-feature="0"]').inert);
    // Multiple requests in one frame should resolve to the last choice.
    await phone.evaluate(()=>{
      document.querySelector('[data-prev]').click();
      document.querySelector('[data-next]').click();
      document.querySelector('[data-prev]').click();
    });
    await paused(phone,()=>!document.querySelector('[data-feature="2"]').inert);
    assert.equal(await text(phone,'.feature-copy:visible h1'),'Null Uhr');
    assert.deepEqual(await phone.locator('.gallery-controls').boundingBox(), start);
    await phone.locator('[data-day="sa"]').tap();
    await phone.locator('.feature-actions:visible .btn').tap();
    await phone.waitForURL(/sa-null-uhr/);
    assert.equal(await text(phone,'[data-time]'),'20:00 bis 21:38 Uhr');
    assert.ok(!await visible(phone,'[data-cc]'));
    await phone.locator('[data-kind="regular"][data-adjust="1"]').tap();
    await phone.locator('[data-seat="B4"]').tap();
    await phone.locator('.plain-back').tap();
    await phone.waitForURL(/tickets.html#programm/);
    await phone.locator('[data-show="sa-gegenstrom"] .btn').tap();
    assert.equal(await text(phone,'[data-total]'),'0 €');
    await phone.locator('.nav-tickets').tap();
    await phone.waitForURL(/sa-null-uhr/);
    assert.equal(await text(phone,'[data-chosen]'),'B4');
    assert.equal(await text(phone,'[data-total]'),'10 €');
    await phone.locator('#check').tap();
    await phone.waitForURL(/auswahl.html/);
    await phone.goBack();
    assert.equal(await text(phone,'[data-chosen]'),'B4');
    await phone.goForward();
    assert.equal(await text(phone,'[data-seats-long]'),'Reihe B, Platz 4');
    await phone.locator('.nav-toggle').tap();
    await phone.locator('#menu [data-price-link]').tap();
    await phone.waitForURL(/kino.html#preise/);
    assert.equal(await phone.locator('#menu [data-price-link]').getAttribute('aria-current'),'location');
    await phone.locator('.nav-tickets').tap();
    assert.equal(await text(phone,'[data-seats-long]'),'Reihe B, Platz 4');
    console.log('✓ Touch swipes, rapid reversals, Saturday, retained choices, Back/Forward and menu links');
  } finally { await phone.context().close() }
  const desktop=await tab(1280);
  try {
    await navigate(desktop,nested+'index.html');
    // Stand in for a failed image decode without causing an external request.
    await desktop.evaluate(()=>{
      const next=document.querySelector('[data-poster="1"] img');
      next.decode=()=>Promise.reject(new Error('Image could not be decoded'));
      document.querySelector('[data-next]').click();
    });
    await paused(desktop,()=>document.querySelector('[data-poster="1"]').dataset.direct==='true');
    assert.equal(await text(desktop,'.feature-copy:visible h1'),'Gegenstrom');
    await desktop.locator('[data-poster="1"]').click();
    await desktop.waitForURL(/hitzefrei.html/);
    console.log('✓ An unavailable poster leaves the current film visible and its alternative reachable');
  } finally { await desktop.context().close() }
  const limitPage=await tab(320);
  try {
    const s=shows[0], free=seats.filter(id=>!s.taken.includes(id));
    await navigate(limitPage,nested+`tickets.html?vorstellung=${s.id}#regulaer=${free.length}&ermaessigt=0&plaetze=${free.join('.')}`);
    assert.equal(await text(limitPage,'[data-total]'),`${free.length*10} €`);
    assert.equal(await limitPage.locator('[data-adjust="1"]:disabled').count(),2);
    await inspect(limitPage);
    await limitPage.locator('#check').tap();
    await limitPage.waitForURL(/auswahl.html/);
    await inspect(limitPage);
    assert.equal(await limitPage.locator('[data-seats-long] span').count(),6);
    console.log('✓ Maximum capacity, six rows and a three-digit total on a small phone');
  } finally { await limitPage.context().close() }
}
async function fallbacks() {
  const plain=await tab(390,nested,{javaScriptEnabled:false});
  try {
    await navigate(plain,nested+'index.html');
    assert.equal(await plain.locator('.screening:visible').count(),6);
    assert.equal(await plain.locator('.screening:visible .captions').count(),1);
    await plain.locator('[data-show="sa-null-uhr"] h3 a').click();
    await plain.waitForURL(/null-uhr.html/);
    assert.equal(await plain.locator('.film-show:visible').count(),2);
    console.log('✓ The programme and film pages remain readable without JavaScript');
  } finally { await plain.context().close() }

  const restricted=await tab(390);
  try {
    await restricted.addInitScript(()=>{
      Object.defineProperty(window,'sessionStorage',{get(){ throw new DOMException('Unavailable','SecurityError') }});
    });
    await navigate(restricted,nested+'tickets.html?vorstellung=fr-gegenstrom');
    await restricted.locator('[data-kind="regular"][data-adjust="1"]').tap();
    await restricted.locator('[data-kind="reduced"][data-adjust="1"]').tap();
    await restricted.locator('[data-seat="C3"]').tap();
    await restricted.locator('[data-seat="C4"]').tap();
    await restricted.locator('#check').tap();
    await restricted.waitForURL(/auswahl.html/);
    assert.equal(await text(restricted,'[data-seats-long]'),'Reihe C, Plätze 3 und 4');
    assert.equal(await text(restricted,'[data-total]'),'17 €');
    await restricted.locator('[data-edit]').tap();
    await restricted.waitForURL(/tickets.html/);
    assert.equal(await text(restricted,'[data-chosen]'),'C3, C4');
    console.log('✓ Review and edit without session storage');
  } finally { await restricted.context().close() }
}
async function reflow() {
  const page=await tab(320);
  const cdp=await page.context().newCDPSession(page);
  try {
    for(const name of allPages) {
      const target=nested+name+(['tickets.html','auswahl.html'].includes(name)?q:'');
      await navigate(page,target);
      for(const standard of [16,20,32]) {
        await cdp.send('Page.setFontSizes',{fontSizes:{standard}});
        await inspect(page);
      }
      await cdp.send('Page.setFontSizes',{fontSizes:{standard:16}});
      for (const width of [375,390,540,740,741,768,800,801,900,1024,1080,1091,1221,1440,1920,320]) {
        await page.setViewportSize({width,height:844});
        await inspect(page);
      }
    }
    console.log('✓ Layout, fonts and images on all pages from 320 to 1920 px, including enlarged default type');
  } finally { await page.context().close() }
}

try {
  await flow(1440,nested);
  await flow(390,nested);
  await flow(320,nested);
  await flow(390,local);
  await boundaries();
  await interactions();
  await fallbacks();
  await reflow();
  assert.deepEqual(problems,[]);
  console.log('✓ No page errors, missing resources or requests outside the test folder');
}finally {await browser.close()}

