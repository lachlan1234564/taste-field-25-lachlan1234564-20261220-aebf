(() => {
  'use strict';
  const app = window.Suelo;
  const { pair, product, products, pairs, price } = app;
  const root = new URL('.', location.href);
  const key = 'suelo/pedido/1' + root.pathname;
  const times = Array.from({ length: 21 }, (_, index) => {
    const minutes = 480 + index * 15;
    return String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0');
  });
  const limit = 99;
  const fallback = () => ({ items: {}, option: 'clasico', time: '10:00', saved: false });
  const total = order => Object.entries(order.items).reduce((sum, [id, units]) => sum + product(id).price * units, 0);
  const count = order => Object.values(order.items).reduce((sum, units) => sum + units, 0);
  // Only known products, integer quantities and offered times enter the order.
  function normalise(value) {
    const order = fallback();
    if (!value || typeof value !== 'object') return order;
    for (const id of Object.keys(value.items || {})) {
      const n = value.items[id];
      if (product(id) && Number.isInteger(n) && n > 0 && n <= limit) order.items[id] = n;
    }
    order.option = pair(value.option).id;
    if (times.includes(value.time)) order.time = value.time;
    order.saved = value.saved === true && count(order) > 0;
    return order;
  }

  let canStore = false;
  try {
    localStorage.setItem(key + '/prueba', '1');
    localStorage.removeItem(key + '/prueba');
    canStore = true;
  } catch { /* Browsing with storage disabled still works between local links. */ }
  function read() {
    if (!canStore) return fallback();
    try { return normalise(JSON.parse(localStorage.getItem(key))); }
    catch { return fallback(); }
  }
  const here = new URL(location.href);
  const params = here.searchParams;
  let state = read();
  // A file link can carry a basket between isolated file origins. On Back or
  // Forward, a newer local edit takes priority over that link's old snapshot.
  const fromHistory = performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
  if (params.has('cesta') && (!canStore || (location.protocol === 'file:' && !fromHistory))) {
    const lines = params.get('cesta').split(',').map(entry => {
      const [id, units] = entry.split('.');
      return [id, Number(units)];
    });
    state = normalise({
      items: Object.fromEntries(lines),
      option: params.get('opcion'),
      time: params.get('hora'),
      saved: params.get('guardado') === '1'
    });
  }
  // A direct example URL prepares a draft. It never replaces a different basket.
  if (document.body.dataset.page === 'recogida' && !count(state) &&
      pairs.some(item => item.id === params.get('desayuno'))) {
    const example = pair(params.get('desayuno'));
    state = normalise({
      items: Object.fromEntries(example.items.map(id => [id, 2])),
      option: example.id,
      time: params.get('hora')
    });
  }
  function store() {
    if (!canStore) return;
    try { localStorage.setItem(key, JSON.stringify(state)); }
    catch { canStore = false; }
  }
  store();

  const carry = () => !canStore || location.protocol === 'file:';
  function linkTo(url) {
    if (!carry() || url.startsWith('#')) return url;
    const target = new URL(url, location.href);
    if (new URL('.', target).href !== root.href || !target.pathname.endsWith('.html')) return url;
    const basket = Object.entries(state.items).map(([id, qty]) => id + '.' + qty).join(',');
    target.searchParams.set('cesta', basket);
    target.searchParams.set('opcion', state.option);
    target.searchParams.set('hora', state.time);
    target.searchParams.set('guardado', state.saved ? '1' : '0');
    return target.pathname.split('/').pop() + target.search + target.hash;
  }
  function refreshLinks() {
    if (!carry()) return;
    for (const link of document.querySelectorAll('a[href]')) {
      const href = link.getAttribute('href');
      if (href && !href.startsWith('#')) link.setAttribute('href', linkTo(href));
    }
  }
  function refreshAddress() {
    if (!carry() && !params.has('desayuno') && !params.has('cesta')) return;
    try {
      const url = location.pathname.split('/').pop() || 'index.html';
      history.replaceState(history.state, '', linkTo(url + location.hash));
    } catch { /* Some browsers restrict history changes from file URLs. */ }
  }
  function notify(message) {
    const status = document.querySelector('[data-status]');
    if (!status) return;
    status.textContent = message;
  }
  function updateHeader(animate) {
    const n = count(state);
    const bag = document.querySelector('.bag-link');
    for (const slot of document.querySelectorAll('[data-count]')) slot.textContent = n;
    bag.classList.toggle('full', n > 0);
    bag.setAttribute('aria-label', 'Mi pedido, ' + n + (n === 1 ? ' producto' : ' productos'));
    if (animate) {
      bag.classList.remove('pulse');
      void bag.offsetWidth;
      bag.classList.add('pulse');
    }
  }
  function sync(type = 'refresh', message = '') {
    updateHeader(type === 'items');
    for (const field of document.querySelectorAll('select[data-time]')) field.value = state.time;
    document.dispatchEvent(new CustomEvent('suelo:change', { detail: { type } }));
    refreshLinks();
    refreshAddress();
    if (message) notify(message);
  }
  function change(patch, type, message = '') {
    state = normalise({ ...state, ...patch });
    store();
    sync(type, message);
  }
  function setQuantity(id, next) {
    if (!product(id) || !Number.isInteger(next) || next < 0 || next > limit) return;
    const items = { ...state.items };
    if (next === 0) delete items[id];
    else items[id] = next;
    const action = next ? product(id).name + ', ' + next + (next === 1 ? ' unidad.' : ' unidades.') :
      'Se ha quitado del pedido ' + product(id).name.toLowerCase() + '.';
    change({ items, saved: false }, 'items', action + ' Total ' + price(total({ items })) + '.');
  }
  function addPair(optionId) {
    const option = pair(optionId);
    const items = { ...state.items };
    for (const id of option.items) {
      if ((items[id] || 0) + 2 > limit) return false;
      items[id] = (items[id] || 0) + 2;
    }
    change({ items, saved: false, option: option.id }, 'items',
      'Se han añadido dos desayunos. Total ' + price(total({ items })) + '.');
    return true;
  }
  function setOption(option) {
    if (state.option !== option) change({ option }, 'option');
  }
  function setTime(time) {
    if (state.time !== time && times.includes(time)) {
      change({ time, saved: false }, 'time', 'Hora de recogida elegida, ' + time + '.');
    }
  }
  function setSaved(saved) {
    if (saved && (!count(state) || !times.includes(state.time))) return false;
    change({ saved }, 'saved');
    return true;
  }
  function reset() { change(fallback(), 'items', 'Tu pedido está vacío.'); }
  function bindTimes(scope) {
    for (const select of scope.querySelectorAll('select[data-time]')) {
      select.replaceChildren(...times.map(time => new Option(time, time)));
      select.value = state.time;
      select.addEventListener('change', () => {
        if (!times.includes(select.value)) select.value = state.time;
        else setTime(select.value);
      });
    }
  }

  // Wait for every new image, then exchange the whole selection in one frame.
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  async function loadPhoto(name, alt, sizes) {
    const image = new Image();
    image.alt = alt;
    image.width = 1254;
    image.height = name === 'recogida' ? 836 : 1254;
    image.sizes = sizes;
    const path = 'assets/img/' + name;
    image.srcset = path + '-sm.webp 680w, ' + path + '.webp 1254w';
    image.src = path + '.webp';
    if (image.decode) await image.decode();
    else if (!image.complete) await new Promise((resolve, reject) => { image.onload = resolve; image.onerror = reject; });
    if (!image.naturalWidth) throw new Error('Imagen no disponible');
    return image;
  }
  function showPhoto(frame, next) {
    const old = frame.querySelector('img:not(.previous)');
    frame.replaceChildren(next);
    if (!old || old.currentSrc === next.currentSrc || motion.matches) return;
    old.alt = '';
    old.setAttribute('aria-hidden', 'true');
    old.className = 'previous';
    frame.append(old);
    old.addEventListener('animationend', () => old.remove(), { once: true });
    setTimeout(() => old.remove(), 650);
  }
  function currentDuo() {
    return pairs.find(option => count(state) === 4 && option.items.every(id => state.items[id] === 2));
  }
  Object.assign(app, {
    get: () => state,
    count: () => count(state),
    total: () => total(state),
    currentDuo, setQuantity, addPair, setOption, setTime, setSaved, reset, times, appLimit: limit,
    bindTimes, notify, loadPhoto, showPhoto, linkTo, refreshLinks,
    stored: () => canStore
  });
  bindTimes(document);
  updateHeader(false);
  refreshAddress();
  refreshLinks();

  function reload() {
    if (!canStore) return;
    const next = read();
    if (JSON.stringify(next) === JSON.stringify(state)) return;
    state = next;
    sync();
  }
  window.addEventListener('storage', event => { if (event.key === key || event.key === null) reload(); });
  window.addEventListener('pageshow', event => { if (event.persisted) reload(); });
})();
