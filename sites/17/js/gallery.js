(() => {
  const root = document.querySelector('[data-gallery]');
  const frame = root.querySelector('[data-slides]');
  const slides = Array.from(frame.querySelectorAll('.slide'));
  const captions = Array.from(root.querySelectorAll('[data-caption]'));
  const controls = root.querySelector('.paging');
  const symbol = root.querySelector('[data-gallery-symbol] use');
  const open = root.querySelector('[data-gallery-link]');
  const count = root.querySelector('[data-counter]');
  const message = root.querySelector('.load-error');
  let current = 0;
  let requested = 0;
  let revision = 0;
  let wipe;

  async function select(index, direction = 1, animate = true) {
    requested = (index + slides.length) % slides.length;
    const intent = ++revision;
    message.textContent = '';
    root.removeAttribute('aria-busy');
    if (requested === current) return;
    const next = slides[requested];
    const old = slides[current];
    root.setAttribute('aria-busy', 'true');
    try {
      await Pilot.ready(next.querySelector('img'));
    } catch {
      if (revision === intent) {
        message.textContent = 'That image could not load. Try again or use the Projects menu.';
        requested = current;
        root.removeAttribute('aria-busy');
      }
      return;
    }
    if (revision !== intent) return;
    if (wipe) wipe.cancel();
    const focused = document.activeElement === old;
    const focusedTitle = captions[current].contains(document.activeElement);
    old.inert = true;
    old.style.zIndex = '0';
    next.hidden = false;
    next.inert = false;
    next.style.zIndex = '1';
    captions[current].hidden = true;
    captions[requested].hidden = false;
    const name = captions[requested].querySelector('a');
    const project = next.dataset.project;
    root.dataset.showing = project;
    open.href = next.href;
    open.setAttribute('aria-label', 'Explore ' + name.textContent.trim());
    symbol.setAttribute('href', project === 'eastbank' ? '#ph-train' : '#ph-museum');
    count.textContent = String(requested + 1);
    current = requested;
    Pilot.remember('gallery', current);
    root.removeAttribute('aria-busy');
    if (focused) next.focus({preventScroll: true});
    if (focusedTitle) name.focus({preventScroll: true});

    if (animate && !Pilot.reduced.matches && next.animate) {
      const enter = direction > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)';
      wipe = next.animate([{ clipPath: enter }, { clipPath: 'inset(0 0 0 0)' }], {
        duration: 440, easing: 'cubic-bezier(.22,.65,.24,1)'
      });
      wipe.onfinish = () => {
        if (old !== slides[current]) old.hidden = true;
        wipe = undefined;
      };
    } else {
      old.hidden = true;
    }
  }
  function move(step) { select(requested + step, step); }
  controls.hidden = false;
  controls.addEventListener('click', event => {
    const control = event.target.closest('[data-shift]');
    if (control) move(Number(control.dataset.shift));
  });
  root.addEventListener('keydown', event => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      move(event.key === 'ArrowRight' ? 1 : -1);
    }
  });
  let origin;
  let lastSwipe = -Infinity;
  frame.addEventListener('touchstart', event => {
    origin = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  frame.addEventListener('touchcancel', () => { origin = null; });
  frame.addEventListener('touchend', event => {
    if (!origin || event.touches.length) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - origin.clientX;
    const dy = touch.clientY - origin.clientY;
    origin = null;
    if (Math.abs(dx) <= Math.max(46, 1.5 * Math.abs(dy))) return;
    lastSwipe = performance.now();
    move(dx > 0 ? -1 : 1);
  }, { passive: true });
  frame.addEventListener('click', event => {
    if (event.detail && performance.now() - lastSwipe < 350) event.preventDefault();
  }, true);
  if (history.state?.gallery === 1) select(1, 1, false);
})();
