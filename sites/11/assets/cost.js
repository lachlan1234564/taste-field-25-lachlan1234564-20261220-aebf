(() => {
  'use strict';
  const {$,$$,state,sync,number} = window.RillUI;
  const field = $('#page-count');
  if (!field) return;
  const error = $('#count-error');
  const maxPages = 999_999_999_999_999;
  const total = $('[data-total]');
  const write = (selector,value) => {
    const node = $(selector);
    if (node) node.textContent = value;
  };
  // One unit is a thousandth of a US dollar. No binary currency rounding.
  function usd(pages) {
    const units = pages * 2;
    const dollars = Math.floor(units / 1000);
    const fraction = String(units % 1000).padStart(3,'0').replace(/0$/,'');
    return '$' + number.format(dollars) + '.' + fraction;
  }
  function read() {
    const raw = field.value.trim();
    if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(raw)) return null;
    const count = Number(raw.replaceAll(',',''));
    return Number.isSafeInteger(count) && count <= maxPages ? count : null;
  }
  function update({count=read(),format=false,save=true} = {}) {
    if (count !== null && format) field.value = number.format(count);
    field.setAttribute('aria-invalid',String(count === null));
    $('#subtract').disabled = count === null || count === 0;
    $('#add').disabled = count === null || count === maxPages;
    $$('[data-count]').forEach(button => button.setAttribute('aria-pressed',String(Number(button.dataset.count) === count)));
    error.hidden = count !== null;
    if (count === null) {
      error.textContent = 'Enter a whole number of pages from zero up, using at most 15 digits.';
      total.textContent = '—';
      delete total.dataset.size;
      for (const key of ['credits','free','paid']) write('[data-'+key+']','—');
      write('[data-math]','Enter a valid page count for an estimate.');
      return;
    }
    const free = Math.min(500,count);
    const paid = count-free;
    error.textContent = '';
    total.textContent = usd(paid);
    const length = total.textContent.length;
    total.dataset.size = length > 15 ? 'longest' : length > 9 ? 'long' : 'normal';
    field.dataset.size = count >= 1000000000 ? 'long' : 'normal';
    write('[data-free]',number.format(free));
    write('[data-paid]',number.format(paid));
    write('[data-credits]',number.format(count));
    write('[data-math]',paid > 0
      ? number.format(paid) + (paid === 1 ? ' paid page' : ' paid pages') + ' × $0.002'
      : (count === 500 ? 'All 500 free pages used.' : number.format(500-count) + (count === 499 ? ' free page left.' : ' free pages left.')));
    state.count = String(count);
    sync(save);
  }
  field.addEventListener('input',()=>update());
  field.addEventListener('focus',() => {
    const count = read();
    if (count !== null) field.value = String(count);
    field.select();
  });
  field.addEventListener('blur',()=>update({format:true}));
  field.addEventListener('keydown',event => {
    if (event.key === 'Enter') {field.blur();return;}
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    const count = read();
    if (count === null) return;
    field.value = String(Math.min(maxPages,Math.max(0,count + (event.key === 'ArrowUp' ? 1 : -1))));
    update();
  });
  for (const [id,step] of [['subtract',-1],['add',1]]) {
    $('#'+id).addEventListener('click',() => {
      const count = read();
      if (count !== null) update({count:Math.max(0,Math.min(maxPages,count+step)),format:true});
    });
  }
  $$('[data-count]').forEach(button => button.addEventListener('click',() => update({count:Number(button.dataset.count),format:true})));
  update({count:Number(state.count),format:true,save:false});
})();
