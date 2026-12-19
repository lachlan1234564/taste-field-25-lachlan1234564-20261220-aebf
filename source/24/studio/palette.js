// Passage field studies. Brushes, irregular contours and paper texture.
// All drawing coordinates use a 1600 × 880 stage.
const W = 1600, H = 880, R = 2, tau = Math.PI * 2;
let c, g, seed, textures;
let layers;
function start() {
  layers = [];

  c = document.createElement('canvas');
  c.width = W*R; c.height = H*R;
  g = c.getContext('2d',{willReadFrequently:true});
  g.scale(R,R);
  g.lineJoin = g.lineCap = 'round';
  seed = 5278189;
  textures = new Float32Array(256*256).map(()=>rnd(-1,1));
}
function rand() {
  seed = (Math.imul(1664525,seed)+1013904223)>>>0;
  return seed / 4294967296;
}
function rnd(a,b){ return a + (b-a)*rand() }
function pick(t){ return t[Math.floor(rand()*t.length)] }
function sat(x){ return x>1?1:x<0?0:x }
function lerp(a,b,t){return a+(b-a)*t}
function smooth(v){return v*v*(3-2*v)}
function n(x,y=0){
  const xi = Math.floor(x), yi=Math.floor(y), u=smooth(x-xi), v=smooth(y-yi);
  const l=xi&255,r=(xi+1)&255,t=(yi&255)<<8,b=((yi+1)&255)<<8;
  return lerp(lerp(textures[l+t],textures[r+t],u),lerp(textures[l+b],textures[r+b],u),v);
}
function fb(x,y,oct=5,dec=.51) {
  let v=0,a=1;
  for (let i=0;i<oct;i++){v+=a*n(x,y);a*=dec;x=x*2.08+467;y=y*2.1-596}
  return v;
}
function vary(color,delta,opacity=1) {
  const cc=parseInt(color.slice(1),16),d=delta;
  return 'rgba('+[(cc>>16)+d,((cc>>8)&255)+d,(cc&255)+d,opacity].join(',')+')';
}
function grad(x1,y1,x2,y2,colors) {
  const o=g.createLinearGradient(x1,y1,x2,y2);
  colors.forEach((v,i)=>Array.isArray(v)?o.addColorStop(...v):o.addColorStop(i/(colors.length-1),v));
  return o;
}
const sky = (...colors)=>grad(0,0,0,H*.6,colors);
function haze(x,y,size,inside,outside) {
  const o=g.createRadialGradient(x,y,0,x,y,size);
  o.addColorStop(0,inside);o.addColorStop(1,outside);
  rect(x-size,y-size,size*2,size*2,o);
}
function isolate(id, x, y, width, height, draw){
  // Draw on a transparent plate as well as into the thumbnail composite.
  const parent=c, context=g;
  c=document.createElement('canvas');c.width=W*R;c.height=H*R;
  g=c.getContext('2d',{willReadFrequently:true});g.scale(R,R);g.lineCap=g.lineJoin='round';
  draw();
  const after=seed;
  finish();
  seed=after;
  const inset=document.createElement('canvas');inset.width=width*1.25;inset.height=height*1.25;
  const a=inset.getContext('2d');
  a.imageSmoothingQuality='high';
  a.drawImage(c,x*R,y*R,width*R,height*R,0,0,inset.width,inset.height);
  layers.push({id,source:inset.toDataURL('image/webp',.91).split(',')[1],plate:c});
  c=parent;g=context;
}
function composite(){
  for (const {plate} of layers) g.drawImage(plate,0,0,W,H);
}
function save(width,q){
  const out=document.createElement('canvas');
  out.width=width;out.height=width*H/W;
  const a=out.getContext('2d',{alpha:false}); a.imageSmoothingQuality='high';
  a.drawImage(c,0,0,out.width,out.height);
  return out.toDataURL(width===900?'image/jpeg':'image/webp',q).split(',')[1];
}
function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
function oval(x,y,w,h,col,a=0){
  g.fillStyle=col;g.beginPath();g.ellipse(x,y,Math.max(w,.01),Math.max(h,.01),a,0,tau);g.fill();
}
function path(d,col,stroke=0){
  const p=typeof d==='string'?new Path2D(d):d;
  if(stroke){ g.lineWidth=stroke;g.strokeStyle=col;g.stroke(p); }
  else if(col){g.fillStyle=col;g.fill(p)}
  return p;
}
function poly(arr,col,stroke=0) {
  const p=new Path2D();p.moveTo(arr[0],arr[1]);
  for(let i=2;i<arr.length;i+=2)p.lineTo(arr[i],arr[i+1]);
  if(!stroke)p.closePath();
  return path(p,col,stroke);
}
function line(x,y,a,b,col,w=1){g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.lineWidth=w;g.strokeStyle=col;g.stroke()}
function clip(d,fn) {g.save();g.clip(d);fn();g.restore()}
function layer(x,y,s,fn){g.save();g.translate(x,y);g.scale(s,s);fn();g.restore()}
function wash(opacity,fn) {g.save();g.globalAlpha*=opacity;fn();g.restore()}
function coastLine(f,col,step=1,from=0,to=W,base=H){
  let p=new Path2D();
  p.moveTo(from,base);for(let x=from;x<=to;x+=step)p.lineTo(x,f(x));
  p.lineTo(to,base);p.closePath();return path(p,col)
}
function slope(a,x){
  for(let i=2;i<a.length;i+=2){
    if(x<=a[i])return lerp(a[i-1],a[i+1],sat((x-a[i-2])/(a[i]-a[i-2])));
  }return a.at(-1);
}
function bumpy(a,col,amp=4,scale=22,step=1){
  const s=rnd(50,150);
  return coastLine(x=>slope(a,x)+fb(x/scale,s)*amp,col,step,a[0],a[a.length-2])
}
function fleck(x,y,rx,ry,col,rot=0) {
  g.save();g.translate(x,y);g.rotate(rot);g.scale(rx,ry);
  poly([-1,-.3,-.6,-.95,.1,-.7,.4,-.8,1,.06,.5,.82,-.28,.94,-.78,.6],col);
  g.restore();
}
// Broken dry brush, with heavier paint at its centre.
function brush(x,y,dx,dy,w,col,grain=6) {
  const p=new Path2D();
  p.moveTo(x,y);p.lineTo(x+dx*.45,y+dy*.45-w);p.lineTo(x+dx,y+dy);p.lineTo(x+dx*.45,y+dy*.45+w*.6);p.closePath();
  path(p,col);
  for(let i=0;i<grain;i++){
    const k=rnd(-.7,.8)*w,a=rnd(-.1,.4),b=rnd(.45,1.13);
    line(x+dx*a,y+dy*a+k,x+dx*b,y+dy*b+k,col,rnd(.22,1.4));
  }
}
// Layered cloud shelves. Each silhouette is cut with a smaller noise field.
function cloud(x,y,w,h,base='#fffbdf',mid='#f6f4da',shadow='#c7e6df',alpha=1){
  wash(alpha,()=>layer(x,y,1,()=>{
    const m=w/h;
    const puff=(cx,cy,size,stretch,color,noise)=>{
      const ph=rnd(10,180),p=new Path2D();
      for(let i=0;i<=120;i++){
        const a=i/120*tau,cs=Math.cos(a),sn=Math.sin(a);
        const r=1+noise*fb(cs*2.2+ph,sn*2.2,4);
        p.lineTo(cx+size*cs*stretch*r,cy+size*sn*r);
      }
      p.closePath();path(p,color);
    };
    const parts=[];
    for(let i=0;i<Math.max(16,m*5);i++) {
      const u=rand(),pinch=(1-Math.pow(Math.abs(.5-u)*2,1.4));
      const size=h*rnd(.10,.26)*pinch+3;
      parts.push([u*w,(.03-Math.pow(pinch,1.8)*(.37+n(u*6,87)*.19))*h-size*.46,size,rnd(1,2)]);
    }
    parts.push([.47*w,-h*.58,h*.39,1.15],[w*.60,-h*.38,h*.34,1.04],[w*.33,-h*.47,h*.25,1.04]);
    for(const [cx,cy,r,f] of parts) {
      puff(cx,cy,r,f,base,.08);
      for(let i=0;i<10;i++) {
        const a=rnd(Math.PI,Math.PI*2),cs=Math.cos(a),sn=Math.sin(a);
        puff(cx+cs*r*f*.88,cy+r*sn*.91,r*rnd(.1,.25),1.4,base,.09);
      }
    }
    for(let i=0;i<65;i++){
      const u=rand(),z=Math.sin(u*Math.PI);
      puff(u*w,rnd(-.42,-.10)*h*z,h*z*rnd(.04,.18)+1,rnd(1.25,2.5),mid,.12);
    }
    for(let i=0;i<32;i++) {
      const u=rnd(.08,.90),z=Math.sin(u*Math.PI);
      puff(u*w,rnd(-.23,0)*h*z,h*z*rnd(.05,.135)+1,rnd(1.6,3.1),shadow,.16);
    }
    for(let i=0;i<32;i++){
      const u=rnd(-.1,1.06);
      brush(w*u,rnd(-.12,.04)*h,rnd(.08,.36)*w,rnd(-2,.2),rnd(.4,3),pick([mid,shadow]));
    }
  }));
}
function shardRock(x,y,w,h,pal,spike=.3){
  const [lit,mid,shade,deep]=pal;
  layer(x,y,1,()=>{
    const top=rnd(-.6,.5)*w,a=top-rnd(.1,.42)*w,b=top+rnd(.11,.46)*w;
    const p=poly([-w,0,-.74*w,-.54*h,a,-h*.97,top,-1.05*h,b,-.82*h,.88*w,-.4*h,w,0],mid);
    clip(p,()=>{
      poly([top,-1.1*h, w,-.94*h,w,h, .61*w,.14*h,top+.33*w,-h*.61,top,-.7*h],shade);
      poly([a,-1.3*h,b,-.76*h,top-w*.34,-.74*h,-.84*w,-.16*h,-1.2*w,-.2*h],lit);
      for(let i=0;i<45;i++){
        const xx=rnd(-w,w),yy=-rnd(.01,1)*h;
        const cc=xx<top?pick([lit,mid,shade]):pick([mid,deep,shade]);
        wash(rnd(.35,.85),()=>brush(xx,yy,h*rnd(-.07,spike),h*rnd(.1,.7),rnd(.3,.05*w),cc,2));
      }
    });
  });
}
function gull(x,y,s,tilt=0,col='#143c51') {
  g.save();g.translate(x,y);g.rotate(tilt);g.scale(s,s);
  path('M-26 -9 Q-9 -7 0 0 Q8 -11 25 -11 Q11 -8 4 2 L-1 4 Q-9 -4 -26 -9',col);
  g.restore();
}
function branchTree(x,y,w,h,palette,lean=0,conifer=false) {
  const [trunk,dark,mid,lit,top]=palette;
  const pos=(t)=>x+t*lean+Math.sin(t*6)*w*.055;
  poly([x-w*.06,y,x+w*.058,y,pos(.5)+w*.032,y-h*.5,pos(1),y-h,pos(.55)-w*.035,y-h*.55],trunk);
  for(let i=0;i<54;i++) {
    const t=rnd(.11,.94),xx=pos(t),yy=y-h*t;
    const width=w*(conifer?1-t:Math.pow(Math.sin(t*Math.PI),.43))*(i%2===1?-1:1)*rnd(.39,1);
    const ytop=yy-rnd(.02,.19)*h*(conifer?-.35:1);
    line(xx,yy,xx+width*.9,ytop,trunk,Math.max(.7,w*.05*(1-t)));
    for(let j=0;j<13;j++){
      const k=rnd(.2,1.08),xx2=xx+width*k,yy2=lerp(yy,ytop,k)-rnd(0,.09)*h;
      const dx=Math.abs(width)*rnd(.18,.53)+w*.06,dy=h*rnd(.015,.047)+dx*.19;
      const f=n(xx2/19,yy2/45);
      let cc=f<-.2?dark:f>.6?lit:mid;
      if(t>.76)cc=lit;
      if(width>0&&rand()>.44)cc=dark;
      fleck(xx2,yy2,dx,dy,cc,Math.sin(width)*.38);
      if(rand()>.25)fleck(xx2-dx*.33,yy2-dy*.87,dx*.79,dy*.36,cc===dark?mid:rand()>.6?top:lit,rnd(-.4,.4));
    }
  }
}
function pine(x,y,h,clr,skew=0){
  const w=h*rnd(.11,.2);
  line(x,y,x+skew,y-h,clr,h*.013);
  const pts=[];
  for(const side of [-1,1]){
    let arr=[];
    for(let k=0;k<=54;k++){
      const t=k/54,xx=x+skew*(1-t),yy=y-h*(1-t);
      const br=w*Math.pow(t,.86)*rnd(.4,1.17);
      arr.push(xx+side*br,yy+br*rnd(.24,.75),xx+side*br*.5,yy+br*.65);
    }
    poly([x+skew,y-h,...arr,x,y],clr);
  }
}
// Textured cotton paper and a slight dry edge on every painted shape.
function finish(){
  const a=g.getImageData(0,0,c.width,c.height), pixels=a.data, raw=pixels.slice();
  const w=c.width,h=c.height;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=y*w+x, off=i*4;
    const fibers=n(x*.48,y*.64);
    const s=(x/R),t=(y/R),patch=n(s*.24,t*.13);
    let a=n(s*.06,t*.09)*.75+patch*.61+fibers*.61+(rand()-.5)*.9;
    let b=n(s*.04+34,t*.06)*.74+n(s*.25,t*.21+19)*.79+fibers*.42+(rand()-.5);
    const j=Math.min(w-1,Math.max(0,Math.round(x+a)))+Math.min(h-1,Math.max(0,Math.round(y+b)))*w;
    const o=j*4;
    const noise=(rand()+rand()+rand()-1.5)*16+fibers*8+patch*4+n(s*.035,t*.04)*2.4;
    pixels[off]=raw[o]+noise;pixels[off+1]=raw[o+1]+noise;pixels[off+2]=raw[o+2]+noise;
  }
  g.putImageData(a,0,0);
}
