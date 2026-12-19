'use strict';
(() => {
  const spread = document.querySelector('[data-taste-chapter="prints"]');
  const sheets = [...spread.querySelectorAll('.tc-art img')];
  const copy = [...spread.querySelectorAll('.tc-copy')];
  if (!('IntersectionObserver' in window) || sheets.length !== 2) return;
  const usable = matchMedia('screen and (width > 47.5em) and (min-height:535px) and (prefers-reduced-motion:no-preference) and (forced-colors:none)');
  let active = false;
  let decoded = false;
  let frame;
  const center = el => {
    const r = el.getBoundingClientRect();
    return r.y + r.height / 2;
  };
  function draw() {
    frame = undefined;
    if (!active || !decoded || !spread.hasAttribute('data-tc-run')) return;
    const [a,b] = copy.map(center);
    const t = (innerHeight / 2 - a) / Math.max(1,b-a);
    const amount = Math.max(0, Math.min(1,(t-.22)/.56));
    const ease = amount * amount * (3-2*amount);
    spread.style.setProperty('--turn', (ease*100).toFixed(2) + '%');
  }
  function queue() {
    if (!frame && active && usable.matches) frame = requestAnimationFrame(draw);
  }
  function layout() {
    spread.toggleAttribute('data-tc-run', usable.matches);
    queue();
  }
  const observer = new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting;
    if (!active) return;
    if (decoded) return queue();
    sheets.forEach(image=>image.loading='eager');
    Promise.all(sheets.map(image=>image.decode())).then(() => {
      decoded = true;
      queue();
    },() => {
      spread.removeAttribute('data-tc-run');
      usable.removeEventListener('change',layout);
      observer.disconnect();
    });
  }, {rootMargin:'90% 0px'});
  observer.observe(spread);
  usable.addEventListener('change',layout);
  window.addEventListener('resize',queue);
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('pageshow',queue);
  layout();
})();
