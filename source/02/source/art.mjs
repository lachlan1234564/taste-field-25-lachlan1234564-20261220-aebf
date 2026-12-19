// Original vector plates for Radio Post. Each illustration uses a 900 × 640 viewBox.
// On export, render-art.mjs lays a layer of grain and small ink flecks over each print.
let seed = 1688074216;
const rand = (n=1) => ((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)*n;
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const n=v=>Math.round(v*10)/10;
const ink='#181e20', paper='#fff9e8', red='#fa502a', sun='#ffcd52';
const path=(d,c,edge='none',size=1)=>`<path d="${d}" fill="${c}" stroke="${edge}" stroke-width="${size}"/>`;
const line=(d,c=ink,w=4)=>path(d,'none',c,w);
const circle=(x,y,r,c,edge='none',w=1)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${edge}" stroke-width="${w}"/>`;
const group=(transform,content)=>`<g transform="${transform}">${content}</g>`;
const move=(x,y,s,a,content)=>group(`translate(${n(x)} ${n(y)}) rotate(${n(a)}) scale(${s})`,content);
const svg=(content,box="0 0 900 640")=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" stroke-linejoin="round" stroke-linecap="round">${content}</svg>`;
const rect=(x,y,w,h,color,r=0)=>`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" fill="${color}"/>`;
const dotScreen=(id,fill,rad,pitch)=>`<pattern id="${id}" width="${pitch}" height="${pitch}" patternUnits="userSpaceOnUse" patternTransform="rotate(29)">${circle(pitch*.5,pitch*.5,rad,fill)}</pattern>`;
const roughStar=(x,y,r,c)=>move(x,y,r/20,rand(22)-11,
  path('M0-23Q2-1 18 0Q2 1 0 23Q-2 1-18 0Q-3-1 0-23',c));
const stars=(amount,min,max,yMax=620)=>many(amount,()=>{
  const x=rand(900),y=rand(yMax),r=min+rand(max-min);
  return r>3.4?roughStar(x,y,r*1.9,paper):circle(x,y,r*.72,paper)
});

const cloud = (x,y,s,c)=>move(x,y,s,0,
  path('M-203 0q18-18 65-19 5-29 45-22c-1-46 26-65 61-57 26-79 118-69 140 13 34-9 54 20 55 42 38-5 63 14 62 30 42 0 81 7 86 16Z',c)+
  path('M-127 14q96-10 137-1-6 4-137 1M110 24q69-8 93-3T110 24',c));
function twig(x,y,s,a,c,tip=ink) {
  return move(x,y,s,a,line('M0 2q-10-68-33-142',c,5)+many(3,i=>{
    const mid=-i*35-15;
    return path(`M${n(mid*.2)} ${mid}q-45-9-52-42Q${n(mid*.2)} ${mid-44} ${n(mid*.2)} ${mid}`,c)+
      path(`M${n(mid*.2)} ${mid-11}q9-39 33-48Q30 ${mid-21} ${n(mid*.2)} ${mid-11}`,c)
  })+path('M-31-124q-21-28-8-55 29 17 8 55',tip));
}
function pine(x,y,s,colour){
  return move(x,y,s,0,path('M-3 6H4V-20L28-18 14-44 24-41 10-70 18-68 5-99 11-97 0-132-12-94-8-95-19-67-11-70-26-39-17-42-31-14-4-19Z',colour));
}
function house(x,y,s){
  return move(x,y,s,-2,path('M0 0h76v-58L50-82H23L0-56Z',paper)+path('M40 0h36v-58L50-82H23L0-56H40Z','#ffdfa9')+
    path('M-14-54h55l29-28H18Z',red)+path('M41-54h52L69-82Z','#c5432d')+
    rect(52,-42,9,14,ink)+rect(12,-39,10,11,ink)+rect(24,-19,9,20,ink)+rect(66,-17,6,17,ink));
}

function robin() {
  return [
    line('M-27-18-40 29m57-44 15 40',ink,7),
    line('M-56 34q11-12 25-4l1 10m45-5q14-10 27-6v7',ink,6),
    path('M-67-82-198-54l-49 15 41 10-30 24 187-34Z',ink,ink,5),
    line('M-218-37q39-2 113-21',paper,3),
    path('M-135-46C-106-100-109-177-66-227c46-55 140-37 154 22 7 35 40 59 24 119C92-7 26 11-49-9q-43-12-86-37Z',ink,ink,6),
    path('M-75-23c-17-53 22-134 88-139 40-4 69-34 73-51 9 43 43 68 24 130C92-21 30 13-42-10Z',red),
    path('M-70-29Q12 0 64-30C49-14-13 14-70-27',paper),
    path('M-89-86q-11 25-37 36c0 0 48 42 79 35-37-44 31-124 31-124Z','url(#feathers)'),
    // Beak and cheek
    path('M80-227 127-245 93-206 130-203 92-191Z',sun,ink,5),
    circle(34,-214,23,paper),circle(41,-217,13,ink),circle(47,-222,3.7,paper),
    path('M-31-220q17-31 42-24c-18 1-29 13-42 24',paper),
    path('M-18-253q-21-17-37-12l16 9q-15-3-38 6l42 8Z',ink,ink,4),
    // Outstretched near wing
    path('M-29-84Q-76-190-179-124c-14 10-1 26 18 25-26 25-7 39 12 33-22 22 0 40 26 29-9 12 2 26 23 21C-57-24-18-46-29-84Z',ink,ink,5),
    path('M-44-93q-42-61-110-20 58-62 110 20M-58-78q-33-32-84-8 42-41 84 8M-75-58q-38-15-57 3 14-29 57-3',paper),
    line('M50-117q14-2 19-10m-11 26q14-1 17-7m-22 25 9-3','#bc351d',5)
  ].join('');
}
function meadow() {
  let scene=`<defs>${dotScreen('feathers','#f1ebe2',1.45,6)}${dotScreen('grass','#2e7c57',1.4,5.7)}</defs>`;
  scene+=rect(0,0,900,640,'#83d4ea');
  scene+=cloud(22,228,1.06,paper)+cloud(691,333,1.14,paper)+cloud(843,155,.28,paper);
  scene+=path('M0 396q136-70 251-57t239 45q117-55 214-53t196 55v267H0Z','#85b956');
  scene+=path('M0 399q136-70 251-57t239 45q117-55 214-53t196 55v267H0Z','url(#grass)');
  scene+=path('M-8 440Q167 319 346 399T691 411q84-24 214-80l31 370H-8Z','#467e4a');
  for(let i=0;i<35;i++){
    const x=rand(900);scene+=pine(x,415+50*Math.sin(x/182),.23+rand(.45),'#225d4c');
  }
  scene+=house(670,458,1.12)+house(773,450,.63)+house(75,425,.71);
  scene+=path('M-10 392Q207 461 408 474T901 394L902 641H0Z','#b3cc59');
  scene+=path('M-14 452Q312 520 501 480T919 477V700H-14Z','#599353');
  scene+=path('M210 639Q244 555 591 512Q733 494 705 452Q805 495 661 527Q422 569 436 640Z','#ffcf65');
  scene+=path('M-25 505q180-23 380 103 135-1 245-34t320-71v185H-25Z','#336e4c');
  for(let i=0;i<100;i++){
    const x=rand(900),y=528+rand(147),angle=rand(44)-22;
    scene+=move(x,y,rand(.6)+.56,angle,path('M0 0q-11-23-27-19Q-20-6 0 0q6-17 23-18Q18-4 0 0','#214e40'))
  }
  // Telegraph pole
  scene+=move(816,494,1,-5,rect(-7,-395,17,395,ink)+rect(-51,-370,108,12,ink)+rect(-45,-315,99,10,ink)+
    line('M-48-364l49 34 47-34M-34-314l35 28 39-28',ink,4)+
    [-36,38].map(x=>[-386,-334].map(y=>rect(x-6,y,12,18,ink,3)+rect(x-8,y-1,16,6,ink,3)+rect(x-5,y+1,9,2,paper)).join('')).join(''));
  scene+=line('M-14 160Q396 367 815 102Q875 92 921 31',ink,5.7);
  scene+=line('M-12 204Q401 413 826 161Q876 159 921 109',ink,4.5);
  // A nearer wire, with claws wrapped over the line.
  scene+=line('M-8 311Q400 530 915 152',ink,10);
  scene+=move(388,353,1.1,-7,robin());
  scene+=move(598,113,1.26,7,path('M-7-8q-2-3 3-5l35-7 2 32c0 13-19 16-21 7-1-7 8-12 14-10l-1-20-24 5 3 24c0 12-19 17-21 7-1-5 4-12 14-11Z',ink));
  scene+=move(683,56,1.24,13,path('M0-11q2-3 5 0c1 6 15 11 9 23q-3 1-3-2 0-5-6-7L2 22c-3 13-21 11-21 1q1-10 15-7Z',ink));
  scene+=line('M529 98l14-16m-6 34 24-6m-22 25 17 5',ink,5.5);
  for(const [x,y,s,a] of [[18,654,1.7,32],[76,680,1.3,-4],[900,656,1.7,-25],[823,670,1.15,-62],[156,685,1.02,48],[655,675,.75,44]])scene+=twig(x,y,s,a,'#163d35','#163d35');
  for(let i=0;i<24;i++){
    const x=rand(900),y=562+rand(73);
    scene+=move(x,y,.4+rand(.73),rand(54),many(6,i=>group('rotate('+i*60+')',path('M0 0C-20-26 16-25 0 0',paper)))+circle(0,0,6,sun))
  }
  return svg(scene);
}

export function plates() {
  seed=1688074216;
  return { 'good-reception':meadow(), 'night-ferry':night(), 'pocket-orbit':orbit() };
}

const navy='#0d1c34', deep='#153451', sea='#27526a', moon='#ffca66', shadow='#091927';
function ferry() {
  const ship=[];
  // Faint plume breaks up into the sky behind the two stacks.
  ship.push(path('M-54-180c-31-9-29-29-62-24-30-23-41-1-70-24-25-21-49 2-65-7-26-18-38-6-59-3-46 9-58-24-94-5-26 15-47-21-84-8 67-49 169-46 202-28 26-37 66-12 98-17 39 6 58 14 76 39 45-15 70 32 58 77Z','#314965'));
  ship.push(path('M-79-205q-21-50-66-46-17-33-80-22-12-24-99-1 74-9 92 15 60-10 75 17 54 3 78 37','#52677b'));
  ship.push(rect(-139,-128,310,20,shadow,4),rect(-120,-149,129,23,shadow,3));
  for(const x of [-90,-24])ship.push(move(x,-143,.94,-8,rect(-19,-70,39,110,shadow,3)+rect(-19,-52,39,27,'#e85131')+rect(-21,-68,43,9,shadow,2)));
  // Rigging
  ship.push(line('M108-165 34-226 186-80M-18-140 34-226 34-123M-183-110l-114 61m63-99v94m0-66 86 49',shadow,2.8));
  ship.push(line('M34-154v-86M-232-78v-86',shadow,5));
  ship.push(path('M32-235q-32-14-58-2c-9 4-15 1-24-5 12 19 43 17 53 16 15 0 21 3 29 7Z','#fc563b'));
  ship.push(circle(34,-241,4,paper),circle(-232,-163,3,moon));
  ship.push(line('M15-204h45m-24-10h14m-301 69h37',shadow,4));
  ship.push(path('M-47-112v-38h41v-21h96v30h28q16 0 28 29Z',shadow));
  ship.push(rect(-11,-176,111,7,'#ffc45b',2));
  ship.push(path('M-22-183h128v9H-19Z',shadow));
  ship.push(many(6,i=>rect(-1+16*i,-166,10,14,i%3===0?'#ff7745':'#ffdd83',1)));
  ship.push(path('M-196-49v-64h320v-20h47l27 67Z','#f4c780'));
  ship.push(rect(-205,-121,376,8,shadow,4),rect(-211,-87,402,12,shadow,3),rect(-215,-59,412,10,shadow,2));
  for(const [row,num] of [[-108,22],[-77,24]])ship.push(many(num,i=>{
    return rect(-189+16*i,row,11,18,(i%3===0?'#fc7541':i%5===0?'#315164':i%7===0?shadow:'#fff6ad'),2)
  }));
  ship.push(path('M-167-28v-29h71l50-1 82-3 135 2 47-21 81-3-52 65Z',shadow));
  // Rail, lamps and portholes
  for(let k=0;k<32;k++)ship.push(line(`M${-276+k*17} -43v-24`,shadow,2));
  ship.push(line('M-277-67H250',shadow,3));
  ship.push(path('M-325-68Q-96-41 152-59q115-9 168-42l-51 91Q167 5-38 2l-245-11Z',shadow));
  ship.push(path('M-314-45q232 29 483 4 72-8 122-26l-19 30Q132 3-291-22Z','#c73527'));
  ship.push(many(20,i=>circle(-254+i*24,-40+Math.sin(i/5)*6,3.4,i%5===0?sea:moon)));
  ship.push(path('M-325-68Q-82-38 152-59q109-8 168-42-73 47-206 52Q-110-32-325-68Z','#ffcf7a'));
  ship.push(path('M240-53q33-10 56-20l-22 23-35 8Z','#ffdd90'));
  return ship.join('');
}
function night(){
  const s=[];
  s.push(`<defs>${dotScreen('dim','#1d3651',1.4,5.6)}${dotScreen('lunar','#ef974d',1.6,6.3)}
  <linearGradient id="night" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#112541"/><stop offset="1" stop-color="#2b5672"/></linearGradient>
  <linearGradient id="channel" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#326579"/><stop offset="1" stop-color="#102d43"/></linearGradient></defs>`);
  s.push(rect(0,0,900,438,'url(#night)'),stars(130,1,3.9,335));
  // A moon big enough for a night crossing.
  s.push(circle(645,218,169,moon),path('M493 292q108 116 296-5c-49 107-224 156-296 5Z','url(#lunar)'));
  s.push(path('M493 292q144 70 301 7c-65 112-228 113-301-7Z','#f8ac57'));
  // Break the disk at the water line with streaks of rising mist.
  s.push(path('M0 132q47-18 124-9l177 10q-204 4-301-1M813 222q39-12 87-10v10Zm-88 9 175-5v6ZM402 191q97-2 141 2h-80Z','#7b92a4'));
  s.push(path('M385 302q159-16 266-4-141 4-266 4M68 196q92-10 229 1Z','#517189'));
  s.push(path('M0 318l57-26 52 14 25-15 35 24 100-20 60 35 65-6 44 17 26-29 46 4 52 21 82-37 38 11 64-45 45 3 46-23 63 16v209H0Z','#2f5972'));
  s.push(path('M0 343q91-43 264 12l39-8 58 19q31-25 131-7l67-12 50-22 44-14 53 3 57-14 41-19 42-5 54-14v145H0Z',deep));
  for(let i=0;i<260;i++){
    const x=rand(920);const y=374-Math.max(0,(x-593)*.135)-rand(21);
    s.push(rect(x,y,2+rand(5),2+rand(2),i%4?'#ffbf6b':'#fa753d'));
  }
  // Harbour light on the headland.
  s.push(move(813,339,.84,0,path('M-19 0-11-91H12L19 0Z',paper)+rect(-15,-88,29,17,'#e14a2e')+rect(-15,-61,29,20,'#e14a2e')+rect(-15,-106,30,19,shadow)+rect(-8,-103,16,14,moon)+path('M-24-106h48L0-126Z',shadow)+line('M-22-86H22M0-119v-18',shadow,4)));
  s.push(path('M655 325q174-18 192-21l53-9v68H631Z','url(#dim)'));
  s.push(path('M812 255 688 244l1 12Z','#ffddb2'));
  s.push(path('M0 378q60-14 102-3t101 10l255-1 225-6 63-29 37-19 78-1 39-18v121H0Z',shadow));
  s.push(rect(0,390,900,250,'url(#channel)'));
  s.push(many(120,()=>{const x=rand(920)-50,y=397+rand(250),w=rand(108)+13;return path(`M${n(x)} ${n(y)}q${n(w*.48)} -5 ${n(w)} -2q-${n(w*.65)} 4 -${n(w)} 2Z`,rand()<.33?sea:'#102c44')}));
  s.push(many(135,i=>{
    const y=394+rand(245);const x=627+rand(174)-87+40*Math.sin(y/20);
    const l=rand(71)+15;
    return path(`M${n(x)} ${n(y)}q${n(l/2)} -4 ${n(l)} -1l${n(-l*1.23)} 3Z`,i%5===0?'#fa5938':i%7===2?'#f59950':'#ffcf6e')
  }));
  s.push(many(43,()=>rect(180+rand(285),501+rand(84),7+rand(48),rand(2.7)+1,rand()>.5?'#f47f49':'#e3b778',1)));
  s.push(move(350,489,1.025,0,ferry()));
  s.push(path('M0 468q148 2 245 24l-199-9q-24-6-46-4M612 489l10-27 6 9 17-26 2 18 19-10-4 14q32-7 51 9-33-7-63 10Z','#f2e6b9'));
  s.push(path('M4 490q237 26 440 22-210 16-440-22M528 488q76-1 125-11-43 25-125 11M163 500l-136 1q95 15 136-1','#92c0bb'));
  s.push(path('M-15 542q127 42 321 53-119 10-138 15l305 12q85 5 156 20H-20Z',shadow));
  s.push(path('M582 640q202-12 337-78v85Z',navy));
  return svg(s.join(''));
}

const violet='#b5a1ea', plum='#292048', pearl='#fff8e1', coral='#fb5035';
function satellite(){
  const s=[];
  // Two jointed solar panels, aligned with the transmitter body.
  s.push(rect(-215,-12,417,24,plum,9));
  for(const flip of [1,-1]) {
    s.push(group('scale('+flip+' 1)',
      path('M88-55h145l-14 126H81Z',plum,plum,8)+
      many(4,i=>many(3,j=>move(92+34*i-j*3,-49+40*j,1,0,path('M0 0h29l-3 34h-29Z',i%3===1?'#8e93eb':'#797cde'))))+
      path('M122-51h37L98 67H86Zm60 0h12L134 67h-11Z','#f7ffd122')+
      line('M95-53h135M87 64l8-112',pearl,3)
    ))
  }
  // Body
  s.push(path('M-65-47C-54-77 47-77 66-35l-5 106C54 115-53 104-67 65Z',pearl,plum,8));
  s.push(path('M-63-44q28 16 47 14l2 124q-45-6-50-24Z','#7581c0'));
  s.push(path('M-65 26q60 39 128 4v32c-30 12-85 13-128-5Z',coral,plum,5));
  s.push(path('M-28 44q-26-7-38-14l1 24q22 12 35 10Z','#ce3945'));
  s.push(circle(17,5,24,plum),circle(17,5,17,'#6bd2db'),circle(24,0,6,pearl));
  s.push(line('M-42-10v22m11-18V16M45 43l-1 8m-11-4-1 7M-8-16l-1 4',plum,4));
  s.push(path('M-43-54v-45l87-1v52q-52 20-87-6Z',plum));
  s.push(path('M-123-144c29 104 205 125 248-2Z',pearl,plum,8));
  s.push(path('M-121-141q29 70 141 66-43-17-47-56Z','#798bcd'));
  s.push(`<ellipse cx="1" cy="-147" rx="123" ry="46" fill="${pearl}" stroke="${plum}" stroke-width="8"/>`);
  s.push(`<ellipse cx="1" cy="-146" rx="105" ry="31" fill="${plum}"/>`);
  s.push(line('M-29-127v-81',plum,14),line('M-30-133v-81',pearl,6));
  s.push(circle(-29,-213,17,coral,plum,7));
  s.push(line('M-91-225q55-51 116-15m-145-3q73-77 165-18m-188 1q77-84 188-37',plum,8));
  s.push(path('M-44 94l8 26 66 10 12-33Z',plum),path('M-29 121q-16 41-5 66 10-16 16-35l8 56 30-52 10 21-3-52Z',sun,plum,6));
  return s.join('');
}
function orbit(){
  const s=[];
  s.push(`<defs>${dotScreen('sphere','#a42142',1.55,5.5)}${dotScreen('satellite','#392941',1.65,6.6)}<clipPath id="orb"><circle r="224"/></clipPath></defs>`);
  s.push(rect(0,0,900,640,violet),stars(166,.78,4.4));
  // Orbital arcs and a small, cold moon.
  s.push(line('M-63 343C20 51 394-39 690 27 884 71 875 243 750 338S282 570 157 533-44 452-21 381',pearl,3.4));
  s.push(line('M-84 331C12 45 373-58 710 18',pearl,1.7));
  s.push(circle(298,43,18,plum),circle(292,37,10,pearl));
  s.push(circle(817,88,29,sun,plum,4),path('M792 99q37 14 49-24 13 22-10 36-25 15-39-12Z',coral));
  s.push(roughStar(96,130,16,plum),roughStar(632,107,21,pearl),roughStar(694,69,10,plum));
  s.push(line('M94 590Q360 354 802 329',plum,3));
  // Planet and rings.
  const planet=[];
  planet.push(`<ellipse rx="363" ry="71" fill="none" stroke="${plum}" stroke-width="65"/><ellipse rx="363" ry="71" fill="none" stroke="${sun}" stroke-width="56"/>`);
  planet.push(circle(0,0,224,coral,plum,6));
  planet.push(`<g clip-path="url(#orb)">`);
  planet.push(path('M-242-129C-146-48 121-150 236-63L244-42C106-104-93-31-245-91Z','#ff9158'));
  planet.push(path('M-249-86C-109-16 125-103 237-41L243-18C119-97-137 26-252-74Z','#ffca73'));
  planet.push(path('M-245-169Q-127-111-11-160T227-102Q121-172 12-149T-245-140Z','#ff9158'));
  planet.push(path('M-232 63Q-127 97-51 69T181 57Q-17 36-79 80T-232 84Z','#c83949'));
  planet.push(path('M-212 132Q-107 103-8 138T232 142Q79 185-6 146T-209 152Z','#ff9059'));
  planet.push(path('M78-225C314 18 33 291-218 119L-73 248H212l67-272Z','url(#sphere)'));
  planet.push(path('M218-130Q260 91 13 176L-190 135Q-81 244 61 253L257 131Z','#bb3354'));
  planet.push(path('M-157-116q18-29 53-47m-65 68 3-5','none',pearl,8));
  planet.push('</g>');
  planet.push(line('M-363 0a363 71 0 0 0 726 0',plum,65),line('M-363 0a363 71 0 0 0 726 0',sun,56),line('M-364 0a364 71 0 0 0 728 0',pearl,21),line('M-391-8a391 98 0 0 0 782 0',plum,4));
  planet.push(line('M-418 24Q-376 148 179 109M253-104q187 39 156 92',plum,3));
  s.push(move(701,444,1.14,-22,planet.join('')));
  s.push(move(311,312,1.01,-24,satellite()));
  s.push(path('M58 618q117-50 233-189Q222 535 58 618',pearl));
  s.push(line('M50 632Q198 576 308 435',plum,3.8));
  s.push(roughStar(120,494,20,pearl),roughStar(341,543,13,plum),roughStar(559,330,23,pearl),roughStar(531,285,11,pearl));
  s.push(roughStar(757,247,20,pearl),roughStar(790,278,9,pearl));
  return svg(s.join(''));
}

// The longer composition leaves the left half of the night sky free for the controls.
export function harbourScene() {
  seed=173401;
  const sky=[],water=[];
  sky.push('<defs><linearGradient id="horizon" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#12243e"/><stop offset="1" stop-color="#315978"/></linearGradient><linearGradient id="water" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#24516a"/><stop offset="1" stop-color="#0d243c"/></linearGradient></defs>');
  sky.push(rect(0,0,1660,601,'url(#horizon)'));
  sky.push(many(126,i=>{
    const x=831+rand(817),y=rand(437);
    return i%12===0?roughStar(x,y,3+rand(9),paper):circle(x,y,.77+rand(1.83),paper)
  }));
  sky.push(circle(1246,293,177,moon),path('M1085 369q167 92 322 0a177 177 0 0 1-322 0Z','#f7ae57'));
  sky.push(path('M822 257q91-17 210-1-91 5-210 1M1377 222q91-17 301 0-229 3-301 0M907 337q92-11 267 2-175 4-267-2Z','#7793a8'));
  sky.push(path('M0 483l123-18 97 33 115-40 195-4 78 13 74-31 93 38 116-37 39 10 96-37 99 20 81-39 51 4 74-39 52 31 116-43 83 20 78-19v260H0Z','#365f77'));
  sky.push(path('M0 543l194-25 117-58 191 38 178-2 121-39 70 16 66-49 83 14 81-21 67 35 91-14 38 1 112-46 39 8 113-21 106 18v214H0Z','#21435c'));
  sky.push(path('M0 545q331-84 377-13t436-9l202-27 74 4 245-36 46 6 81-42 96-1 117-29v196H0Z','#163149'));
  sky.push(many(190,i=>{
    const x=813+rand(860);
    return rect(x,516-Math.max(0,(x-953)*.079)+Math.sin(x*.014)*9+rand(13),1+rand(5),1+rand(4),i%3?'#e79b54':moon);
  }));
  sky.push(path('M1354 560l50-31 36 5 81-68 22 1 31-29 16-2 55-49 23 16v181Z','#0b1e36'));
  sky.push(move(1510,478,1.18,0,path('M-19 0-11-91H12L19 0Z',paper)+rect(-15,-88,29,17,'#e14a2e')+rect(-15,-61,29,20,'#e14a2e')+rect(-15,-106,30,19,shadow)+rect(-8,-103,16,14,moon)+path('M-24-106h48L0-126Z',shadow)+line('M-22-86H22M0-119v-18',shadow,4)));
  sky.push(path('M1508 364l-228-37 7 39Z','#ffe38a77'));
  sky.push(path('M-10 528q220-38 401-11l137 16 112-29 101 44 101-21 75 14 114 5 89-12 123 15 83-8 151-76 43 4 34-14 77-15v181H0Z','#0b1e36'));
  water.push(rect(0,557,1660,243,'url(#water)'));
  water.push(many(234,()=>{
    const x=rand(1715)-40,y=562+rand(240),w=rand(120)+13;
    return path(`M${n(x)} ${n(y)}q${n(w*.4)} -4 ${n(w)} -1q-${n(w*.48)} 5 -${n(w)} 1Z`,rand()<.5?'#28566c':'#0f2d45')
  }));
  water.push(many(105,i=>{
    const y=559+rand(244),x=1234+rand(175)-93+39*Math.sin(y/22),w=rand(97)+17;
    return path(`M${n(x)} ${n(y)}q${n(w/2)} -6 ${n(w)} -1l${n(-w*1.28)} 4Z`,i%6===0?'#f65a34':i%7===3?'#e89553':'#ffd375')
  }));
  const ship=`<g class="moving-ship">${move(1112,673,.81,0,ferry()+
    path('M-560-18q123-16 279 4l234 20q-291 5-513-24M231-6l51-8 13-24 5 20 22-19-3 19q35-2 61 5l-169 14Z','#edd99e')+
    path('M-590 8q170 5 213 15l216-11 102 12q-196 18-404 0Zm670 20q240-16 310-20Q235 42 80 28Z','#85b9be'))}</g>`;
  return svg(sky.join('')+water.join('')+ship,'0 0 1660 800').replace('<svg ','<svg class="panorama" aria-hidden="true" ');
}

export function radioWithBird(radio) {
  const parts=radio.slice(radio.indexOf('>')+1,radio.lastIndexOf('</svg>'))
    .replaceAll('grille','feature-grille').replaceAll('side-dot','feature-side').replaceAll('scale','feature-scale')
    .replace('rotate(10 235 224)','rotate(-3 235 224)')
    .replace(/<g class="notes"[\s\S]*$/,'')
    .replace(/<g stroke-width="5.8" class="sound-lines"[\s\S]*$/,'');
  const perch=move(272,184,.565,0,robin());
  const song=move(402,36,.9,10,path('M-7-8q-2-3 3-5l35-7 2 32c0 13-19 16-21 7-1-7 8-12 14-10l-1-20-24 5 3 24c0 12-19 17-21 7-1-5 4-12 14-11Z',ink));
  return svg(`<defs>${dotScreen('feathers','#f1ebe2',1.45,6)}</defs>
    <g class="birdsinger">${perch}</g>
    <g class="birdnotes">${song}${line('M355 47l9-11m-3 21 14-4m-13 14 11 3',ink,3.5)}</g>
    <ellipse cx="321" cy="493" rx="191" ry="9" fill="${ink}"/>
    ${line('M57 308q-19 35-8 75M37 300q-24 39-13 86',ink,6)}
    ${line('M508 436c26 21 54 58-32 58M106 492h-16m430 11 24 1M141 506l87 1',ink,4.5)}
    <g transform="translate(34 75) scale(1.16)" stroke="#1b1b18" stroke-width="5.6" fill="none">${parts}</g>`,'0 0 590 520').replace('<svg ','<svg class="bird-set" aria-hidden="true" ');
}
