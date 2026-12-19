'use strict';
(() => {
  const main = document.querySelector('[data-product]');
  const oil = Oria.oils.find(item => item.id === main.dataset.product);
  const amount = main.querySelector('[data-add-total]');
  const quantity = Oria.stepper(main, value => {
    amount.textContent = Oria.euros(value * oil.price);
    Oria.remember('quantity',value);
  });
  const last = history.state?.quantity;
  if (Number.isSafeInteger(last) && last > 0) {
    quantity(last);
    amount.textContent = Oria.euros(last * oil.price);
  }
  const views = [...main.querySelectorAll('.gallery-view')];
  Oria.photographs({
    buttons: [...main.querySelectorAll('.thumbnails button')], views,
    area:main.querySelector('.gallery-stage'),
    status:main.querySelector('[data-photo-message]'),
    initial:history.state?.photo || 0,
    change(index) {
      views.forEach((view,i) => { view.hidden = i !== index; });
      Oria.remember('photo',index);
    }
  });
})();
