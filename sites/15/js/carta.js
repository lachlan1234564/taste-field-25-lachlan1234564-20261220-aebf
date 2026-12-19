(() => {
  'use strict';
  const app = window.Suelo;
  const { allergens, sections, products, price, allergyLine, stepper, get, pair } = app;
  const list = document.querySelector('.products');
  const filters = document.querySelector('.allergen-filters');
  const toggle = document.querySelector('.allergen-toggle');
  const summary = document.querySelector('.filter-summary');
  const aside = document.querySelector('.menu-aside');
  const offer = aside.querySelector('.feature');
  const checkout = document.querySelector('.mobile-checkout');
  const compact = matchMedia('(max-width: 960px), (max-width: 60em)');
  const addTwo = offer.querySelector('[data-add-two]');
  const custom = aside.querySelector('.custom');
  const tools = document.querySelector('.catalogue-tools');
  const catalogue = document.querySelector('.catalogue');
  const categories = [...document.querySelectorAll('[data-filter]')];
  const storageKey = 'suelo/filtros/' + location.pathname;
  const readHash = () => categories.some(b => '#' + b.dataset.filter === location.hash) ?
    location.hash.slice(1) : 'todo';
  let category = readHash();
  const omit = new Set();

  const menuItem = item => '<article class="product" data-product="' + item.id + '">' +
    '<img src="assets/img/' + item.id + '.webp" width="460" height="460" alt="" loading="lazy">' +
    '<div class="description"><h3>' + item.name + '</h3><p>' + item.description + '</p>' +
    '<p class="allergy">' + allergyLine([item.id]) + '</p></div>' +
    '<span class="money">' + price(item.price) + '</span>' + stepper(item.id) + '</article>';
  list.innerHTML = Object.entries(sections).map(([id, name]) =>
    '<section class="menu-group" data-group="' + id + '" aria-labelledby="grupo-' + id + '">' +
    '<h2 class="display" id="grupo-' + id + '">' + name + '</h2>' +
    products.filter(item => item.section === id).map(menuItem).join('') + '</section>').join('');
  filters.querySelector('.allergens').innerHTML = Object.entries(allergens).map(([id, title]) =>
    '<label><input type="checkbox" value="' + id + '">' + title + '</label>').join('');

  const excluded = item => item.allergens.some(allergen => omit.has(allergen));
  function filterMenu(announce = false) {
    let found = 0;
    for (const button of categories) button.setAttribute('aria-pressed', String(button.dataset.filter === category));
    for (const group of list.querySelectorAll('[data-group]')) {
      let visible = 0;
      for (const row of group.querySelectorAll('[data-product]')) {
        const item = app.product(row.dataset.product);
        const show = (category === 'todo' || item.section === category) && !excluded(item);
        row.hidden = !show;
        if (show) visible++;
      }
      group.hidden = !visible;
      found += visible;
    }
    const badge = toggle.querySelector('[data-filter-count]');
    badge.hidden = omit.size === 0;
    badge.textContent = omit.size;
    for (const input of filters.querySelectorAll('input')) input.checked = omit.has(input.value);
    filters.querySelector('[data-clear-allergens]').hidden = !omit.size;
    document.querySelector('.no-matches').hidden = found !== 0;
    summary.hidden = !omit.size || !filters.hidden;
    summary.querySelector('p').textContent = 'Se ocultan recetas con ' +
      new Intl.ListFormat('es', { type: 'disjunction' }).format([...omit].map(id => allergens[id].toLowerCase())) + '.';
    if (announce) app.notify(found + (found === 1 ? ' producto visible.' : ' productos visibles.'));
    try { sessionStorage.setItem(storageKey, JSON.stringify([...omit])); } catch { /* optional */ }
    updateBasket();
  }
  function setCategory(id) {
    category = id;
    try { history.replaceState(history.state, '', location.pathname.split('/').pop() + location.search +
      (category === 'todo' ? '' : '#' + category)); } catch { /* local file */ }
    filterMenu(true);
    if (catalogue.getBoundingClientRect().top < 0) {
      catalogue.scrollIntoView({ behavior: 'instant', block: 'start' });
    }
  }
  for (const button of categories) button.addEventListener('click', () => setCategory(button.dataset.filter));
  toggle.addEventListener('click', () => {
    const wasAbove = !filters.hidden && filters.getBoundingClientRect().top < tools.getBoundingClientRect().bottom - 5;
    filters.hidden = !filters.hidden && !wasAbove;
    toggle.setAttribute('aria-expanded', String(!filters.hidden));
    filterMenu();
    if (filters.hidden) return;
    const panel = filters.getBoundingClientRect();
    if (panel.top < tools.getBoundingClientRect().bottom - 1 || panel.bottom > innerHeight) {
      catalogue.scrollIntoView({ behavior: 'instant', block: 'start' });
    }
  });
  filters.addEventListener('change', event => {
    if (event.target.checked) omit.add(event.target.value);
    else omit.delete(event.target.value);
    filterMenu(true);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || filters.hidden) return;
    filters.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.focus();
    filterMenu();
  });
  document.querySelectorAll('[data-clear-allergens]').forEach(button => button.addEventListener('click', () => {
    omit.clear();
    toggle.focus({ preventScroll: true });
    filterMenu(true);
  }));
  document.querySelector('[data-reset-filters]').addEventListener('click', () => {
    omit.clear();
    setCategory('todo');
    categories[0].focus();
  });
  window.addEventListener('hashchange', () => { category = readHash(); filterMenu(true); });

  function updateBasket() {
    const full = app.count() > 0;
    const choice = pair(get().option);
    const suggestion = app.pairs.find(item => item.id === choice.id &&
      !item.items.some(id => excluded(app.product(id)))) ||
      app.pairs.find(item => !item.items.some(id => excluded(app.product(id))));
    aside.querySelector('[data-checkout]').textContent = get().saved ? 'Ver pedido guardado' : 'Elegir recogida';
    checkout.hidden = !full;
    document.body.classList.toggle('with-order', full);
    // On small screens keep the feature above the list. Hiding it on the first
    // tap would move the stepper under the visitor's finger by a whole row.
    aside.hidden = compact.matches && !suggestion;
    custom.hidden = !!suggestion || full || compact.matches;
    offer.hidden = !suggestion || (full && !compact.matches);
    if (!suggestion || offer.hidden) return;
    if (offer.dataset.option !== suggestion.id) {
      offer.dataset.option = suggestion.id;
      const image = offer.querySelector('img');
      const standard = suggestion.id === 'clasico';
      image.src = 'assets/img/' + (standard ? 'recogida' : suggestion.photo) + '-sm.webp';
      image.alt = standard ? 'Dos cafés y una bolsa con dos croissants.' : suggestion.alt;
      offer.querySelector('p').textContent = suggestion.double + '.';
      offer.querySelector('.allergy').textContent = allergyLine(suggestion.items);
    }
    const included = suggestion.items.every(id => (get().items[id] || 0) >= 2);
    const atLimit = suggestion.items.some(id => (get().items[id] || 0) > app.appLimit - 2);
    addTwo.dataset.review = String(included || atLimit);
    addTwo.textContent = included || atLimit ? 'Ver mi pedido · ' + price(app.total()) :
      'Añadir para dos · ' + price(2 * app.cost(suggestion));
  }
  addTwo.addEventListener('click', () => {
    if (addTwo.dataset.review === 'true') {
      location.assign(app.linkTo('recogida.html'));
      return;
    }
    if (!app.addPair(offer.dataset.option)) return;
    if (!compact.matches) aside.querySelector('[data-checkout]').focus({ preventScroll: true });
  });
  compact.addEventListener('change', updateBasket);
  document.addEventListener('suelo:change', updateBasket);
  try {
    const stored = JSON.parse(sessionStorage.getItem(storageKey));
    if (Array.isArray(stored)) stored.filter(key => Object.hasOwn(allergens, key)).forEach(key => omit.add(key));
  } catch { /* Show the entire menu if storage is unavailable. */ }
  document.querySelector('.catalogue-tools').hidden = false;
  app.refreshSteppers();
  filterMenu();
})();
