// Optional browser regression suite. No HTTP server or external network required.
// Run with Chrome, or supply the engine names chrome, webkit and firefox.
import { chromium, webkit, firefox } from 'playwright-core';
import axe from 'axe-core';
import assert from 'node:assert/strict';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join, resolve, extname } from 'node:path';
import { existsSync } from 'node:fs';

const site = fileURLToPath(new URL('../site/', import.meta.url));
const nested = 'http://127.0.0.1:3999/pruebas/subcarpeta/suelo/';
const formats = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.webp': 'image/webp', '.svg': 'image/svg+xml'
};
const cases = [
  { width: 1440, height: 900, audit: true },
  { width: 390, height: 844, audit: true, dark: true },
  { width: 320, height: 720, file: true },
  { width: 1280, height: 800, noStore: true },
  { width: 390, height: 844, file: true, noStore: true },
  { width: 820, height: 1180, method: 'individual' },
  { width: 1366, height: 768, method: 'pickup', file: true },
  { width: 375, height: 812, method: 'menu' }
];
const orders = { croissant: 2, leche: 2 };
const times = Array.from({ length: 21 }, (_, i) =>
  String(8 + Math.floor(i / 4)).padStart(2, '0') + ':' + String(15 * (i % 4)).padStart(2, '0'));
const args = process.argv.slice(2);
const engines = args.filter(arg => !arg.startsWith('--'));
if (!engines.length) engines.push('chrome');

