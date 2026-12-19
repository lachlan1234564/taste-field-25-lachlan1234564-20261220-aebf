// Optional end-to-end checks in locally installed Chrome. Keep every request
// inside an intercepted subfolder. This launches no server and sends nothing.
import { strict as assert } from 'node:assert';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { subscribe, unsubscribe } from 'node:diagnostics_channel';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const base = 'http://127.0.0.1:5450/static/bibliothek%20west/bogen/';
const site = path.resolve('site');
// A detached macOS helper may inherit Chrome's output descriptors. Release
// this test's two read streams only after the real browser process exits.
const releaseOutput = ({process: child}) => child.once('exit', () => {
  child.stdout?.destroy();
  child.stderr?.destroy();
});
if (process.platform === 'darwin') subscribe('child_process', releaseOutput);
const browser = await chromium.launch({ channel:'chrome', headless:true });
if (process.platform === 'darwin') unsubscribe('child_process', releaseOutput);
const errors = [];
const shots = '.taste-skill/browser';
mkdirSync(shots, { recursive:true });
const save = async (page,key,fullPage = false) => {
  await page.evaluate(() => document.activeViewTransition?.finished);
  await page.evaluate(() => Promise.all([document.fonts.ready,...[...document.images].map(el=>el.decode())]));
  await page.screenshot({path:`${shots}/${key}.png`,fullPage,animations:'disabled',timeout:30000});
};
async function context(width, height, config = {}) {
  const ctx = await browser.newContext({
    viewport:{width,height}, locale:'de-DE', timezoneId:'Pacific/Auckland',
    isMobile:width < 600, hasTouch:width < 600, reducedMotion:config.reduce ? 'reduce':'no-preference',
    colorScheme:config.dark ? 'dark':'light'
  });
  await ctx.route('**/*', async route => {
    const r = route.request(), url = r.url();
    if (config.files && url.startsWith(pathToFileURL(site).href + '/')) return route.continue();
    if (r.method() === 'GET' && url.startsWith(base)) {
      const resource = decodeURIComponent(url.slice(base.length).split(/[?#]/)[0]) || 'index.html';
      const file = path.resolve(site, resource);
      if (file.startsWith(site + path.sep)) return route.fulfill({path:file});
    }
    errors.push('Unexpected request ' + url);
    return route.abort();
  });
  if (config.noStorage) {
    await ctx.addInitScript(() => {
      for (const k of ['localStorage','sessionStorage']) {
        Object.defineProperty(window, k, { get() { throw new DOMException('Offline', 'SecurityError'); } });
      }
    });
  }
  ctx.on('page', page => {
    page.setDefaultTimeout(10000);
    page.on('pageerror', e => errors.push(String(e)));
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  });
  return ctx;
}
const q = (p,sel) => p.locator(sel);
const text = async (p,sel) => (await q(p,sel).first().innerText()).trim().replace(/\u00AD/g,'');
async function click(p,sel) {
  const b = q(p,sel).first();
  const target = await b.evaluate(el => el.closest('button') ? null :
    (el.closest('a') || el.closest('tr[data-id]')?.querySelector('.record'))?.href);
  if (p.viewportSize().width < 600) await b.tap(); else await b.click();
  if (target) {
    await p.waitForURL(url => url.pathname === new URL(target).pathname && url.search === new URL(target).search);
    await p.waitForLoadState('load');
  }
}
async function hasText(p,sel,value) {
  const actual = await text(p,sel);
  assert(actual.includes(value), `${sel} should contain ${value}, got ${actual}`);
}
const statuses = p => q(p,'[data-period] span').evaluateAll(nodes => nodes.map(el => Number(el.textContent)));
async function verifyReport(p, expected) {
  const data = await p.locator('.summary tbody tr,.summary tfoot tr').evaluateAll(rows =>
    rows.map(r => [...r.querySelectorAll('.report-number span:nth-child(2),.report-total a')].map(el=>parseInt(el.textContent,10))));
  assert.deepEqual(data,expected);
  for (const [late,soon,later,all] of data) assert.equal(late+soon+later,all);
  for (let i=0; i<4; i++) assert.equal(data[0][i]+data[1][i],data[2][i]);
}
const initialTotals = [[1,2,4,7],[1,2,2,5],[2,4,6,12]];
const afterRenewal = [[0,2,5,7],[1,2,2,5],[1,4,7,12]];
const open = (p,file='') => p.goto(base+file,{waitUntil:'load'});
const closeNotice = p => click(p,'#feedback [data-act=dismiss]');
const report = p => click(p,'#header nav a[href*="bericht.html"]');
const queue = p => click(p,'#header nav a[href*="index.html"]');
const renew = '[data-act="renew"][data-book="sommer"]';
const blocked = '[data-act="blocked"][data-book="mitternacht"]';

async function scenario(width, height, dark = false) {
  const ctx = await context(width,height,{dark,reduce:width < 350});
  const p = await ctx.newPage();
  try {
    await open(p);
    await q(p,'.record').first().waitFor();
    assert.equal(await q(p,'tbody tr').count(),12);
    assert.deepEqual(await statuses(p),[12,2,4,6]);
    await save(p,width+'-queue');
    await click(p,'[data-period=late]');
    assert.equal(await q(p,'tbody tr').count(),2);
    await q(p,'#branch').selectOption('mitte');
    assert.deepEqual(await statuses(p),[7,1,2,4]);
    assert.equal(await q(p,'tbody tr').count(),1);
    await click(p,'#buch-sommer');
    assert(new URL(p.url()).pathname.endsWith('ausleihe.html'));
    await hasText(p,'.due-date','15. Juni 2026');
    await save(p,width+'-detail');
    await click(p,renew);
    await hasText(p,'dialog','29.06.2026');
    await save(p,width+'-confirm');
    await p.keyboard.press('Escape');
    assert.equal(await p.locator('dialog[open]').count(),0);
    await click(p,renew);
    await click(p,'[data-act=confirm-renew]');
    await hasText(p,'#feedback','29.06.2026');
    await hasText(p,'.due-date','29. Juni 2026');
    await hasText(p,'.facts','1 von 2');
    await hasText(p,'.history-block','Vom 15.06.2026 auf den 29.06.2026');
    await save(p,width+'-confirmed');
    await p.reload();
    await hasText(p,'.due-date','29. Juni 2026');
    await click(p,'.back-link');
    await hasText(p,'.empty','Keine passenden');
    assert.equal(await q(p,'#branch').inputValue(),'mitte');
    assert.equal(await q(p,'[data-period=late]').getAttribute('aria-pressed'),'true');
    await click(p,'.empty button');
    assert.deepEqual(await statuses(p),[12,1,4,7]);
    await click(p,blocked);
    await hasText(p,'dialog','Verlängerung nicht möglich');
    await hasText(p,'dialog','vorgemerkt');
    assert.equal(await q(p,'dialog [data-act="confirm-renew"]').count(),0);
    await save(p,width+'-hold');
    await click(p,'dialog [data-act=mark]');
    await hasText(p,'[data-id=mitternacht] .col-due','16.06.2026');
    await hasText(p,blocked,'Gemerkt');
    await closeNotice(p);
    await click(p,'#buch-mitternacht');
    await hasText(p,'.decision','Für die Rückgabe gemerkt');
    assert.equal(await q(p,'.decision [data-act=renew]').count(),0);
    await save(p,width+'-blocked-detail',true);
    await report(p);
    await verifyReport(p, afterRenewal);
    await hasText(p,'.renewal-line','Der große Sommer');
    await hasText(p,'.renewal-line','15.06.2026');
    await hasText(p,'.renewal-line','29.06.2026');
    await hasText(p,'#report .report-mark','Gemerkt');
    await save(p,width+'-report',true);
    await click(p,'.summary tbody tr:first-child .later a');
    assert.equal(await q(p,'#branch').inputValue(),'mitte');
    assert.equal(await q(p,'tbody tr').count(),5);
    await hasText(p,'[data-id=sommer] .col-due','29.06.2026');
    await click(p,'[data-id=sommer] .col-due');
    await hasText(p,'#detail .byline','Ewald Arenz');
    await click(p,'[data-act=undo]');
    await hasText(p,'.due-date','15. Juni 2026');
    await report(p);
    await verifyReport(p,initialTotals);
    assert.equal(await q(p,'.renewals').count(),0);
    await click(p,'#buch-mitternacht');
    await click(p,'[data-act=mark]');
    await hasText(p,'#feedback','entfernt');
    await queue(p);
    await click(p,'[data-book=flusskrebse]');
    await hasText(p,'#dialog','Limit erreicht');
    await p.keyboard.press('Escape');
    await click(p,'[data-book=bahnen]');
    await click(p,'[data-act=confirm-renew]');
    await hasText(p,'#feedback','01.07.2026');
    await closeNotice(p);
    await click(p,'[data-book=bahnen]');
    await hasText(p,'#dialog','Limit erreicht');
    await p.keyboard.press('Escape');
    await click(p,'#profile');
    await click(p,'#account-panel [data-act=reset]');
    await click(p,'[data-act=confirm-reset]');
    assert.deepEqual(await statuses(p),[12,2,4,6]);
    await report(p);
    await verifyReport(p,initialTotals);
    await queue(p);
    await q(p,'#search').fill('Sasa');
    assert.equal(await q(p,'tbody tr').count(),1);
    await hasText(p,'#list','Herkunft');
    await q(p,'#search').fill('keine Treffer <text>');
    await hasText(p,'#list','<text>');
    await click(p,'.empty button');
    if (width < 700) {
      await click(p,'.sort-small');
      await click(p,'[data-sort=title][data-desc=false]');
    } else await click(p,'[data-sort=title]');
    await hasText(p,'.book-title','22 Bahnen');
    await p.reload();
    await hasText(p,'.book-title','22 Bahnen');
    await click(p,'#scope button');
    assert.equal(await text(p,'.book-title'),'Der große Sommer');
    await open(p,'ausleihe.html?id=unbekannt');
    await hasText(p,'h1','nicht gefunden');
    await click(p,'.unknown a');
    assert.deepEqual(await statuses(p),[12,2,4,6]);
    console.log('Passed full touch/desktop journey at '+width+'px.');
  } catch (error) {
    await save(p,width+'-failure').catch(() => {});
    console.error('Failure on', p.url());
    throw error;
  } finally { await ctx.close(); }
}

async function secondTab() {
  const ctx=await context(1240,830);
  const a=await ctx.newPage(), b=await ctx.newPage();
  await open(a);
  await open(b,'ausleihe.html?id=sommer');
  await click(a,renew);
  await click(b,renew);
  await click(a,'[data-act=confirm-renew]');
  await click(b,'[data-act=confirm-renew]');
  await hasText(b,'dialog','schon geändert');
  await b.keyboard.press('Escape');
  await hasText(b,'.due-date','29. Juni 2026');
  await report(a);
  await verifyReport(a,afterRenewal);
  await click(b,renew);
  await click(b,'[data-act=confirm-renew]');
  await hasText(b,'.due-date','13. Juli 2026');
  await a.waitForSelector('#buch-sommer');
  await verifyReport(a, afterRenewal);
  console.log('Passed two-tab synchronization and stale confirmation.');
  await ctx.close();
}
async function keyboard() {
  const ctx = await context(1270,800,{reduce:true});
  const p = await ctx.newPage();
  await open(p,'index.html');
  const press = k => p.keyboard.press(k);
  const focused = async sel => assert(await q(p,sel).evaluate(el => el === document.activeElement), 'Expected focus on '+sel);
  await press('Tab');
  await focused('.skip');
  await press('Enter');
  await focused('#inhalt');
  await press('Tab');
  await focused('[data-period=alle]');
  await press('Tab');
  await press('Space');
  assert.equal(await q(p,'tbody tr').count(),2);
  await press('/');
  await focused('#search');
  await p.keyboard.type('Arenz');
  assert.equal(await q(p,'tbody tr').count(),1);
  await q(p,renew).focus();
  await press('Enter');
  await focused('#dialog-title');
  await press('Escape');
  await focused(renew);
  await press('Space');
  await press('Tab');
  await press('Tab');
  await press('Tab');
  await focused('[data-act=confirm-renew]');
  await press('Enter');
  await hasText(p,'.empty','Keine passenden');
  await focused('.empty button');
  await press('Enter');
  await focused('[data-period=alle]');
  await q(p,'#buch-prozess').focus();
  await p.evaluate(()=>document.getElementById('buch-prozess').scrollIntoView({block:'center'}));
  const before = await p.evaluate(()=>scrollY);
  await Promise.all([p.waitForURL('**/ausleihe.html*'),press('Enter')]);
  await click(p,'.back-link');
  await focused('#buch-prozess');
  const after = await p.evaluate(()=>scrollY);
  assert(Math.abs(after-before)<12,'List scroll position drifted');
  await q(p,'#profile').focus();
  await press('Enter');
  await press('Tab');
  await focused('#account-panel [data-act=help]');
  await press('Enter');
  await hasText(p,'dialog','Leihfristen und Hilfe');
  await press('Escape');
  await focused('#profile');
  await ctx.close();
  console.log('Passed keyboard selection, repeated modal entry, Escape, empty-filter recovery, scroll and focus return.');
}
async function portable(config) {
  const ctx=await context(390,844,config);
  const p=await ctx.newPage();
  await p.goto(config.files ? pathToFileURL(path.join(site,'index.html')).href : base+'index.html');
  await click(p,renew);
  await click(p,'[data-act=confirm-renew]');
  await hasText(p,'#feedback','29.06.2026');
  await report(p);
  await verifyReport(p,afterRenewal);
  await click(p,'.summary tfoot .later a');
  await click(p,'#buch-sommer');
  await hasText(p,'.due-date','29. Juni 2026');
  await click(p,'.back-link');
  await hasText(p,'[data-id=sommer] .col-due','29.06.2026');
  if (config.files) {
    await click(p,'#buch-sommer');
    await click(p,renew);
    await click(p,'[data-act=confirm-renew]');
    await hasText(p,'.due-date','13. Juli 2026');
    await p.goBack();
    await hasText(p,'[data-id=sommer] .col-due','13.07.2026');
    await p.reload();
    await hasText(p,'[data-id=sommer] .col-due','13.07.2026');
  }
  console.log('Passed ' + (config.files ? 'local file navigation.' : 'navigation without Web Storage.'));
  await ctx.close();
}
try {
  for (const [w,h] of [[1440,900],[390,844],[320,720],[768,1024]]) await scenario(w,h,w===390);
  await secondTab();
  await keyboard();
  await portable({noStorage:true});
  await portable({files:true});
  assert.deepEqual(errors,[]);
  console.log('No browser errors or external requests.');
} finally {
  await browser.close();
  if (errors.length) console.error(errors);
}

