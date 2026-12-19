// Expand the detail into the margins as the visitor reaches it.
(() => {
  if (!window.IntersectionObserver || !window.ResizeObserver) return;
  for (const host of document.querySelectorAll('[data-taste-scene="expand"]')) {
    const box = host.querySelector('.ts-window');
    const image = box.querySelector('img');
    const [x, y] = host.dataset.focus.split(' ').map(n => Number(n) / 100);
    let near = false;
    let ready = false;
    let frame;
    function draw() {
      frame = null;
      if (Pilot.reduced.matches || !ready || !near || innerWidth < 650) {
        box.style.removeProperty('clip-path');
        return;
      }
      const rect = box.getBoundingClientRect();
      const t = Math.max(0, Math.min(1, (innerHeight - rect.top) / Math.min(innerHeight * .65, rect.height * .83)));
      const gap = 1 - t * t * (3 - 2 * t);
      if (!gap) box.style.removeProperty('clip-path');
      else box.style.clipPath = 'inset(' + [8*y, 20*(1-x), 8*(1-y), 20*x].map(n => (n * gap).toFixed(2) + '%').join(' ') + ')';
    }
    function schedule() { if (!frame && near) frame = requestAnimationFrame(draw); }
    function loaded() { Pilot.ready(image).then(() => { ready = true; schedule(); }, () => {}); }
    image.addEventListener('load', loaded);
    if (image.complete) loaded();
    new ResizeObserver(schedule).observe(box);
    new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      if (!near) box.style.removeProperty('clip-path');
      schedule();
    }, { rootMargin: '12% 0px' }).observe(host);
    addEventListener('scroll', schedule, {passive:true});
    Pilot.reduced.addEventListener('change', schedule);
  }
})();
