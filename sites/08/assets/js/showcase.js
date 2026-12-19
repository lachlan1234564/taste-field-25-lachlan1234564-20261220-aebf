'use strict';
// Enhance the ordinary project links. The current print stays in place until its
// replacement has decoded, even when another selection interrupts the first.
(() => {
  const root = document.querySelector('[data-showcase]');
  const title = root.querySelector('[data-title]');
  const meta = root.querySelector('[data-meta]');
  const counter = root.querySelector('[data-count]');
  const work = root.querySelector('[data-work]');
  const notice = root.querySelector('.image-status');
  const picks = [...root.querySelectorAll('.pick')];
  const enquiries = document.querySelectorAll('a[href="studio.html#anfrage"]');
  const studioLinks = document.querySelectorAll('a[href="studio.html"]');
  const drawings = document.querySelectorAll('[data-elevation]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let request = 0;
  let shown = 0;
  let wanted = 0;
  let slide = null;
  let swipe = null;
  let suppressClick = false;

  const wrap = n => (n + picks.length) % picks.length;
  function selectReference(id) {
    enquiries.forEach(link => link.setAttribute('href', 'studio.html?bezug=' + id + '#anfrage'));
    studioLinks.forEach(link => link.setAttribute('href', 'studio.html?bezug=' + id));
    drawings.forEach(drawing => drawing.hidden = drawing.dataset.elevation !== id);
    try { history.replaceState({...history.state, project:id}, ''); } catch {}
  }
  const finish = () => {
    slide?.cancel();
    slide = null;
    work.querySelector('.previous')?.remove();
  };
  async function show(index, direction = 1, animate = true) {
    const order = ++request;
    wanted = wrap(index);
    work.removeAttribute('aria-busy');
    notice.textContent = '';
    if (wanted === shown) return selectReference(picks[shown].dataset.id);
    const item = picks[wanted];
    const picture = document.importNode(item.querySelector('template').content.firstElementChild,true);
    const img = picture.querySelector('img');
    img.loading = 'eager';
    img.fetchPriority = 'high';
    work.setAttribute('aria-busy', 'true');
    try {
      await img.decode();
    } catch {
      if (order === request) {
        wanted = shown;
        work.removeAttribute('aria-busy');
        notice.textContent = 'Das Bild konnte nicht geladen werden. Bitte wählen Sie das Projekt erneut.';
      }
      return;
    }
    if (order !== request) return;

    finish();
    const old = work.firstElementChild;
    old.classList.add('previous');
    old.setAttribute('aria-hidden','true');
    work.prepend(picture);
    work.removeAttribute('aria-busy');
    const {name, id} = item.dataset;
    title.href = work.href = item.getAttribute('href');
    title.firstElementChild.textContent = name;
    work.setAttribute('aria-label','Projekt ansehen, ' + name);
    meta.textContent = item.dataset.meta;
    picks[shown].removeAttribute('aria-current');
    item.setAttribute('aria-current','true');
    shown = wanted;
    counter.textContent = String(shown + 1).padStart(2, '0');

    // Store only the public project key in this history entry.
    selectReference(id);
    if (!animate || reduced.matches || !old.animate) return old.remove();
    const clipPath = direction > 0 ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)';
    slide = old.animate([{clipPath:'inset(0 0 0 0)'},{clipPath}],{
      duration: 530, easing: 'cubic-bezier(.66,0,.17,1)', fill:'forwards',
    });
    slide.oncancel = slide.onfinish = () => old.remove();
  }
  const step = n => show(wanted + n, n);
  for (const control of root.querySelectorAll('[data-step]')) {
    control.hidden = false;
    control.addEventListener('click', () => step(Number(control.dataset.step)));
  }
  picks.forEach((link,i) => {
    link.setAttribute('role', 'button');
    link.setAttribute('aria-label',link.dataset.name+' anzeigen');
    link.addEventListener('click',event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      show(i, i < shown ? -1 : 1);
    });
    link.addEventListener('keydown',event => {
      if (event.key === ' ') {
        event.preventDefault();
        link.click();
      }
    });
  });

  document.addEventListener('keydown',event => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const n = {ArrowRight:1,ArrowLeft:-1}[event.key];
    if (!n || (event.target !== document.body && !root.contains(event.target))) return;
    if (work.getBoundingClientRect().bottom < innerHeight * .25) return;
    event.preventDefault();
    step(n);
    if (event.target.matches('.pick')) picks[wanted].focus({preventScroll:true});
  });
  work.addEventListener('dragstart',e=>e.preventDefault());
  work.addEventListener('pointerdown',event => {
    suppressClick = false;
    if (!event.isPrimary || event.button !== 0) { swipe = null; return; }
    swipe = {x:event.clientX, y:event.clientY};
    work.setPointerCapture(event.pointerId);
  });
  work.addEventListener('pointercancel',() => { swipe=null; });
  work.addEventListener('pointerup',event => {
    if (!swipe) return;
    const dx = event.clientX - swipe.x;
    const dy = event.clientY - swipe.y;
    swipe = null;
    suppressClick = Math.abs(dx) > 12 || Math.abs(dy) > 12;
    if (Math.abs(dx) > 38 && Math.abs(dx) > 1.4 * Math.abs(dy)) step(dx < 0 ? 1 : -1);
  });
  work.addEventListener('click', e => {
    if (suppressClick && e.detail !== 0) e.preventDefault();
    suppressClick = false;
  });
  reduced.addEventListener('change', finish);
  window.addEventListener('pagehide',finish);
  const saved = picks.findIndex(link=>link.dataset.id === history.state?.project);
  if (saved >= 0) show(saved,1,false);
})();
