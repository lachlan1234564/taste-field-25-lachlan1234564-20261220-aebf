// Line engraving inspired by the little olive twig on the Oria labels.
// Local drawing in millimetre-like SVG units. Deterministic hatching.
import { writeFileSync } from "node:fs";
let s = 59071;
const noise = () => (s = s * 16807 % 2147483647) / 2147483647;
const f = n => +n.toFixed(2);
const path = (d, w = 1.35, attrs = "") => '<path d="' + d + '" stroke-width="' + f(w) + '" ' + attrs + '/>\n';
const draw = [];
function leaf(x,y,X,Y,width,bend,fold=0) {
  const angle = Math.atan2(Y-y, X-x) * 180/Math.PI;
  const length = Math.hypot(Y-y, X-x);
  const p = (t,a=0) => {
    const wave = Math.sin(Math.PI*t);
    const w = Math.pow(Math.max(0,wave),.86)*width*(1-.27*t);
    return [f(length*t),f(bend*wave + wave*Math.sin(2*Math.PI*t)*fold + a*w*(a > 0 ? .88 : 1))].join(" ");
  };
  const curve = (from,to,side) => Array.from({length:26},(_,i)=>p(from+(to-from)*i/25,side)).join(" L");
  draw.push('<g transform="translate('+x+' '+y+') rotate('+f(angle)+')">');
  draw.push(path("M"+curve(0,1,-1)+" L"+curve(1,0,1)+"Z",2.1));
  draw.push(path("M"+curve(0,.985,0),1.75));
  draw.push(path("M"+curve(.025,.95,.1),.9));
  for(const side of [1,-1]){
    for(let t=.019;t<.945;t+= (side>0?3.25:5.8)/length * (.83+.45*noise())){
      const end = Math.min(.994, t+.16*Math.sin(Math.PI*t)**.8 +.016*(noise()-.5));
      draw.push(path("M"+p(t, .135*side)+" Q"+p((t+end)*.5,.85*side)+" "+p(end, .96*side),side>0? 1+noise()*.3:.6+noise()*.42));
    }
  }
  draw.push("</g>");
}
function olive(x,y,r,angle,reverse) {
  draw.push('<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+r+')">');
  draw.push(path("M-2 0C-24.5 0 -36 20 -34.3 47C-32 74 -20.6 89 1 90.4C20 90.4 34 71 34 42C34 15 18 0 -2 0Z",2.2));
  draw.push(path("M-4 3Q0 6 7 4M-4 90Q0 96 3 90",1.7));
  for(let y=6;y<89;y+=3.7+noise()*.88) {
    const t=(y-45)/45;
    const w=32*Math.sqrt(1-t*t);
    const Y=(y+.52*(Math.sin(y)));
    const left=reverse?w:-w;
    const highlight=y < 44 ? 2.8+.3*y : y<58 ? 16+(y-44)*1.24 : w;
    const edge=Math.min(w*.93,highlight);
    draw.push(path(`M${f(left)} ${f(Y)} Q${f(left*.5)} ${f(Y+6*(1-t*t))} ${f(left*(.08+t*.19))} ${f(Y+3*(1-t*t))}`,1.6));
    draw.push(path(`M${f(-left)} ${f(Y)} q${f(Math.sign(left)*edge*.37)} 3.1 ${f(Math.sign(left)*edge*.77)} ${f(edge*.32)}`,.96));
  }
  for (let i=0; i<9; i++){
    const t=i/9;
    const sign=reverse?-1:1;
    draw.push(path(`M${f(sign*(2-10*t))} 4Q${f(sign*(-34-10*t))} 24 ${f(sign*(-22-7*t))} ${f(67-3*t)}`,.8+noise()*.34));
  }
  draw.push("</g>");
}
draw.push('<svg xmlns="http://www.w3.org/2000/svg" width="482" height="422" viewBox="0 0 482 422" fill="none" stroke="#e9e3c8" stroke-linecap="round" stroke-linejoin="round">');
draw.push(path("M-14 406C102 376 100 264 193 232C295 197 258 151 326 110M-12 397C97 369 97 260 191 227C291 192 256 147 327 108",2.35));
draw.push(path("M5 396C80 366 99 308 139 266M157 246Q172 234 204 225M216 220Q239 214 249 202M84 347Q100 320 109 313",1.1));
draw.push(path("M93 337Q118 314 168 323M99 328Q132 312 159 321M243 204Q257 199 284 195M203 227Q239 218 273 248M205 228Q230 225 267 249M127 279Q157 229 150 167M126 276Q151 228 147 170M162 241Q181 226 195 186M279 161Q301 137 306 105",1.8));
leaf(152,194,55,84,18,-14,2);
leaf(155,241,177,21,20,-12,-1);
leaf(191,202,256,61,17,-10,2);
leaf(92,337,41,154,22,-21,4);
leaf(308,125,429,12,23,-15,1);
leaf(277,166,465,128,22,-19,-1.5);
leaf(271,197,433,253,24,-16,6);
leaf(302,125,312,4,17,-12,-3);
leaf(112,324,270,410,23,-13,4);
draw.push(path("M180 235Q211 233 205 257M188 232Q217 231 210 257M246 234Q265 242 290 237M232 228Q260 240 294 236",1.8));
olive(207,254,.86,31,false);
olive(279,239,.93,-29,true);

draw.push("</svg>\n");
writeFileSync("site/images/branch.svg",draw.join("").replaceAll('  />','/>'));
