function coast(){
  seed=23922;
  const horizon=432;
  rect(0,0,W,H,sky('#318cca','#54b5de','#99dbea','#e6f2d7'));
  haze(1130,350,780,'#eefcdc55','#f9f9db00');
  cloud(-240,398,765,223,'#fff8dd','#fbf1d8','#cae6e4');
  cloud(1180,391,575,165,'#fff8db','#fff2d2','#cae5df');
  cloud(820,396,435,86,'#fffae4','#fdf3da','#d2ece5');
  cloud(806,246,627,186,'#ffffe9','#fbf7e4','#c5e6ed',.98);
  cloud(733,236,336,75,'#ffffed','#fcf7e5','#cbe9ee',.96);
  cloud(-135,93,375,62,'#ffffea','#eaf7ec','#bfe3eb',.68);
  for(let i=0;i<85;i++) {
    const xx=rnd(0,1600),yy=rnd(290,410);
    brush(xx,yy,rnd(9,150),rnd(-.2,1.38),rnd(.21,2.9),'#fff9df88');
  }
  // Islands recede towards the open horizon.
  bumpy([692,447,810,432,871,417,890,418,924,397,964,394,998,361,1020,357,1084,378,1118,376,1146,353,1201,352,1236,333,1263,343,1354,293,1470,289,1600,300],'#95c9d0',4,24);
  bumpy([794,450,856,431,933,423,970,404,1017,398,1060,386,1107,393,1139,373,1161,372,1198,356,1226,353,1298,327,1341,343,1384,315,1422,299,1508,312,1576,302,1600,316],'#80b6c4',3,19);
  bumpy([960,441,980,430,1031,427,1070,420,1089,408,1153,400,1228,365,1313,353,1346,370,1371,362,1401,366,1448,342,1516,352,1575,317,1600,318],'#65a4b4',3,15);
  rect(0,horizon,W,H-horizon,grad(0,horizon,0,H,['#3386ac','#147eac','#0689ac','#0b9dab','#33b2b3','#2eb3ae']));
  haze(865,519,460,'#a9f4dd55','#72b0c800');
  line(0,horizon,1600,horizon,'#c1e6d4',1.8);
  // Far headlands.
  function headland(xs,col,lit,base,water){
    const p=bumpy(xs,col,2,14);
    clip(p,()=>{
      const from=xs[0];
      for(let k=0;k<440;k++){
        let x=rnd(from,1604),y=slope(xs,x)+rnd(-3,34);
        brush(x,y,rnd(-12,34),rnd(-8,5),rnd(.2,2.8),lit,2);
      }
      for(let k=0;k<160;k++){
        const x=rnd(from,1604),y=rnd(base-29,base);
        brush(x,y,rnd(-12,48),rnd(-10,0),rnd(.5,4.4),water,3);
      }
    });
    rect(xs[0]-8,base,1620-xs[0],H-base,grad(0,base,0,H,[water,'#098aaa','#04a6ad','#29b6ad']));
    for(let k=0;k<23;k++){
      const x=rnd(xs[0]-51,1604),y=rnd(base-2,base+6);
      brush(x,y,rnd(12,127),rnd(0,.8),rnd(.6,1.7),'#e3f6dd9f',3);
    }
  }
  headland([1095,451,1107,436,1148,427,1157,416,1200,402,1266,392,1300,381,1344,379,1411,359,1467,371,1500,353,1592,332,1600,340],'#47849b','#81acab80',451,'#3387a5');
  headland([1299,469,1303,454,1347,441,1396,434,1405,417,1451,403,1510,392,1554,382,1600,368],'#366d89','#67998f99',470,'#268599');
  headland([1447,494,1452,480,1487,475,1511,459,1532,442,1567,445,1586,424,1600,416],'#265775','#3d7c84aa',496,'#197c91');
  // Small broken crests.
  for(let i=0;i<3600;i++){
    const x=rnd(470,W+12),y=rnd(horizon,H+30),t=(y-horizon)/(H-horizon);
    const span=rnd(1,3+(t+.34)*64),e=rnd(-.025,.025);
    const opacity=(.15+.55*rand())*(.54+.42*n(x/132,y/18));
    const clr=pick(['#f3fae1','#b2f3dc','#62dccb','#c3ffee','#0c719a','#035f93','#b8ffe7']);
    wash(opacity,()=>brush(x,y,span,e*span,rnd(.1,1.6)*(.65+t*2),clr,2));
  }
  for(let i=0;i<1190;i++){
    const y=rnd(437,814),x=rnd(713,1630);
    if(Math.abs(x-963-(y-445)*.56)>rnd(21,615))continue;
    oval(x,y,rnd(.4,7.9),rnd(.15,1.3),'#fffde68c');
  }
  for(let i=0;i<55;i++){
    const x=rnd(1285,1620),y=rnd(513,762);
    brush(x,y,rnd(8,47),rnd(-3,2.2),rnd(1,3.6),'#f6f8e7ad');
  }
  // Offshore stacks.
  const rock=['#d9af7d','#637774','#2b586c','#143555'];
  function stack(x,y,w,h,p=rock){
    shardRock(x,y,w,h,p,-.3);
    for(let i=0;i<60;i++){
      const xx=x+rnd(-w*1.56,w*1.35),yy=y+rnd(-4,4);
      brush(xx,yy,rnd(2,w*.66),rnd(-1,2),rnd(.1,2),'#cefff1d7',2);
    }
  }
  stack(1295,524,32,10,['#bbbc89','#4e8292','#396781','#1e5569']);
  stack(1350,524,15,6);stack(1407,527,36,12);
  stack(1498,626,68,37);stack(1557,627,34,14);stack(1390,637,29,9);
  stack(911,606,22,13);stack(950,612,19,10);
  stack(1104,696,15,7);stack(1141,691,40,20);stack(1191,695,20,13);
  stack(970,777,55,38);stack(1031,785,34,13);
  stack(1525,814,124,97);stack(1413,845,137,56);
  for(let i=0;i<132;i++){
    const x=rnd(670,1000),y=505+(x-701)*.703+rnd(-12,78);
    brush(x,y,rnd(10,174),rnd(1,7),rnd(2,10),'#7df9d475',2);
    if(rand()>.5)brush(x,y,rnd(10,82),rnd(1,6),rnd(1,7),'#fafaeaab',3);
  }
  const rockWall=['#dc995f','#af7461','#584c55','#273948'];
  // Bluffs, thin fracture lines and scrub.
  function face(xs,palette,scale){
    const [light,sun,shale,deep,leaf]=palette;
    const p=bumpy(xs,shale,4,11);
    clip(p,()=>{
      for(let i=0;i<230;i++){
        const x=rnd(xs[0],xs.at(-2)),y=slope(xs,x)+rnd(3,128)*scale;
        const w=rnd(3,24)*scale,h=rnd(38,120)*scale;
        const color=pick([deep,deep,shale,shale,sun,sun,sun]);
        poly([x,y,x+w*1.3,y+3,x+w,y+h*.6,x+w*1.6,y+h,x+w*.8,y+h+13,x-w*.4,y+h*.57],color);
        if(color===sun || rand()>.9)poly([x-1,y,x+w*.27,y-7,x-w*.12,y+h*.42,x+w*.6,y+h*.6,x-w*.5,y+h*.59],light);
        for(let j=0;j<8;j++){
          const xx=rnd(x-3,x+w),yy=rnd(y-3,y+h);
          brush(xx,yy,rnd(-5,7),rnd(3,h*.66),rnd(.5,2.5),pick([shale,shale,sun,light]),3);
        }
      }
      for(let i=0;i<1650;i++){
        const x=rnd(xs[0],xs.at(-2)),y=slope(xs,x)+rnd(-8,21*scale);
        brush(x,y,rnd(-4,9),rnd(-3,5),rnd(.6,7),pick([leaf,leaf,sun,shale]),2);
      }
    });
    return p;
  }
  face([0,400,453,391,503,415,568,414,616,423,652,442,669,436,685,445,687,462,740,459,760,474,784,472,787,502,824,499,846,532,845,558,875,577,894,604],
      ['#f5bd7c','#b57f67','#625960','#333b50','#788c43'],.99);
  // Erase the cliffface below its waterline with rocks.
  for(let i=0;i<39;i++){
    const x=rnd(788,932),a=(x-833)*.27;
    shardRock(x,616+a+rnd(-5,31),rnd(11,71),rnd(11,47),rockWall);
  }
  for(let i=0;i<76;i++){
    const x=rnd(844,968),y=rnd(657,689);
    brush(x,y,rnd(12,75),rnd(1,5),rnd(1.5,5),'#b2f6df',4);
  }
  // Hill behind the lantern.
  const hill=[0,290,54,296,105,322,210,350,300,361,409,386,520,407,560,415,613,422,650,442,691,449,723,458];
  bumpy(hill,'#638542',5,34);
  function turf(edge,width,ht,colours,amount){
    for(let i=0;i<amount;i++){
      const x=rnd(0,width),y=slope(edge,x)+rnd(-5,ht);
      const l=fb(x*.014,y*.037,4),id=Math.floor(sat(l*.47+.5)*(colours.length-.01));
      const cc=pick([colours[id],colours[id],pick(colours)]);
      brush(x,y,rnd(3,27),rnd(-1,5),rnd(1,6),cc,3);
    }
  }
  turf(hill,656,51,['#95a13a','#d2ca56','#d2bf49','#b7b641','#728f32'],4300);
  // A windbreak in the distance.
  const spruce=['#1a362e','#123b36','#275548','#397549','#80a436'];
  for(let i=0;i<58;i++){
    const x=rnd(0,375);
    branchTree(x,slope(hill,x)+18,rnd(6,19),rnd(33,84),spruce,rnd(-3,17),true);
  }
  for(let i=0;i<10;i++){
    const x=rnd(486,621);
    branchTree(x,440,rnd(8,18),rnd(25,71),spruce,rnd(-2,6),true);
  }
  // Keeper's cottages.
  function house(x,y,s,cols){
    layer(x,y,s,()=>{
      const [white,shadow,red,shade]=cols;
      poly([-70,1,-70,-52,-23,-98,76,-78,76,2],shadow);
      poly([-70,-3,-70,-53,-29,-97,7,-55,7,0],white);
      poly([7,-52,76,-58,76,-28,54,-39,-4,-44],shade);
      poly([-31,-102,39,-105,89,-61,5,-54],red);
      poly([-36,-99,-31,-106,47,-107,90,-62,84,-65,40,-100], '#ffb559');
      for(let i=1;i<12;i++){
        line(-30+i*6,-100,7+i*6.3,-55,'#a8422c88',1);
      }
      line(-31,-102,-79,-51,'#4c3a36',6);line(-30,-101,8,-52,'#5a3231',5);line(8,-53,89,-59,'#4a3030',6);
      line(-29,-100,-78,-51,red,2.4);
      rect(36,-118,16,31,white);rect(44,-118,8,28,shadow);rect(34,-119,20,7,red);
      rect(-38,-35,19,35,'#273f46');
      rect(-37,-66,13,14,'#304752');rect(-34,-64,7,12,'#43758b');
      for(const xx of [-61,-9,24,52]) {
        rect(xx-1,-36,14,21,xx>16?'#f9d9a5':'#ddaf7c');
        rect(xx,-36,11,17,'#183a50');rect(xx+6,-33,3,13,'#50798a');
        line(xx-1,-18,xx+13,-18,white,2);
      }
    });
  }
  const cottage=['#fff1c7','#928980','#e45a29','#6c5c5a'];
  house(530,422,.54,cottage);
  house(346,423,.85,cottage);
  house(269,411,.48,cottage);
  for(let i=0;i<20;i++){
    let x=rnd(114,354);
    branchTree(x,421,rnd(12,18),rnd(15,40),spruce,rnd(1,4));
  }
  // The lighthouse, lit from the left.
  layer(445,428,1.01,()=>{
    const steel='#142e3b',red='#dc3821',scarlet='#ff5b2b';
    oval(-2,2,62,8,'#887648');
    poly([-56,0,-33,-219,32,-219,54,0],grad(-45,-120,48,-120,['#fffae1','#fff9df','#ffeec3','#a9b9be','#7595a8']));
    const glass=grad(-27,-280,24,-286,['#164457','#ffd464','#3c6f7f','#203244']);
    path('M11 -219 Q12 -95 18 -14 L51 -7 L32 -219 Z','#63829746');
    path('M-55 1 L-52 -22 Q-1 -31 52 -22 L55 3 Z','#a95d41');
    path('M-56 1 L-53 -22 Q-12 -27 3 -26 L5 1 Z','#ed4224');
    path('M-32 -220 L33 -220 35 -187 Q10 -198 -32 -220 Z','#738996');
    path('M-35 -205 Q2 -199 36 -206 L40 -170 Q0 -162 -40 -170Z',grad(-40,0,35,0,['#f34b2e','#e64129','#b6251c','#872422']));
    path('M-28 -211 L-27 -51 -30 -26 -40 -22 -38 -64Z','#fffcdc80');
    for(let i=0;i<82;i++){
      const x=rnd(-33,26),y=rnd(-158,-17);
      brush(x,y,rnd(1,5),-.2,rnd(.4,1.1),'#957c5a36',2)
    }
    for(let y of [-162,-111,-60]) {
      let x=-13;
      rect(x-2,y-2,13,22,'#f1c49c');rect(x,y,10,18,steel);
      rect(x+3,y+4,6,12,'#3e707d');line(x-2,y+20,x+13,y+20,'#b69771',2);
    }
    path('M-12 0 L-12 -27 Q0 -38 11 -29 L13 0Z','#3e3635');
    rect(-10,-26,16,26,steel);
    poly([-36,-215,-48,-230,-48,-238,49,-238,49,-230,36,-215],steel);
    poly([-36,-215,-45,-230,14,-230,9,-215],'#4a5150');
    rect(-51,-240,102,6,'#182734');
    rect(-49,-240,52,2,'#f36a3c');
    rect(-26,-280,52,41,glass);
    rect(-27,-252,53,12,'#b12c1e');rect(-28,-252,31,11,scarlet);
    oval(-6,-267,6,11,'#fff7af');
    for(let i=-1;i<=1;i++)line(i*24,-283,i*24,-252,steel,3.4);
    line(-12,-282,-12,-252,steel,2.5);line(13,-282,13,-252,steel,2.4);
    for(let i=-48;i<=48;i+=12) line(i,-257,i,-239,steel,1.7);
    line(-49,-257,49,-257,steel,2.9);line(-49,-248,48,-248,steel,1.3);
    path('M-32 -283 Q-25 -302 -6 -305 L0 -315 L5 -306 Q26 -302 31 -282Z',red);
    path('M-31 -282 Q-27 -302 -3 -305 Q-13 -300 -16 -283Z','#ff8a39');
    path('M0 -305 Q13 -302 16 -282 L32 -282 Q24 -304 0 -305Z','#8c2623');
    rect(-34,-284,68,6,steel);
    line(.2,-311,0,-338,steel,2.3);oval(0,-314,4,6,steel);
    line(0,-334,8,-334,steel,1.1);
  });
  // Fence follows the crown of the hill.
  for(let i=0;i<32;i++){
    let x=196+i*13,y=420+Math.sin(i*.2)*3;
    line(x,y,x+.5,y+15,'#654e38',2.4);
    if(i)line(x-13,y+4,x,y+4,'#926946',1.45);
  }
  const hill2=[0,360,210,414,351,434,407,431,457,433,541,439,584,443,605,456,653,464,667,480,719,480,743,496,784,504,794,514];
  bumpy(hill2,'#8aa23c',3,32);
  turf(hill2,762,76,['#51803a','#759333','#93a039','#b4b744','#d0c850'],5200);
  face([0,544,380,568,517,518,564,506,611,489,642,482,641,500,692,500,691,487,719,485,748,494,762,504,783,508,812,531,814,568,799,564,794,601,824,616,833,667,882,682,881,698,917,717,908,739,934,779,970,813],
      ['#fbb074','#bc7653','#5d5051','#233744','#475333'],1.55);
  shardRock(900,833,82,86,rockWall,.4);shardRock(860,750,68,77,rockWall,.59);
  for(let i=0;i<44;i++) {
    const x=rnd(874,1000),y=721+.66*(x-870)+rnd(17,73);
    brush(x,y,rnd(15,123),rnd(2,11),rnd(1,12),pick(['#2fd4c2','#108b97','#0f92a1','#cafbe4']),6);
  }
  const hill3=[0,364,188,421,215,446,289,443,343,457,384,451,448,464,526,469,607,485,646,501,599,535,633,566];
  bumpy(hill3,'#648e35',8,47);
  turf(hill3,618,155,['#285833','#426e32','#758f2b','#a6b035','#dacf59'],5700);
  // The sunlit path crosses the grass towards the light.
  const path1=path('M413 427 C381 449 491 464 404 488 C286 521 259 505 216 553 C162 616 410 636 400 715 L154 769 Q125 663 149 610 Q104 527 222 507 C313 483 481 474 416 455 Q397 437 413 427','#f1bf72');
  clip(path1,()=>{
    for(let i=0;i<1400;i++){
      const x=rnd(88,445),y=rnd(424,711);
      brush(x,y,rnd(-10,27),rnd(-6,3),rnd(.55,3),pick(['#aa643f','#fcdc8e','#ffdc82','#ffdc91']),2);
    }
  });
  for(let i=0;i<32;i++){
    const x=rnd(462,633),y=rnd(508,589);
    branchTree(x,y,rnd(9,22),rnd(14,34),spruce,rnd(-8,8));
  }
  for(let i=0;i<15;i++){
    const x=rnd(-17,183),y=rnd(404,516);
    branchTree(x,y,rnd(24,49),rnd(45,146),spruce,rnd(-5,32));
  }
  // Upright, wind-swept coastal pines.
  for(const [x,y,w,h] of [[8,399,49,312],[44,452,34,230],[117,414,29,191],[170,409,24,136],[207,406,17,96]]){
    branchTree(x,y,w,h,['#2a3b31','#133937','#1e5241','#347144','#779e3f'],h*.11,true);
  }
  for(let i=0;i<34;i++){
    const x=rnd(0,602),y=rnd(586,766);
    branchTree(x,y,rnd(13,61),rnd(24,73),spruce,rnd(-16,15));
  }
  const bank=[0,524,69,562,123,566,170,588,228,628,323,649,449,672,596,692,694,729,745,728,795,769,879,786,938,808,1002,868,1041,880];
  bumpy(bank,'#184835',14,39);
  // Grasses, poppies and gorse on the nearest verge.
  function meadow(xmin,xmax,top,amount){
    const pr=[];
    for(let i=0;i<amount;i++){
      const x=rnd(xmin,xmax),y=rnd(top(x),920),z=Math.min(2.8,(y-453)/172);
      if(y<top(x))continue;
      pr.push([x,y,z]);
    }
    for(const [x,y,z] of pr.sort((a,b)=>a[1]-b[1])){
      const t=.4+.35*fb(x*.013,y*.021,3),p=t<.25?['#134339','#173834','#235736']:t<.62?['#477133','#365b2d','#216047']:['#98a636','#d1b933','#65882e'];
      const color=pick(p),dir=rnd(-1.95,1.45),l=rnd(4,20)*z;
      fleck(x,y,l,rnd(1.3,4)*z,color,dir);
      if(rand()>.8){
        const tx=x+l*.78,ty=y-l*rnd(.43,2);
        line(x,y,tx,ty,pick(['#847731','#adb338','#88a132']),.8*z);
        if(n(x*.022,y*.026)<-.03 || rand()<.14)continue;
        const flower=rand()>.45;
        const tc=flower?pick(['#f34c17','#fa5524','#cc381c','#ed481b','#ff7d1a']):pick(['#fbb823','#fff5a5','#ffcc3f']);
        for(let j=0;j<4;j++){
          const ss=rnd(.87,2.85)*z;
          fleck(tx+rnd(-2.5,2.5)*z,ty+rnd(-2.9,2.8)*z,ss,ss*.77,tc,2*rand());
        }
        oval(tx+.5,ty+1,z,z*.75,flower?'#ee9f1c':'#d49d20');
      }
    }
  }
  meadow(0,909,x=>slope(bank,x)+fb(x/61,54)*22,5300);
  meadow(1235,1600,x=>826+fb(x/78,55)*37-(x-1410)*.37,1550);
  // Two distant birds over the water, with the nearer flock animated separately.
  gull(912,313,.54,-.24);gull(956,294,.4,.13);gull(1326,320,.39,-.26);gull(1304,295,.25,.15);
}
