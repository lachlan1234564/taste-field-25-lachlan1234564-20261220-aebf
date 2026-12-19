(() => {
  'use strict';
  const app = window.Suelo;
  const { get, pair, pairs, cost, price, allergyLine } = app;
  const root = document.querySelector('[data-duo]');
  if (!root) return;
  const format = option => '<label class="duo-option">' +
    '<input type="radio" name="desayuno" value="' + option.id + '">' +
    '<span><strong>' + option.double + '</strong><small>' + allergyLine(option.items) + '</small></span>' +
    '<span class="money">' + price(cost(option) * 2) + '</span></label>';
  root.innerHTML = '<fieldset><legend class="sr-only">Elige un desayuno para dos</legend>' +
    pairs.map(format).join('') + '</fieldset>' +
    '<button type="button" class="ts-button add-duo">Añadir para dos</button>' +
    '<p class="duo-error" role="alert" hidden></p>';
  const photo = document.querySelector('.duo-photo');
  const button = root.querySelector('.add-duo');
  const error = root.querySelector('.duo-error');
  let previous = 'clasico';
  let task = 0;
  async function refresh() {
    const option = pair(get().option);
    const id = ++task;
    root.querySelector('input[value="' + option.id + '"]').checked = true;
    const enoughSpace = option.items.every(item => (get().items[item] || 0) <= app.appLimit - 2);
    button.disabled = !enoughSpace;
    error.hidden = enoughSpace;
    error.textContent = enoughSpace ? '' : 'Puedes añadir hasta ' + app.appLimit + ' unidades de cada producto.';
    button.innerHTML = 'Añadir para dos <span aria-hidden="true">·</span> <span class="money">' +
      price(cost(option) * 2) + '</span>';
    if (!photo || previous === option.id) return;
    const classic = option.id === 'clasico';
    const file = classic ? 'recogida' : option.photo;
    const alt = classic ? 'Dos cafés para llevar y una bolsa de Suelo con dos croissants.' : option.alt;
    try {
      const next = await app.loadPhoto(file, alt, '(max-width: 760px) 90vw, 43vw');
      if (id !== task) return;
      app.showPhoto(photo, next);
      previous = option.id;
    } catch {
      if (id !== task) return;
      error.textContent = 'No se ha podido cargar la foto. La selección aparece en el texto.';
      error.hidden = false;
    }
  }
  root.addEventListener('change', event => {
    if (event.target.name === 'desayuno') app.setOption(event.target.value);
  });
  button.addEventListener('click', () => {
    if (!app.addPair(get().option)) return;
    if (document.body.dataset.page === 'index') location.assign(app.linkTo('recogida.html'));
    else document.dispatchEvent(new CustomEvent('suelo:duo'));
  });
  document.addEventListener('suelo:change', event => {
    if (event.detail.type !== 'time') refresh();
  });
  refresh();
})();
