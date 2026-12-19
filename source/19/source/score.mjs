// Six short, original instrumental cues. No samples or MIDI files.
// Optional regeneration needs Node and FFmpeg with libmp3lame.
import { spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const out = fileURLToPath(new URL('../site/assets/audio/',import.meta.url));
mkdirSync(out,{recursive:true});
const sr=44100, tau=2*Math.PI, {sin,cos,exp,tanh,pow}=Math;
const hz = key => 440 * pow(2,(key-69)/12);
const clip = x => Math.max(0,Math.min(1,x));
const frame = seconds => Math.round(seconds*sr);
function studio(name,bpm,bars,space) {
  const beat=60/bpm;
  const duration=beat*4*bars+1.8;
  const length=frame(duration);
  let state=1234567+name.length*7+bpm;
  const random=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
  const noise=()=>2*random()-1;
  const buffer=()=>new Float32Array(length);
  const L=buffer(), R=buffer(), effects=buffer();
  function add(pos,seconds,gain,pan,wet,sample) {
    const start=frame(pos*beat);
    const size=Math.min(length-start,frame(seconds));
    const gl=cos((pan+1)*Math.PI/4)*gain;
    const gr=sin((pan+1)*Math.PI/4)*gain;
    for(let j=0;j<size;j++) {
      const k=start+j;
      if (k<0) continue;
      const v = sample(j/sr, j)*clip((size-j)/120);
      L[k]+=v*gl;R[k]+=v*gr;effects[k]+=v*gain*wet;
    }
  }
  function drum(voice,pos,gain=.8,pan=0) {
    const n=noise(), volume=gain*(.95+random()*.1);
    let low=0,high=0,last=0,bp=0;
    const filtered=(cut)=>{
      const x=noise();low+=cut*(x-low);return low;
    };
    if(voice==='kick') {
      const base=name==='eri-fold'?48:name==='glass-index'?61:53;
      add(pos,.58,volume*.86,0,.03,t=>{
        const cycle=base*t+2.7*(1-exp(-42*t))+.3*(1-exp(-560*t));
        return tanh((1.22*sin(tau*cycle)+.24*sin(tau*cycle*2)*exp(-13*t))*exp(-8.3*t)+noise()*.26*exp(-600*t));
      });
    } else if (voice==='snare') {
      add(pos,.47,volume*.65,pan,.3,t=>{
        const x=filtered(.72);bp+=.14*(x-bp);
        return (x-bp)*1.12*exp(-14*t) + .58*sin(tau*(176*t+.23*(1-exp(-100*t))))*exp(-22*t) + .22*sin(342*tau*t)*exp(-34*t);
      });
    } else if(voice==='snap') {
      add(pos,.42,volume*.7,pan,.52,t=>{
        const x=filtered(.44);bp+=.1*(x-bp);
        const b=(t<.029?exp(-270*(t%.0097)):exp(-19*(t-.029))*.64);
        return (x-bp)*b*2.1;
      });
    } else if(voice==='rim') {
      add(pos,.22,volume*.46,pan,.25,t=>(sin(tau*834*t)+.45*sin(tau*1592*t)+noise()*.5)*exp(-47*t));
    } else {
      const decay=voice==='open'?7:voice==='ride'?4.5:voice==='brush'?17:43;
      add(pos,4.9/decay,volume*.28,pan,.18,(t)=>{
        const x = noise();
        low+=.57*(x-low);
        high+=.3*(x-low-high);
        const y=(x-low-high)*.72+last*.28;
        last=x-low;
        const metal=sin(tau*4822*t+n)*sin(tau*2843*t)+sin(tau*7689*t)*sin(tau*612*t);
        return (y+(voice==='ride'?.18:.055)*metal)*exp(-decay*t)*clip(t*1500);
      });
    }
  }
  function note(type,pos,key,len,gain=.38,pan=0,options={}) {
    const f = hz(key+noise()*.014);
    const hold=len*beat;
    const p=pos+(options.time||0);
    const osc=t=>tau*f*t;
    const env=(t,attack,release)=>clip(t/attack)*exp(-Math.max(0,t-hold)/release);
    const phase=random()*tau;
    let smooth=0, prev=0;
    switch(type) {
    case 'bass':
      add(p,hold+.38,gain,pan,.025,t=>{
        const a=osc(t)+(options.slide||0)*(1-exp(-t*24));
        const val = sin(a)+.4*sin(2*a)*exp(-5*t)+.2*sin(3*a)*exp(-9*t)+.09*sin(5*a)*exp(-38*t);
        return tanh(1.32*val)*env(t,.007,.053)*(.84+.16*exp(-4*t));
      });break;
    case 'drive':
      add(p,hold+.17,gain,pan,.07,t=>{
        const a=osc(t)+.23*(1-exp(-t*45));
        const y=tanh(1.38*(sin(a)+.52*sin(2*a+.21)+.18*sin(3*a)+.3*sin(5*a)*exp(-12*t)))*.88;
        smooth+=.34*(y-smooth);
        return smooth*env(t,.0018,.023)*exp(-1.25*t);
      });break;
    case 'tine':
      add(p,hold+1.35,gain,pan,.48,t=>{
        const a=osc(t); const mod=2.15*exp(-5.9*t)*sin(1.998*a+.1);
        return (sin(a+mod)+.27*sin(2.006*a+.04)+.05*sin(7.983*a)*exp(-12*t))*env(t,.003,.31)*exp(-1.37*t);
      });break;
    case 'bell':
      add(p,hold+1.9,gain,pan,.9,t=>{
        const a=osc(t);
        return (sin(a)+.5*sin(1.006*a)+.38*sin(2.714*a)*exp(-3*t)+.21*sin(4.006*a)*exp(-2*t)+.19*sin(5.15*a)*exp(-4*t))*exp(-2*t)*env(t,.002,.67);
      });break;
    case 'strings':
      add(p,hold+1.5,gain,pan,.54,t=>{
        const a=osc(t)+.045*sin(27*t+phase);
        return (.45*sin(a)+.32*sin(a*1.004+phase)+.28*sin(a*.996-.3)+.16*sin(2.001*a)+.06*sin(2.997*a))*env(t,.24,.58);
      });break;
    case 'breath':
      add(p,hold+.78,gain,pan,.68,t=>{
        const v=clip(t*4.5);
        const a=osc(t)+v*.18*sin(32*t+phase)+.23*exp(-35*t);
        smooth+=.15*(noise()-smooth);
        return (sin(a)+.39*sin(2*a)+.21*sin(3*a)*sin(3*t+phase)+.025*smooth)*env(t,.13,.23)*(.87+.09*sin(6*t));
      });break;
    case 'reed':
      add(p,hold+.42,gain,pan,.35,t=>{
        const a=osc(t)+exp(-29*t)*(options.fall||.85)+clip(t*3.9)*.17*sin(32*t);
        smooth+=.32*(noise()-smooth);
        return tanh(.9*sin(a)+.56*sin(2*a)+.25*sin(3*a)+.17*sin(4*a)*exp(-1.5*t)+.09*sin(5*a)+.043*smooth)*env(t,.036,.084)*(.9+.1*sin(13*t));
      });break;
    case 'pluck':case 'guitar': {
      const hot=type==='guitar';
      const n=Math.max(2,Math.floor(sr/f-.5));
      const line=Float32Array.from({length:n},noise);
      let v=0;
      const damping=hot?.994:.998;
      const brightness=hot?.57:.42;
      for(let i=0;i<n;i++) {
        v+=brightness*(line[i]-v);
        line[i]=v;
      }
      const dc=line.reduce((a,b)=>a+b,0)/n;
      add(p,hold+.75,gain,pan,hot?.27:.54,(t,k)=>{
        const a=k%n;
        const x=line[a]-dc;
        line[a]=(x+prev)*.5*damping+dc;
        prev=x;
        smooth+=.36*(x-smooth);
        const body=sin(osc(t))*.36*exp(-.95*t)+sin(osc(t)*2+.28)*.06*exp(-2*t);
        return tanh((hot?2.22:1.35)*(smooth+body))*env(t,.0025,hot?.051:.29);
      });break;
    }
    case 'pulse':
      add(p,hold+.5,gain,pan,.44,t=>{
        const a=osc(t);
        const y=tanh(1.14*sin(a)+.54*sin(a*1.004)+.35*exp(-7*t)*sin(a*3));
        smooth+=(.06+.25*exp(-8*t))*(y-smooth);
        return smooth*env(t,.01,.086)*exp(-3.15*t);
      });break;
    }
  }
  function chord(type,at,notes,len,gain,spread=.42,strum=.009) {
    notes.forEach((key,i)=>note(type,at+i*strum,key,len,gain*(.86+random()*.17),-spread+2*spread*i/(notes.length-1)));
  }
  function line(type,at,sequence,gain,pan=0) {
    sequence.forEach(([offset,key,gate,weight=1])=>note(type,at+offset,key,gate,gain*weight,pan));
  }
  function drums(at,kicks,snares,hat,shuffle=0,clap=false) {
    kicks.forEach(t=>drum('kick',at+t,.88));
    snares.forEach(t=>drum(clap?'snap':'snare',at+t,.78,-.07));
    for(let i=0;i<8;i++) drum(i%4===3?'open':'hat',at+i*.5+shuffle*(i%2),hat*(i%2?.88:.49),i%2?.31:-.15);
  }
  function air(loud) {
    let x=0, y=0, z=0;
    add(0,duration,loud,.15,.56,t=>{
      x+=.06*(noise()-x);y+=.009*(x-y);z+=.15*(noise()-z);
      return ((x-y)+z*.14)*(.55+.25*sin(1.38*t)+.12*sin(t*3));
    });
  }

  function exportCue() {
    // Four cross-fed delay taps, then a pair of small diffuse rooms.
    const leftDelay=frame(.75*beat), rightDelay=frame(.5*beat);
    const echoes=buffer();
    for(let i=leftDelay;i<length;i++) {
      echoes[i]=(effects[i-leftDelay]+echoes[i-rightDelay]*.38)*.27;
      L[i]+=echoes[i]*.53;
      R[i]+=(effects[i-rightDelay]*.11+echoes[i-rightDelay]*.27);
    }
    for(const [size,lr] of [[1327,L],[1777,R],[2383,L],[2039,R],[2777,L],[2957,R],[3529,L],[3881,R]]){
      const ring=new Float32Array(size);
      let y=0;
      for(let i=0;i<length;i++) {
        const k=i%size,v=ring[k];
        y+=.46*(v-y);
        ring[k]=.67*y+effects[i]+echoes[i]*.46;
        lr[i]+=v*space*.23;
      }
    }
    let peak=0, sum=0;
    const mix=new Float32Array(length*2);
    for(let i=0;i<length;i++) {
      const t=i/sr;
      const f=clip(t/.028)*clip((duration-t)/1.82);
      for (let k=0;k<2;k++) {
        const y=tanh((k?R[i]:L[i])*1.65)*f;
        peak=Math.max(peak,Math.abs(y));sum+=y*y;mix[2*i+k]=y;
      }
    }
    const gain=Math.min(.865/peak,.151/Math.sqrt(sum/mix.length));
    for(let i=0;i<mix.length;i++) mix[i]*=gain;
    const result=spawnSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','f32le','-ar',String(sr),'-ac','2','-i','pipe:0','-codec:a','libmp3lame','-b:a','128k','-map_metadata','-1',out+name+'.mp3'],{input:Buffer.from(mix.buffer)});
    if(result.status!==0) throw Error(result.stderr.toString());
    console.log(name, duration.toFixed(1)+'s', 'rms', (20*Math.log10(Math.sqrt(sum/mix.length)*gain)).toFixed(1),'dB');
  }
  return {note,drum,drums,chord,line,air,bars,exportCue};
}

{
  // Salt Wind. Five-note finger patterns over open strings.
  const {note,line,air,bars,exportCue}=studio('mara-hush',84,8,.69);
  const shapes=[[38,45,50,54,57,64],[35,42,50,54,57,62],[31,38,47,50,57,59],[33,40,45,52,57,62]];
  air(.19);
  for(let i=0;i<bars;i++) {
    const at=i*4, triad=shapes[i%4];
    [0,2,4,3,1,5,4,2].forEach((j,k)=>note('pluck',at+k*.5+.027*(k%2),triad[j],k%3===0?2.2:1.38,[.44,.21,.29,.22,.33,.23,.2,.16][k],-.29+.13*j));
    if(i>0) note('strings',at,triad[2],3.9,.19,-.34);
    if(i>=2) line('tine',at,[[.1,[69,66,64,62][i%4],1.72],[2.55,[66,62,59,64][i%4],1.45,.7]],.135,.18);
  }
  exportCue();
}
{
  // Interchange. A swung two-step with syncopated minor ninth chords.
  const {note,line,chord,drum,drums,bars,exportCue}=studio('soft-relay',125,12,.31);
  const shapes=[[60,63,67,70],[58,62,65,69],[55,58,62,65],[58,60,63,67]];
  for(let i=0;i<bars;i++) {
    const at=i*4,base=[36,34,31,32][i%4];
    drums(at,i%2?[0,1.79,2.55,3.78]:[0,1.54,2.81],[1.02,3.02],.7,.047,true);
    drum('rim',at+.8,.39,.36);
    for(const t of [.55,1.81,2.55,3.34]) chord('pulse',at+t,shapes[i%4],.235,.175,.4,.004);
    line('bass',at,[[0,base,.47],[.79,base+12,.45,.74],[1.6,base,.39],[2.3,base,.38],[3.07,base+7,.38],[3.57,base,.3,.7]],.44);
    if(i>2) line('bell',at,[[.25,79,.3,.47],[1.32,i%2?77:75,.24],[3.55,70,.3,.58]],.096,-.25);
    if(i%4===3) [0,.25,.52].forEach(t=>drum('hat',at+3.17+t,.66,-.33));
  }
  exportCue();
}
{
  // Cut Through. Electric keys, broken drums and a reedy top line.
  const {note,line,chord,drums,drum,bars,exportCue}=studio('kito-vale',99,8,.37);
  const voicings=[[53,57,60,64],[53,56,60,63],[52,55,59,62],[49,55,58,65]];
  const calls = [
    [[0,69,.65],[.82,72,.25,.72],[1.18,74,.55],[2.02,76,.77],[3.63,72,.32]],
    [[0,68,1.45],[1.65,67,.45],[2.5,65,.25,.75],[2.88,63,.92]],
    [[.64,62,.28],[1,64,.31],[1.4,67,.62],[2.09,71,1.45]],
    [[0,70,.62],[.75,67,.35],[1.4,65,.38,.85],[2.08,61,1.15]]
  ];
  for(let i=0;i<bars;i++) {
    const at=i*4,base=[38,31,36,33][i%4];
    drums(at,i%2?[0,.86,2.1,2.74]:[0,1.62,2.76],[1.02,3.02],.39,.072);
    [0,1,1.63,2,3,3.62].forEach((t,k)=>drum('ride',at+t,k%2?.48:.33,-.35));
    drum('snare',at+2.62,.21,.1);
    chord('tine',at,voicings[i%4],1.53,.16,.46);
    chord('tine',at+2.6,voicings[i%4],.56,.14,.46);
    line('bass',at,[[0,base,1.2],[1.58,base+7,.46,.82],[2.04,base+12,.47],[2.61,base+7,.32],[3.3,base+3,.56]],.38);
    line('reed',at,calls[(i+(i>3?2:0))%4],.205,.04);
    if(i>3) note('strings',at,voicings[i%4][2]+12,3.4,.095,.48);
  }
  exportCue();
}
{
  // Out of Frame. A repeating bass figure, two rough-strummed guitars.
  const {note,chord,drums,drum,bars,exportCue}=studio('glass-index',143,12,.33);
  for(let i=0;i<bars;i++) {
    const at=i*4,base=[35,35,31,38,35,35,31,33][i%8];
    drums(at,[0,.5,2,2.78],[1,3],.68,.007);
    for(let k=0;k<8;k++) {
      const step=i%2?[0,0,0,3,0,7,5,3]:[0,0,12,0,7,0,10,7];
      note('drive',at+k/2,base+step[k],k===2?.29:.455,k%2?.35:.41,-.05);
      if(i>3) drum('hat',at+k*.5+.24,.42,.46);
    }
    for(const off of [0,1.5,2.03,3.5]) {
      chord('guitar',at+off,[base+12,base+19,base+24],off===2.03?.94:.4,.212,.38,.018);
    }
    if(i%2===0) drum('ride',at,.88,-.48);
    if(i%4===3) {drum('snare',at+3.5,.82);drum('snare',at+3.75,.51)}
    if(i>1) [0,.75,1.5,2.75,3.5].forEach((t,k)=>note('pluck',at+t,[71,69,66,71,i%2?74:69][k],.47,.29,.48));
  }
  exportCue();
}
{
  // Bent Light. Four on the floor and an off-grid bell cycle.
  const {note,drums,drum,bars,exportCue}=studio('eri-fold',132,12,.48);
  for(let i=0;i<bars;i++) {
    const at=i*4;
    drums(at,[0,1,2,3],[1,3],.61,0,true);
    for(let j=0;j<16;j++) {
      const start=at+j*.25;
      if(j%4) note('bass',start,29+(j===15 && i%2?3:0),.225,j%4===2?.37:.19,.015);
      if(j%2) drum('brush',start,.34,j%4===1?.25:-.25);
      if((j+16*i)%3===0) {
        const key=[65,72,65,63,66,65,77][(j+16*i)%7];
        note('bell',start,key,.23,.08+.028*sin(start*.9),sin(start)*.4);
      }
    }
    if(i>3) {
      [0,1.25,2.5,3.25].forEach((t,j)=>note('pulse',at+t,[53,60,56,54][j],.44,.18));
      drum('open',at+2.5,.54,.32);
    }
  }
  exportCue();
}
{
  // Loose Ends. Layered breath tones over a half-time beat.
  const {note,line,chord,drums,drum,air,bars,exportCue}=studio('sola-venn',90,8,.53);
  const harmony=[[50,54,57,61,64],[49,52,56,59,64],[47,50,54,57,61],[45,52,56,59,61]];
  const melody=[
    [[.1,66,.9],[1.15,69,.57],[1.96,73,1.44],[3.6,71,.37]],
    [[0,68,1.48],[1.97,66,.51],[2.74,64,1.13]],
    [[.12,66,.57],[.85,69,.94],[2.08,71,1.71]],
    [[0,69,.76],[.93,68,.6],[1.76,64,1.69]]
  ];
  air(.028);
  for(let i=0;i<bars;i++) {
    const at=i*4,base=[38,37,35,33][i%4];
    chord('strings',at,harmony[i%4],3.8,.14,.62);
    chord('tine',at,harmony[i%4],2.28,.139,.4,.024);
    line('breath',at,melody[i%4],.197,-.05);
    if(i>3) line('breath',at+.02,melody[i%4].map(([t,k,l])=>[t,k+7,l]),.066,.34);
    line('bass',at,[[0,base,1.37],[1.51,base,.5,.8],[2.7,base+7,.57],[3.47,base+12,.36]],.409);
    drums(at,i%2?[0,1.55,2.3,3.54]:[0,1.54,2.76],[1.04,3.04],.29,.055,true);
    drum('rim',at+3.04,.36,-.24);
    if(i%2===1) [3.27,3.52,3.65,3.78].forEach(t=>drum('hat',at+t,.39,.4));
  }
  exportCue();
}
