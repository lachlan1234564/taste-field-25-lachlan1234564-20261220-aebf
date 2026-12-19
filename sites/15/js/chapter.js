// Small perspective change as the bakery photos enter the viewport.
(() => {
  const chapter = document.querySelector('[data-taste-chapter="arc"]');
  if (!chapter || !('IntersectionObserver' in window)) return;
  const stills = chapter.querySelectorAll('.tc-art img');
  const enabled = matchMedia('(min-width: 761px) and (prefers-reduced-motion: no-preference)');
  let frame;
  function draw() {
    frame = null;
    const top = chapter.getBoundingClientRect().top;
    const progress = Math.min(1, Math.max(0, (top - innerHeight * .07) / innerHeight));
    for (let index = 0; index < stills.length; index++) {
      const direction = index ? -1 : 1;
      const amount = enabled.matches ? progress * direction : 0;
      stills[index].style.setProperty('--turn', (amount * 5).toFixed(2) + 'deg');
      stills[index].style.setProperty('--shift', (amount * 14).toFixed(2) + 'px');
    }
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(draw); }
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      schedule();
      window.addEventListener('scroll', schedule, { passive: true });
    } else window.removeEventListener('scroll', schedule);
  }, { rootMargin: '100px' });
  enabled.addEventListener('change', schedule);
  observer.observe(chapter);
})();
