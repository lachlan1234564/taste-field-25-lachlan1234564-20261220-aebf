'use strict';
(() => {
  const viewer = document.querySelector('[data-viewer]');
  if (typeof viewer?.showModal !== 'function') return;
  const images = [...viewer.querySelectorAll('img[data-index]')];
  const counter = viewer.querySelector('[data-position]');
  const status = viewer.querySelector('[data-feedback]');
  const stage = viewer.querySelector('.viewer-image');
  const total = images.length;
  let trigger;
  let requested = 0;
  let current = -1;
  let ticket = 0;

  async function display(index) {
    requested = (index + total) % total;
    const id = ++ticket;
    const target = images[requested];
    status.textContent = '';
    if (requested === current) return;
    target.loading = 'eager';
    if (target.complete && !target.naturalWidth) target.src = target.getAttribute('src');
    try {
      await target.decode();
    } catch {
      if (id !== ticket) return;
      status.textContent = 'Bild nicht verfügbar. Bitte ein anderes Bild wählen.';
      return;
    }
    if (id !== ticket || !viewer.open) return;
    for (const image of images) image.hidden = image !== target;
    current = requested;
    counter.textContent = 'Bild ' + (current + 1) + ' von ' + total;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      target.animate?.([{opacity:.75},{opacity:1}], {duration:220});
    }
  }
  document.querySelectorAll('[data-large]').forEach(link => {
    link.addEventListener('click',event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      trigger = link;
      viewer.showModal();
      display(Number(link.dataset.large));
    });
  });
  viewer.addEventListener('close',() => {
    ticket++;
    current = -1;
    counter.textContent = status.textContent = '';
    images.forEach(image => image.hidden = true);
    trigger?.focus({preventScroll:true});
  });
  viewer.querySelector('[data-close]').addEventListener('click',()=>viewer.close());
  viewer.querySelector('[data-next]').addEventListener('click',()=>display(requested+1));
  viewer.querySelector('[data-prev]').addEventListener('click',()=>display(requested-1));
  viewer.addEventListener('keydown',e=>{
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const increment = {ArrowLeft:-1, ArrowRight:1}[e.key];
    if (increment) {
      e.preventDefault();
      display(requested + increment);
    }
  });
  let start;
  stage.addEventListener('pointerdown', e => {
    start = e.isPrimary ? [e.clientX, e.clientY] : null;
  });
  stage.addEventListener('pointercancel',()=>{start = null;});
  stage.addEventListener('pointerup', e => {
    if (!start) return;
    const dx = e.clientX - start[0], dy = e.clientY - start[1];
    if (Math.abs(dx)>38 && Math.abs(dx)>1.35*Math.abs(dy)) display(requested + (dx<0 ? 1 : -1));
    start = null;
  });
})();
