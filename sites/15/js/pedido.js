(() => {
  'use strict';
  const app = window.Suelo;
  const { get, count, total, price, product, appLimit, allergyLine } = app;
  const plus = '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M12 4v16M4 12h16"/></svg>';
  const minus = '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12h16"/></svg>';

  function stepper(id) {
    const name = product(id).name.toLowerCase();
    return '<div class="qty" data-qty="' + id + '" role="group" aria-label="Cantidad de ' + name + '">' +
      '<button class="minus" type="button" aria-label="Quitar una unidad de ' + name + '">' + minus + '</button>' +
      '<span class="number"></span>' +
      '<button class="plus" type="button" aria-label="Añadir ' + name + '"><span class="verb">Añadir</span>' + plus + '</button></div>';
  }
  function refreshSteppers() {
    for (const group of document.querySelectorAll('[data-qty]')) {
      const qty = get().items[group.dataset.qty] || 0;
      const remove = group.querySelector('.minus');
      const add = group.querySelector('.plus');
      const number = group.querySelector('.number');
      const active = document.activeElement;
      group.classList.toggle('empty', qty === 0);
      remove.hidden = number.hidden = qty === 0;
      number.textContent = qty;
      add.disabled = qty >= appLimit;
      if (!qty && active === remove) add.focus({ preventScroll: true });
      if (add.disabled && active === add) remove.focus({ preventScroll: true });
    }
  }
  function line(item, mode) {
    const canEdit = mode !== 'receipt';
    const full = mode !== 'compact';
    const block = document.createElement('div');
    block.className = 'order-line';
    block.dataset.item = item.id;
    if (full) {
      const image = document.createElement('img');
      image.className = 'line-image';
      image.src = 'assets/img/' + item.id + '.webp';
      image.alt = '';
      image.width = image.height = 100;
      block.append(image);
    }
    const info = document.createElement('div');
    info.className = 'order-info';
    info.innerHTML = '<strong>' + item.name + '</strong>' +
      '<div class="per-unit"></div>' +
      (full ? '<p class="allergy">' + allergyLine([item.id]) + '</p>' : '');
    block.append(info);
    if (canEdit) block.insertAdjacentHTML('beforeend', stepper(item.id));
    block.insertAdjacentHTML('beforeend', '<span class="money line-price"></span>');
    return block;
  }
  // Update existing rows in place so using a stepper keeps its keyboard focus.
  function renderLines(holder) {
    const { items } = get();
    const mode = holder.dataset.lines || 'compact';
    const blocks = Array.from(holder.children);
    for (const [idx, row] of blocks.entries()) {
      if (items[row.dataset.item]) continue;
      const focused = row.contains(document.activeElement);
      row.remove();
      if (focused) {
        const next = holder.children[idx] || holder.lastElementChild;
        const fallback = document.querySelector('[data-order-heading], [data-add-two]');
        const focus = next?.querySelector('.minus') || fallback;
        if (focus) focus.focus({ preventScroll: true });
      }
    }
    for (const [id, n] of Object.entries(items)) {
      const item = product(id);
      let block = holder.querySelector('[data-item="' + id + '"]');
      if (!block) {
        block = line(item, mode);
        holder.append(block);
      }
      block.querySelector('.per-unit').textContent = mode === 'receipt' ?
        n + ' × ' + price(item.price) : price(item.price) + ' / ud.';
      block.querySelector('.line-price').textContent = price(item.price * n);
    }
  }
  function updateOrder() {
    const full = !!count();
    for (const item of document.querySelectorAll('[data-empty]')) item.hidden = full;
    for (const item of document.querySelectorAll('[data-filled]')) item.hidden = !full;
    for (const amount of document.querySelectorAll('[data-total]')) amount.textContent = price(total());
    for (const list of document.querySelectorAll('[data-lines]')) renderLines(list);
    refreshSteppers();
  }
  document.addEventListener('click', event => {
    const btn = event.target.closest('[data-qty] button');
    if (!btn || btn.disabled) return;
    const id = btn.parentElement.dataset.qty;
    const units = get().items[id] || 0;
    const focusInBasket = btn === document.activeElement && btn.closest('.basket');
    app.setQuantity(id, units + (btn.classList.contains('minus') ? -1 : 1));
    if (focusInBasket && !count()) {
      const offer = document.querySelector('.feature:not([hidden]) [data-add-two]');
      (offer || document.querySelector('[data-filter][aria-pressed="true"]'))?.focus();
    }
  });
  Object.assign(app, { stepper, refreshSteppers, updateOrder });
  document.addEventListener('suelo:change', updateOrder);
  updateOrder();
})();
