// Original pen drawing for the dark margins. Change the centre lines below to reposition leaves.
// Each contour and its tapered shading follow the same quadratic spine.
import { writeFileSync } from 'node:fs'

let seed = 59071
const rnd = () => (seed = seed * 48271 % 2147483647) / 2147483647
const round = n => +n.toFixed(1)
const xy = p => p.map(round).join(' ')
const ink = '#ece3bc'
const ground = '#132d22'
const pen = (path, width=1.6, fill='none') => '<path stroke-width="'+width+'" fill="'+fill+'" d="'+path+'"/>'
function leaf(a, b, c, width, shade = 1, bow = 0) {
  function p(t, side = 0) {
    const s=1-t
    const u=s*s, v=2*t*s, w=t*t
    const tx=s*(b[0]-a[0])+t*(c[0]-b[0]),ty=s*(b[1]-a[1])+t*(c[1]-b[1])
    const f = Math.pow(Math.sin(Math.PI*Math.max(0, Math.min(1,t))),.84)
    const lift = width*f*(side*(1.16-t*.31)+bow*Math.sin(t*Math.PI*1.35))
    const m = lift/Math.hypot(tx,ty)
    return [u*a[0]+v*b[0]+w*c[0]-ty*m,u*a[1]+v*b[1]+w*c[1]+tx*m]
  }
  const list=(n,fn)=>Array.from({length:n+1},(_,i)=>xy(fn(i/n))).join(' ')
  const outline='M'+list(26,t=>p(t,-1))+' '+list(26,t=>p(1-t,1))+'Z'
  let svg = pen(outline, 2.05,ground)
  svg += pen('M'+list(18,t=>p(t,-bow*Math.sin(Math.PI*t*1.35)))+'L'+list(18,t=>p(1-t,.12*t-bow*Math.sin(Math.PI*(1-t)*1.35)))+'Z',.65,ink)
  const step = 3.8/Math.hypot(c[0]-a[0],c[1]-a[1])
  let hatches=''
  for (let s of [-1,1]) {
    for(let t=.03;t<.968;t+=step * (.82 + rnd()*.48)*(shade===s?1:1.47)) {
      const base= .1+ (shade===s ? .18*rnd() : .17+.46*rnd())
      const away=(t2,q)=>xy(p(t2, q*s-bow*(1-q)*Math.sin(Math.PI*t2*1.35)))
      const d = Math.min(.94-t*.5,.10+rnd()*.06)*Math.pow(Math.sin(t*Math.PI),.87)
      const e = Math.min(.995,t+d)
      const q = .89+.1*rnd()
      hatches+='M'+away(t,base)+'Q'+away((t+e)/2,.43+base*.45)+' '+away(e,q)+'Q'+away((t+e)/2-step*.44,.45+base*.45)+' '+away(t,base)+'Z'
    }
  }
  return svg+pen(hatches,.52,ink)
}

function olive(x,y,degrees,scale,light=false) {
  let svg='<g transform="translate('+x+' '+y+') rotate('+degrees+') scale('+scale+')">'
  svg+=pen('M0 0C-30 -1 -45 35 -39 72C-37 96 -18 116 4 116C30 117 44 83 41 53C39 23 24 0 0 0Z',2.4,ground)
  svg+=pen('M-11 7Q-4 2 6 6M26 98Q18 112 5 112M-36 53C-39 39 -29 19 -22 16',1.5)
  let hatches=''
  for(let j=0;j<33;j++) {
    const k=j/33
    const xx=-36+k*74
    const dy=Math.sqrt(1-Math.pow(xx/42,2))*53
    const t=58-dy+rnd()*5
    const b=58+dy-rnd()*7
    const broad = 4+6*k
    const x1=xx+9*Math.sin(Math.PI*k)-3
    const x2=xx-10*Math.sin(Math.PI*k)+5
    const mid=xx-broad
    const w=.3+rnd()*1.7
    if (k<.54){
      const n=t+(b-t)*(.63-rnd()*.12)
      hatches+='M'+xy([mid+1,n])+'Q'+xy([mid,n+14])+' '+xy([x2,b])+'Q'+xy([mid+w+1,n+14])+' '+xy([mid+1,n])+'Z'
      if(j%2===0)hatches+='M'+xy([xx,t])+'q-5 4 -6 '+round(rnd()*13+3)
    } else {
      hatches+='M'+xy([x1,t])+'Q'+xy([mid,51])+' '+xy([x2,b])+'Q'+xy([mid+w+1,51])+' '+xy([x1,t])+'Z'
    }
  }
  const cut = 'c'+Math.round(x*10)
  svg+='<clipPath id="'+cut+'"><ellipse cx="1" cy="57" rx="38" ry="54"/></clipPath><g clip-path="url(#'+cut+')">'+pen(hatches,.65,ink)
  let dots=''
  for(let j=0;j<(light?210:360);j++){
    const xp=rnd()*80-40,yp=rnd()*112
    if (Math.hypot((xp+14)*1.6,(yp-34)) < 17+rnd()*14)continue
    dots+='M'+xy([xp,yp])+'l'+xy([1.3+rnd(),1+rnd()*3])
  }
  svg+=pen(dots,1.28)+'</g>'
  svg+=pen('M-7 2Q-3 -3 0 -1Q5 -2 7 4L3 3L0 7L-3 3L-8 4Z',1.45,ink)
  return svg+'</g>'
}

const stems=pen('M-16 517C57 449 91 366 153 284Q220 206 249 120L253 122C231 191 185 261 157 291C102 369 68 456 -7 531Z',2.1,ground)
  +pen('M-7 521Q37 476 78 404M81 394Q133 308 150 294M167 273Q203 225 218 193M139 315L133 339M58 436L47 440',1.35)
  +pen('M138 310Q97 249 91 199M141 312Q104 250 94 201M178 255Q222 230 270 231M181 256Q221 235 259 234M210 210Q190 190 180 163M208 203Q193 191 180 158M87 397Q121 364 191 368M89 399Q128 367 179 370M91 192L79 168',2.2)
  +pen('M159 289Q187 277 202 313M162 291Q184 280 199 315M185 250Q233 250 245 281M184 253Q230 249 243 282M125 329Q147 329 154 349',2.3)
let branch = stems
branch+=leaf([75,421],[9,357],[-33,266],21,1,.16)
branch+=leaf([119,282],[52,251],[-48,256],21,1,-.05)
branch+=leaf([101,234],[109,157],[54,63],20,-1,.16)
branch+=leaf([179,165],[152,110],[165,32],15,-1,.19)
branch+=leaf([239,154],[353,112],[379,60],17,1,-.28)
branch+=leaf([226,185],[271,66],[300,11],17,-1,.1)
branch+=leaf([263,232],[351,220],[437,269],21,-1,-.28)
branch+=leaf([212,243],[266,172],[389,165],19,1,.22)
branch+=leaf([131,298],[116,215],[142,159],15,1,-.12)
branch+=leaf([111,381],[206,345],[278,388],19,1,-.18)
branch+=leaf([76,409],[111,455],[216,493],21,-1,.25)
branch+=olive(242,282,-24,.89)
branch+=olive(199,312,15,.97,true)
branch+=leaf([119,334],[96,266],[5,200],16,-1,.32)
writeFileSync('site/images/olive-branch.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 535" fill="none" stroke="'+ink+'" stroke-linecap="round" stroke-linejoin="round">'+branch+'</svg>\n')
