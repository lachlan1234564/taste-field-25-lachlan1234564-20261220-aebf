// Pen strokes for the olive bough. Dimensions are in the drawing's own units.
import { writeFile } from 'node:fs/promises';
const file = name => new URL('../site/assets/' + name, import.meta.url);
let s = 59071;
function random() { s = (s * 16807) % 2147483647; return s / 2147483647; }
const f = n => +n.toFixed(1);
const p = (x,y) => [f(x),f(y)].join(' ');
const path = (d,width = 1,extra='') => '<path stroke-width="' + width + '" ' + extra + ' d="' + d + '"/>';
const group = (x, y, a, lines) => '<g transform="translate('+p(x,y)+') rotate('+f(a)+')">' + lines + '</g>';
const svg = (width, height, lines) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" fill="none" stroke="#e6e1ba" stroke-linecap="round" stroke-linejoin="round">\n${lines}\n</svg>\n`;
function leaf(x, y, tx, ty, width, curve, ratio, back = false) {
  const len = Math.hypot(tx-x,ty-y);
  const angle = Math.atan2(ty-y,tx-x)*180/Math.PI;
  const mid = t => Math.sin(t * Math.PI) * (curve + Math.sin(t*4)*curve*.2);
  const size = t => Math.pow(Math.max(0,Math.sin(t*Math.PI)), .84) * (1.10 - .28*t) * width;
  const xy = (t,k) => p(t*len, mid(t)+size(t)*(k<0?ratio:1-ratio)*k);
  const range = Array.from({length:28}, (_,i) => i/27);
  let strokes = path('M'+range.map(t=>xy(t,1)).join('L')+'L'+range.toReversed().map(t=>xy(t,-1)).join('L')+'Z',1.6,'fill="#182816"');
  strokes += path('M'+range.map(t=>xy(t,0)).join('L'),1.25);
  for (const sign of [-1,1]) {
    const dark = (sign>0) !== back;
    let hatching = '';
    for(let t=.02; t<.955; t+=(dark ? 2.9:5.3)/len * (.9+.26*random())){
      const end = t + (1-t)*.055 + .085*Math.sin(t*Math.PI);
      const a = xy(t, sign*.09), b = xy(end, sign*(.89+random()*.1));
      const control = xy((end+t)*.5,sign*(.62+random()*.09));
      hatching += 'M'+a+'Q'+control+' '+b;
    }
    strokes += path(hatching,dark?1.22:.77);
    if(dark)strokes+=path('M'+range.slice(3,-2).map(t=>xy(t,sign*.92)).join('L'),1.05);
  }
  return group(x,y,angle,strokes);
}
function olive(x,y,w,h,angle) {
  const a=t=>w*Math.pow(Math.max(0,Math.sin(t*Math.PI)),.51)*(.91+.13*t);
  const edge=(t,side)=>p(side*a(t),t*h);
  const range=Array.from({length:65},(_,i)=>i/64);
  let strokes=path('M'+range.map(t=>edge(t,1)).join('L')+'L'+range.toReversed().map(t=>edge(t,-1)).join('L')+'Z',1.8,'fill="#182816"');
  let hatch='';
  for (let j=0;j<29;j++) {
    const t=(j+1)/31.5, end=t+.062*Math.sin(t*3.14);
    hatch+='M'+edge(t,.98)+'Q'+p(w*.58,h*t+h*.055)+' '+edge(end,.19+.40*Math.sin(t*5)+random()*.08);
    hatch+='M'+edge(t,-.95)+'Q'+p(-a(t)*.86,h*t+.4)+' '+edge(t+.026, -.63-.19*Math.sin(5*t));
  }
  strokes+=path(hatch,1.16);
  strokes+=path('M'+range.map(t=>edge(t,.89)).join('L')+'M'+range.map(t=>edge(t,.75)).join('L'),1.1);
  for(let j=0;j<75;j++){
    const t=random()*.89+.05;
    const px=a(t)*(random()*1.5-.76);
    if(px<0&&t<.5)continue;
    strokes+=path('M'+p(px,t*h)+'l-.9 1.1',.86);
  }
  return group(x,y,angle,strokes);
}
const bough = [
  path('M-24 465Q38 397 71 304C87 260 88 226 120 182C147 146 166 127 173 95Q161 130 118 178C86 215 83 256 62 303Q15 408 -34 439Z',2),
  path('M-6 428Q34 378 65 305T89 239M16 393Q44 344 61 305M80 270L70 293M89 235L105 201',.95),
  path('M51 345Q80 306 123 295C157 287 171 280 207 251Q171 286 125 299C84 310 67 331 45 358Z',1.7),
  path('M81 255Q78 222 51 199M79 264Q75 227 50 200M140 157Q141 141 119 112M138 158Q139 139 116 109M96 217Q134 182 172 178M101 212Q132 187 167 182',1.5),
  leaf(166,116,238,8,27,-12,.46),
  leaf(143,150,114,31,26,-15,.44,true),
  leaf(119,185,260,101,31,-12,.6),
  leaf(98,210,218,198,25,-14,.54,true),
  leaf(86,239,23,97,36,17,.58),
  leaf(70,286,-10,205,27,13,.51,true),
  leaf(50,348,-25,309,25,6,.47),
  leaf(166,283,291,220,31,-20,.55,true),
  leaf(121,298,260,318,33,-13,.35),
  leaf(71,327,151,394,28,-15,.56,true),
  path('M97 223Q113 224 120 246M99 221Q112 223 119 235Q135 224 157 232M118 240Q135 226 155 235M108 296Q137 285 161 254',1.6),
  olive(119,239,18.3,53,22),
  olive(151,231,19,55,-25),
].join('\n');
await writeFile(file('bough.svg'),svg(301,450,bough));
const twig = [
  path('M6 55C43 52 58 47 86 36Q116 24 140 28M7 58Q43 55 82 40Q114 26 137 29M59 46Q72 39 76 29M88 37Q98 36 106 46',1.9),
  leaf(50,48,101,4,14,-4,.46),
  leaf(88,37,161,18,13,-3,.51,true),
  leaf(86,37,145,58,15,-6,.49),
  path('M54 49Q74 51 68 60M57 50Q71 51 81 54M52 50Q72 54 77 55',1.75),
  olive(66,55,9,25,30),olive(79,53,9,26,-29)
].join('\n');
await writeFile(file('sprig.svg'), svg(165,83,twig));
