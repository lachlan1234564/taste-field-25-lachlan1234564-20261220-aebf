/* The harbour follows the actual playhead, even when the visitor scrubs backwards. */
(() => {
  'use strict';
  const table = document.querySelector('.workbench');
  if (table) {
    const notes = {
      dial:'I slid a single tone up and down through a hiss of filtered noise.',
      tune:'A plucked bass and soft brushes keep time under the melody.',
      bird:'I bent three high notes into a whistle and let the last one fall.'
    };
    for (const sample of table.querySelectorAll('.player')) {
      sample.addEventListener('rp:state',event=>{
        if (event.detail.playing) {
          table.dataset.part=sample.dataset.track;
          table.querySelector('.part-note').textContent=notes[sample.dataset.track];
        }
        else if (table.dataset.part===sample.dataset.track) delete table.dataset.part;
      });
    }
  }
  const harbour = document.querySelector('.harbour');
  if (!harbour) return;
  const ship = harbour.querySelector('.moving-ship');
  const animation = matchMedia('(prefers-reduced-motion: reduce)');
  const player = harbour.querySelector('.player');
  // Load the two takes together as the visitor approaches the harbour.
  if ('IntersectionObserver' in window && !navigator.connection?.saveData) {
    const nearby = new IntersectionObserver(entries=>{
      if (!entries.some(entry=>entry.isIntersecting)) return;
      nearby.disconnect();
      for (const file of player.querySelectorAll('audio')) file.preload='auto';
    },{rootMargin:'300px 0px'});
    nearby.observe(harbour);
  }
  let current = {position:0,mix:'after'};
  function paint() {
    const {position,mix}=current;
    if (harbour.dataset.take !== mix) harbour.dataset.take=mix;
    const t=Math.min(1,position/15);
    const x=animation.matches?0:900*t*t;
    ship.setAttribute('transform','translate('+x.toFixed(2)+' 0)');
  }
  player.addEventListener('rp:time',e=>{current=e.detail;paint();});
  animation.addEventListener('change',paint);
  paint();
})();
