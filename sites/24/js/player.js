(() => {
  'use strict';
  const P=window.Passage;
  const {icon,$,store,clock,put,toast,cueAt}=P;
  const bound=(value,min,max)=>Math.max(min, Math.min(value,max));
  // Build the same amplitude display for short local recordings. Decoding
  // failure or a large file leaves the ordinary time slider available.
  async function waveform(file,ms) {
    if(!window.OfflineAudioContext || file.size>12000000 || ms>300000)return null;
    try {
      const audio=await new OfflineAudioContext(1,1,12000).decodeAudioData(await file.arrayBuffer());
      const pcm=audio.getChannelData(0),bins=new Float32Array(720);
      let peak=0;
      for(let i=0;i<bins.length;i++){
        const start=Math.floor(i*pcm.length/bins.length),end=Math.floor((i+1)*pcm.length/bins.length);
        let sum=0;
        for(let j=start;j<end;j++)sum+=pcm[j]*pcm[j];
        bins[i]=Math.sqrt(sum/Math.max(1,end-start));
        peak=Math.max(peak,bins[i]);
      }
      return peak ? Uint8Array.from(bins,v=>Math.round(255*v/peak)) : null;
    } catch {return null;}
  }
  const markup =
    '<div class="screen"><div class="scene"></div><button type="button" class="screen-toggle" aria-label="Play preview"></button>'+
    '<div class="caption"><span></span></div></div>'+
    '<div class="transport">'+
    '<button type="button" class="play icon-button" aria-label="Play" title="Play (Space)">'+icon('play',20)+'</button>'+
    '<div class="readout" aria-hidden="true"><span class="elapsed">00:00</span><span class="slash">/</span><span class="total">00:00</span></div>'+
    '<div class="timeline"><canvas aria-hidden="true"></canvas><div class="needle"></div><input type="range" min="0" max="1" step="1" value="0" aria-label="Playback position"></div>'+
    '<div class="playback-buttons"><button type="button" class="rate icon-button" title="Playback speed" aria-label="Playback speed" aria-expanded="false">1×</button>'+
    '<button type="button" class="sound icon-button" title="Mute (M)" aria-label="Mute">'+icon('speaker',20)+'</button>'+
    '<button type="button" class="cc icon-button" title="Hide captions (C)" aria-label="Show captions" aria-pressed="true">'+icon('cc',21)+'</button>'+
    '<button type="button" class="expand icon-button" aria-label="Full screen" title="Full screen">'+icon('expand',20)+'</button></div></div>'+
    '<p class="media-status" role="status" hidden></p>';

  class Player {
    constructor(host,onChange) {
      this.root=host;
      this.changed=onChange;
      this.muted=!!store.read('muted',false);
      this.speed=1;
      this.captions=true;
      this.time=0;
      this.request=0;
      this.generation=0;
      this.active=-1;
      this.playing=false;
      this.full=false;
      put(host,markup);
      for (const name of ['scene','screen','timeline','readout','elapsed','total','sound','expand','rate','cc','play','caption']) this[name+'El']=$('.'+name,host);
      this.range=$('input',host);
      this.surface=$('.screen-toggle',host);
      this.message=$('.media-status',host);
      this.playEl.onclick=this.surface.onclick=()=>this.toggle();
      this.range.oninput=()=>this.seek(this.range.valueAsNumber);
      this.range.onchange=()=>this.remember();
      this.range.onkeydown=e=>{
        if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','PageUp','PageDown'].includes(e.key)){
          e.preventDefault();
          const dir=/Left|Down/.test(e.key)?-1:1;
          this.seek(this.time+dir*(e.key.startsWith('Page')?5000:e.shiftKey?100:1000));
        }
      };
      this.soundEl.onclick=()=>this.volume();
      this.ccEl.onclick=()=>this.toggleCC();
      this.expandEl.onclick=()=>this.expand();
      this.rateEl.onclick=()=>P.menu(this.rateEl,[.5,.75,1,1.25,1.5,2].map(speed=>({
        name:speed+'×',selected:speed===this.speed,action:()=>this.setSpeed(speed)
      })));
      this.root.addEventListener('dblclick',e=>{if(e.target===this.surface)e.preventDefault();});
      this.wave=$('canvas',this.timelineEl);
      this.observer=new ResizeObserver(()=>{this.drawWave();this.fitCaption();});
      this.observer.observe(this.root);
      this.observer.observe(this.timelineEl);
      document.addEventListener('fullscreenchange',()=>{
        if(this.full && document.fullscreenElement!==this.root)this.fullView(false);
      });
      document.addEventListener('visibilitychange',()=>{if(document.hidden)this.pause();});
      window.addEventListener('pagehide',()=>this.pause());
      document.addEventListener('keydown',e=>{
        if(e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||$('dialog[open],.popover')||!this.project)return;
        if(this.full && e.key==='Escape'){e.preventDefault();this.expand();return;}
        if(P.isTyping(e.target))return;
        if(e.code==='Space'&& !e.target.closest('button,a,summary,[role=button]')){e.preventDefault();this.toggle();}
        else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();this.seek(this.time+(e.key==='ArrowLeft'?-5000:5000));}
        else if(e.key.toLowerCase()==='c')this.toggleCC();
        else if(e.key.toLowerCase()==='m'&&this.media)this.volume();
      });
    }
    cancelLoad() {
      // The user may choose the still-visible project while another decodes.
      this.request++;
    }
    async load(p) {
      const token=++this.request;
      if(!this.project && p.scene)this.sceneEl.style.backgroundImage='url("assets/art/'+p.scene+'-small.webp")';
      let pic,warning='',blob;
      try {
        pic=await P.scene(p);
      } catch {
        if(token!==this.request)return false;
        if(store.projects.includes(this.project)){toast('Couldn’t open that preview. Try again.');return false;}
        pic=await P.scene({...p,scene:null});warning='Artwork unavailable. You can still play and edit these captions.';
      }
      if(p.media){
        try{blob=await store.mediaStorage('get',p.id);}catch{}
        if(!blob)warning='The local media is unavailable. Caption timing still works.';
      }
      if(token!==this.request)return false;
      const resumePoint=store.position(p);
      this.pause();
      this.release();
      this.scene=pic;
      this.sceneEl.style.backgroundImage='';
      this.sceneEl.replaceChildren(pic.frame);
      this.project=p;
      this.limit=null;
      this.message.hidden=!warning;this.message.textContent=warning;
      this.active=-1;
      this.time=resumePoint;
      this.totalEl.textContent=clock(p.duration);
      this.range.max=p.duration;
      this.range.disabled=false;
      this.levels=p.scene?Uint8Array.from(atob(P.levels[p.scene]),s=>s.charCodeAt(0)):null;
      this.timelineEl.classList.toggle('track-only',!this.levels);
      this.timelineEl.style.removeProperty('--bars');
      if(blob)waveform(blob,p.duration).then(levels=>{
        if(this.scene!==pic || !levels)return;
        this.levels=levels;
        this.timelineEl.classList.remove('track-only');
        this.drawWave();
      });
      if(p.scene||blob){
        const media=this.media=document.createElement(p.media?.kind==='video'?'video':'audio');
        if(blob) this.url=URL.createObjectURL(blob);
        media.preload='auto';media.playsInline=true;media.muted=this.muted;media.playbackRate=this.speed;
        media.onloadedmetadata=()=>{if(this.media===media)this.setMediaTime();};
        media.onended=()=>{if(this.media===media)this.finish();};
        media.onerror=()=>{if(this.media===media)this.fallback();};
        media.onpause=()=>{if(this.playing && this.media===media && !media.ended)this.pause();};
        media.src=blob?this.url:'assets/audio/'+p.scene+'.mp3';
        if(p.media?.kind==='video'){
          media.setAttribute('aria-label','Your local video');
          this.sceneEl.replaceChildren(media);
        }
      }
      this.soundEl.hidden=!this.media;
      this.syncVolume();
      this.drawWave();
      this.render(true);
      return true;
    }
    release() {
      if (this.media){
        const media=this.media;this.media=null;
        media.onloadedmetadata=media.onerror=media.onended=media.onpause=null;
        media.pause();media.removeAttribute('src');media.load();
      }
      if(this.url){URL.revokeObjectURL(this.url);this.url=null;}
    }
    fallback() {
      const resume=this.playing;this.pause();this.release();
      this.soundEl.hidden=true;
      this.message.textContent='Sound or video is unavailable. Playing the caption timing only.';
      this.message.hidden=false;
      this.sceneEl.replaceChildren(this.scene.frame);
      if(resume)this.play();
    }
    setMediaTime(){
      if(this.media && this.media.readyState>0 && Number.isFinite(this.media.duration)){
        try {this.media.currentTime=bound(this.time/1000,0,this.media.duration);} catch {}
      }
    }
    remember(){
      if(store.projects.includes(this.project))store.write('pos:'+this.project.id,Math.round(this.time));
    }
    setSpeed(speed) {
      this.speed=speed;
      if(this.media)this.media.playbackRate=speed;
      this.reference=performance.now();this.origin=this.time;
      this.rateEl.textContent=speed+'×';
      this.rateEl.setAttribute('aria-label','Playback speed '+speed+'×');
    }
    toggle(){if(this.playing)this.pause();else this.play();}
    async play(to=null){
      if(!this.project)return;
      if(this.time>=this.project.duration)this.seek(0);
      this.limit=to;
      this.reference=performance.now();
      this.origin=this.time;
      this.playing=true;
      this.playIcon();
      const gen=++this.generation;
      cancelAnimationFrame(this.raf);
      if(this.media){
        const sound=this.media;
        try{
          this.setMediaTime();
          await sound.play();
          if(gen!==this.generation)return;
        } catch(error) {
          if(gen!==this.generation || sound!==this.media)return;
          if(error.name==='NotSupportedError'){this.fallback();return;}
          this.pause();
          toast('Playback was interrupted. Press play to resume.');
          return;
        }
      }
      const frame=now=>{
        if(gen!==this.generation||!this.playing)return;
        this.time=this.media?Math.round(this.media.currentTime*1000):Math.round(this.origin+(now-this.reference)*this.speed);
        if(this.limit!=null && this.time>=this.limit){
          this.time=Math.max(0,this.limit-1);
          this.pause();this.setMediaTime();this.render(true);return;
        }
        if(this.time>=this.project.duration){this.finish();return;}
        this.render();
        this.raf=requestAnimationFrame(frame);
      };
      this.raf=requestAnimationFrame(frame);
    }
    finish(){
      this.time=this.project.duration;
      this.pause();this.render(true);
    }
    pause(){
      this.generation++;
      this.playing=false;
      this.limit=null;
      cancelAnimationFrame(this.raf);
      this.media?.pause();
      this.playIcon();
      this.remember();
    }
    playIcon() {
      const label=this.playing?'Pause':'Play';
      put(this.playEl,icon(this.playing?'pause':'play',20));
      this.playEl.setAttribute('aria-label',label);this.playEl.title=label+' (Space)';
      this.surface.setAttribute('aria-label',label+' preview');
      this.root.classList.toggle('playing',this.playing);
      this.root.dispatchEvent(new Event('transportchange'));
    }
    seek(ms,save=true) {
      if(!this.project)return;
      this.time=bound(Math.round(ms),0,this.project.duration);
      const wasLooping=this.limit!=null;
      this.limit=null;this.reference=performance.now();this.origin=this.time;
      if(wasLooping)this.playIcon();
      this.setMediaTime();this.render(true);
      if(save)this.remember();
    }
    showCaption(text) {
      const span=$('span',this.captionEl);
      if(span.textContent!==text)span.textContent=text;
      this.captionEl.hidden=!(this.captions && text.trim());
      this.fitCaption();
    }
    fitCaption(){
      if(this.captionEl.hidden)return;
      const el=this.captionEl;
      el.style.removeProperty('font-size');
      const limit=this.screenEl.clientHeight*.73;
      let current=parseFloat(getComputedStyle(el).fontSize);
      while(el.offsetHeight>limit && current>12){current--;el.style.fontSize=current+'px';}
    }
    render(force=false) {
      if(!this.project)return;
      const i=cueAt(this.project,this.time);
      const pct=this.time/this.project.duration;
      this.scene.draw(this.time);
      this.range.value=this.time;
      this.timelineEl.style.setProperty('--progress',(pct*100).toFixed(3)+'%');
      const now=clock(this.time);
      if(P.page==='editor')this.elapsedEl.dataset.ms='.'+String(Math.floor(this.time)%1000).padStart(3,'0');
      if(force||now!==this.elapsedEl.textContent){
        this.elapsedEl.textContent=now;
        this.range.setAttribute('aria-valuetext',clock(this.time,P.page==='editor')+' of '+clock(this.project.duration));
      }
      if(force||i!==this.active){
        this.active=i;
        this.showCaption(this.project.cues[i]?.text||'');
        this.changed?.(i,this.time,this.playing);
      }
    }
    drawWave(){
      if(!this.levels || !this.wave.clientWidth)return;
      const ratio=window.devicePixelRatio||1, width=this.wave.clientWidth,H=this.wave.clientHeight;
      this.wave.width=Math.round(width*ratio);this.wave.height=Math.round(H*ratio);
      const ctx=this.wave.getContext('2d');
      ctx.scale(ratio,ratio);ctx.lineCap='round';
      const step=width>360?4.65:3.9, count=Math.max(1,Math.floor(width/step));
      ctx.lineWidth=width>360?2.65:2.25;ctx.strokeStyle='#252622';
      for(let i=0;i<count;i++){
        const start=Math.floor(this.levels.length*i/count),end=Math.ceil(this.levels.length*(i+1)/count);
        let size=0;
        for(let j=start;j<end;j++)size=Math.max(size,this.levels[j]/255);
        const amp=.76+Math.pow(size,1.38)*(H*.46);
        const x=(i+.5)*width/count;
        ctx.beginPath();ctx.moveTo(x,H/2-amp);ctx.lineTo(x,H/2+amp);ctx.stroke();
      }
      const mask='url("'+this.wave.toDataURL()+'")';
      this.timelineEl.style.setProperty('--bars', mask);
    }
    volume(){
      if(!this.media)return;
      this.muted=!this.muted;this.media.muted=this.muted;store.write('muted',this.muted);
      this.syncVolume();
    }
    syncVolume(){
      const title=this.muted?'Unmute':'Mute';
      this.soundEl.setAttribute('aria-label',title);
      this.soundEl.title=title+' (M)';
      put(this.soundEl,icon(this.muted?'mute':'speaker',20));
    }
    toggleCC(state=!this.captions) {
      this.captions=state;
      this.ccEl.setAttribute('aria-pressed',state);
      this.ccEl.title=(state?'Hide':'Show')+' captions (C)';
      this.render(true);
    }
    async expand(){
      const full=!this.full;
      if(!full && document.fullscreenElement===this.root){
        await document.exitFullscreen().catch(()=>{});
      } else if(full&&this.root.requestFullscreen){
        try {await this.root.requestFullscreen({navigationUI:'hide'});} catch {}
      }
      this.fullView(full);
    }
    fullView(full){
      this.full=full;
      this.root.classList.toggle('expanded',full);
      document.body.classList.toggle('watching',full);
      const label=full?'Exit full screen':'Full screen';
      this.expandEl.setAttribute('aria-label',label);this.expandEl.title=label;
      put(this.expandEl,icon(full?'shrink':'expand',20));
      if(full) {
        this.inert=[];
        for(let el=this.root;el.parentElement&&el!==document.body;el=el.parentElement){
          for(const child of el.parentElement.children)if(child!==el&&!child.inert&&!child.matches('script,dialog')){
            child.inert=true;this.inert.push(child);
          }
        }
      } else {
        for(const el of this.inert||[])el.inert=false;
        this.inert=[];this.expandEl.focus({preventScroll:true});
      }
      this.fitCaption();
    }
  }
  P.Player=Player;
})();
