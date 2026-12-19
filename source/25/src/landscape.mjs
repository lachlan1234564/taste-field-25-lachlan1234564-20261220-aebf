/**
 * Original pixel illustration for Rill. All shapes are drawn onto a small
 * integer grid, including separate ridgelines for the narrow composition.
 * Run with Node 22+ from the project directory. No image libraries needed.
 */
import { writeFileSync, mkdirSync } from 'node:fs'
import { crc32, deflateSync } from 'node:zlib'

mkdirSync('site/assets', {recursive: true})

function png(file, pixels, width, height, scale = 1) {
  const u32 = value => { const bytes = Buffer.alloc(4); bytes.writeUInt32BE(value); return bytes }
  function chunk(type, bytes=Buffer.alloc(0)) {
    const data=Buffer.concat([Buffer.from(type),bytes])
    return Buffer.concat([u32(bytes.length), data, u32(crc32(data))])
  }
  const w=width*scale, h=height*scale, stride=w*4+1
  const data=Buffer.alloc(h*stride)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++) {
    const c=pixels[Math.floor(y/scale)*width+Math.floor(x/scale)]
    if(c===undefined) continue
    data.writeUInt32BE(c>>>0,y*stride+1+4*x)
  }
  writeFileSync(file,Buffer.concat([
    Buffer.from('89504e470d0a1a0a','hex'),
    chunk('IHDR', Buffer.concat([u32(w),u32(h), Buffer.from([8,6,0,0,0])])),
    chunk('sRGB',Buffer.from([0])), chunk('IDAT',deflateSync(data,{level:9})),chunk('IEND')
  ]))
}

const clamp = (x,a=0,b=1) => Math.max(a,Math.min(b,x))
const mix = (x,y,t) => x+(y-x)*t
const rgb = str => typeof str==='number'? str : parseInt(str.replace('#','').padEnd(8,'f'),16)>>>0
const tint = (a,b,t) => {
  a=rgb(a);b=rgb(b);t=clamp(t)
  const ch = k => Math.round(mix((a>>>k)&255,(b>>>k)&255,t))
  return ((ch(24)<<24)|(ch(16)<<16)|(ch(8)<<8)|ch(0))>>>0
}

