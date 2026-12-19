// Olive grove vignette. The scene is imaginary, like an engraving on a label.
import {writeFile} from 'node:fs/promises';
let seed = 59071;
const rand = () => (seed=seed*16807%2147483647)/2147483647;
const f = v => Math.round(v*10)/10;
const pt = (x,y) => f(x)+' '+f(y);
const times = (count,fn) => Array.from({length:count},(_,i)=>fn(i)).join('');
const stroke = (d,width=1,attrs='') => '<path stroke-width="'+width+'" '+attrs+' d="'+d+'"/>\n';
const filled = (d,ink='currentColor',width=.8) => stroke(d,width,'fill="'+ink+'"');
const paper = '#faf8ef';
const at = (x,y,body,scale=1,angle=0) => '<g transform="translate('+pt(x,y)+') scale('+scale+') rotate('+f(angle)+')">'+body+'</g>\n';
const use = (id,x,y,scale=1,angle=0) => '<use href="#'+id+'" transform="translate('+pt(x,y)+') scale('+scale+') rotate('+f(angle)+')"/>';
const silhouette = (x,y,rx,ry,a) => pt(x+Math.cos(a)*rx,y+Math.sin(a)*ry);

function sky() {
  const x=641,y=199,r=42;
  const rays=times(97,i=>{
    const a=(i/97)*Math.PI*2;
    const length=Math.min(64+rand()*26+Math.pow(rand(),1.85)*62,Math.sin(a)>.25?94/Math.sin(a):160);
    return 'M'+silhouette(x,y,r+10+rand()*3,r+10,a)+'L'+silhouette(x,y,length,length,a);
  });
  const lines=times(14,i=>{
    const off=(i+1)*2.65;
    const dx=Math.sqrt(r*r-off*off);
    return 'M'+pt(x-dx+1,y+off)+'q'+pt(dx, rand()*1.7)+' '+pt(dx*2-2,0);
  });
  return stroke(rays,.84)+
    '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" stroke-width="2"/>'+stroke(lines,.96)+
    stroke('M495 208q8 -2 12 4q4 -10 16 -9M531 188q5 -1 8 3q5 -7 12 -7M747 214q5 -4 10 0q1 -5 9 -6',1.7);
}

function coast() {
  let art = filled('M365 357Q622 348 848 351L844 428L378 437Z',paper,0);
  art+=stroke('M394 303Q563 301 868 303M498 300Q691 301 828 299M747 307L858 306',1.25);
  art+=stroke(times(110,i=>{
    const x=457+rand()*377,y=308+rand()*96;
    const l=3+rand()*43;
    return 'M'+pt(x,y)+'l'+pt(l,rand()*1.5-1);
  }),.8);
  art+=filled('M244 270C368 252 423 261 480 241L532 245L574 262L590 263L645 300L667 301L699 311L676 316L638 318L621 322L656 330L663 336L580 342L542 354L257 367Z',paper,1.6);
  art+=stroke('M346 296Q423 289 464 265L511 258L543 265L570 285L597 285L635 309L684 312M517 274L539 278L558 292M586 305L608 311L619 315M548 264L560 273M503 250L516 251M631 296L647 304',1.3);
  art+=stroke(times(53,i=>{
    const x=469+i*3.8, y=244+Math.pow(i/56,1.65)*67;
    return 'M'+pt(x,y+rand()*4)+'l'+pt(2+rand()*7,rand()*6+4);
  }),.85);
  art+=stroke(times(37,i=>{
    const x=442+i*5.7;
    return 'M'+pt(x,289+Math.sin(i*.12)*-8+i*.91)+'l'+pt(1+rand()*13,rand()*3+1.4);
  }),1);
  return art;
}

