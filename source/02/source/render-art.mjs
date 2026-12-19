/* Optional local reprint. Uses the bundled local Chrome helper for canvas export. */
import {startChrome,openTab,CPU_GL} from '../.agents/skills/design-taste-frontend/scripts/lib/browser.mjs';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {plates} from './art.mjs';

process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const browser=startChrome({args:[...CPU_GL,'--disable-background-networking']});
const printPath='site/assets/art/';
try{
  await browser.ready;
  const tab=await openTab(browser);
  fs.mkdirSync('.taste-skill/prints',{recursive:true});
  for(const [slug,svg] of Object.entries(plates())) {
    if(process.argv.length>2 && !process.argv.includes(slug)) continue;
    fs.writeFileSync('.taste-skill/prints/'+slug+'.svg',svg);
    const encoded=await tab.evaluate(async({svg})=>{
      const img=new Image();
      img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
      await img.decode();
      let seed=1688074216;
      const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      const canvas=document.createElement('canvas');
      const w=1800,h=1280;
      canvas.width=w;canvas.height=h;
      const ctx=canvas.getContext('2d',{willReadFrequently:true});
      ctx.drawImage(img,0,0,w,h);
      const pixels=ctx.getImageData(0,0,w,h),d=pixels.data;
      const orig=d.slice();
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const j=4*(x+w*y);
        // Short fibres and irregular edges. Every print has slightly different ink coverage.
        const xd=Math.max(0,Math.min(w-1,x+Math.round((rand()-.5)*1.3+.46*Math.sin(y*.18+x*.043))));
        const yd=Math.max(0,Math.min(h-1,y+Math.round((rand()-.5)*1.45+.37*Math.sin(x*.19+y*.021))));
        const k=4*(xd+w*yd);
        let amount=(rand()+rand()+rand()-1.5)*19;
        if(rand()<.006) amount += (rand()-.32)*93;
        for(let c=0;c<3;c++)d[j+c]=.27*orig[j+c]+.73*orig[k+c]+amount;
      }
      ctx.putImageData(pixels,0,0);
      for(let i=0;i<5600;i++){
        const x=rand()*w,y=rand()*h;
        ctx.fillStyle=rand()<.37?'rgba(23,25,24,.20)':'rgba(255,252,235,.34)';
        ctx.beginPath();ctx.ellipse(x,y,.44+rand()*1.9,.4+rand()*1.2,rand()*6.28,0,6.29);ctx.fill();
      }
      const thumb=document.createElement('canvas');
      thumb.width=900;thumb.height=640;
      const small=thumb.getContext('2d');
      small.imageSmoothingQuality='high';
      small.drawImage(canvas,0,0,900,640);
      return {full:canvas.toDataURL('image/webp',.82).split(',')[1], small:thumb.toDataURL('image/webp',.856).split(',')[1]};
    },{svg});
    const file=printPath+slug+'.webp';
    fs.writeFileSync(file,Buffer.from(encoded.full,'base64'));
    fs.writeFileSync(printPath+slug+'-small.webp',Buffer.from(encoded.small,'base64'));
    console.log(file, fs.statSync(file).size, 'bytes');
  }
  const overlay=await tab.evaluate(()=>{
    const c=document.createElement('canvas'),s=256;
    c.width=c.height=s;
    const ctx=c.getContext('2d');
    let seed=944;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const image=ctx.createImageData(s,s);
    for(let i=0;i<s*s*4;i+=4) {
      const val=rand()>.54?255:10;
      image.data.set([val,val,val,((rand()+rand())*.5)**2*44],i);
    }
    ctx.putImageData(image,0,0);
    return c.toDataURL('image/png').split(',')[1];
  });
  fs.writeFileSync(printPath+'paper.png',Buffer.from(overlay,'base64'));
  await tab.close();
}finally{await browser.close()}
