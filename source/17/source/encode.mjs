import { startChrome, openTab, CPU_GL } from '../.agents/skills/design-taste-frontend/scripts/lib/browser.mjs';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { parse } from 'node:path';
import { fileURLToPath } from 'node:url';
// Optional WebP export from the PNG masters. The website uses the exports directly.
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const files=process.argv.slice(2);
if(!files.length) files.push(...readdirSync('source/art').filter(file=>file.endsWith('.png')).map(file=>'source/art/'+file));
const browser = startChrome({args: CPU_GL});
try {
 await browser.ready;
 const tab=await openTab(browser);
 for (const path of files) {
  const {name,ext}=parse(path);
  const data='data:image/'+(ext==='.jpg'?'jpeg':ext.slice(1))+';base64,'+readFileSync(path).toString('base64');
  const outputs=await tab.evaluate(async str=>{
    const pic = new Image();
    pic.src = str;
    await pic.decode();
    const canvas = document.createElement('canvas');
    const context=canvas.getContext('2d');
    function encode(w, quality) {
      let h=Math.round(pic.height*w/pic.width);
      canvas.width=w; canvas.height=h;
      context.imageSmoothingQuality='high';
      context.drawImage(pic,0,0,w,h);
      return {width:w,height:h,data:canvas.toDataURL('image/webp',quality).split(',')[1]};
    }
    return [encode(pic.width,0.91),...(pic.width>=1200 ? [encode(900,0.85)]:[])];
  }, data);
  outputs.forEach(({width,height,data},i)=>{
    let p='site/assets/images/'+name+(i?'-sm':'')+'.webp', encoded=Buffer.from(data,'base64');
    writeFileSync(p,encoded);
    console.log(p, width, height, Math.ceil(encoded.length/1024)+' KiB');
  });
 }
 await tab.close();
}finally {await browser.close()}
