(() => {
  'use strict';
  const app = window.Suelo;
  const { pairs, cost, price, get } = app;
  const gallery = document.querySelector('.gallery');
  const main = gallery.querySelector('.principal');
  const peek = gallery.querySelector('[data-peek]');
  const caption = gallery.querySelector('.current-caption');
  const error = document.querySelector('.gallery-error');
  const current = gallery.querySelector('[data-position]');
  const large = main.querySelector('.swap-frame');
  const small = peek.querySelector('.swap-frame');
  const sizes = large.firstElementChild.sizes;
  const indexOfSelection = () => pairs.findIndex(option => option.id === get().option);
  const wrap = index => (index + pairs.length) % pairs.length;
  const label = option => '<span>' + option.title + ' · <b class="money">' + price(cost(option)) + '</b></span>';
  let visible = 0;
  let requested = 0;
  let token = 0;

  async function show(index) {
    requested = wrap(index);
    const key = ++token;
    const option = pairs[requested];
    const nextOption = pairs[wrap(requested + 1)];
    error.hidden = true;
    if (visible === requested) return;
    try {
      const [full, preview] = await Promise.all([
        app.loadPhoto(option.photo, option.alt, sizes),
        app.loadPhoto(nextOption.photo, nextOption.alt, '25vw')
      ]);
      if (key !== token) return;
      app.showPhoto(large, full);
      app.showPhoto(small, preview);
      visible = requested;
      caption.innerHTML = label(option);
      main.setAttribute('aria-label', 'Preparar ' + option.title.toLowerCase() + ' para dos');
      peek.setAttribute('aria-label', 'Ver ' + nextOption.title + ' · ' + price(cost(nextOption)));
      peek.querySelector('.peek-caption').innerHTML = label(nextOption);
      current.textContent = String(visible + 1);
      app.setOption(option.id);
    } catch {
      if (key !== token) return;
      requested = visible;
      error.hidden = false;
    }
  }
  gallery.querySelector('.slide-controls').hidden = false;
  peek.disabled = false;
  gallery.querySelector('[data-prev]').addEventListener('click', () => show(requested - 1));
  for (const target of [gallery.querySelector('[data-next]'), peek]) {
    target.addEventListener('click', () => show(requested + 1));
  }
  gallery.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    show(requested + (event.key === 'ArrowLeft' ? -1 : 1));
  });
  let touch, lastSwipe = 0;
  main.addEventListener('touchstart', event => {
    touch = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  main.addEventListener('touchend', event => {
    if (!touch || !event.changedTouches.length) return;
    const dx = event.changedTouches[0].clientX - touch.clientX;
    const dy = event.changedTouches[0].clientY - touch.clientY;
    touch = null;
    if (Math.abs(dx) < 44 || Math.abs(dx) < 1.5 * Math.abs(dy)) return;
    lastSwipe = performance.now();
    show(requested + (dx > 0 ? -1 : 1));
  }, { passive: true });
  main.addEventListener('touchcancel', () => { touch = null; });
  main.addEventListener('click', event => {
    if (lastSwipe && performance.now() - lastSwipe < 420) event.preventDefault();
  });

  const plan = document.querySelector('.plan-order');
  const go = document.querySelector('[data-plan-link]');
  function update() {
    const n = app.count();
    plan.hidden = !n;
    go.textContent = n ? 'Ver mi pedido' : 'Preparar mi pedido';
    plan.textContent = n ? n + (n === 1 ? ' producto' : ' productos') + ' · ' + app.price(app.total()) : '';
    if (requested !== indexOfSelection()) show(indexOfSelection());
  }
  document.addEventListener('suelo:change', update);
  update();
})();