function cypress() {
  const outline='M1 -2L-1 -2L-1 -7C-16 -15 -7 -35 -8 -44C-5 -63 -4 -74 -1 -95C2 -96 4 -79 6 -60C7 -42 13 -32 10 -15L3 -7Z';
  return filled(outline)+stroke(times(16,i=>'M'+pt(-2+rand()*3, -75+i*4)+'l'+pt(1+rand()*3,-4-rand()*4)),.94,'stroke="'+paper+'"');
}
function groveTree() {
  return filled('M-3 0L1 -11L-7 -17L1 -14L6 -22L3 -11L4 -1Z')+
  stroke('M-2 -3L9 -18M0 -7L-10 -12M-4 0Q11 0 19 1',1.65)+
  filled('M-21 -12Q-28 -20 -20 -22Q-21 -30 -13 -27Q-10 -32 -7 -30Q0 -35 6 -29Q11 -31 14 -25Q23 -27 21 -21Q27 -13 16 -13Q12 -10 7 -14Q2 -11 -4 -15Q-13 -12 -15 -16Q-17 -12 -21 -12Z',paper,1.5)+
  stroke(times(59,()=>{
    const a=rand()*Math.PI*2,r=Math.sqrt(rand());
    return 'M'+pt(20*r*Math.cos(a),-21+8*r*Math.sin(a))+'l'+pt(1.5+rand()*3,-2-rand()*2.3);
  }),1.65);
}
function field() {
  const ridge = 'M105 372Q214 345 350 351C467 340 508 301 602 333C628 348 714 357 749 369Q787 356 854 362Q890 408 862 478L679 493L395 457L40 481Z';
  let art=filled(ridge,paper,0);
  art+=stroke('M35 378Q210 346 348 351C463 346 500 302 597 334Q675 375 757 368Q802 352 866 364M498 332Q526 315 567 329M833 366L859 367',1.7);
  art+=stroke(times(12,i=>'M'+pt(448+i*6,351+i*3)+'q'+pt(59+rand()*7,-31+i*2)+' '+pt(145+i*2,-9+i*4)),.94);
  art+=use('cypress',453,351,.65)+use('cypress',475,346,.4)+use('cypress',466,346,.5);
  art+=use('cypress',700,370,.49)+use('cypress',710,369,.28);
  art+=stroke(times(20,i=>'M'+pt(650+i*3,363+i*.58)+'l'+pt(8+rand()*12,1.2+rand()*2)),1.1);
  // A little stone house on a distant ridge.
  art+=filled('M487 320L510 304L551 306L570 320L570 341L487 343Z',paper,1.7);
  art+=stroke('M481 321L510 302L554 304L573 319L532 319L510 302M531 319V342M487 320L487 343H568M514 305L535 320M493 321L510 308L524 319',1.25);
  art+=filled('M501 342V329Q507 321 512 329V342ZM540 327H544V334H540ZM555 327H560V334H555Z');
  art+=stroke(times(10,i=>'M'+pt(517+i*3.8,305.5+i*.07)+'l16 12'),1);
  art+=times(8,i=>use('tree',400+rand()*210,342+rand()*21,f(rand()*.42+.43),rand()*8-4));
  art+=filled('M95 412Q246 335 400 373T693 405Q798 360 858 374L855 484L279 529L43 479Z',paper,.1);
  art+=stroke('M43 430Q218 343 359 368T634 418Q715 399 758 384T858 374M609 412Q770 369 848 371',1.3);
  // Following the terraces down the hill.
  art+=stroke(times(17,i=>{
    const x=292+i*11;
    return 'M'+pt(x,365+(i/17)**1.3*26)+'q'+pt(39+rand()*3,20+rand()*5)+' '+pt(47+rand()*10,68+rand()*8);
  }),1);
  art+=stroke(times(12,i=>'M'+pt(670+rand()*24,414+i*3.6)+'q'+pt(72+rand()*21,-37+i)+' '+pt(164+rand()*9,-39+i)),1.12);
  art+=times(13,i=>use('tree',344+i*31-rand()*3,371+Math.sin(i*.22)*30+rand()*6,f(rand()*.3+.48),rand()*3));
  art+=use('cypress',754,410,.84)+use('cypress',768,414,.67)+use('cypress',801,409,.46);
  art+=filled('M35 453Q169 401 281 409T478 432Q623 404 810 423L864 453L848 543L105 551Z',paper,0);
  art+=stroke('M46 453Q155 405 273 410Q380 411 476 433Q615 408 801 421M47 460Q154 416 247 415M590 429Q740 415 851 442',1.7);
  art+=stroke(times(17,i=>'M'+pt(405+i*20,441-6*Math.sin(i*.19)+rand()*4)+'l'+pt(rand()*28+8,1+rand()*5)),1.16);
  art+=times(8,i=>use('tree',476+i*39,432+rand()*20,f(rand()*.4+.77),rand()*10-5));
  art+=times(5,i=>use('tree',34+i*57,443+rand()*16,f(rand()*.68+.98),rand()*4));
  art+=stroke(times(42,i=>'M'+pt(364+i*9+rand()*9,450+rand()*13)+'l'+pt(-rand()*21-7,rand()*7+4)),1.15);
  art+=stroke('M69 479Q352 438 797 494M70 488Q409 435 827 519M426 493Q555 469 832 503',1.35);
  art+=stroke(times(250,()=>{
    const x=31+rand()*789,y=475+rand()*(86-47*Math.abs(x-364)/449);
    return 'M'+pt(x,y)+'l'+pt(3+rand()*26,-2+rand()*5);
  }),1.08);
  return art;
}

function crown() {
  // A cluster of narrow leaves, light towards the top, dark underneath.
  const points=times(36,i=>{
    const a=2*Math.PI*i/36,r=(.85+rand()*.28);
    return (i?'L':'M')+pt(Math.cos(a)*r*43,Math.sin(a)*r*25);
  });
  let art=filled(points+'Z',paper,.93);
  for(const side of [0,1,2]){
    const d=times([85,65,35][side],()=>{
      const angle=rand()*Math.PI*2,r=Math.sqrt(rand()),x=Math.cos(angle)*46*r,y=Math.sin(angle)*26*r;
      const direction = x/44 + (rand()-.5)*1.6;
      const size=rand()*4.5+3;
      return 'M'+pt(x,y*(1-side*.12)+side*4)+'l'+pt(direction*size,-.8*size);
    });
    art+=stroke(d,[1,1.55,2.5][side]);
  }
  return art;
}