function valley(mobile=false) {
  const W=mobile?280:640, H=mobile?358:356, water=mobile?222:183
  const pixels = new Array(W*H)
  let seed=41603
  function random(){
    seed = (Math.imul(1664525,seed)+1013904223)>>>0
    return seed/4294967296
  }
  const r=(lo,hi)=>mix(lo,hi,random())
  const int=(lo,hi)=>Math.floor(r(lo,hi+1))
  const pick=arr=>arr[int(0,arr.length-1)]
  function dot(x,y,c){
    x=Math.round(x); y=Math.round(y)
    if(x>=0 && x<W && y>=0 && y<H) pixels[x+y*W]=rgb(c)
  }
  function rect(x,y,w,h,c){
    x=Math.round(x); y=Math.round(y); c=rgb(c)
    for(let j=Math.max(y,0);j<Math.min(y+h,H);j++){
      pixels.fill(c,j*W+clamp(x,0,W),j*W+clamp(x+Math.round(w),0,W))
    }
  }
  function line(x1,y1,x2,y2,c){
    const n=Math.ceil(Math.max(Math.abs(x1-x2),Math.abs(y1-y2)))
    if(!n)return dot(x1,y1,c)
    for(let i=0;i<=n;i++)dot(mix(x1,x2,i/n), mix(y1,y2,i/n),c)
  }
  function shape(points,c) {
    const minY=Math.min(...points.map(p=>p[1])),maxY=Math.max(...points.map(p=>p[1]))
    for(let y=Math.floor(minY);y<=maxY;y++) {
      const hits=[]
      for(let i=0;i<points.length;i++){
        const [x1,y1]=points[i], [x2,y2]=points[(i+1)%points.length]
        if((y1<=y&&y2>y)||(y1>y&&y2<=y)) hits.push(mix(x1,x2,(y-y1)/(y2-y1)))
      }
      hits.sort((a,b)=>a-b)
      for(let i=0;i+1<hits.length;i+=2){
        const a=Math.round(hits[i]),b=Math.round(hits[i+1])
        rect(a,y,b-a+1,1,c)
      }
    }
  }
  const table = Array.from({length:2**14},()=>r(-1,1))
  const sample = (x,y) => table[(Math.imul(x,7561)^Math.imul(y,7963))&16383]
  function noise(x,y=111){
    const i=Math.floor(x), j=Math.floor(y)
    const a=x-i,b=y-j
    return mix(mix(sample(i,j),sample(i+1,j),a),mix(sample(i,j+1),sample(i+1,j+1),a),b)
  }
  function ridge(points,x){
    if (x<=points[0][0])return points[0][1]
    for(let i=1;i<points.length;i++)if(points[i][0]>=x){
      const [u,v]=points[i-1], [x1,y1]=points[i]
      return mix(v,y1,(x-u)/(x1-u))
    }
    return points.at(-1)[1]
  }

  // The clouds are made of rows of small, sunlit lobes with flat lower edges.
  function cloud(x,y,w,h,far=false){
    const lobes=[]
    const span = int(10,17)
    for(let i=0;i<span;i++) {
      const t=i/span
      const height = (0.6 + 0.4*Math.cos((t-.45)*6))*h*r(.52,1.18)
      lobes.push({x:x+t*w,w:r(.08,.16)*w,h:height,b:y+r(-.1,.06)*h})
    }
    const tones=far ? ['d2e7fd9a','e7f5ffbd','f8fdffec','ffffff'] : ['c9e4ff','dfedff','f7fbff','ffffff']
    for(let k=0;k<4;k++){
      for(const a of lobes) {
        const bottom=Math.floor(a.b-([0,.08,.25,.41][k])*a.h)
        const height=Math.round(a.h*([1,1,.85,.68][k]))
        for(let j=0;j<height;j++){
          const half=Math.round(a.w*Math.sqrt(1-(j/height)**2)*(.92-.04*k))
          rect(a.x-half, bottom-j,half*2,1,tones[k])
        }
      }
    }
    for(let j=0;j<16;j++){
      const left=r(x-.15*w,x+1.05*w), by=y+int(0,Math.max(1,h*.24))
      rect(left,by,int(2,Math.round(w*.17)),int(1,2),pick(tones.slice(1)))
    }
  }
  if(!mobile){
    cloud(-32,72,121,21)
    cloud(95,62,34,5,true)
    cloud(544,60,105,20)
    cloud(485,73,49,6,true)
    cloud(457,111,78,10,true)
    cloud(16,113,133,21,true)
    cloud(504,100,150,14)
    cloud(-16,92,63,8,true)
    cloud(136,97,44,8,true)
  } else {
    cloud(-46,110,73,14)
    cloud(251,124,80,15)
    cloud(-26,159,92,12,true)
    cloud(210,163,80,12,true)
    cloud(20,125,18,3,true)
    cloud(235,115,20,4,true)
  }

  // Receding, broken folds in the two sides of the valley.
  function mountains(profile, colors, amp, layer, snowy) {
    const heights=[],phase=layer*35+12
    for(let x=0;x<W;x++){
      const v=noise(x/19,phase)*3.1+noise(x/7,phase-3)*2.1+noise(x/3,phase)*1.4+noise(x*1.1,phase+4)*.72
      heights[x]=Math.round(ridge(profile,x)+v*amp)
    }
    const get = x => heights[clamp(Math.round(x),0,W-1)]
    for(let x=0;x<W;x++){
      const top=heights[x],side=x<W*.5?1:-1
      for(let y=top;y<=water;y++){
        const dy=y-top
        const arc=side*(y-water)*.18
        const fold=noise((x+arc)/17,y/32+phase)*.95+noise((x+arc)/5,y/13+phase)*.57
        const offset=side*dy*(.33+.14*fold)
        const a=x-offset
        const tilt=(get(a+6)-get(a-6))/12*side
        const detail=noise((x+side*y*.61)/5,y/10+phase)*.6 + noise((x+side*y*.64)/2,y/4+phase)*.36 + (random()-.5)*.23
        const light=.54+.52*tilt+.19*fold+.28*detail
        const zone=clamp(Math.floor(light*4),0,3)
        let c=colors[zone]
        if(snowy){
          const cap=mobile?184:102
          const snowline=cap+(Math.sin(x*.095+4)*6+Math.sin(x*.048)*6+5*fold+detail*6)*(mobile?.61:1)
          const fall=clamp(1-dy/(mobile?10:17))
          const crest=snowline-y + (light-.3)*10+fall*6
          if(crest>0 && (dy<2||light+detail*.33>0.34+dy*.009))c=crest>3&&light>.51 ? 'f7fcff':'d8ecff'
          else if(crest>-8&&light+detail*.45>.91)c='d6ebff'
          else if(crest>0&&dy<=8)c=light>.3?'e5f5ff':'bad8f9'
        }
        const haze=Math.pow(clamp(1-(water-y)/(mobile?49:66)),1.5)
        dot(x,y,tint(c,'e2f4ff',Math.trunc(haze*7)/10))
      }
    }
  }
  mountains(mobile ?
    [[0,164],[39,184],[50,178],[83,198],[106,195],[124,202],[138,207],[172,196],[179,198],[206,182],[247,177],[280,166]] :
    [[0,83],[33,76],[86,96],[116,109],[140,102],[153,113],[158,107],[201,132],[211,130],[228,139],[242,135],[268,147],[299,155],[316,153],[345,160],[365,145],[386,139],[396,144],[431,128],[449,131],[479,109],[485,111],[509,99],[532,103],[567,80],[608,98],[640,88]],
    ['abd1f9','b9dbff','c9e5ff','dcefff'],.72,1,false)
  mountains(mobile ?
    [[0,176],[7,164],[19,174],[29,172],[43,186],[52,182],[80,202],[124,219],[153,221],[195,201],[208,201],[231,182],[246,186],[263,172],[279,168]] :
    [[0,92],[15,84],[24,91],[41,85],[62,71],[69,79],[77,77],[106,107],[117,102],[126,114],[140,118],[144,124],[153,121],[183,143],[209,154],[229,151],[256,163],[291,179],[347,178],[392,163],[417,160],[439,144],[452,138],[464,139],[495,114],[512,118],[534,98],[551,91],[563,80],[573,88],[581,85],[601,100],[625,85],[640,91]],
    ['70abed','8ebff8','a3d1fe','c0e3ff'],1,2,true)
  mountains(mobile?
    [[0,180],[34,188],[41,196],[53,194],[89,215],[132,224],[165,218],[209,209],[230,197],[244,201],[267,188],[280,189]]:
    [[0,96],[23,108],[35,106],[57,119],[86,125],[112,139],[126,138],[140,142],[181,156],[199,153],[219,163],[260,174],[292,185],[354,182],[395,173],[440,164],[464,155],[489,151],[504,140],[517,138],[548,116],[564,112],[583,119],[600,113],[625,119],[640,107]],
    ['548fd6','67a7ee','83baf8','9acdfc'],.65,3,false)
  function pine(x,y,h,pal,bend=0){
    const [deep,mid,light,shine] = pal
    const side=x<W/2?1:-1
    const top=y-h
    const wide=r(.135,.23)
    const fork=Math.round(r(.75,.93)*h)
    const cx = d => x+(1-d/h)*bend
    line(x,y,cx(0),top,deep)
    if(h>34)line(x+1,y,cx(0),top+4,deep)
    if(h>65)line(x+side,y,cx(0),top+6,mid)
    let length=0
    for(let d=2;d<=fork;d+=Math.max(1,Math.round(length*.41))){
      length=Math.max(1,d*wide)
      const k=cx(d)
      const left=length*r(.54,1.1),right=length*r(.68,1.22)
      const height=Math.max(1,Math.round(length*.45))
      for(let i=-Math.round(left);i<=Math.round(right);i++){
        const s=i<0?i/-left:i/right
        const off=Math.sin(s*Math.PI*.7)*height+r(-.45,.55)
        const tail=d+off
        const width=Math.max(1,Math.floor(height*(1.25-s*.82)*r(.6,1.25)))
        rect(k+i,top+tail-width+int(0,1),1,width+int(0,Math.round(height*.4)),s>.6&&side*i>0?mid:deep)
        if(random()>.29||d<4) {
          const lit=side*i>=0
          const topColor=lit?(s>.55&&random()>.42 ? shine:light):(random()>.49 ?mid:deep)
          rect(k+i,top+tail-width,1,Math.min(width,Math.ceil(height*.36)),topColor)
          if(h>36&&random()>.55)dot(k+i,top+tail-width-1,lit?light:mid)
        }
      }
      if(h>=24 && random()>.6)line(k,top+d,k-side*length*r(.5,1.1),top+d+height+r(0,2),deep)
    }
    dot(cx(0),top,mid)
  }
  function forest(profile,colors,h1,h2,fill,depth=water) {
    for(let x=0;x<W;x++){
      const y=Math.round(ridge(profile,x)+noise(x/8,h1)*2+noise(x/20,h2)*2)
      if(y<=depth)rect(x,y,1,depth-y+1,fill)
      if(y<depth&&random()<.66){
        const h=int(h1,h2)
        pine(x,y+Math.round(h*.23),h,colors,int(-1,1))
      }
    }
  }
  forest(mobile?
   [[0,195],[48,206],[66,208],[78,214],[108,219],[139,222],[161,220],[202,213],[230,213],[254,204],[280,203]]:
   [[0,121],[42,134],[67,135],[101,150],[130,157],[162,159],[185,169],[204,171],[225,174],[252,178],[290,186],[354,183],[399,177],[429,175],[452,166],[478,162],[506,166],[521,158],[556,150],[589,134],[622,139],[640,128]],
   ['6faff0','6faff0','76b6f9','80bdfa'],2,mobile?5:7,'70b0f1')
  forest(mobile?
   [[0,209],[32,209],[72,222],[126,225],[174,225],[221,217],[265,209],[280,205]]:
   [[0,134],[32,139],[73,152],[101,166],[132,164],[158,172],[187,177],[224,183],[254,192],[346,188],[428,182],[454,177],[491,173],[512,168],[530,172],[573,152],[615,142],[639,150]],
   ['448ad5','468cdb','5da2ea','69aaef'],3,mobile?7:11,'4c95e0')
  // Reflections break into little currents, with the brightest water in the valley.
  function reflect(row,from,to,limit,base,amount=1) {
    const snap=pixels.slice()
    for(let y=row+1;y<Math.min(H,row+limit+1);y++){
      const h=(y-row),k=h/limit
      const warp=noise(y*.71,row)*(.6+k*8), spread=int(0,3)+Math.round(h*.24)
      for(let x=Math.max(0,from);x<=Math.min(to,W-1);x++){
        const n=Math.round(warp+noise((x+8)/14,y)*spread*1.4+noise(x/3,y)*spread*.45)
        const u=clamp(x+n,0,W-1)
        const dy=Math.round(1+Math.abs(noise(x/16,y))*h*.34)
        const c=snap[(row-h-dy)*W+u] || rgb('f8fcff')
        const fade=(1-k)**.76
        const waterColor=base?base(x,y):pixels[y*W+x]
        dot(x,y,tint(waterColor,c,fade*amount))
      }
    }
  }
  function lake(x,y) {
    const h=y-water
    const ripples=noise(x/30,y*1.21)*.06+noise(x/11,y)*.05
    const mist=clamp((18-h)/18)
    const cut=Math.round(clamp((Math.abs(x-W*.51)/(W*.52))**1.3+h/285+ripples)*14)/14
    const c=tint('9de7ff','398eea',cut)
    return tint(c,'ddf8ff',mist*.41)
  }
  reflect(water,0,W-1,H-water,lake,.78)
  for(let y=water;y<H;y++) {
    const h=y-water, k=clamp(h/155)
    for(let i=0;i<Math.floor(W*(.065-.03*k));i++) {
      const x=int(0,W-1)
      let c=pixels[y*W+x]
      const bright=random()>.43
      const t=bright ? r(.05,.69) : r(.03,.25)
      c=tint(c,bright?'edffff':'2379d7',t)
      const n=int(1,2+k*7)
      rect(x,y,n,1,c)
      if(random()>.65)rect(x+n+2,y,int(1,3),1,c)
    }
    for(let i=0;i<(k<.7?2:1);i++){
      const x=int(0,W-1)
      if(random()>.26)rect(x,y,int(1,7),1,'f6ffff')
    }
  }
  rect(0,water,W,1,'c8efff')

  const distant=['256ac1','2e76ce','4188e1','59a1ed']
  const middle=['1053a7','1b67c3','2a82e0','51a3ef']
  const close=['0c397d','124d9a','2069c2','3b94e0']
  const near=['082a60','0e408a','1566b8','2f89ce']
  function headland(side,length,row,height,colors,maxPine,highlight) {
    const ox = side===1?0:W-1
    const land=[]
    for(let i=0;i<length;i++){
      const x=ox+side*i
      const f=1-i/length
      const b=height*Math.pow(f,1.25)
      const top=Math.min(row,Math.round(row-b+(noise(i/8,row)*1.65+noise(i/28,row)*3)*f-2))
      land.push([x,top])
      rect(x,top,1,row-top+1,colors[0])
    }
    for(let track=0;track<3;track++){
      for(let i=0;i<length-3;i+=int(1,Math.round(Math.max(2,maxPine/9)))){
        const [x,top]=land[i]
        const taper=Math.min(1,.4+(length-i)*.053)
        const h=Math.round(r(.22,.87)*maxPine*taper)
        pine(x,mix(top,row,track*.36)+2,h,track===0?colors.map(c=>tint(c,'99d6ff',.18)):colors,int(-1,1))
      }
    }
    for(let i=0;i<length;i++){
      const x=ox+i*side
      const by=row-1-int(0,2)
      rect(x,by,1,row-by+1,colors[1])
      if(random()>.38)rect(x,by-1,int(1,4),1,highlight)
      if(random()>.68)rect(x,by+1,int(1,6),1,colors[3])
    }
    rect(side===1?0:W-length,row,length,1,colors[0])
    reflect(row,side===1?0:W-length,side===1?length-1:W-1,Math.round(height+maxPine*.91),null,.86)
    for(let j=0;j<length*.3;j++) {
      rect(ox+int(0,length+5)*side,row+int(1,maxPine*.86),int(1,8),1,pick([colors[2],colors[1],'75ceff','c1eeff']))
    }
    rect(side===1?0:W-length-2,row+1,length+3,1,highlight)
  }
  if(mobile) {
    headland(1,79,226,9,distant,12,'70c2ff')
    headland(-1,56,230,9,middle,15,'62c4fa')
    headland(1,46,239,8,close,22,'6acce7')
  } else {
    headland(-1,173,188,19,distant,15,'81caff')
    headland(1,187,190,16,distant,16,'75bcff')
    headland(-1,125,197,26,middle,26,'74c7ff')
    headland(1,122,201,24,middle,28,'53bdf0')
    headland(-1,59,215,21,close,30,'47a0f1')
  }
  function rock(x,y,w,h,lit=true){
    const shadow=lit?'174788':'082b68'
    const face=lit?'3470b0':'10478e'
    const side=lit?'548dd5':'1462aa'
    const top=lit?'afdaff':'4183b9'
    shape([[x-w*.5,y],[x-w*.33,y-h*.6],[x-w*.05,y-h],[x+w*.27,y-h+1],[x+w*.5,y],[x+w*.19,y+h*.18],[x-w*.22,y+h*.1]],shadow)
    shape([[x-w*.33,y-h*.6],[x-w*.05,y-h],[x+w*.24,y-h+1],[x+w*.11,y-2],[x-w*.19,y-1]],face)
    shape([[x+w*.1,y-1],[x+w*.25,y-h+1],[x+w*.5,y-1],[x+w*.3,y]],side)
    line(x-w*.11,y-h+1,x+w*.22,y-h+1,top)
    line(x-w*.34,y-h*.51,x-w*.17,y-h+2,side)
    rect(x-w*.58,y+1,w*.8,1,'79c6ff')
  }
  function bank(side,length,base,drop) {
    let start=side===1?0:W-1
    const pos=i=>start+i*side
    const groundY=i=>Math.floor(base+drop*(.29*(i/length)+.71*(i/length)**2)+noise(i/16,base)*4+noise(i/5,base)*2)
    for(let i=0;i<=length;i++){
      const x=pos(i),y=groundY(i)
      rect(x,y,1,H-y,'092b64')
      rect(x,y,1,int(4,9),'115599')
    }
    const sizes=mobile?[[0,69],[12,42],[19,29],[30,24],[45,15]]:
      side===1?[[1,71],[15,59],[26,87],[38,39],[49,60],[57,29],[63,42],[72,24],[84,34],[95,18]]:
      [[0,96],[12,79],[28,49],[34,72],[47,31],[53,43],[61,29],[72,38],[83,20],[90,14]]
    for(const [i,h] of sizes){
      if(i>=length)continue
      pine(pos(i),groundY(i)+2,h,side===-1?near:close,int(-1,2))
    }
    for(let i=0;i<length;i+=int(5,10)){
      const x=pos(i),y=groundY(i)+int(1,9)
      rock(x,y,int(7,20),int(4,13),i>length*.52&&random()>.61)
    }
    for(let i=0;i<length;i++){
      const x=pos(i),y=groundY(i)-int(1,4)
      if(random()>.45)line(x,y+4,x+int(-1,2),y-int(1,4),pick(['38b6c5','298ec5','1974b2','369adb']))
      for(let j=0;j<9;j++){
        const off=pick([-3,-2,-1,-1,0,2,6,11,17])
        if(random()>.75)rect(x,y+off,int(1,4),1,pick(['3775c4','368ad4','085399','1a6db5','0e4b8b','32a7cc']))
      }
    }
    for(let i=0;i<=length*.7;i+=int(3,12)){
      const h=int(24,mobile?49:80)*(1-i/length*.71)
      pine(pos(i),Math.min(H-1,groundY(i)+h*.73),h,near,int(-2,2))
    }
  }
  if(mobile){
    bank(1,53,246,43)
    bank(-1,39,243,41)
    rock(59,245,10,3)
    rock(225,239,8,4)
  }else{
    bank(1,126,213,94)
    bank(-1,114,229,96)
    rock(108,225,16,6)
    rock(143,208,7,3)
    rock(150,208,3,2)
    rock(558,224,9,5)
    rock(535,231,18,7)
    rock(561,227,6,3)
  }
  // Tiny birds with a few different wing positions, in two loose groups.
  function bird(x,y,s,c='275b94',pose=0){
    const h=pose?0:1
    line(x-s,y-h*2,x-2,y-1,c)
    line(x-1,y-1,x,y+1,c)
    line(x+1,y,x+s-1,y-2+h,c)
    dot(x+s,y-2+h,c)
    if(s>4)line(x-3,y-1,x+2,y,c)
  }
  if(!mobile){
    bird(130,82,6,'305e99')
    bird(143,87,4,'3771ae',1)
    bird(152,76,4,'325988')
    bird(496,94,5,'36689d')
    bird(486,88,3,'35659b',1)
  }else{
    bird(34,156,4);bird(44,151,3,'4484bd',1)
    bird(238,145,3)
  }
  png('site/assets/'+(mobile?'river-phone':'river')+'.png',pixels,W,H)
  if(process.argv.includes('--proof')){
    mkdirSync('.work',{recursive:true})
    const proof=Array.from({length:W*H},(_,i)=> {
      const x=i%W,y=Math.floor(i/W)
      const sky=tint('f4faff','c9e9ff',y/water*.8 + Math.abs(x-W/2)/W*.32)
      return pixels[i]===undefined?sky:tint(sky,pixels[i],(pixels[i]&255)/255)
    })
    png('.work/'+(mobile?'river-phone':'river')+'.png',proof,W,H,2)
  }
}

valley()
valley(true)
