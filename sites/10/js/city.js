// Drawn locally in the same coordinates as the 12 paths in shift.js.
// Only the portion inside the canvas is painted. There are no tiles or geo APIs.
(() => {
  'use strict';
  const rad = a => (Math.PI * a) / 180;
  const river = 'M440 -1700 C120 -940 610 -777 324 -476 C242 -390 350 -322 182 -272 C-13 -214 160 -123 81 -9 C39 52 -37 68 36 244 C111 425 252 284 284 575 S-405 1208 -322 1890';
  const eastBank = river + ' L2100 1890L2100 -1700Z';
  const gridWest = [
    [-554,-500,-461,-412,-375,-344,-292,-238,-188,-132,-84,-34,16,60,113,166,216],
    [-422,-379,-328,-282,-251,-213,-164,-110,-80,-50,-9,44,86,131,184,224,267,309,363,420,484]
  ];
  const gridEast = [
    [-246,-188,-138,-108,-57,0,39,79,136,183,222,272,310,373,432,496],
    [-486,-416,-363,-316,-276,-219,-168,-119,-75,-33,0,50,99,149,183,224,271,336,385,443]
  ];
  function extended(coords) {
    const values = [...coords];
    for(let i=0; i<22; i++) {
      values.push(values.at(-1)+42+(19*i)%24);
      values.unshift(values[0]-43-(11*i)%27);
    }
    return values;
  }
  const grids=[gridWest.map(extended),gridEast.map(extended)];
  const mainRoads = [
    [[-412,-292,-188,-84,16],[-282,-164,-50,44,131,224]],
    [[-108,0,136,272],[-276,-168,-75,0,99,224]]
  ];
  const art = new Map();
  function pathFor(d) {
    if (!art.has(d)) art.set(d,new Path2D(d));
    return art.get(d);
  }

  // The varied footprints and service lanes are fixed by each block's position.
  function makeDistrict(side) {
    const [xs,ys] = grids[side];
    const [avenues,streets] = mainRoads[side];
    const buildings=[new Path2D(),new Path2D(),new Path2D()];
    const lawns=new Path2D(), lanes=new Path2D(), minor=new Path2D(), major=new Path2D();
    const courtyards=new Path2D();
    let seed = 17;
    const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647};
    const drawLine=(p,x,y,x2,y2)=>{p.moveTo(x,y);p.lineTo(x2,y2)};
    for(const x of xs) drawLine(avenues.includes(x)?major:minor,x,-1680,x,1720);
    for(const y of ys) drawLine(streets.includes(y)?major:minor,-1550,y,1800,y);
    for(let xi=0;xi<xs.length-1;xi++) {
      for(let yi=0;yi<ys.length-1;yi++) {
        const x=xs[xi], y=ys[yi], w=xs[xi+1]-x, h=ys[yi+1]-y;
        if((!side && x>430) || (side && x< -475)) continue;
        const outer = Math.abs(x) > 585 || Math.abs(y) > 565;
        if(rand() < .036 && (Math.abs(y)>200 || Math.abs(x)>345)) {
          lawns.rect(x+3,y+3,w-6,h-6);
          continue;
        }
        const dir=rand()>.6;
        if(dir) drawLine(lanes,x+w*.53,y,x+w*.53,y+h);
        else drawLine(lanes,x,y+h*.48,x+w,y+h*.48);
        if (!outer && rand()<.31 && w>34) {
          if(!dir) drawLine(lanes,x+w*.57,y,x+w*.57,y+h*.48);
          else drawLine(lanes,x+w*.53,y+h*.61,x+w,y+h*.61);
        }
        if(outer) continue;
        const columns=dir?2:2+Math.round(rand()*2);
        const rows=dir?2+Math.round(rand()*2):2;
        const dw=(w-10)/columns, dh=(h-10)/rows;
        for(let c=0;c<columns;c++) {
          for(let r=0;r<rows;r++) {
            const bx=x+5+c*dw,by=y+5+r*dh;
            const bw=dw-1-rand()*2, bh=dh-1-rand()*2;
            if(rand()<.17) continue;
            const group=buildings[Math.floor(rand()*3)];
            group.rect(bx,by,bw,bh);
            if(bw>10&&bh>9&&rand()<.45) courtyards.rect(bx+bw*.24,by+bh*.22,bw*.53,bh*.49);
          }
        }
      }
    }
    return {buildings,lawns,courtyards,lanes,minor,major};
  }
  const districts = [makeDistrict(0), makeDistrict(1)];
  function paintCity(ctx,scale) {
    const fill = (d,color) => {ctx.fillStyle=color;ctx.fill(typeof d==='string'?pathFor(d):d)};
    const stroke = (d,color,w) => {ctx.strokeStyle=color; ctx.lineWidth=w; ctx.stroke(typeof d==='string'?pathFor(d):d)};
    const road = (d,w=8,edge='#d8d8d5') => {stroke(d,edge,w+1.65);stroke(d,'#fff',w)};
    const disc = (x,y,r,color) => {
      ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
    };
    const grid = n => {
      const {buildings,lawns,courtyards,lanes,minor,major}=districts[n];
      ctx.fillStyle='#eeedeb';ctx.fillRect(-2250,-2250,4500,4500);
      fill(lawns,'#d0e8d1');
      if(scale>.49) {
        buildings.forEach((g,i)=>fill(g,['#e5e4e2','#e8e7e4','#e2e2e0'][i]));
        fill(courtyards,'#eeedeb');
        stroke(lanes,'#fbfbfa',2.3);
      }
      stroke(minor,'#fff',4.6);
      stroke(major,'#dcdbd8',10.3);
      stroke(major,'#fff',8.35);
    };
    function park(d,walks,clusters=[]) {
      fill(d,'#c9e5c9');
      ctx.save();
      ctx.clip(pathFor(d));
      for(const [x,y,r] of clusters) {
        for(let i=0;i<18;i++) {
          const a = i*1.739;
          const b = r*(i%8+1)/9;
          disc(x+Math.cos(a)*b,y+Math.sin(a)*b*1.1,3.7+((i*13)%5),i%2?'#bcdfc1':'#c0e1c1');
        }
      }
      stroke(walks,'#f3f8ea',2.1);
      ctx.restore();
    }
    function enterEast() {
      ctx.translate(166,-9);
      ctx.rotate(rad(30));
    }
    ctx.lineCap='round';
    ctx.lineJoin='round';
    grid(0);
    // West End and the old market.
    park('M-339 -158H-245V-118H-196V-58H-339Z',
      'M-338 -150L-276 -120L-196 -118M-329 -56Q-325 -87 -276 -120Q-260 -132 -258 -163M-276 -120L-236 -69L-194 -86M-310 -164L-299 -137Q-294 -108 -309 -69L-311 -54',
      [[-306,-133,20],[-245,-86,26],[-332,-89,13],[-277,-55,19]]);
    fill('M-321 -112 C-295 -124 -287 -99 -279 -96 C-245 -89 -274 -66 -284 -76 C-301 -92 -316 -84 -321 -112Z','#b0d6f1');
    park('M-180 137H-89V178H-136V218H-181Z',
      'M-180 136L-132 166L-80 158M-158 219L-157 179L-124 135', [[-140,154,26]]);
    park('M-405 51H-350V178H-405Z','M-407 58L-368 107L-381 171M-355 50L-402 162',[[-383,120,22]]);
    park('M-75 -278H28Q33 -215 -14 -170H-75Z',
      'M-74 -270L-40 -229L-8 -172M-5 -275L-15 -235L-77 -189',[[-49,-261,20],[-24,-208,18]]);
    park('M-129 -4H-62L-38 15V38H-129Z',
      'M-103 -10L-102 32L-45 41M-129 19L-61 4', [[-66,31,10]]);
    road('M-972 569L-554 314L-292 131L-188 44L-84 -50L16 -164L113 -314L325 -670',8.5);
    road('M-832 -634L-412 -328L-188 -110L-84 -50L-34 -9L23 52L158 271',7.3);
    road('M-192 -760L-188 -474Q-191 -345 -80 -309Q7 -270 25 -209L50 -162',10);
    road('M-516 -95C-535 49 -486 154 -355 217L-190 283Q-3 357 81 509',8.7);
    const rail='M-422 -950L-387 -270C-380 -204 -340 -176 -245 -193L-139 -213C-75 -225 -52 -311 -24 -399L86 -812';
    stroke(rail,'#fbfbf9',6.6);
    stroke(rail,'#c7c8cb',4);
    ctx.setLineDash([6,3]);stroke(rail,'#f7f7f5',2.6);ctx.setLineDash([]);
    // Streets and greenways across the river.
    ctx.save();
    ctx.clip(pathFor(eastBank));
    enterEast();
    grid(1);
    park('M144 6H265V91H212V141H144Z',
      'M136 3L210 58L270 93M211 7L191 43L150 95L137 113M220 141Q194 86 210 58L270 17M164 -1L165 141',
      [[182,25,21],[224,45,28],[163,102,34]]);
    park('M8 -269H126V-225H73V-175H8Z',
      'M42 -277L53 -245L99 -219M5 -198L74 -195M40 -244L5 -237',[ [37,-207,24],[81,-245,30] ]);
    park('M-100 106H-13V145H-100Z','M-88 102L-43 116L-21 149', [[-63,135,15]]);
    road('M-155 460L0 224L136 99L272 -75L310 -168Q367 -262 481 -227L681 -190',9);
    road('M-163 -330L79 -75L136 0Q239 124 578 228',8.5);
    road('M365 -705Q402 -249 389 -109Q379 18 432 79L690 438',11);
    ctx.restore();
    // Quays, embankments, the water and five crossings.
    stroke(river,'#d5d9d5',99);
    stroke(river,'#fefefd',96);
    stroke(river,'#d9ded8',79);
    stroke(river,'#cde7cf',76);
    stroke(river,'#f9f9f3',62);
    stroke(river,'#a3caeb',57.5);
    stroke(river,'#b0d7f5',55);
    const crossings = [
      ['M-132 -282L72 -336L475 -469',8],
      ['M-34 -164L149 -167L241 -205',8],
      ['M-34 -9H166',10.2],
      ['M-84 131H55L67.14 48.24L166 -9',7.1],
      ['M-84 224H107Q137 222 172 193L262 85',8.7],
      ['M-11 484L309 406L571 360',10]
    ];
    for(const [d,w] of crossings) road(d,w,'#cdd0cf');
    road('M-34 44V86M55 131V184M-34 -9L-84 -50',7);
    // Bridge deck and piers.
    for(const x of [53,107]) {
      for(const y of [-16,-2]) disc(x,y,2.15,'#d3d5d5');
    }
    function label(t,x,y,angle=0,type='street') {
      const config = {
        area: [14,670,'#858894',2.3,'#f5f5f4',3],
        street:[10.5,500,'#8b8c94',.05,'#fefefe',2.6],
        park:[11.5,570,'#5a8a65',.05,'#d1e9cc',2],
        water:[12,580,'#5799c6',.85,'#b2d8f4',2.4]
      }[type];
      if(scale<.54&&type==='street'||scale<.38&&type==='park') return;
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(rad(angle));
      const size = config[0]*Math.min(1.42,Math.max(.66,Math.pow(scale,-.62)));
      const s=Math.min(1,scale*1.5);
      ctx.font=config[1]+' '+size+'px Figtree, sans-serif';
      ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.letterSpacing=config[3]*size/config[0]+'px';
      ctx.strokeStyle=config[4];ctx.lineWidth=config[5]/s;
      ctx.strokeText(t,0,0);
      ctx.fillStyle=config[2];ctx.fillText(t,0,0);
      ctx.restore();
    }
    label('Mercer St',-376,44);
    label('Park Ave',-375,-164);
    label('Kingston Rd',-292,205,-90);
    label('Westgate Pl',-298,-50);
    label('Market St',-84,-116,-90);
    label('Union St',-188,92,-90);
    label('Linden Rd',-51,131);
    label('Mill Lane',-388,-110);
    label('Church St',-279,-251);
    label('Bridge St',-34,-72,-90);
    label('Mason St',-304,224);
    label('York St',-412,12,-90);
    label('Bay St',-448,131);
    label('Prince St',-130,-282);
    label('Cedar Rd',-126,309);
    label('Regent Rd',-358,177,-35);
    label('Crown Bridge',73,4,0);
    label('Vale Park',-272,-120,18,'park');
    label('Willow Park',-37,-243,18,'park');
    label('Oak Sq',-142,155,18,'park');
    label('Alder River',94,-98,78,'water');
    label('Alder River',30,215,69,'water');
    label('NORTH END',-160,-207,18,'area');
    label('WEST END',-260,-12,18,'area');
    label('OLD TOWN',-116,86,18,'area');
    label('SOUTHBANK',-83,255,18,'area');
    label('BELL HILL',-446,-218,18,'area');
    label('RIVERSIDE',-229,382,18,'area');
    ctx.save();
    enterEast();
    label('Grove St',136,-144,-90);
    label('Garden St',49,149);
    label('Baker St',272,-138,-90);
    label('Water St',0,61,-90);
    label('Alder St',220,-75);
    label('Queen St',223,-168);
    label('Elm Rd',-55,99);
    label('Hill St',81,224);
    label('King St',191,0);
    label('Beech Rd',345,99);
    label('Charles St',198,-276);
    label('Crown St',74,0);
    label('York Ave',373,14,-90);
    label('Wood St',66,-168);
    label('Birch Park',205,53,-12,'park');
    label('EASTBANK',87,83,-12,'area');
    label('FAIRVIEW',196,-207,-12,'area');
    label('SOUTH PARK',243,208,-12,'area');
    ctx.restore();
  }
  window.Spindle.paintCity = paintCity;
})();
