// Small synthesizer for the four local soundtracks. All tones and noises are original.
// PCM is piped locally into ffmpeg. Peaks use the same signal as playback.
const {execFileSync}=require('node:child_process');
const {mkdirSync,writeFileSync}=require('node:fs');
mkdirSync('site/assets/audio',{recursive:true});
const samples=require('../site/js/samples.js');
const R=44100, TAU=Math.PI*2;
let seed=19257;
function random() { seed=(Math.imul(seed,196314165)+907633515)>>>0; return seed/4294967296; }
const rnd=(a,b)=>a+(b-a)*random();
const noise=()=>random()*2-1;
const hz=note=>440*2**((note-69)/12);
const sin=t=>Math.sin(TAU*t);
function compose(project){
  const name=project.id, seconds=project.duration/1000,len=Math.round(R*seconds);
  const left=new Float32Array(len),right=new Float32Array(len),wet=new Float32Array(len);
  function add(start,l,pan,fn,send=.28){
    const a=Math.round(start*R), last=Math.min(len,a+Math.round(l*R));
    const lGain=Math.sqrt(.5*(1-pan)),rGain=Math.sqrt(.5*(1+pan));
    for(let j=a;j<last;j++){
      const t=(j-a)/R, note=fn(t);
      left[j]+=note*lGain;right[j]+=note*rGain;wet[j]+=send*note;
    }
  }
  // A lightly detuned felt piano with a short hammer attack.
  function felt(time,n,volume,pan=0,rate=1){
    const f=hz(n), vel=rnd(.92,1.04)*volume, d=rate*(1.03+(n-60)/51);
    let hammer=0;
    add(time,5.4,pan,(t)=>{
      hammer=hammer*.68+.32*noise();
      const a=f*t,b=t*d,env=(1-Math.exp(-t*74))*Math.exp(-1.65*b);
      return vel*env*(.59*sin(a)+.27*sin(a*1.0018)+.17*sin(a*.998)+
        Math.exp(-b*1.9)*(.48*sin(2.002*a)+.22*sin(3.004*a)+.071*sin(4.021*a))+
        Math.exp(-b*7.5)*(.105*sin(6.043*a)+.16*hammer));
    },.34);
  }
  function bed(time,notes,gain){
    notes.forEach((nn,i)=>{
      const f=hz(nn);
      add(time,7.8,i%2?.6:-.6,t=>{
        const gate=Math.min(1,t)*Math.min(1,Math.max(0,1.38-t*.2));
        const m=.64+.22*sin(.198*t+i*.24);
        return gain*gate*m*(sin(f*t)+.6*sin(.997*f*t)+.28*sin(2.006*f*t));
      },.43);
    });
  }
  const patterns = {
    coast:[[38,57,62,66,69,76],[35,54,59,62,69,73],[31,55,59,62,69,74],[33,52,57,62,64,71],[35,54,59,62,69,73],[31,50,55,59,62,69],[33,52,57,61,64,71],[38,57,62,66,69,76]],
    dunes:[[38,57,62,65,69,76],[34,53,58,62,65,72],[36,55,60,64,67,74],[33,52,57,61,64,69],[38,53,57,62,65,69],[38,57,62,65,69,76]],
    train:[[40,56,59,63,66,71],[37,52,56,59,63,68],[33,52,57,61,64,68],[35,50,54,59,66,73],[37,52,56,59,64,71],[33,52,57,61,64,68],[40,52,56,59,64,71]],
    forest:[[36,55,60,64,67,74],[33,52,57,60,64,72],[29,48,57,60,64,67],[31,50,55,60,62,69],[36,48,55,60,64,67]]
  };
  const notes=patterns[name];
  notes.forEach(([a,b,c,d,e,f],k)=>{
    let t=k*seconds/notes.length+.16;
    bed(Math.max(0,t-.29),[b-12,c-12,d],.038);
    felt(t,a,.27,-.12,1.33);
    felt(t+.047,b,.19,.19);
    felt(t+.128,d,.21,-.11);
    if(k===notes.length-1){ felt(t+.27,e,.19,.2,.87);return; }
    felt(t+.55,c,.19,-.12);
    felt(t+1.09,e,.16,.05);
    const melody=k%3===0?[[1.65,f],[2.4,e],[2.72,d]]:k%3===1?[[1.78,d],[2.19,e],[3.14,b]]:[[1.65,c],[2.73,f]];
    for(let [offset,note] of melody)felt(t+offset,note,rnd(.13,.24),rnd(-.5,.6),1.12);
  });
  for(let dir of [-1,1]){
    let low=0,air=0,rumble=0;
    add(0,seconds,.68*dir,t=>{
      low=low*.988+.012*noise();
      air=air*.71+.29*noise();
      rumble=rumble*.997+.003*noise();
      const swell=(.72+.25*sin(.17*t+dir*.1)+.19*sin(.28*t+.35*dir));
      if(name==='coast')return (low*1.41+air*.064+rumble*1.15)*swell**1.8;
      if(name==='train')return (low*.74+air*.04+rumble*.68+.09*sin(t*64+.017*sin(1.57*t)))*(.63+.16*sin(1.58*t));
      if(name==='dunes')return (low*.92+rumble*.51)*swell;
      return (low*.72+air*.056)*swell;
    },.14);
  }
  if(name==='train'){
    for(let i=0;i<seconds;i+=.646)for(let off of [0,.117]){
      let wood=0;
      add(i+off,.26,.2,t=>{
        wood=.85*wood+noise()*.15;
        return Math.exp(-t*32)*(.16*sin(89*t)+wood*.58+.1*sin(211*t));
      });
    }
  }
  if(name==='forest'){
    for(let t0 of [1.06,1.33,3.32,3.57,8.24,10.43,13.33,15.66,15.82,16.01,16.39]){
      let frequency=rnd(1450,2180);
      add(t0,.19,rnd(-.86,.85),t=>.068*sin(frequency*t+2930*t*t+1.12*sin(t*21))*sin(t/.38)**2,.35);
    }
  }
  // Diffuse short room reflections.
  for(let i=0;i<19;i++){
    const delay=Math.round(rnd(.054,.266)*R),delta=rnd(.35,.61),ch=i%2?left:right;
    let filt=0;
    const d=new Float32Array(delay);
    for(let j=0;j<len;j++){
      const k=j%delay,echo=d[k];
      filt=.37*filt+.63*echo;
      d[k]=wet[j]+delta*filt;
      ch[j]+=filt*.078;
    }
  }
  let peak=0;
  const pcm=new Float32Array(2*len);
  for(let j=0;j<len;j++){
    const gate=Math.min(1,j/(R*.16),(len-j)/(R*1.36));
    const a=pcm[2*j]=Math.tanh(left[j]*1.4*gate),b=pcm[2*j+1]=Math.tanh(right[j]*1.4*gate);
    peak=Math.max(peak,Math.abs(a),Math.abs(b));
  }
  for(let i=0;i<pcm.length;i++)pcm[i]*=.84/peak;
  execFileSync('ffmpeg',['-loglevel','error','-y','-f','f32le','-ar',String(R),'-ac','2','-i','pipe:0','-codec:a','libmp3lame','-b:a','112k','-map_metadata','-1','site/assets/audio/'+name+'.mp3'],{input:Buffer.from(pcm.buffer)});
  const levels=[];
  for(let i=0;i<720;i++){
    const start=Math.floor(pcm.length*i/720),end=Math.floor(pcm.length*(i+1)/720);
    let energy=0;
    for(let j=start;j<end;j++)energy+=pcm[j]**2;
    levels.push(Math.sqrt(energy/(end-start)));
  }
  const max=Math.max(...levels);
  console.log(name,seconds+' s',Math.floor(len/R*1000)+' ms');
  return Buffer.from(levels.map(x=>Math.round(x/max*255))).toString('base64');
}
const tracks=Object.fromEntries(samples.map(p=>[p.id,compose(p)]));
writeFileSync('site/js/levels.js','/* RMS samples of the bundled scores. See studio/score.cjs. */\nwindow.Passage.levels = '+JSON.stringify(tracks,null,2)+';\n');
