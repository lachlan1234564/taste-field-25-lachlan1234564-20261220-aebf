(() => {
  'use strict';
  const U = window.Ufer;
  const names = Object.keys(U.photos);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const active = new WeakMap();
  const makePath = (key, w) => `assets/fotos/${key}${w === 1920 ? '.jpg' : '-' + w + '.webp'}`;
  const sources = key => [480,800,1200,1600,1920].map(w => `${makePath(key,w)} ${w}w`).join(', ');
  const current = img => names.find(key => img?.getAttribute('src') === makePath(key,1920));

  // Only paint a decoded image for the most recent request. Keep the old view on failure.
  async function swap(box, key, sizes, onLoad, onError) {
    const revision = {};
    active.set(box,revision);
    const target = box.querySelector('img:not(.ts-paint)');
    if (current(target) === key && target.complete && target.naturalWidth) {
      onLoad?.(target);
      return;
    }
    const photo = new Image();
    photo.sizes = sizes || target?.sizes || '100vw';
    photo.srcset = sources(key);
    photo.src = makePath(key,1920);
    photo.alt = U.photos[key].alt;
    photo.width = 1920;
    photo.height = 1281;
    try {
      await photo.decode();
    } catch {
      if (active.get(box) !== revision) return;
      // A local JPEG is also available if the chosen preview could not load.
      photo.removeAttribute('srcset');
      photo.src = makePath(key,1920);
      try { await photo.decode(); }
      catch {
        if (active.get(box) === revision) onError?.();
        return;
      }
    }
    if (active.get(box) !== revision) return;
    if (!target) box.append(photo);
    else {
      // Retain the element observed by the pane reveal.
      if (photo.srcset) target.srcset = photo.srcset;
      else target.removeAttribute('srcset');
      target.src = photo.getAttribute('src');
      target.alt = photo.alt;
    }
    if (!reduced.matches) {
      const next = target || photo;
      next.getAnimations().forEach(a => a.cancel());
      next.animate([{opacity:.58,transform:'scale(1.014)'},{opacity:1,transform:'none'}],
        {duration:350,easing:'cubic-bezier(.18,.72,.22,1)'});
    }
    onLoad?.(target || photo);
  }
  U.paintRoom = function(key) {
    const photo = U.rooms[key].photo;
    for (const box of document.querySelectorAll('[data-room-image],[data-stay-image]')) {
      const button = box.closest('.room-frame')?.querySelector('[data-picture]');
      const note = box.closest('.work,[data-stay-preview]');
      const clearError = () => note.querySelector('.load-error')?.remove();
      if (button) button.setAttribute('aria-busy','true');
      swap(box, photo, null, () => {
        clearError();
        if (button) {
          button.dataset.picture = photo;
          button.setAttribute('aria-label', U.photos[photo].title + ' vergrößern');
          button.removeAttribute('aria-busy');
        }
      }, () => {
        clearError();
        const msg = document.createElement('p');
        msg.className = 'load-error';
        msg.setAttribute('role','status');
        msg.textContent = `Das Foto für ${U.rooms[key].name} konnte nicht geladen werden. Das bisherige Bild bleibt sichtbar.`;
        note.append(msg);
        button?.removeAttribute('aria-busy');
      });
    }
  };

  function swipeOn(region, action) {
    let start;
    region.addEventListener('touchstart', e => {
      start = e.touches.length === 1 ? e.touches[0] : null;
    }, {passive: true});
    region.addEventListener('touchcancel', () => start = null);
    region.addEventListener('touchend', e => {
      if (!start || e.changedTouches.length !== 1) return;
      const end = e.changedTouches[0];
      const dx = end.clientX - start.clientX;
      const dy = end.clientY - start.clientY;
      start = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.65) {
        if (e.cancelable) e.preventDefault();
        action(dx > 0 ? -1 : 1);
      }
    },{passive: false});
  }
  const count = key => `${names.indexOf(key)+1} / ${names.length}`;
  function carouselKeys(root,cycle) {
    root.querySelector('[data-forward]').addEventListener('click',() => cycle(1));
    root.querySelector('[data-back]').addEventListener('click',() => cycle(-1));
    root.addEventListener('keydown', e => {
      if (e.metaKey || e.altKey || e.ctrlKey || !['ArrowLeft','ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      cycle(e.key === 'ArrowLeft' ? -1 : 1);
    });
  }
  const relative = (key, step) => names[(names.indexOf(key) + names.length + step) % names.length];
  const lead = document.querySelector('[data-gallery]');
  const mainPhoto = lead?.querySelector('[data-picture]');
  let mainWanted = mainPhoto?.dataset.picture;
  function changeLead(key) {
    mainWanted = key;
    const counter = lead.querySelector('[data-counter]');
    swap(mainPhoto, key, null, () => {
      mainPhoto.dataset.picture = key;
      mainPhoto.setAttribute('aria-label',U.photos[key].title + ' vergrößern');
      counter.textContent = count(key);
    }, () => { counter.textContent = 'Bild nicht geladen'; });
  }
  if (lead) {
    const turn = step => changeLead(relative(mainWanted,step));
    carouselKeys(lead, turn);
    swipeOn(mainPhoto,turn);
    lead.querySelector('[data-show-all]').addEventListener('click', e => openViewer(e.currentTarget,mainPhoto.dataset.picture));
  }

  const viewer = document.getElementById('bilder');
  const stage = viewer.querySelector('[data-stage]');
  const thumbs = viewer.querySelectorAll('[data-thumb]');
  const status = viewer.querySelector('.viewer-status');
  let wanted, shown, source;
  function show(key) {
    wanted = key;
    status.textContent = '';
    stage.setAttribute('aria-busy','true');
    swap(stage,key,'100vw',() => {
      stage.removeAttribute('aria-busy');
      shown = key;
      viewer.querySelector('[data-counter]').textContent = count(key);
      viewer.querySelector('[data-photo-title]').textContent = U.photos[key].title;
      for (const thumb of thumbs) thumb.setAttribute('aria-pressed',String(thumb.dataset.thumb === key));
    },() => {
      status.textContent = 'Das Foto konnte nicht geladen werden. Wählen Sie ein anderes Bild.';
      stage.removeAttribute('aria-busy');
    });
  }
  function openViewer(trigger,key) {
    source = trigger;
    shown = '';
    stage.replaceChildren();
    viewer.querySelector('[data-counter]').textContent = count(key);
    viewer.querySelector('[data-photo-title]').textContent = U.photos[key].title;
    viewer.showModal();
    show(key);
  }
  const turn = step => show(relative(wanted,step));
  carouselKeys(viewer,turn);
  swipeOn(stage,turn);
  for (const thumb of thumbs) thumb.addEventListener('click', () => show(thumb.dataset.thumb));
  for (const button of document.querySelectorAll('[data-picture]')) {
    button.addEventListener('click', () => openViewer(button,button.dataset.picture));
  }
  viewer.querySelector('[data-close]').addEventListener('click', () => viewer.close());
  viewer.addEventListener('close',() => {
    active.delete(stage);
    if (lead && lead.contains(source) && shown) changeLead(shown);
    source?.focus({preventScroll:true});
    stage.replaceChildren();
  });
})();
