/* Radio Post transport. Each audio element remains playable without scripting.
   Only one excerpt can play at a time. The two takes share one timeline. */
(() => {
  'use strict';
  const app = window.RadioPost;
  if (!app || !window.ResizeObserver) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let active = null;

  function mount(root) {
    const files = [...root.querySelectorAll('audio')];
    const duration = Number(root.dataset.duration);
    const title = root.dataset.title;
    const slug = root.dataset.track;
    const paired = files.length === 2;
    const reel = slug === 'showreel';
    const project = document.body.dataset.project === slug;
    const controls = root.querySelector('.transport');
    const play = controls.querySelector('.play');
    const seek = controls.querySelector('.seek');
    const slider = seek.querySelector('input');
    const time = controls.querySelector('.time');
    const svg = seek.querySelector('.waveform');
    const error = root.querySelector('.play-error');
    const menu = root.querySelector('.mix-switch');
    const mixes = [...root.querySelectorAll('[data-mix]')];
    const cues = project ? [...document.querySelectorAll('.cue')] : [];
    const data = {
      after: seek.dataset.wave.split(',').map(Number),
      before: seek.dataset.before?.split(',').map(Number)
    };
    const initial = project && app.choice?.project === slug ? app.choice : null;
    let mix = initial?.mix === 'before' && paired ? 'before' : 'after';
    let audio = files[mix === 'before' ? 1 : 0];
    let position = initial?.at || 0;
    let pending = position;
    let requested = false;
    let raf = 0;
    let lastRef = '';
    let lastCue = -1;
    let run = 0;

    // The waveform is downsampled from the real audio at the available width.
    function draw() {
      const {width,height} = svg.getBoundingClientRect();
      if (width < 1 || height < 1) return;
      const bins = data[mix];
      const count = Math.max(8,Math.floor(width/(paired ? 4.6 : 4.15)));
      const spacing = width/count;
      const strokes = [];
      for (let i=0; i<count; i++) {
        const a = bins[Math.floor((i+.5)*bins.length/count)]/100;
        const y = height * .424 * (.08+.92*a**1.8);
        strokes.push('M'+((i+.5)*spacing).toFixed(2)+' '+(height/2-y).toFixed(2)+'v'+(2*y).toFixed(2));
      }
      const path = 'd="'+strokes.join('')+'" fill="none" stroke-linecap="round" stroke-width="'+(paired?2.8:2.45)+'"';
      svg.innerHTML='<path '+path+' class="unplayed"/><path '+path+' class="played"/>';
    }

    function saveChoice(force) {
      if (reel) return;
      const at = Math.floor(position * 10) / 10;
      const id = mix + Math.floor(at);
      if (force || lastRef !== id) {
        lastRef = id;
        if (root.hasAttribute('data-part')) {
          app.remember({project:'good-reception',mix:'after',at:+root.dataset.part});
        } else {
          app.remember({project:slug,mix,at});
        }
      }
    }
    function labelCues(playing) {
      for (const cue of cues) {
        const on = cue.hasAttribute('aria-current') && playing;
        const name = cue.querySelector('.cue-name').textContent;
        cue.setAttribute('aria-label', (on?'Pause ':'Play ') + name + ' at ' + app.time(+cue.dataset.cue));
      }
    }
    function updateCue() {
      if (!cues.length) return;
      let index = 0;
      for (let i=1; i<cues.length; i++) if (+cues[i].dataset.cue <= position+.004) index = i;
      if (lastCue === index) return;
      lastCue = index;
      cues.forEach((cue,i) => {
        if (i === index) cue.setAttribute('aria-current','true');
        else cue.removeAttribute('aria-current');
      });
      labelCues(requested);
    }
    function progress() {
      const now = Math.min(duration,position);
      const elapsed = app.time(now);
      const length = app.time(duration);
      const clock = paired ? elapsed+' / '+length : now >= duration ? length : app.time(duration - Math.floor(now));
      if (time.textContent !== clock) time.textContent = clock;
      const text = elapsed+' of '+length;
      if (slider.getAttribute('aria-valuetext') !== text) slider.setAttribute('aria-valuetext',text);
      slider.value = now;
      if (document.activeElement === slider && !seek.classList.contains('previewing')) {
        const tip=seek.querySelector('.seek-tip');
        if (tip && tip.textContent!==elapsed) tip.textContent=elapsed;
      }
      const pct = (100*now/duration).toFixed(3)+'%';
      seek.style.setProperty('--played',pct);
      updateCue();
      if (requested) saveChoice(false);
      root.dispatchEvent(new CustomEvent('rp:time',{detail:{position:now,duration,mix}}));
    }
    function tick() {
      raf = 0;
      if (audio.paused || !requested) return;
      if (!audio.seeking && pending === null) position = audio.currentTime;
      progress();
      if (!reduced.matches && !document.hidden) raf = requestAnimationFrame(tick);
    }
    function state(playing) {
      root.toggleAttribute('data-playing',playing);
      const label = playing ? 'Pause' : 'Play';
      play.setAttribute('aria-label',label+' '+title+(paired?' '+mix+' mix':''));
      if (reel) {
        play.querySelector('.verb').textContent = label;
        document.querySelector('.listening')?.classList.toggle('on-air',playing);
      }
      if (project) {
        document.body.classList.toggle('playing',playing);
        labelCues(playing);
      }
      root.dispatchEvent(new CustomEvent('rp:state',{detail:{playing,mix}}));
    }
    function select() {
      root.dataset.take = mix;
      mixes.forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.mix === mix)));
      root.querySelectorAll('[data-text]').forEach(el=>{el.setAttribute('aria-hidden',String(el.dataset.text !== mix));});
      if (project) {
        document.body.dataset.take = mix;
        for (const row of document.querySelectorAll('.cue-text')) {
          row.textContent = mix === 'before' ? row.dataset.dry : row.dataset.wet;
        }
      }
      draw();
      progress();
    }
    function applySeek() {
      if (pending === null || audio.readyState < 1) return;
      const target = pending;
      pending = null;
      if (Math.abs(audio.currentTime-target) > .006) audio.currentTime = target;
    }
    function setPosition(at) {
      position = Math.max(0,Math.min(duration,at));
      pending = position;
      applySeek();
      progress();
    }
    function stop(remember = true) {
      run++;
      requested = false;
      cancelAnimationFrame(raf);
      raf = 0;
      audio.pause();
      if (active === controller) active = null;
      state(false);
      progress();
      if (remember) saveChoice(true);
    }
    function fail(stamp) {
      if (stamp !== run) return;
      stop(false);
      error.textContent='This clip could not play. Try again or open the audio file.';
      const open = document.createElement('a');
      open.setAttribute('href',audio.getAttribute('src'));
      open.textContent='Open '+title+' audio';
      error.append(' ',open);
    }
    function start() {
      if (active && active !== controller) active.stop();
      active = controller;
      error.replaceChildren();
      if (position >= duration-.01 || audio.ended) setPosition(0);
      requested = true;
      saveChoice(true);
      const stamp = ++run;
      if (audio.error) audio.load();
      applySeek();
      const promise = audio.play();
      if (promise) promise.catch(()=>fail(stamp));
    }
    const controller = {stop};
    for (const file of files) {
      file.addEventListener('loadedmetadata',()=>{ if (file===audio) applySeek(); });
      file.addEventListener('playing',()=>{
        if (file !== audio || !requested) { file.pause(); return; }
        state(true);
        if (!raf) tick();
      });
      file.addEventListener('pause',()=>{
        if (file !== audio || !file.paused || file.ended || !requested) return;
        stop();
      });
      file.addEventListener('ended',()=>{
        if (file !== audio || !file.ended) return;
        position=duration;
        stop();
      });
      const update = () => {
        if (file!==audio || pending!==null || audio.seeking || file.ended) return;
        position = file.currentTime;
        progress();
      };
      file.addEventListener('seeked',update);
      file.addEventListener('timeupdate',update);
      file.addEventListener('error',()=>{ if(file===audio && requested) fail(run); });
    }

    play.addEventListener('click',()=>requested ? stop() : start());
    slider.addEventListener('input',()=>{setPosition(+slider.value);saveChoice(true);});
    slider.addEventListener('keydown',event=>{
      const step = event.shiftKey ? 2 : .5;
      const amount = {ArrowRight:step,ArrowUp:step,ArrowLeft:-step,ArrowDown:-step}[event.key];
      if (amount == null) return;
      event.preventDefault();
      setPosition(position+amount);
      saveChoice(true);
    });
    for (const button of mixes) button.addEventListener('click',()=>{
      if (mix === button.dataset.mix) return;
      const resume = requested;
      const former = audio;
      // Read the outgoing playhead once. When the other file is still loading,
      // metadata applies the same target, even on a quick reversal.
      if (resume && !former.seeking && pending === null) position = former.currentTime;
      run++;
      mix = button.dataset.mix;
      audio = files[mix === 'before' ? 1 : 0];
      former.pause();
      cancelAnimationFrame(raf);
      raf = 0;
      setPosition(position);
      error.replaceChildren();
      select();
      state(resume);
      saveChoice(true);
      if (resume) start();
    });
    for (const cue of cues) cue.addEventListener('click',()=>{
      if (cue.getAttribute('aria-current') && requested) {stop();return;}
      setPosition(+cue.dataset.cue);
      if (!requested) start();
      else {state(true);saveChoice(true);}
    });
    // Keep the pointer preview separate from the actual listening position.
    if (!root.hasAttribute('data-part')) {
      const tip = document.createElement('span');
      tip.setAttribute('aria-hidden','true');
      tip.className='seek-tip';
      seek.append(tip);
      seek.addEventListener('pointermove',e=>{
        if (e.pointerType!=='mouse') return;
        const box = seek.getBoundingClientRect();
        const x = Math.max(0,Math.min(1,(e.clientX-box.left)/box.width));
        tip.textContent = app.time(duration*x);
        seek.style.setProperty('--point',(100*x)+'%');
        seek.classList.add('previewing');
      });
      seek.addEventListener('pointerleave',()=>seek.classList.remove('previewing'));
      slider.addEventListener('focus',()=>{tip.textContent=app.time(position);});
    }
    document.addEventListener('visibilitychange',()=>{
      if (!document.hidden && requested && !raf) tick();
    });
    reduced.addEventListener('change',()=>{ if (requested && !raf) tick(); });
    for(const file of files) file.controls = false;
    for(const cue of cues) cue.disabled = false;
    controls.hidden = false;
    if (menu) menu.hidden = false;
    new ResizeObserver(draw).observe(seek);
    select();
    applySeek();
    state(false);
    if (project) window.addEventListener('pageshow',event=>{if (event.persisted) saveChoice(true);});
  }

  document.querySelectorAll('.player').forEach(mount);
  window.addEventListener('pagehide',()=>active?.stop());
})();
