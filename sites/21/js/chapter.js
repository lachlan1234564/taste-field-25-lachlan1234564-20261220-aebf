// A short drift follows the branches down to the dish. Preserve native scrolling.
(() => {
  const chapter = document.querySelector('[data-taste-chapter="drift"]');
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  if (!chapter || !("IntersectionObserver" in window)) return;
  const art = [...chapter.querySelectorAll(".tc-art")];
  let visible = false, frame;
  function draw() {
    frame = null;
    art.forEach((picture,i) => {
      const {top, height} = picture.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, (innerHeight - top) / (innerHeight + height)));
      const value = reduced.matches ? 0 : (i ? 1 : -1) * (progress - .5) * 5;
      picture.style.setProperty("--tc-y", value.toFixed(3) + "%");
    });
  }
  function request() {
    if (visible && !reduced.matches && !frame) frame = requestAnimationFrame(draw);
  }
  const observer = new IntersectionObserver(([item])=>{ visible = item.isIntersecting; request(); }, {rootMargin:"60% 0px"});
  observer.observe(chapter);
  window.addEventListener("scroll", request, {passive:true});
  window.addEventListener("resize", request, {passive:true});
  reduced.addEventListener?.("change",draw);
})();
