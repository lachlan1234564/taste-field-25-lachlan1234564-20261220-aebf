// Optional local responsive encodes of the four supplied PNGs. The whole frame is preserved.
import { pictureLab } from '../.agents/skills/design-taste-frontend/scripts/lib/style-picture.mjs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const output = new URL('../site/assets/photos/', import.meta.url);
await mkdir(output, {recursive:true});
await pictureLab(async tab => {
  for (const oil of ['biancolilla', 'tonda-iblea']) {
    for (const suffix of ['', '-serving']) {
      const name = oil + suffix;
      const input = await readFile(new URL('../inputs/' + name + '.png', import.meta.url));
      const results = await tab.evaluate(async src => {
        const img = new Image();
        img.src = src;
        await img.decode();
        return [400, 800, img.naturalWidth].map(width => {
          const c = document.createElement('canvas');
          c.width = width;
          c.height = Math.round(img.naturalHeight * width / img.naturalWidth);
          const ctx = c.getContext('2d');
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, c.width, c.height);
          return [width, c.toDataURL('image/webp', width === 400 ? .87 : .94)];
        });
      }, 'data:image/png;base64,' + input.toString('base64'));
      for (const [width, url] of results) {
        const file = name + '-' + width + '.webp';
        const data = Buffer.from(url.split(',')[1], 'base64');
        await writeFile(new URL(file, output), data);
        console.log(file, data.length);
      }
    }
  }
});
