// Optional offline re-encoding of the original PNGs. The site already includes these WebPs.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const chromePath = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const originals = new URL('./artwork/',import.meta.url);
const output = new URL('../site/assets/fotos/',import.meta.url);
const browser = await chromium.launch({ executablePath: chromePath, headless: true });
mkdirSync(output,{recursive:true});
try {
  const page = await browser.newPage();
  for (const file of readdirSync(originals).filter(file=>file.endsWith('.png'))) {
    const stem=file.slice(0,-4);
    const isStill=stem.endsWith('-szene');
    const isCurtain=stem==='vorhang';
    const isVenue=['kino-nord','saal'].includes(stem);
    const widths=isCurtain ? [960,1920] : isStill ? [480,960,1920] : isVenue ? [768,1536] : [320,640,1024];
    const quality=isCurtain ? .86 : isStill || isVenue ? .88 : .91;
    const data='data:image/png;base64,'+readFileSync(new URL(file,originals),'base64');
    for (const width of widths) {
      const webp = await page.evaluate(async ({data,width,quality})=>{
        const img=new Image();
        img.src=data;
        await img.decode();
        const canvas=document.createElement('canvas');
        canvas.width=width;
        canvas.height=Math.round(width*img.naturalHeight/img.naturalWidth);
        const ctx=canvas.getContext('2d',{alpha:false});
        ctx.imageSmoothingQuality='high';
        ctx.drawImage(img,0,0,canvas.width,canvas.height);
        return canvas.toDataURL('image/webp',quality).split(',')[1];
      },{data,width,quality});
      writeFileSync(new URL(`${stem}-${width}.webp`,output),Buffer.from(webp,'base64'));
    }
    console.log(`${stem} → ${widths.join(', ')} px`);
  }
} finally {
  await browser.close();
}