function trunk(){
  let art=filled('M136 518C161 501 192 503 206 473Q220 440 217 412L205 372L176 339L145 321L115 298L149 309L177 331L207 344L167 272L179 277Q190 306 226 328Q235 318 216 276L219 262Q240 284 241 311L255 335Q266 324 263 277L273 255L275 296L284 311L306 282L333 265L335 271Q300 307 308 321Q333 324 384 284L379 303L343 330L311 349Q281 372 278 394L273 424C282 470 280 490 312 507L339 520Q302 509 284 517L309 541Q272 515 247 530L205 526L145 541L185 520Z',paper,2.45);
  art+=stroke('M141 519C229 490 228 488 237 457C244 442 219 413 236 383Q245 362 232 350L211 333M165 530Q233 491 216 507M203 527Q264 499 249 460Q219 402 269 364L280 343Q271 367 263 387T265 437Q254 452 267 490L287 511M246 503Q273 480 263 472M270 412Q257 433 269 457M220 424L221 391M211 368Q226 375 222 360L213 351M255 379Q247 360 255 340M271 295L273 330L279 314M178 338L204 349L217 361M277 371Q284 349 309 343L342 323M290 336Q294 305 316 283M282 348Q293 334 306 330T341 315',1.95);
  art+=filled('M232 346Q241 357 243 377Q258 355 244 329L224 278Q239 331 232 346M220 489Q259 471 231 426C249 454 202 461 220 489M270 374Q243 385 265 445C274 416 257 389 270 374M274 319Q265 361 291 340L301 310L281 330Z', 'currentColor',.3);
  art+=stroke(times(20,i=>'M'+pt(139+rand()*58,539-i*1.26)+'q'+pt(30+rand()*18,-4)+' '+pt(66+rand()*7,-32)),.91);
  art+=stroke(times(14,i=>'M'+pt(263+i*2.8,502+rand()*13)+'q'+pt(-16+rand()*6,-17)+' '+pt(-13+rand()*3,-32-rand()*9)),1);
  art+=stroke(times(20,i=>'M'+pt(217+rand()*48,390+rand()*100)+'l'+pt(rand()*5-2.5,-5-rand()*12)),1.2);
  art+=stroke(times(17,i=>'M'+pt(179+i*4,314+rand()*15)+'l'+pt(4+rand()*10,8+rand()*19)),1);
  art+=stroke(times(17,i=>'M'+pt(306+i*3,334-i*1.3+rand()*4)+'l'+pt(8+rand()*9,-7-rand()*7)),1.1);
  return art;
}
function largeTree(){
  const arms=stroke('M116 316Q144 310 216 359M164 321Q136 308 137 270M217 352Q165 264 171 240M247 324L195 233M303 298Q304 264 290 222M310 342Q364 318 401 266M318 315L366 267L411 250M242 307L244 220M198 329L171 291L117 275',5);
  const back = [[101,274,1],[184,279,.9],[255,276,1],[334,259,1],[281,219,1.3],[235,197,1.2],[320,207,1.3],[370,229,1.15],[137,236,1.3],[195,223,1.5],[93,258,1.16],[403,259,1],[300,255,1.3]];
  const front = [[57,293,.87],[97,294,.92],[69,257,.73],[109,239,1],[136,274,1.1],[112,224,1.12],[160,219,1.3],[179,246,.76],[212,259,1],[242,244,1.1],[291,252,1.1],[285,283,.82],[313,263,.82],[374,276,.86],[423,268,.87],[390,247,.92],[355,227,1.21],[326,237,.68],[320,201,.75],[261,210,1.05],[219,202,.92],[235,179,.92],[279,171,.93],[172,186,.95],[196,165,.9],[123,191,.67],[306,179,.56],[445,282,.59],[39,315,.58],[136,297,.62]];
  const scatter=items=>items.map(([x,y,z],i)=>use('shade'+i%3,x,y,z,(rand()-.5)*32)).join('');
  const bark=stroke(times(13,i=>'M'+pt(228+i*3,353+rand()*20)+'q'+pt(-19+rand()*18,20+rand()*16)+' '+pt(3+rand()*10,41+rand()*14)),1.04)+
    stroke(times(55,i=>'M'+pt(218+rand()*51,405+rand()*87)+'l'+pt(2+rand()*3,-rand()*6-1)),.81);
  return arms+scatter(back)+trunk()+bark+scatter(front);
}

let body = sky()+coast()+field()+largeTree();
body+=stroke(times(85,()=>{
  const x=61+rand()*580;
  return 'M'+pt(x,553+rand()*25-(((x-315)/250)**2)*25)+'l'+pt(5+rand()*32,rand()*3-2);
}),1.02);
const marks = '<defs><g id="cypress">'+cypress()+'</g><g id="tree">'+groveTree()+'</g>'+
  times(3,i=>'<g id="shade'+i+'">'+crown()+'</g>')+'</defs>';
await writeFile(new URL('../site/assets/grove.svg',import.meta.url),`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 635" fill="none" stroke="currentColor" color="#31452b" stroke-linejoin="round" stroke-linecap="round">
${marks}
${body}
</svg>`);
