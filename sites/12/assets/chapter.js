// A short, reversible variation on the Salon field. Native scrolling, no focus changes.
(() => {
  const wall = document.querySelector('[data-taste-chapter="field"]');
  const motion = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), print');
  if (!wall || !('IntersectionObserver' in window)) return;
  const pictures = wall.querySelectorAll('.tc-art img');
  const curve = t => {
    const part = Math.min(1,Math.max(0,t));
    return part * part * (3 - 2 * part);
  };
  let inView = false;
  let scheduled = 0;
  function draw() {
    scheduled = 0;
    if (!inView || motion.matches) return;
    const box = wall.getBoundingClientRect();
    const vh = window.innerHeight;
    const art = pictures[0].parentElement.getBoundingClientRect();
    const desktop = matchMedia('(width > 760px) and (width > 47.5em)').matches;
    const opening = desktop ? curve((art.top / vh - .26) / .64) : curve(box.top / vh);
    const closing = desktop ? curve(-art.top / art.height) : curve(1 - box.bottom / vh);
    wall.style.setProperty('--lead', opening);
    wall.style.setProperty('--close', closing);
    wall.toggleAttribute('data-out', closing > 0);
  }
  function request() {
    if (!scheduled && inView && !motion.matches) scheduled = requestAnimationFrame(draw);
  }
  function clear() {
    wall.style.removeProperty('--lead');
    wall.style.removeProperty('--close');
    wall.removeAttribute('data-out');
    request();
  }
  new IntersectionObserver(entries => {
    inView = entries.at(-1).isIntersecting;
    request();
  }, {rootMargin:'10% 0px'}).observe(wall);
  for (const photo of pictures) photo.addEventListener('load', request);
  motion.addEventListener('change', clear);
  window.addEventListener('resize', request);
  document.addEventListener('scroll', request, {passive: true});
})();
