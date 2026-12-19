'use strict';
(() => {
  const $ = selector => document.querySelector(selector);
  const {euros,bottles} = Oria;
  const review = $('#review');
  const undo = $('.undo');
  const undoButton = undo.querySelector('button');
  let removed = null;
  let previous = null;

  function setAll(attr,value) {
    document.querySelectorAll('['+attr+']').forEach(el => { el.textContent = value; });
  }
  function clearUndo() {
    removed = null;
    undo.hidden = true;
  }
  const lines = Oria.oils.map(oil=> {
    const row = $('[data-line="'+oil.id+'"]');
    const reviewRow = $('[data-review="'+oil.id+'"]');
    const showQuantity = Oria.stepper(row, value => {
      clearUndo();
      Oria.changeItem(oil.id, value);
    });
    const removeButton = row.querySelector('[data-remove]');
    removeButton.addEventListener('click', () => {
      removed = {oil, qty:previous.items[oil.id], removeButton};
      undo.hidden = false;
      undo.querySelector('span').textContent = oil.name + ' removed.';
      Oria.changeItem(oil.id, 0);
      undoButton.focus({preventScroll:true});
      if (undo.getBoundingClientRect().top < 0) undo.scrollIntoView({block:'nearest'});
    });
    return {oil,row,reviewRow,showQuantity};
  });

  undoButton.addEventListener('click', () => {
    if (!removed) return;
    const {oil,qty,removeButton} = removed;
    clearUndo();
    Oria.changeItem(oil.id, qty);
    removeButton.focus();
  });

  Oria.watch(state => {
    const {items,subtotal,shipping,total,count} = state;
    if (removed && items[removed.oil.id]) clearUndo();
    if (!count && review.open) review.close();
    $('[data-empty]').hidden = count !== 0;
    $('.filled').hidden = count === 0;
    for (const {oil,row,reviewRow,showQuantity} of lines) {
      const qty = items[oil.id];
      row.hidden = reviewRow.hidden = !qty;
      if (!qty) continue;
      showQuantity(qty);
      const linePrice = euros(qty * oil.price);
      row.querySelector('[data-line-total]').textContent = linePrice;
      reviewRow.querySelector('[data-quantity]').textContent = qty;
      reviewRow.querySelector('[data-cost]').textContent = linePrice;
    }
    setAll('data-bottles','(' + bottles(count) + ')');
    setAll('data-subtotal',euros(subtotal));
    setAll('data-delivery',count && shipping === 0 ? 'Free' : euros(shipping));
    setAll('data-total',euros(total));
    $('[data-shipping-hint]').textContent = shipping
      ? 'Free delivery from ' + euros(Oria.freeFrom) + '. You’re ' + euros(Oria.freeFrom - subtotal) + ' away.'
      : 'Delivery is free on orders of ' + euros(Oria.freeFrom) + ' or more.';
    if (previous && previous.total !== total) {
      $('[data-bag-status]').textContent = count
        ? bottles(count) + '. Total including delivery ' + euros(total) + '.' : 'Your bag is empty.';
    }
    previous = state;
  });
  $('[data-open-review]').addEventListener('click', () => review.showModal());
  review.querySelectorAll('[data-return]').forEach(button => button.addEventListener('click', () => review.close()));
  review.addEventListener('click', event => {
    if (event.target === review) review.close();
  });
})();
