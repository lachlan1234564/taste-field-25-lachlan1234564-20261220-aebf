(() => {
  const stage = document.querySelector('.proof-stage');
  const frames = stage.querySelector('.frames');
  const steps = stage.querySelectorAll('[data-step]');
  const status = stage.querySelector('[data-caption]');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const rail = () => [...frames.children];
  let moving = false;
  let queue = 0;
  let gesture;
  let suppressClick = false;

  // Four positions let the last photograph re-enter from the far side.
  // Wait for both the incoming copy and the enlarged center image to be ready.
  async function advance(direction) {
    if (moving) {
      queue = Math.max(-2,Math.min(2,queue + direction));
      return;
    }
    moving = true;
    const items = rail();
    const incoming = items[1 + direction];
    const outgoing = items[1 - direction];
    const clone = outgoing.cloneNode(true);
    clone.dataset.frame = 2 * direction;
    clone.setAttribute('aria-hidden','true');
    const main = incoming.querySelector('img');
    const copy = clone.querySelector('img');
    main.sizes = '(max-width: 680px) 100vw, 62vw';
    try {
      await Promise.all([main.decode(),copy.decode()]);
    } catch {
      status.textContent = 'Dieses Bild konnte nicht geladen werden.';
      moving = false;
      queue = 0;
      return;
    }
    if (direction === 1) frames.append(clone);
    else frames.prepend(clone);
    void frames.offsetHeight;
    frames.classList.add('moving');
    for (const frame of rail()) {
      const next = Number(frame.dataset.frame) - direction;
      frame.dataset.frame = next;
      if (next === 0) {
        frame.setAttribute('aria-current','true');
        frame.removeAttribute('aria-hidden');
      } else {
        frame.setAttribute('aria-hidden','true');
        frame.removeAttribute('aria-current');
      }
    }
    if (!still.matches) {
      const animations = frames.getAnimations({subtree:true});
      await Promise.allSettled(animations.map(animation => animation.finished));
    }
    outgoing.remove();
    frames.classList.remove('moving');
    status.textContent = main.alt;
    moving = false;
    if (queue) {
      const step = Math.sign(queue);
      queue -= step;
      advance(step);
    }
  }
  for (const button of steps) {
    button.hidden = false;
    button.addEventListener('click', event => {
      if (suppressClick && event.detail > 0) return;
      advance(Number(button.dataset.step));
    });
  }
  stage.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    advance(event.key === 'ArrowRight' ? 1 : -1);
  });
  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) { gesture = null; return; }
    gesture = { x:event.clientX, y:event.clientY, id:event.pointerId };
    suppressClick = false;
  });
  stage.addEventListener('pointerup', event => {
    if (!gesture || event.pointerId !== gesture.id) return;
    const delta = event.clientX - gesture.x;
    if (Math.abs(delta) > 40 && Math.abs(delta) > 1.4 * Math.abs(event.clientY - gesture.y)) {
      suppressClick = true;
      advance(delta < 0 ? 1 : -1);
    }
    gesture = null;
  });
  for (const type of ['pointercancel','pointerleave']) stage.addEventListener(type, () => { gesture = null; });
})();