async function check(browser, engine, settings) {
  const { width, height, file, noStore, method = 'breakfast', dark } = settings;
  const touch = width <= 820;
  const root = file ? pathToFileURL(site).href : nested;
  const context = await browser.newContext({
    viewport: { width, height }, locale: 'es-ES', timezoneId: 'Europe/Madrid',
    isMobile: touch && engine !== 'firefox', hasTouch: touch, reducedMotion: 'reduce',
    colorScheme: dark ? 'dark' : 'light', serviceWorkers: 'block'
  });
  try {
    if (noStore) await context.addInitScript(() => {
      for (const key of ['localStorage', 'sessionStorage']) {
        Object.defineProperty(window, key, { get() { throw new DOMException('Storage disabled', 'SecurityError'); } });
      }
    });
    const page = await context.newPage();
    page.setDefaultTimeout(6500);
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
    page.on('request', request => {
      if (request.method() !== 'GET' || !request.url().startsWith(root)) errors.push('Unexpected ' + request.url());
    });
    // Intercept the whole nested origin, including images, from local files.
    await page.route('**/*', async route => {
      const url = route.request().url();
      if (!url.startsWith(root)) { errors.push('Blocked ' + url); return route.abort(); }
      if (file) return route.continue();
      const path = resolve(site, decodeURIComponent(url.slice(root.length).split(/[?#]/)[0]) || 'index.html');
      if (!path.startsWith(site) || !existsSync(path)) { errors.push('Missing ' + path); return route.abort(); }
      return route.fulfill({ path, contentType: formats[extname(path)] });
    });
    const click = selector => touch ? page.tap(selector) : page.click(selector);
    const state = () => page.evaluate(() => window.Suelo.get());
    const cents = () => page.evaluate(() => window.Suelo.total());
    const audit = async label => {
      if (engine !== 'chrome' || !settings.audit) return;
      await page.evaluate(axe.source);
      const failures = await page.evaluate(async () => {
        const result = await window.axe.run(document, {
          runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] },
          resultTypes: ['violations']
        });
        return result.violations.map(entry => [entry.id, entry.nodes.map(node => node.target)]);
      });
      assert.deepEqual(failures, [], 'Accessibility findings at ' + label + ' ' + width + ' ' + JSON.stringify(failures));
    };

    await page.goto(root + 'index.html');
    assert.equal((await state()).time, '10:00');
    assert.equal(await cents(), 0);
    await audit('home');
    if (method === 'breakfast' || method === 'pickup') {
      await click(method === 'pickup' ? '.actions [href*="recogida"]' : '.principal');
      await click('.add-duo');
    } else {
      await click('.actions [href*="carta"]');
      if (method === 'individual') {
        for (const id of Object.keys(orders)) {
          for (let i = 0; i < 2; i++) await click('[data-product="' + id + '"] .plus');
        }
      } else await click('[data-add-two]');
      await click(touch ? '.mobile-checkout a' : '[data-checkout]');
    }
    await page.waitForSelector('.pickup-grid:not([hidden])');
    assert.deepEqual((await state()).items, orders);
    assert.equal(await cents(), 920);
    assert.equal(await page.locator('.bag-link [data-count]').textContent(), '4');
    assert.equal(await page.locator('#order-name').innerText(), 'Desayuno para dos');
    assert.deepEqual(await page.locator('#hora option').allTextContents(), times);
    for (const time of ['08:00', '13:00', '10:45', '10:00']) {
      await page.selectOption('#hora', time);
      assert.equal((await state()).time, time);
    }
    await click('.edit-lines [data-item="croissant"] .plus');
    assert.equal(await cents(), 1160);
    await click('.edit-lines [data-item="croissant"] .minus');
    assert.equal(await cents(), 920);
    await audit('review');
    await click('[data-save]');
    await page.waitForSelector('body.saved .receipt-lines');
    assert.equal(await page.locator('[data-final-time]').innerText(), '10:00');
    assert.equal((await state()).saved, true);
    await page.reload({ waitUntil: 'load' });
    assert.equal((await state()).saved, true);
    assert.deepEqual((await state()).items, orders);
    assert.equal(await cents(), 920);
    await audit('saved');
    if (engine === 'chrome' && method === 'pickup' && args.includes('--receipt')) {
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.images].filter(img => img.offsetHeight).map(img => img.decode()));
      });
      const pdf = await page.pdf({
        path: join(site, '..', 'PEDIDO.pdf'), printBackground: true, preferCSSPageSize: true, tagged: true
      });
      const data = pdf.toString('latin1');
      assert.equal(data.includes('file:///'), false, 'A local path leaked into the PDF');
      assert.equal(data.match(/\/Type \/Page\b/g)?.length, 1);
      assert(await page.locator('.mast .wordmark[href]').count(), 'The logo link must work after printing');
    }
    await click('[data-edit]');
    await click('.order-actions [data-clear]');
    await audit('reset dialog');
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('dialog[open]').count(), 0);
    assert.equal(await cents(), 920);
    await click('.order-actions [data-clear]');
    await click('[data-reset]');
    assert.equal(await cents(), 0);
    await audit('empty order');
    await click('.empty-choice a');
    await page.waitForSelector('.product');
    assert.equal(await page.locator('.product:visible').count(), 11);
    await audit('menu');
    await click('.allergen-toggle');
    await click('.allergens input[value=trigo]');
    assert.equal(await page.locator('.product:visible').count(), 4);
    await click('.allergens input[value=leche]');
    assert.equal(await page.locator('.product:visible').count(), 2);
    await click('[data-filter="bolleria"]');
    assert(await page.locator('.no-matches').isVisible());
    await click('[data-reset-filters]');
    assert.equal(await page.locator('.product:visible').count(), 11);
    await click('.allergen-toggle');
    for (const id of Object.keys(orders)) {
      for (let i = 0; i < 2; i++) await click('[data-product="' + id + '"] .plus');
    }
    await audit('menu with basket');
    await click('.bag-link');
    await page.waitForSelector('.pickup-grid:not([hidden])');
    assert.deepEqual((await state()).items, orders);
    assert.equal(await cents(), 920);
    assert.deepEqual(errors, []);
    console.log('PASS', engine, width, method, file ? 'file' : 'subfolder', noStore ? 'storage off' : 'storage on');
  } finally {
    await context.close();
  }
}

for (const name of engines) {
  const type = { chrome: chromium, webkit, firefox }[name];
  assert(type, 'Expected chrome, firefox or webkit');
  const browser = await type.launch(name === 'chrome' ? { channel: 'chrome' } : {});
  try {
    for (const settings of cases) await check(browser, name, settings);
  } finally {
    await browser.close();
  }
}
