// Keep the two photographs in document flow. The first recedes as the second comes closer.
(() => {
  const root = document.querySelector('[data-taste-chapter=field]');
  const motion = matchMedia('(prefers-reduced-motion: no-preference) and (min-width: 761px)');
  if (!root || !window.IntersectionObserver) return;
  const [inside, outside] = root.querySelectorAll('.tc-art');
  let near = false;
  let frame = 0;
  function paint() {
    frame = 0;
    if (!near || !motion.matches) return;
    const rect = root.getBoundingClientRect();
    const progress = Math.max(0, Math.min(1, (innerHeight * .83 - rect.top) / (rect.height + innerHeight * .15)));
    const scale = p => (1 + .13 * (1 - Math.min(1, 2 * p)) ** 2).toFixed(4);
    inside.style.setProperty('--photo-size', scale(progress));
    outside.style.setProperty('--photo-size', scale(1 - progress));
  }
  const update = () => {
    if (near && motion.matches && !frame) frame = requestAnimationFrame(paint);
  };
  const observer = new IntersectionObserver(([entry]) => { near = entry.isIntersecting; update(); });
  observer.observe(root);
  motion.addEventListener('change', update);
  window.addEventListener('resize', update, { passive: true });
  window.addEventListener('scroll', update, { passive: true });
})();
