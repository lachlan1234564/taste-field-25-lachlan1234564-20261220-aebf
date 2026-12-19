(() => {
  'use strict';
  const find = (sel, el=document) => el.querySelector(sel);
  const inputs = [...document.querySelectorAll('[data-play]')];
  const {order, shows} = JSON.parse(find('#festival-data').textContent);
  const songs = order.map(id=>shows.find(s=>s.id===id));
  const bar = find('#player');
  const audio = find('audio',bar);
  const seek = find('input[type=range]',bar);
  const playPause = find('[data-player-toggle]');
  const art = find('[data-player-art]');
  const artist = find('[data-player-artist]');
  const track = find('[data-player-title]');
  const storageKey = 'needlework-player:' + location.pathname.replace(/[^/]+$/, '');
  let current = -1, trigger = null;
  const clock = secs => Math.floor(secs/60) + ':' + String(Math.floor(secs%60)).padStart(2,'0');
  function barSize() {
    document.documentElement.style.setProperty('--player-height', (bar.hidden ? 0 : bar.offsetHeight) + 'px');
  }
  new ResizeObserver(barSize).observe(bar);
  function updateTime() {
    const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
    const pos = audio.currentTime || 0;
    const percent = duration > 0 ? pos*100/duration : 0;
    seek.value = percent;
    seek.disabled = !duration;
    seek.setAttribute('aria-valuetext',clock(pos)+' of '+clock(duration));
    seek.style.setProperty('--amount',percent+'%');
    find('[data-time]').textContent = clock(pos);
    find('[data-duration]').textContent = clock(duration);
  }
  function updateTransport() {
    const playing = !bar.hidden && !audio.paused && !audio.ended;
    document.body.classList.toggle('is-playing',playing);
    playPause.classList.toggle('playing-now',playing);
    playPause.setAttribute('aria-label', playing ? 'Pause' : (audio.ended ? 'Replay' : 'Play'));
    inputs.forEach(b=>{
      const idx = order.indexOf(b.dataset.play);
      const on = current===idx && playing;
      const s = songs[idx];
      b.classList.toggle('playing-now',on);
      b.setAttribute('aria-label',(on?'Pause ':'Play ') + 'preview, ' + s.track + ' by ' + s.name);
      const label = find('span',b);
      if (b.classList.contains('preview')) label.textContent = on ? 'Pause preview' : 'Play preview';
    });
  }
  function play() {
    const request = current;
    audio.play().catch(err=>{
      if (current !== request || err.name === 'AbortError' || bar.hidden) return;
      if (err.name === 'NotAllowedError') {
        find('[data-status]').textContent = 'Press Play to resume the preview.';
      } else {
        track.textContent = 'Preview unavailable';
        find('[data-status]').textContent = 'This preview could not play. Try another track.';
      }
      updateTransport();
    });
  }
  function choose(idx, start=true, seconds=0) {
    current = (idx + songs.length)%songs.length;
    const s = songs[current];
    artist.textContent = s.name;
    artist.href = s.id + '.html' + (new URL(location.href).searchParams.has('sets') ? location.search : '');
    track.textContent = s.track;
    const replacement = new Image();
    replacement.src = 'assets/images/'+s.id+'.jpg';
    replacement.decode().then(()=>{
      if(songs[current]===s) art.src = replacement.src;
    }).catch(()=>{});
    bar.hidden = false;
    barSize();
    audio.src = 'assets/audio/' + s.id + '.mp3';
    audio.preload = 'metadata';
    if (seconds > 0) audio.currentTime = seconds;
    updateTime();
    if (start) play();
    updateTransport();
  }
  function toggle() {
    if (audio.paused) play();
    else audio.pause();
  }
  inputs.forEach(b=>b.addEventListener('click',()=>{
    trigger = b;
    const n = order.indexOf(b.dataset.play);
    if (current===n) toggle();
    else choose(n);
  }));
  playPause.addEventListener('click',toggle);
  find('[data-player-next]').addEventListener('click',()=>choose(current+1));
  find('[data-player-prev]').addEventListener('click',()=>choose(current-1));
  seek.addEventListener('input',()=>{
    if (Number.isFinite(audio.duration)) audio.currentTime = audio.duration*Number(seek.value)/100;
    updateTime();
  });
  ['timeupdate','durationchange','loadedmetadata'].forEach(evt=>audio.addEventListener(evt,updateTime));
  ['playing','play','pause','ended'].forEach(evt=>audio.addEventListener(evt,updateTransport));
  audio.addEventListener('playing',()=>{
    track.textContent = songs[current].track;
    find('[data-status]').textContent = 'Playing '+track.textContent+' by '+artist.textContent;
  });
  function close(restoreFocus) {
    bar.hidden = true;
    current = -1;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    updateTransport();
    barSize();
    if(restoreFocus) (trigger || find('[data-my-link]')).focus({preventScroll:true});
    try { sessionStorage.removeItem(storageKey); } catch {}
  }
  find('[data-player-close]').addEventListener('click',()=>close(true));
  bar.addEventListener('keydown',e=>{if(e.key==='Escape') close(true);});

  // Retain only the current cue and position for the tab. Sound always
  // requires a visitor gesture on a newly loaded document.
  window.addEventListener('pagehide',()=>{
    try {
      if (current>=0 && !audio.ended) sessionStorage.setItem(storageKey, JSON.stringify([current,audio.currentTime]));
      else sessionStorage.removeItem(storageKey);
    } catch {}
    audio.pause();
  });
  window.addEventListener('pageshow',()=>{
    try {
      const resume = JSON.parse(sessionStorage.getItem(storageKey) || 'null');
      if (!resume) {
        if(!bar.hidden) close(false);
        return;
      }
      const [idx, pos] = resume;
      if (Number.isInteger(idx) && songs[idx] && Number.isFinite(pos)) choose(idx,false,pos);
    } catch {}
  });
})();
