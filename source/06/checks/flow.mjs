// Repeat the sample order in a fresh, offline browser context at each size.
// Uses only Node and the supplied skill's local Chrome driver.
import assert from 'node:assert/strict';
import { setTimeout as pause } from 'node:timers/promises';
import { openTab, startChrome } from '../.agents/skills/design-taste-frontend/scripts/lib/browser.mjs';

const home = new URL('../site/index.html', import.meta.url);
const browser = startChrome({ args: ['--disable-extensions', '--disable-background-networking'] });

async function journey(width, height, mobile) {
  const { browserContextId } = await browser.call('Target.createBrowserContext');
  const tab = await openTab(browser, browserContextId);

  async function see(selector, text) {
    const deadline = Date.now() + 12000;
    do {
      const found = await tab.evaluate(([selector, text]) => {
        if (document.readyState !== 'complete') return false;
        const target = document.querySelector(selector);
        return !!target?.getClientRects().length &&
          (text == null || target.textContent.trim() === text);
      }, [selector, text]).catch(error => {
        if (/context|navigat/i.test(error.message)) return false;
        throw error;
      });
      if (found) return;
      await pause(70);
    } while (Date.now() < deadline);
    assert.fail(`At ${width}px could not find ${selector} ${text ?? ''}`);
  }

  async function tap(selector) {
    await see(selector);
    const target = await tab.evaluate(async selector => {
      const element = document.querySelector(selector);
      await document.fonts.ready;
      const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
      let previous;
      for (let attempt = 0; attempt < 40; attempt++) {
        element.scrollIntoView({ block: 'center', behavior: 'instant' });
        await frame();
        const box = element.getBoundingClientRect();
        const x = box.left + box.width / 2;
        const y = box.top + box.height / 2;
        const hit = document.elementFromPoint(x, y);
        if (previous?.x === x && previous.y === y && element.contains(hit)) return { point: { x, y } };
        previous = { x, y, hit: hit?.tagName, id: hit?.id, width: innerWidth, height: innerHeight };
      }
      return { diagnostic: previous };
    }, selector);
    assert(target.point, 'Obscured control ' + selector + ' ' + JSON.stringify(target.diagnostic));
    const { point } = target;
    if (mobile) {
      await tab.call('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
      await tab.call('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } else {
      for (const type of ['mousePressed', 'mouseReleased']) {
        await tab.call('Input.dispatchMouseEvent', { type, ...point, button: 'left', clickCount: 1 });
      }
    }
  }

  try {
    await tab.call('Network.enable');
    await tab.call('Network.setBlockedURLs', { urls: ['http:*', 'https:*', 'ws:*', 'wss:*'] });
    await tab.call('Emulation.setDeviceMetricsOverride', { width, height, mobile, deviceScaleFactor: 1 });
    await tab.call('Emulation.setTouchEmulationEnabled', { enabled: mobile });
    await tab.call('Page.navigate', { url: home.href });
    await tap('.hero-actions a[href^="reader.html"]');
    await see('[data-title]', 'Sea stacks');
    await tap('.desk .after');
    await see('[data-title]', 'The strand');
    await tap('#show-index');
    await tap('.index-grid button:nth-child(5)');
    await see('[data-title]', 'Shingle');
    if (mobile && height < width) await tap('.toggle');
    await tap(mobile && height > width ? '.reader-title a' : '#primary a[href^="editions.html"]');
    await see('#add-total', '$38');
    await tap('[data-change="1"]');
    await see('#add-total', '$76');
    await tap('#add-book');
    await see('#total', '$76');
    await tap('#add-more');
    await see('#add-total', '$64');
    await tap('#add-book');
    await see('#total', '$140');
    await see('[data-count]', '3');
    await tap('[data-item="hardback"] .remove');
    await see('#total', '$76');
    await tap('.bag-review [data-undo]');
    await see('#total', '$140');
    await tap('#finish');
    await see('#done-title', 'Review complete');
    await see('[data-count]', '0');
    assert.match(await tab.evaluate(() => document.querySelector('.recap').textContent), /\$140 USD/);
    await tap('.done-state a');
    await see('#book-name', 'Low Sun');
    await tap('.bag');
    await see('.empty-state h1', 'Your bag is empty');
    console.log(`${width} × ${height} passed with two paperbacks and one signed hardback, USD 140.`);
  } finally {
    await tab.close();
    await browser.call('Target.disposeBrowserContext', { browserContextId });
  }
}

try {
  await browser.ready;
  await browser.call('Browser.setDownloadBehavior', { behavior: 'deny' });
  await journey(1440, 900, false);
  await journey(390, 844, true);
  await journey(568, 320, true);
} finally {
  await browser.close();
}
