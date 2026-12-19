// Rebuild the two original Rill point fields over the locally generated light.
import fs from 'node:fs/promises';
import {startChrome, openTab, CPU_GL} from '../.agents/skills/design-taste-frontend/scripts/lib/browser.mjs';

async function draw({plate, narrow, seed}) {
  const bg = new Image();
  bg.src = plate;
  await bg.decode();
  const width = narrow ? 540 : 1640, height = narrow ? 840 : 960;
  const scale = 1.5;
  const art = document.createElement('canvas');
  art.width = width * scale;
  art.height = height * scale;
  const ctx = art.getContext('2d', {alpha:false});
  ctx.scale(scale, scale);
  ctx.fillStyle = '#f9fbff';
  ctx.fillRect(0,0,width,height);
  ctx.globalAlpha = narrow ? .29 : .54;
  ctx.drawImage(bg,0,-height*.05,width,height*1.06);
  ctx.globalAlpha = 1;
  const {sin, cos, exp, PI} = Math;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const bell = (v, center, sd) => exp(-(((v-center)/sd)**2));
  const clamp = n => Math.max(0, Math.min(1, n));
  const smooth = n => clamp(n)**2 * (3 - 2 * clamp(n));
  function plot(x, y, r, alpha, color) {
    if(x<0 || x>width || y<0 || y>height || alpha<0.012)return;
    ctx.globalAlpha = clamp(alpha);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x,y,r,0,2*PI);
    ctx.fill();
  }
  function wave(x,t) {
    const u = x;
    if(narrow) {
      // Keep the curls in the gap between the mobile heading and controls.
      const left = .144*bell(u,-.048,.14)*cos(6*t-1.7);
      const right = .165*bell(u,1.064,.18)*cos(6.7*t-2.9);
      return .445+.134*t - left - right + .026*sin(7*u-9*t) + .023*cos(12*u+7*t) + .023*sin(3*u+17*t);
    }
    const c1 = -.045 + .115*sin(6.7*t-.7);
    const c2 = .96 + .083*cos(7.5*t+.76);
    const b = .532 + .28*t + .045*sin(6*u-7.6*t) + .037*sin(11*t+3*u);
    const left = .222*bell(u,c1,.19)*cos(t*8-1.44);
    const right = .321*bell(u,c2,.22)*cos(t*7-2.75);
    return b - left - right + .041*cos(19*u+9*t) + .042*sin(13*u-7*t)
           + .056*sin(3.6*u+22*t) * (.2+Math.abs(2*u-1));
  }
  // Scattered points at the edge of the distant surface.
  for (let i=0;i<11000;i++) {
    const u = random(), t = random();
    const y = wave(u,t)-.25*random()**4;
    const alpha = smooth((Math.abs(u-.5)-.18)*4) * smooth((y-.08)*4);
    plot(u*width,y*height,.28+.74*random(),alpha*random()*.7,'#507eff');
  }
  function field(shift, opacity) {
    const span = narrow ? 165 : 369;
    const rows = narrow ? 104 : 189;
    for (let i=0;i<rows;i++) {
      const t=i/rows, strength=opacity*(.24+.76*smooth(t*6))*(1-smooth((t-.82)*6));
      const dot = (narrow?.48:.71) + t*(narrow?.66:.99);
      const col = (narrow?320:650);
      for (let j=-col/2;j<=col/2;j++) {
        const p=j/span;
        const u = .5 + p*(.89+.32*t) + .032*cos(8*t+4*p) + .014*sin(12*p-6*t);
        if(u<-.005||u>1.005)continue;
        const r1 = random(), r2 = random(), r3=random();
        const v = wave(u,t) + shift*sin(2+3*t+6*u) + shift*.25;
        const x=u*width, y=v*height;
        const density = 1.25-.64*clamp(Math.abs(wave(u,t+.009)-wave(u,t))*85);
        const ink = (.5+.5*cos(4*u+3*t-.5));
        const color = ink < .3 ? '#1857f7': ink<.72?'#115af7':'#123eff';
        const alpha=strength*(.66+r2*.34)*density;
        const rad = dot*(.86+.25*r1);
        plot(x,y,rad,alpha,color);
        if (r3>.98) plot(x+10*r1,y-25*r2,rad*.63,alpha*.58,color);
      }
    }
  }
  field(narrow?.038:.111,.54);
  field(0,.95);
  ctx.globalAlpha = 1;
  const fade = ctx.createLinearGradient(0,0,0,height);
  fade.addColorStop(0,'#f9fbff');
  fade.addColorStop(narrow?.265:.18,'#f9fbff00');
  fade.addColorStop(.58,'#fff0');
  fade.addColorStop(.76,'#ffffff61');
  fade.addColorStop(.93,'#ffffffee');
  fade.addColorStop(1,'#ffffff');
  ctx.fillStyle=fade;
  ctx.fillRect(0,0,width,height);
  const pic = document.createElement('canvas');
  pic.width=width;
  pic.height=height;
  pic.getContext('2d').drawImage(art,0,0,width,height);
  return [art.toDataURL('image/webp',.921),pic.toDataURL('image/png')];
}
await fs.mkdir('.taste-skill/check',{recursive:true});
const browser = startChrome({args:CPU_GL});
try {
  await browser.ready;
  const tab = await openTab(browser);
  for(const layout of ['wide','phone']){
    const bg=await fs.readFile('.taste-skill/gradient/flow/'+layout+'.png');
    const data=await tab.evaluate(draw,{plate:'data:image/png;base64,'+bg.toString('base64'),narrow:layout==='phone',seed:41603});
    const decode = url => Buffer.from(url.split(',')[1],'base64');
    await fs.writeFile('site/assets/current-'+layout+'.webp',decode(data[0]));
    await fs.writeFile('.taste-skill/check/current-'+layout+'.png',decode(data[1]));
  }
  await tab.close();
} finally { await browser.close(); }
