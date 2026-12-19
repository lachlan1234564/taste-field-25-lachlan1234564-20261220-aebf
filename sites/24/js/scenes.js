/* Each moving element is positioned from elapsed seconds. A scrub and a replay
   of the same instant therefore produce the same frame. */
(() => {
  'use strict';
  const P=window.Passage;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const extras={coast:[],dunes:['far','east','near'],train:['cars','bank'],forest:[]};
  const TAU=Math.PI*2;
  const picture=name=>{
    const image=new Image();
    image.src='assets/art/'+name+'.webp';
    return image.decode().then(()=>image);
  };
  const tick=(i,seed=19.13)=>{
    const a=Math.sin(i*127.19+seed*3.6)*44371.132;
    return a-Math.floor(a);
  };
  function bird(g,x,y,s,theta,phase,c) {
    const flap=Math.sin(phase*TAU),bend=Math.cos(phase*TAU);
    g.save();g.translate(x,y);g.scale(s,s);g.rotate(theta);
    g.fillStyle=c;
    for(const side of [-1,1]){
      g.save();g.scale(side,1);
      g.beginPath();g.moveTo(-1,1.4);
      const dy=flap*7-5,ey=dy*1.92+bend*5;
      g.quadraticCurveTo(9,dy,16,dy-2);
      g.bezierCurveTo(24,dy-4,28,ey-2,40-Math.abs(flap)*5,ey);
      g.bezierCurveTo(25,ey+1,22,dy+4,16,dy+3);
      g.quadraticCurveTo(8,dy+4,2,5);
      g.closePath();g.fill();g.restore();
    }
    g.beginPath();g.ellipse(0,1,3.6,6,0,0,TAU);g.fill();g.restore();
  }
  function boat(g,x,y,t) {
    g.save();g.translate(x,y+1.8*Math.sin(2.1*t));g.rotate(Math.cos(t*1.85)*.017);
    const p=(d,c)=>{g.fillStyle=c;g.fill(new Path2D(d));};
    p('M-43 -10 Q-8 -6 42 -12 L32 -2 L-34 1Z','#15465d');
    p('M-44 -11 Q-1 -7 43 -14 L41 -9 Q-2 -4 -41 -7Z','#f8e7b2');
    p('M-3 -14 L-3 -93 Q-26 -65 -35 -21Z','#fff9d8');
    p('M-35 -21 L-3 -14 -3 -21Z','#f7dcaf');
    p('M0 -18 L0 -89 Q17 -46 36 -22Z','#fffeeb');
    p('M0 -18 L0 -89 Q10 -50 15 -22Z','#efefda');
    g.fillStyle='#174059';g.fillRect(-3,-102,2,95);
    p('M-1 -101 L19 -94 L-1 -93Z','#e44724');
    g.restore();
    g.fillStyle='#edfff3';
    for(let i=0;i<43;i++){
      const u=(tick(i)+t*.16)%1;
      g.globalAlpha=.9-u*.9;
      g.fillRect(x-20+(u*129)+tick(i,3)*33,y-1+tick(i,1)*6+u*4,3+tick(i,9)*13,1.7);
    }
    for(let i=0;i<37;i++){
      g.globalAlpha=.4-.4*i/37;
      g.fillStyle=i%6?'#eef7d8':'#12445b';
      g.fillRect(x+Math.sin(t*3+i*97)*21-4,y+4+i*1.5,3+tick(i,45)*14,1.1);
    }
    g.globalAlpha=1;
  }
  function glints(g,t,x1,x2,y1,y2,count) {
    for(let i=0;i<count;i++){
      const u=(t*(.42+.18*tick(i,3))+tick(i,66))%1;
      const f=Math.sin(Math.PI*u);
      const x=x1+tick(i,1)*(x2-x1)+u*13, y=y1+tick(i,12)*(y2-y1);
      const size=(.4+1.3*tick(i,21))*f;
      g.fillStyle='#fff9cc';g.globalAlpha=f**3*.87;
      g.fillRect(x-size*4,y-size/2,8*size,size*1.5);
      if(i%4===0)g.fillRect(x,y-3*size,size,6*size);
    }
    g.globalAlpha=1;
  }
  const render={
    coast(g,_,t){
      glints(g,t,960,1440,449,738,209);
      bird(g,698+t*27,183+17*Math.sin(.59*t),.95,-.27+.15*Math.sin(t),Math.sin(t*.89)*.3+.5,'#153c51');
      bird(g,771+t*24,134+13*Math.sin(.59*t+1),.61,.12+.12*Math.sin(t),Math.sin(t*.82+1)*.28+.48,'#20445a');
      bird(g,801+t*27.5,213+19*Math.sin(.51*t),.44,-.12+.14*Math.sin(t),Math.sin(t*.93+2)*.29+.44,'#245168');
      boat(g,1198-t*7.3,568+t*.39,t);
    },
    dunes(g,parts,t){
      for(const [id,x,y,w,h,speed] of [['far',728,342,60,84,.66],['east',1198,228,104,160,2.08],['near',932,80,240,364,4.57]]){
        g.drawImage(parts[id],x+t*speed,y+(Math.sin(t*.28)-.38)*speed*1.58+t*speed*.28,w,h);
      }
      for(let i=0;i<44;i++){
        const x=(tick(i)*1600+t*39)%1620-10;
        g.fillStyle='#ffdf9954';g.fillRect(x,630+tick(i,3)*260,12*tick(i,3),1.45);
      }
    },
    train(g,parts,t){
      const offset=t*40+Math.sin(t*.276)*79;
      g.drawImage(parts.cars,124+offset,372,1400,172);
      glints(g,t,106,1503,617,739,156);
      g.drawImage(parts.bank,0,280,1600,600);
      for(let i=0;i<31;i++){
        const x=1470*tick(i)+Math.cos(.59*t+i*6)*18;
        const y=710+192*tick(i,8)+Math.sin(t*.68+i)*21;
        g.globalAlpha=.5+.4*Math.sin(t*2+i);
        g.fillStyle='#ffcc66';g.beginPath();g.arc(x,y,tick(i)*2.7+.5,0,TAU);g.fill();
      }
      g.globalAlpha=1;
    },
    forest(g,_,t){
      glints(g,t,793,998,482,553,55);
      for(let i=0;i<137;i++){
        const x=(1430*tick(i)+Math.cos(.38*t+i)*18+t*7)%1520;
        const y=231+617*tick(i,41)+Math.sin(.94*t+i)*11;
        g.globalAlpha=.45+.4*Math.sin(t*1.2+i);
        g.fillStyle='#ffed91';g.beginPath();g.arc(x,y,tick(i)*2.1+.66,0,TAU);g.fill();
      }
      g.globalAlpha=1;
    }
  };
  P.scene=async project=>{
    const id=project.scene,frame=document.createElement('div');
    if(!id) {
      frame.className='plain-screen';
      frame.innerHTML=P.icon('wave',60);
      const name=document.createElement('span');name.textContent=project.title;frame.append(name);
      return {frame,draw(){}};
    }
    const pic=await Promise.all([picture(id),...extras[id].map(part=>picture(id+'-'+part))]);
    const [base,...images]=pic,parts=Object.fromEntries(extras[id].map((name,i)=>[name,images[i]]));
    const canvas=document.createElement('canvas');
    canvas.setAttribute('aria-hidden','true');canvas.width=1920;canvas.height=1056;
    frame.className='artboard';base.alt=project.description || '';
    frame.append(base,canvas);
    const g=canvas.getContext('2d');
    g.scale(1.2,1.2);g.imageSmoothingQuality='high';
    let previous=-1;
    function draw(ms) {
      const next=reduce.matches?0:Math.floor(ms*.03);
      if(next===previous)return;
      previous=next;
      g.clearRect(0,0,1600,880);render[id](g,parts,next/30);
    }
    draw(0);
    return {frame,draw};
  };
})();
