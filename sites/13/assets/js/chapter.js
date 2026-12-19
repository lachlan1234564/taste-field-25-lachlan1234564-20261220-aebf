/* Ease each print up from the baseline, then leave the text to native scrolling. */
(() => {
  const chapter = document.querySelector('[data-taste-chapter="field"]');
  const still = matchMedia('(prefers-reduced-motion: reduce), print');
  if (!chapter || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (!still.matches) {
        target.querySelector('.tc-art').animate([
          {transform:'translateY(1.8rem)'}, {transform:'translateY(0)'}
        ], {duration:780, easing:'cubic-bezier(.15,.78,.3,1)'});
      }
    }
  },{threshold:.08});
  for (const piece of chapter.children) observer.observe(piece);
})();
