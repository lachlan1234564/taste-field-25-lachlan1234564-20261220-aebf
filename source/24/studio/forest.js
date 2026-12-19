function forest(){
  seed=824;
  rect(0,0,W,H,sky('#7eb298','#b6cd9c','#f7e6aa','#ffe993'));
  haze(878,241,625,'#fff8b7','#f6e78f00');
  oval(878,241,66,66,'#fffcd5');
  function treeLine(base,colour,maxH,density=1,freq=.004,phase=0,drop=0){
    const edge=x=>base+45*Math.sin(x*freq+phase)-Math.abs(x-860)*drop+fb(x*.007,base,5,.45)*21;
    coastLine(edge,colour);
    for(let i=0;i<Math.ceil(630*density);i++){
      let x=rnd(-80,1620);
      pine(x,edge(x)+maxH*.2,rnd(maxH*.39,maxH),colour,rnd(-.02,.03)*maxH);
    }
  }
  treeLine(370,'#a6b583',55,1,.008,.5,.07);
  treeLine(390,'#829f73',86,1,.006,1,.124);
  treeLine(435,'#659171',125,1,.004,2.6,.152);
  haze(842,294,380,'#fff4bc9e','#fff5a300');
  treeLine(503,'#427766',172,.72,.006,.76,.177);
  const lake=grad(0,475,0,756,['#6d9980','#aeae65','#487f64','#276650','#133c39']);
  rect(0,480,W,H,lake);
  for(let i=0;i<480;i++){
    const x=rnd(93,1510),h=rnd(16,251);
    wash(.21,()=>pine(x,489,-h,'#205846',rnd(-26,6)));
  }
  haze(880,502,300,'#ffe89499','#ffe46300');
  for(let i=0;i<2082;i++){
    const x=rnd(123,1442),y=rnd(480,777);
    brush(x,y,rnd(5,77),rnd(-.7,.7),rnd(.11,1.87),pick(['#fff6bc30','#d8e9b43b','#124f433b','#d8b44641']),2);
  }
  for(let i=0;i<495;i++) {
    const y=rnd(482,771),d=(y-481)/205;
    brush(875+(1.2+d)*rnd(-60,60),y,rnd(4,37),rnd(-.46,.46),rnd(.2,1.45),'#fff4b0bc',1);
  }
  const palette=['#19332f','#153c34','#205438','#386d37','#53823e'];
  function fir(x,y,H,pal,lean=0){
    const [trunk,dark,mid,green,light]=pal, w=H*rnd(.11,.153);
    poly([x-w*.13,y,x+w*.13,y,x+lean+2,y-H,x+lean-2,y-H],trunk);
    for(let i=0;i<144;i++){
      let f=rnd(.018,.94),width=Math.pow(f,.73)*w*rnd(.53,1.3),long=width*(i%2?1:-1),xx=x+(1-f)*lean,yy=y-H*(1-f),end=yy+width*rnd(.28,.94);
      const side=i%2;
      const cc=rand()<(side?.34:.66)?dark:mid;
      line(xx,yy,xx+long,end,trunk,width*.032);
      poly([xx,yy-width*.14,xx+long,end,xx,yy+width*.59],cc);
      for(let k=0;k<26;k++){
        const t=rnd(.14,1.08),x1=xx+t*long,y1=lerp(yy,end,t)+rnd(-.13,.14)*width,z=(1.54-t)*width;
        const col=rand()>.7?cc:pick([cc,dark,mid,cc]);
        poly([x1-z*.11,y1,x1+z*.11,y1+z*.025,x1+z*rnd(-.15,.26),y1+rnd(.1,.46)*z],col);
        if(side && rand()>.75)fleck(x1,y1-z*.04,z*.16,z*.045,rand()>.85?light:green,rnd(-.25,.67));
      }
    }
  }
  for(let i=0;i<48;i++){
    const x=i%2?rnd(18,491):rnd(1198,1640),y=rnd(459,536);
    fir(x,y,rnd(165,351),['#245044','#1d5144','#256244','#48754c','#638b39'],rnd(-11,18));
  }
  function spur(points,col,amount=850){
    const e=bumpy(points,col,7,24);
    clip(e,()=>{
      for(let i=0;i<amount;i++){
        const x=rnd(0,W),y=slope(points,x)+rnd(-13,87);
        brush(x,y,rnd(9,25),rnd(-8,6),rnd(.4,8),pick(['#172f2b','#225733','#5e7431','#38642e']),3);
      }
    });
  }
  spur([0,469,270,457,335,478,481,514,538,527,568,539,705,556,741,590,784,607,755,631,774,642],'#1a4c39');
  spur([993,565,1064,555,1112,508,1224,487,1361,493,1536,438,1600,462],'#1c523b');
  // Branches catch the low sunlight.
  for(const [x,y,h] of [[-10,639,848],[114,559,668],[198,541,540],[338,554,466],[445,488,327],[500,552,249],[1276,500,439],[1399,546,603],[1538,478,681],[1645,555,814]]){
    fir(x,y,h,palette,rnd(-24,24));
  }
  haze(842,294,604,'#fff09c45','#fff19000');
  for(let i=0;i<24;i++){
    let x=rnd(579,1051);
    poly([x,0,x+rnd(2,67),0,x-414,630,x-604,645],grad(0,0,0,620,['#f1ff8216','#ffffa010','#fff3aa00']));
  }
  // Sloping clearing projecting into the lake.
  const meadow=[0,541,167,518,243,538,371,520,482,538,542,529,629,537,707,554,803,565,997,581,1019,625,1052,641,1076,661,1081,684,1101,723];
  bumpy(meadow,'#30542f',6,28);
  const warm=['#6b872a','#a79c2b','#bdb535','#d5ac37','#ffcf47','#ffed8a'];
  for(let i=0;i<10656;i++){
    let x=rnd(0,1090),y=slope(meadow,x)+rnd(-2,134);
    const v=fb(x/145,y/41);
    brush(x,y,rnd(-2,36),rnd(-3,6),rnd(.42,4.7),v<-.26?pick(['#536b29','#405626','#275434']):pick(warm),2);
  }
  // A canvas tent and poles.
  layer(508,599,1,()=>{
    oval(31,0,226,22,'#3b4b22');
    poly([-165,0,-57,-171,116,-161,230,0],grad(38,-157,42,0,['#ffbb23','#fb8721','#e9490e']));
    path('M-57 -170 L-159 3 Q-68 -12 56 1Z','#e95613');
    path('M-57 -166 L-158 3 L-118 -5 Q-67 -99 -57 -166','#ffa324');
    path('M-57 -146 Q-63 -74 -122 -4 L16 -4 Q-30 -52 -57 -146Z','#462f25');
    path('M-57 -146 Q-51 -80 -38 -52 Q-55 -68 -117 -3 L-123 -3 Z','#1b2120');
    poly([-17,-8,-31,-79,10,-5],'#8c3919');
    for(let i=0;i<5;i++){
      let v=i/4;
      line(-55+v*173,-170+10*v,51+v*181,-1,'#ffba29',1.45);
    }
    line(-162,-4,-57,-171,'#ffcb45',6);
    line(-57,-171,120,-161,'#ffdc4b',6);
    line(-53,-168,50,-2,'#ff9513',4);
    rect(-57,-179,5,183,'#53291d');
    line(-61,-181,-236,-6,'#f8cf74',1.4);line(118,-164,294,2,'#ffe28d',1.4);
    line(17,-47,69,-5,'#ffd860',1.8);
    line(48,-2,226,-4,'#842d17',6);
    rect(-233,-18,5,17,'#643926');rect(291,-13,5,14,'#643926');
    poly([124,-126,145,-127,167,-100,149,-99],'#d3330a');
    path('M75 -7 C63 -22 104 -39 118 -18 C127 -14 137 -26 153 -9Z','#bf4419');
  });
  for(let i=0;i<356;i++){
    const x=rnd(309,798),y=rnd(598,627);
    brush(x,y,rnd(4,24),rnd(-1,3),rnd(.72,4.5),pick(['#617923','#c78820','#f3ba34','#838728']),2);
  }
  // A last, darker stand of firs frames the opening.
  fir(115,822,993,['#101b1d','#0b2927','#13382b','#275032','#637638'],7);
  fir(1567,764,937,['#101f1a','#0c2526','#183c32','#25432c','#47672f'],11);
  fir(1402,765,625,['#0c211c','#122b22','#1a3a2c','#355936','#46782b'],-6);
  for(let i=0;i<168;i++){
    const x=rnd(0,1620),t=1-Math.sin(x*.00195),y=794-t*226+fb(x/86,89)*40;
    branchTree(x,y,rnd(8,69),rnd(32,127),['#142221','#112a22','#1c4528','#3a6929','#858d2e'],rnd(-23,12));
  }
  coastLine(x=>777-(1-Math.sin(x*.00195))*208+fb(x/77,638)*25,'#172c22');
  for(let i=0;i<5555;i++){
    let x=rnd(-70,1690),y=726-(1-Math.sin(x*.00195))*162+fb(x/54,45)*32+rnd(0,290);
    let a=rnd(-2.6,2.5);
    const col=pick(['#143226','#263e22','#304f22','#63712e','#1b3b27','#52722b']);
    fleck(x,y,rnd(5,26),rnd(.66,6.5),col,a);
    if(rand()>.94 && x<1457){
      fleck(x,y,rnd(2,8),rnd(2,7),pick(['#fff29b','#f9a722','#facc32','#f8eee2']),a);
    }
  }
  for(let i=0;i<28;i++){
    const x=rnd(123,1579),y=rnd(120,687);
    oval(x,y,rnd(1,2.9),1.5,'#ffea95cb');
  }
  gull(719,243,.6,.15,'#70603d');gull(674,268,.36,-.15,'#70603d');gull(751,276,.3,-.28,'#70603d');
}
