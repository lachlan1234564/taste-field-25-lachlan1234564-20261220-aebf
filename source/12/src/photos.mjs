// Recreate the smaller, responsive copies using only the supplied photographs.
// The complete 1920-pixel JPEGs are kept for the large viewer and attribution.
import { readFile, writeFile, mkdir, copyFile, readdir } from 'node:fs/promises';
import { startChrome, openTab, CPU_GL } from '../.agents/skills/design-taste-frontend/scripts/lib/browser.mjs';

const input = new URL('../inputs/', import.meta.url);
const output = new URL('../site/assets/fotos/', import.meta.url);
await mkdir(output, { recursive: true });
const chrome = startChrome({args:[...CPU_GL, '--disable-background-networking', '--disable-extensions']});
try {
  await chrome.ready;
  const tab = await openTab(chrome);
  for (const file of (await readdir(input)).filter(name => name.endsWith('.jpg'))) {
    await copyFile(new URL(file, input), new URL(file, output));
    const source = (await readFile(new URL(file, input))).toString('base64');
    const sizes = await tab.evaluate(async data => {
      const photo = new Image();
      photo.src = 'data:image/jpeg;base64,' + data;
      await photo.decode();
      const result = {};
      for (const w of [480, 800, 1200, 1600]) {
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = Math.round(w * photo.height / photo.width);
        const ctx = canvas.getContext('2d', {alpha: false});
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(photo, 0, 0, canvas.width, canvas.height);
        result[w] = canvas.toDataURL('image/webp', 0.87).split(',')[1];
      }
      return result;
    }, source);
    for (const [width, bytes] of Object.entries(sizes)) {
      await writeFile(new URL(file.replace('.jpg', '-' + width + '.webp'), output), Buffer.from(bytes, 'base64'));
    }
    console.log(file);
  }
  await tab.close();
} finally {
  await chrome.close();
}
