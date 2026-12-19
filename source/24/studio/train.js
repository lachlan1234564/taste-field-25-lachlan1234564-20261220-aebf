function train(){
  seed=27713;
  rect(0,0,W,H,grad(0,0,0,500,['#131450','#302685','#5f45ac','#b06cbc','#fd98a4','#ffbb79']));
  haze(1190,230,480,'#edd7de3f','#9781bc00');
  for(let i=0;i<1850;i++){
    const x=rnd(0,W),y=rnd(0,363);
    const r=rand()**6*1.5+.27;
    wash(rnd(.26,.87)*(1-y/433),()=>oval(x,y,r,r,'#fff9e7'));
    if(r>1.7 && y<223){
      haze(x,y,12,'#cee6ff62','#aabfff00');
      line(x-5,y,x+5,y,'#ffffffb2',.86);line(x,y-6,x,y+6,'#ffffff99',.81);
    }
  }
  // Rising moon above the bay.
  haze(1124,208,220,'#ffdfb684','#ffdda600');
  oval(1124,208,69,69,'#fff5d8');
  for(let i=0;i<86;i++) {
    const x=rnd(-240,1512),y=rnd(220,403);
    let w=rnd(13,292);
    brush(x,y,w,rnd(-4,2),rnd(.2,3.5),pick(['#ffa99382','#fdc3c46d','#ffd1cc71']));
  }
  cloud(1272,312,561,69,'#ffb1a4','#fdafac','#df87ae',.84);
  cloud(-230,269,680,86,'#e195b5','#cd83bd','#bd74bc',.84);
  cloud(300,328,444,44,'#ffc2ae','#ffb89c','#f79ca8',.94);
  for(let z=0;z<4;z++){
    const pal=['#b6669f','#82579c','#5b4996','#483b80'];
    coastLine(x=>387+z*42-84*Math.cos(x*.007+z)*.42-47*Math.abs(fb(x*.006,45+z,6,.48))-.082*Math.abs(x-950),pal[z]);
  }
  // The town rises behind the trestle.
  for(let i=0;i<277;i++){
    let x=i*6-20,base=500-rnd(0,48)-56*Math.cos(x*.005),
    h=rnd(12,64),w=rnd(7,31);
    rect(x,base-h,w,204,pick(['#3f3379','#4b3b80','#5a3f7d','#403477']));
    if(h>42)rect(x+3,base-h-9,w*.31,13,'#443977');
    for(let j=0;j<20;j++){
      if(rand()>.34)continue;
      rect(x+2+6*(j%3),base-h+4+7*Math.floor(j/3),rnd(1.4,4),2.5,pick(['#ffc675','#f78b74','#ed9aab','#ffc97a','#695eab']));
    }
  }
  for(let i=0;i<91;i++){
    const x=i*19+rnd(-7,7),y=522+rnd(-26,23);
    const height=rnd(36,63),w=rnd(18,38);
    rect(x,y-height,w,160,pick(['#2e2b6b','#3a2b68','#2f2a60']));
    poly([x-5,y-height,x+w*.42,y-height-rnd(8,27),x+w+6,y-height],'#242562');
    for(let j=0;j<9;j++){
      if(rand()>.53)continue;
      rect(x+2+9*(j%3),y-height+5+11*Math.floor(j/3),5,6,pick(['#ffe098','#ffa75e','#ae6c9b']));
    }
  }
  // Reflections on the water.
  rect(0,553,W,H,grad(0,553,0,H,['#582f76','#514099','#372878','#191a52']));
  for(let i=0;i<3430;i++){
    const x=rnd(0,1620),y=rnd(550,900);
    const co=pick(['#8652a8','#b568ae','#5742a1','#151e5e']);
    wash(rnd(.16,.71),()=>brush(x,y,rnd(4,66),rnd(-1.9,1.9),rnd(.4,2.1),co,2));
  }
  for(let i=0;i<95;i++){
    const x=rnd(0,1620),w=rnd(2,23),h=rnd(16,246);
    const cc=pick(['#ff9678','#ffb368','#d566a4','#a5609b','#e99aad']);
    haze(x,549,w*1.2,'#ff863c8f','#ff632200');rect(x,554,w*.4,3,cc);
    for(let j=0;j<55;j++){
      const yy=rnd(.02,1);
      wash(.7*(1-yy),()=>brush(x+rnd(-1,1)*w,554+h*yy,rnd(1,w*1.4),rnd(-1,1),rnd(.4,2.4),cc,1));
    }
  }
  // Steelwork and sleepers.
  const steel='#101733',lit='#353063';
  for(let j=-1;j<8;j++){
    let x=j*254+44;
    poly([x-16,567,x+16,567,x+36,750,x-37,750],steel);
    poly([x-16,569,x-7,570,x-17,749,x-37,749],lit);
    rect(x-31,563,62,29,steel);rect(x-32,591,64,6,steel);rect(x-40,726,81,22,steel);
    line(x+9,613,x+251,569,steel,12);
    line(x+9,620,x+251,578,lit,2.75);
    line(x+88,586,x+244,614,steel,11);
    line(x+88,590,x+244,620,lit,2.6);
    for(let k=0;k<44;k++){
      brush(x+rnd(-41,40),rnd(739,900),rnd(5,82),rnd(-2,2),rnd(2,5),'#1113339c',2);
    }
  }
  rect(0,542,W,34,steel);rect(0,564,W,4,lit);
  for(let j=0;j<52;j++){
    line(j*32,544,j*32+29,570,lit,4);
    rect(j*32,545,4,28,'#14152d');
    rect(j*32+5,539,14,6,'#10112b');
  }
  rect(0,537,W,5,steel);
  // Catenary poles and power lines.
  for(let j=-1;j<5;j++){
    const x=96+j*401;
    rect(x,276,8,268,'#1f1c46');rect(x,274,2,257,'#4e3b6f');
    rect(x-33,300,79,6,steel);rect(x-21,358,69,6,'#211b49');
    line(x+5,345,x+43,304,steel,5);line(x+5,380,x+32,361,steel,4);
    for(let i=0;i<2;i++){
      const xx=x-22+i*58;
      rect(xx,288,5,12,steel);rect(xx-2,290,9,5,steel);
      path('M'+xx+' 292 q199 '+(37+i*20)+' 401 0',steel,1.85);
    }
    path('M'+(x+30)+' 358 q200 22 401 0','#211933',2.3);
    line(x+30,379,x+431,379,'#191437',2.6);
    for(let i=0;i<8;i++)line(x+30+i*50,359+Math.sin(i/8*Math.PI)*10,x+30+i*50,379,'#211933',1.05);
  }
  // A commuter train, painted window by window.
  function carriage(x,driver){
    layer(x,0,1,()=>{
      rect(-7,470,403,35,'#161432');
      for(const l of [58,310]){
        rect(l-32,509,104,20,steel);
        for(let k of [0,52]){
          oval(l+k,524,14,14,'#1a1831');oval(l+k,524,5,5,'#3c2f59');
        }
      }
      rect(45,395,72,22,'#4a3352');rect(182,398,90,22,'#3f325c');rect(242,398,50,22,'#4a3352');
      path('M8 413 Q8 405 26 404 L350 404 Q378 405 383 422 L395 489 L386 512 L6 511Z','#20213e');
      path('M4 422 Q6 408 17 409 L359 410 Q376 412 377 428 L386 498 L379 512 L4 509Z','#b3313e');
      rect(5,425,367,55,'#f68a54');
      rect(7,428,369,49,'#d65732');
      rect(5,484,372,6,'#ffb84b');
      rect(6,493,377,8,'#ab3240');
      rect(14,415,353,6,'#de6334');
      for(let i=0;i<9;i++){
        let left=15+i*39;
        if(i===1||i===6) {
          rect(left-1,428,34,81,'#572941');rect(left+1,428,29,80,'#bd3c2c');
          rect(left+5,434,21,27,'#ffd797');
          rect(left+8,439,14,21,'#ffc649');
          line(left+16,431,left+16,508,'#692944',2.2);
          continue;
        }
        const glass=grad(0,434,0,474,['#fffbb8','#ffec92','#ffb02d']);
        rect(left-1,432,35,41,'#7d3836');
        rect(left+1,434,31,34,glass);
        rect(left,438,31,3,'#ffbf54');rect(left+1,470,33,2,'#ffbd55');
        if(rand()>.17){
          const xx=left+rnd(8,24);
          oval(xx,454,6,7,'#783831');
          path('M'+(xx-8)+' 468 q7 -20 17 0Z','#6d3134');
        }
        if(i%2)line(left+16,434,left+16,468,'#994332',1.4);
        rect(left,433,33,1,'#fff4c3');
      }
      for(let j=0;j<131;j++){
        rect(rnd(12,367),rnd(495,508),rnd(.6,3),rnd(.5,2),'#ff7645ac');
      }
      if(driver) {
        path('M353 422 Q380 422 381 427 L389 469 H354Z','#382135');
        poly([360,428,377,430,383,462,359,462],'#ffc763');
        oval(369,450,6,8,'#341c34');
        rect(364,457,17,7,'#351832');rect(356,478,37,18,'#ff8e35');
        oval(386,485,5,6,'#fff9c8');
        haze(392,486,50,'#ffcf58a2','#ffcc6100');
        poly([387,481,552,479,559,527,388,489],grad(390,0,558,0,['#fff7ab89','#ffac4100']));
        rect(342,419,6,88,'#922031');
      }
    });
  }
  isolate('cars',124,372,1400,172,()=>{
  for(let i=0;i<3;i++)carriage(143+i*402,i===2);
  // Current collector.
  poly([574,402,601,380,647,380,623,401],'#191634',3.2);
  line(596,380,658,380,steel,4.2);rect(559,397,84,7,'#271d36');
  });
  isolate('bank',0,280,1600,600,()=>{
  for(let x=0;x<1630;x+=39)line(x,509,x,545,steel,3.6);
  line(0,510,1600,510,'#372237',3.8);line(0,515,1600,515,'#ae4552',1.4);
  // Signal lights.
  layer(1431,540,1,()=>{
    rect(-7,-114,12,123,steel);
    oval(0,-144,19,20,steel);oval(0,-108,19,20,steel);
    rect(-19,-148,38,41,steel);
    oval(0,-143,10,10,'#ff4d3b');oval(-1,-142,7,7,'#ffd0a5');
    haze(0,-144,71,'#ff485d9a','#ff151500');
    oval(-1,-111,9,9,'#28516a');
  });
  for(let i=0;i<160;i++){
    const x=rand()<.5?rnd(-50,130):rnd(1511,1650),y=rnd(508,867);
    pine(x,y,rnd(71,221),'#111630',rnd(-6,12));
  }
  let edge=x=>740+Math.sin(x*.01)*47-Math.cos(x*.004)*49;
  coastLine(x=>edge(x)+fb(x*.026,22)*18,'#111131');
  for(let i=0;i<85;i++){
    const x=rnd(-30,1630),y=edge(x)+48;
    branchTree(x,y,rnd(9,48),rnd(30,108),['#070e21','#0c112e','#101739','#17204a','#202a57'],rnd(-16,7));
  }
  for(let i=0;i<308;i++) {
    const x=rnd(0,1630),y=edge(x)+rnd(-25,125);
    if(rand()>.18)continue;
    const m=rnd(.5,3.4);
    haze(x,y,m*8,'#fada29af','#edde0300');oval(x,y,m,m,'#ffefa1');
  }
  });
}
