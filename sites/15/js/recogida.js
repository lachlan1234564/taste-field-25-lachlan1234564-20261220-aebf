(() => {
  'use strict';
  const app = window.Suelo;
  const { get, count } = app;
  const find = selector => document.querySelector(selector);
  const heading = find('[data-order-heading]');
  const timeSelect = find('#hora');
  const dialog = find('.reset-dialog');
  const timeError = find('.time-error');
  const save = find('[data-save]');
  const compact = window.matchMedia('(max-width: 960px), (max-width: 60em)');
  const subtotal = find('.basket-total');
  function placeTotal() {
    const anchor = find(compact.matches ? '.order-actions' : '.save-area');
    anchor.before(subtotal);
  }
  compact.addEventListener('change', placeTotal);
  const logo = find('.mast .wordmark');
  let homeLink;
  window.addEventListener('beforeprint', () => {
    if (!get().saved) return;
    find('.order-actions').before(subtotal);
    // A printed receipt should never embed a link to the local installation.
    homeLink ??= logo.getAttribute('href');
    logo.removeAttribute('href');
  });
  window.addEventListener('afterprint', () => {
    if (homeLink) logo.setAttribute('href', homeLink);
    homeLink = null;
    placeTotal();
  });
  placeTotal();

  function focusTitle() {
    heading.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  function update() {
    const { saved, time } = get();
    const amount = count();
    const isDuo = !!app.currentDuo();
    const savedHere = app.stored() ? 'Pedido guardado' : 'Resumen de prueba';
    const title = saved ? savedHere : 'Para recoger';
    document.body.classList.toggle('saved', saved);
    find('.saved-mark').hidden = !saved;
    heading.textContent = title;
    document.title = title + ' · Suelo';
    find('.pickup-message').textContent = saved ?
      'Recogida de prueba a las ' + time + ' en Ruzafa. No se ha enviado ni cobrado nada.' :
      'Recogidas en Ruzafa de 08:00 a 13:00.';
    find('#order-name').textContent = isDuo ? 'Desayuno para dos' : 'Mi pedido';
    find('.order-units').textContent = amount + (amount === 1 ? ' producto' : ' productos');
    for (const selector of ['.edit-lines', '.order-actions', '.time-field', '.save-area']) find(selector).hidden = saved;
    for (const selector of ['.receipt-lines', '.time-result', '.success-area']) find(selector).hidden = !saved;
    find('[data-final-time]').textContent = time;
    save.disabled = !amount;
    if (!app.stored()) {
      save.textContent = 'Ver resumen de prueba';
      find('[data-local]').textContent = 'El almacenamiento está desactivado. Solo podrás ver el resumen en esta página. No se envía ni se cobra.';
    }
    timeError.hidden = true;
  }
  function confirm() {
    if (!count()) return;
    if (!app.times.includes(timeSelect.value)) {
      timeError.hidden = false;
      timeSelect.focus();
      return;
    }
    app.setTime(timeSelect.value);
    if (app.setSaved(true)) focusTitle();
  }
  save.addEventListener('click', confirm);
  find('[data-edit]').addEventListener('click', () => {
    app.setSaved(false);
    focusTitle();
  });
  document.querySelectorAll('[data-clear]').forEach(trigger => {
    trigger.addEventListener('click', () => {
      const fresh = get().saved;
      find('#reset-title').textContent = fresh ? '¿Empezar otro pedido?' : '¿Vaciar el pedido?';
      find('#reset-copy').textContent = fresh ?
        'Se borrará el pedido de prueba guardado en este navegador.' :
        'Se quitarán todos los productos y se restablecerá la hora de recogida.';
      find('[data-reset]').textContent = fresh ? 'Empezar otro' : 'Vaciar pedido';
      dialog.showModal();
    });
  });
  document.querySelectorAll('[data-dismiss]').forEach(target => target.addEventListener('click', () => dialog.close()));
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  find('[data-reset]').addEventListener('click', () => {
    dialog.close();
    app.reset();
    focusTitle();
  });
  document.addEventListener('suelo:duo', focusTitle);
  document.addEventListener('suelo:change', event => {
    update();
    if (!count() && event.detail.type === 'items') focusTitle();
  });
  update();
})();
