// Gentle counter-movement within the image crop. The document always scrolls natively.
(() => {
  const art = [...document.querySelectorAll('[data-taste-chapter="drift"] .tc-art')];
  const motion = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 500px)');
  const visible = new Set();
  if (!art.length || !window.IntersectionObserver) return;
  let frame;
  function paint() {
    frame = null;
    if (!motion.matches) return;
    for (const item of visible) {
      const {top, height} = item.getBoundingClientRect();
      const t = Math.min(1, Math.max(0, (innerHeight - top) / (innerHeight + height)));
      const direction = art.indexOf(item) % 2 ? 1 : -1;
      item.style.setProperty('--tc-y', direction * (2.7 - t * 5.4) + '%');
    }
  }
  function schedule() {
    if (!frame && visible.size && motion.matches) frame = requestAnimationFrame(paint);
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    }
    schedule();
  }, { rootMargin: '15% 0px' });
  art.forEach(image => observer.observe(image));
  window.addEventListener('scroll', schedule, {passive: true});
  window.addEventListener('resize', schedule);
  motion.addEventListener('change', () => {
    art.forEach(item => item.style.removeProperty('--tc-y'));
    schedule();
  });
})();
