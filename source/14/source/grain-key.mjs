/* Stipple and contour illustrations for the Wentworth scale.
   The plot represents textures. Nominal particle ranges are supplied in HTML. */
let seed = 745861501;
const rnd = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const fmt = n=>Math.round(n*10)/10;
const point = (x,y) => fmt(x)+' '+fmt(y);
const ink='#272620';
const white='#f8f7f2';

function profile(x) {
  return 72-40*Math.pow(Math.sin(Math.PI*x/180),2.1)+1.5*Math.sin(x*.28)+1.4*Math.cos(x*.091);
}
function powder(freq) {
  let dots='';
  const points=[];
  for(let i=0;i<freq;i++){
    const x=3+rnd()*174, h=profile(x), floor=74+Math.sin(Math.PI*x/180)*6;
    const y=h+(floor-h)*rnd();
    if(rnd()>.19+(.3*(y-h)/(floor-h))+.32*x/180) continue;
    points.push([x,y]);
  }
  for(const [x,y] of points) dots+='M'+point(x,y)+'h.1';
  const outline=[];
  for(let u=7;u<176;u+=2) outline.push(point(u,profile(u)+rnd()));
  let lines='';
  for(let i=0;i<64;i++){
    const x=rnd()*154+9;
    const y=profile(x)+rnd()*(74-profile(x));
    lines+='M'+point(x,y)+'l'+point((rnd()-.3)*6,rnd()*2);
  }
  return '<g stroke="'+ink+'" stroke-linecap="round" fill="none"><path d="M'+outline.join(' ')+'" stroke-width=".7"/><path stroke-width="'+(freq>1700?'.76':'1.48')+'" d="'+dots+'"/><path d="'+lines+'" stroke-width=".45"/></g>';
}
function rock(x,y,rx,ry,small) {
  let path='';
  const n=small?6:10;
  const rotate=rnd()*Math.PI;
  const vertices=[];
  for(let i=0;i<n;i++) {
    const a=i*Math.PI*2/n+rotate;
    const r=.79+rnd()*.3;
    vertices.push([x+Math.cos(a)*rx*r,y+Math.sin(a)*ry*r]);
  }
  if(!small) {
    const mid=(i)=>point((vertices[i][0]+vertices[(i+1)%n][0])/2,(vertices[i][1]+vertices[(i+1)%n][1])/2);
    path='M'+mid(0);
    for(let i=1;i<=n;i++) path+='Q'+point(...vertices[i%n])+' '+mid(i%n);
  }else path='M'+vertices.map(p=>point(...p)).join(' ');
  let hatches='';
  for(let j=0;j<Math.floor(rx/1.3);j++){
    const u=.68 - j/rx;
    const v=Math.sqrt(Math.abs(.68-u*u));
    const inset= -u*.35+.34+rnd()*.24;
    hatches+='M'+point(x+rx*u,y+ry*v)+'l'+point(-1.6,Math.min(-1.1,-ry*(v-inset)));
  }
  return '<path d="'+path+'Z" fill="'+(small&&rnd()<.4?ink:white)+'" stroke="'+ink+'" stroke-width=".82"/>'+(hatches?'<path d="'+hatches+'" fill="none" stroke="'+ink+'" stroke-width=".7"/>':'');
}
function pile(small) {
  const marks=[];
  if(small) {
    for(let i=0;i<500;i++){
      const x=5+rnd()*170;
      const top=profile(x);
      const y=top+(74+(5*Math.sin((x/180)*Math.PI))-top)*rnd();
      marks.push([x,y,rnd()*2.3+1,rnd()*1.6+1,true]);
    }
  } else {
    for(let tier=0;tier<4;tier++) {
      let x=66-18*tier;
      const end=124+17*tier;
      while(x<end){
        const a=6+rnd()*10;
        marks.push([x,30+tier*14+(rnd()-.5)*6,a,a*(rnd()*.36+.53),false]);
        x+=a*1.45;
      }
    }
  }
  return marks.sort((a,b)=>a[1]-b[1]).map(args=>rock(...args)).join('');
}
export function grainKey(){
  return '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="100" viewBox="0 0 800 100">'+[powder(2300),powder(1180),pile(true),pile(false)].map((a,i)=>'<g transform="translate('+(200*i+10)+' 0)">'+a+'</g>').join('')+'</svg>\n';
}
