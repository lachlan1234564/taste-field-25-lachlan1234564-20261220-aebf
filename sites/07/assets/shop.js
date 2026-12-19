'use strict';

const Oria = (() => {
  const {oils, freeFrom, delivery} = JSON.parse(document.querySelector('#catalog').textContent);
  const euros = amount => '€' + amount.toLocaleString('en-IE');
  const bottles = n => n === 1 ? '1 bottle' : n + ' bottles';
  const key = 'oria:bag:v1:' + location.pathname.slice(0, location.pathname.lastIndexOf('/') + 1);
  const max = Math.floor((Number.MAX_SAFE_INTEGER - delivery) / oils.reduce((sum, oil) => sum + oil.price, 0));
  const valid = value => Number.isSafeInteger(value) && value >= 1 && value <= max;
  const load = raw => Object.fromEntries(oils.map(({id}) => [id, valid(raw?.[id]) ? raw[id] : 0]));
  const preferStill = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');

  // A single, folder-specific key stores only the two bottle counts.
  let store;
  try {
    store = window.localStorage;
    store.getItem(key);
  } catch {
    try {
      store = window.sessionStorage;
      store.getItem(key);
    } catch { store = null; }
  }
  function read(fallback) {
    if (!store) return fallback;
    try { return load(JSON.parse(store.getItem(key))); }
    catch { return fallback; }
  }

  let bag = read(load());
  const changes = new Set();
  const queryBag = new URLSearchParams(location.search).get('oils');
  // Some browsers give each file:// document its own storage. Carry the two
  // counts in local links on disk, or if web storage has been blocked.
  const onDisk = location.protocol === 'file:';
  if ((onDisk || !store) && queryBag && /^\d+\.\d+$/.test(queryBag)) {
    const values = queryBag.split('.').map(Number);
    bag = load(Object.fromEntries(oils.map(({id},i) => [id, values[i]])));
    save();
  }
  function save() {
    if (!store) return;
    try { store.setItem(key, JSON.stringify(bag)); }
    catch { store = null; }
  }
  function syncLinks() {
    if (!onDisk && store) return;
    const counts = oils.map(({id})=>bag[id]).join('.');
    for (const link of document.links) {
      const href = link.getAttribute('href');
      if (!href || href.startsWith('#')) continue;
      const url = new URL(href, location.href);
      const name = url.pathname.split('/').pop();
      if (!name.endsWith('.html')) continue;
      url.searchParams.set('oils',counts);
      link.setAttribute('href', name + url.search + url.hash);
    }
    if (queryBag || !store || counts !== '0.0') {
      const here = new URL(location.href);
      here.searchParams.set('oils', counts);
      try { history.replaceState(history.state, '', here); } catch { /* file:// can restrict replaceState */ }
    }
  }
  function summary() {
    const count = oils.reduce((sum, oil) => sum + bag[oil.id], 0);
    const subtotal = oils.reduce((sum, oil) => sum + bag[oil.id] * oil.price, 0);
    const shipping = subtotal && subtotal < freeFrom ? delivery : 0;
    return {items:{...bag}, count, subtotal, shipping, total:subtotal + shipping};
  }
  function refresh() {
    const state = summary();
    document.querySelectorAll('[data-count]').forEach(el => { el.textContent = state.count; });
    const note = document.querySelector('[data-home-summary]');
    if (note) {
      note.textContent = state.count
        ? bottles(state.count) + ', ' + euros(state.total) + ' including delivery.'
        : 'Your bag is empty.';
    }
    syncLinks();
    for (const update of changes) update(state);
  }
  function edit(change) {
    const next = read(bag);
    change(next);
    bag = load(next);
    save();
    refresh();
  }
  function changeItem(id, quantity) {
    edit(next => { next[id] = quantity; });
  }
  function watch(update) {
    changes.add(update);
    update(summary());
  }

  const notice = document.querySelector('#notice');
  const status = notice.querySelector('[data-message]');
  const added = document.querySelector('#added-status');
  let trigger;
  function dismiss(returnFocus = false) {
    if (notice.hidden) return;
    notice.hidden = true;
    status.replaceChildren();
    added.textContent = '';
    if (returnFocus && trigger?.isConnected) trigger.focus({preventScroll:true});
  }
  function confirmAdd(label, button) {
    trigger = button;
    const {total,count} = summary();
    const extra = document.createElement('small');
    extra.textContent = bottles(count) + ' · ' + euros(total) + ' incl. delivery';
    notice.classList.toggle('at-top',button.getBoundingClientRect().bottom > innerHeight - 155);
    notice.hidden = false;
    status.replaceChildren(label + ' added',extra);
    added.textContent = label + ' added. ' + extra.textContent;
  }
  notice.querySelector('button').addEventListener('click', () => dismiss(true));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !notice.hidden) dismiss(notice.contains(document.activeElement));
    if (event.key !== 'Tab' || notice.hidden) return;
    const active = document.activeElement;
    if (!event.shiftKey && active === trigger) {
      event.preventDefault();
      notice.querySelector('a').focus({preventScroll:true});
    } else if (event.shiftKey && active === notice.querySelector('a')) {
      event.preventDefault();
      trigger.focus({preventScroll:true});
    } else if (!event.shiftKey && active === notice.querySelector('button')) {
      dismiss(true);
    }
  });
  window.addEventListener('scroll', () => {
    if (notice.hidden || !trigger || notice.contains(document.activeElement)) return;
    const rect = trigger.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > innerHeight) dismiss();
  }, {passive:true});
  document.addEventListener('focusin', event => {
    if (notice.hidden || notice.contains(event.target) || event.target === trigger) return;
    const target = event.target.getBoundingClientRect();
    const rect = notice.getBoundingClientRect();
    if (target.top < rect.bottom && target.bottom > rect.top) dismiss();
  });
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-add]');
    if (!button) {
      if (!notice.contains(event.target)) dismiss();
      return;
    }
    const group = button.dataset.add === 'both' ? oils : oils.filter(oil => oil.id === button.dataset.add);
    const input = button.closest('.purchase')?.querySelector('input');
    const qty = input ? input.valueAsNumber : 1;
    if (!valid(qty)) { input?.focus(); return; }
    if (group.some(oil => (read(bag)[oil.id] + qty) > max)) {
      notice.hidden = false;
      trigger = button;
      status.textContent = 'This quantity is too large to total. Try a smaller number.';
      added.textContent = status.textContent;
      return;
    }
    edit(next => group.forEach(oil => { next[oil.id] += qty; }));
    const label = group.length === 2 ? 'One of each' : (qty > 1 ? qty + ' × ' : '') + group[0].name;
    confirmAdd(label, button);
  });
  window.addEventListener('pageshow', () => {
    bag = read(bag);
    dismiss();
    refresh();
  });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) {
      bag = read(bag);
      dismiss();
      refresh();
    }
  });
  refresh();

  // Leave the field editable mid-entry. Never store an empty field, fraction or
  // negative count. An unfinished edit reverts to the last whole bottle.
  function stepper(scope, change) {
    const input = scope.querySelector('.stepper input');
    const minus = scope.querySelector('[data-change="-1"]');
    const plus = scope.querySelector('[data-change="1"]');
    const submit = scope.querySelector('[data-add]');
    const error = scope.querySelector('.quantity-error');
    function checkQuantity() {
      const ok = valid(input.valueAsNumber);
      if (submit) {
        submit.disabled = !ok;
        input.setAttribute('aria-invalid', String(!ok));
        error.hidden = ok || (input.value === '' && document.activeElement === input);
      }
    }
    let value = 1;
    input.max = max;
    function show(n) {
      value = n;
      if (input.valueAsNumber !== n) input.value = n;
      checkQuantity();
      minus.disabled = n <= 1;
      plus.disabled = n >= max;
      scope.querySelector('.stepper').style.setProperty('--digits', Math.max(2, String(n).length));
    }
    function commit(n) {
      if (!valid(n) || n === value) return;
      show(n);
      change(n);
    }
    for (const button of [minus,plus]) {
      button.addEventListener('click', () => {
        const focused = document.activeElement === button;
        commit(value + Number(button.dataset.change));
        if (button.disabled && focused) input.focus({preventScroll:true});
      });
    }
    let selectOnTap = false;
    input.addEventListener('pointerdown', () => { selectOnTap = document.activeElement !== input; });
    input.addEventListener('focus', () => input.select());
    input.addEventListener('click', () => {
      if (selectOnTap) input.select();
      selectOnTap = false;
    });
    input.addEventListener('input', () => {
      checkQuantity();
      commit(input.valueAsNumber);
    });
    input.addEventListener('change', () => commit(input.valueAsNumber));
    input.addEventListener('blur', () => {
      if (!submit || valid(input.valueAsNumber)) input.value = value;
      checkQuantity();
    });
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        input.blur();
      }
    });
    show(1);
    return show;
  }

  function remember(name,value) {
    try { history.replaceState({...history.state,[name]:value},''); }
    catch { /* History may be read-only on disk. */ }
  }

  // Shared photograph selection. The old picture and its link stay available
  // until the new picture is decoded. Only the most recent choice can commit.
  function photographs({buttons,views,area,status,change,initial=0}) {
    let current = 0, request = 0, intended = 0;
    const controls = buttons[0].parentElement;
    async function choose(i, instant=false) {
      const ticket = ++request;
      intended = i;
      controls.removeAttribute('aria-busy');
      status.textContent = '';
      status.className = 'sr-only';
      if (i === current) return;
      controls.setAttribute('aria-busy', 'true');
      const img = views[i].querySelector('img');
      img.loading = 'eager';
      try {
        await img.decode();
        if (ticket !== request) return;
      } catch {
        if (ticket !== request) return;
        controls.removeAttribute('aria-busy');
        intended = current;
        status.className = 'photo-error';
        status.textContent = 'That photo couldn’t load. Choose it again to retry.';
        return;
      }
      controls.removeAttribute('aria-busy');
      current = i;
      buttons.forEach((button,k) => button.setAttribute('aria-pressed', String(i === k)));
      change(i, instant);
      status.textContent = img.alt;
      if (!preferStill.matches && !instant && img.animate) {
        img.getAnimations().forEach(anim => anim.cancel());
        img.animate([{transform:'scale(1.045)',opacity:.7},{transform:'scale(1)',opacity:1}],
          {duration:440,easing:'cubic-bezier(.22,.74,.19,1)'});
      }
    }
    buttons.forEach((button,i) => {
      button.addEventListener('click', () => choose(i));
      button.addEventListener('keydown', e => {
        if (!['ArrowRight','ArrowLeft','Home','End'].includes(e.key)) return;
        e.preventDefault();
        const next = e.key === 'Home' ? 0 : e.key === 'End' ? buttons.length-1 :
          (i + (e.key === 'ArrowRight'?1:-1) + buttons.length) % buttons.length;
        buttons[next].focus();
        choose(next);
      });
    });
    let start;
    area.addEventListener('touchstart', event => {
      start = event.touches.length === 1 ? event.touches[0] : null;
    }, {passive:true});
    area.addEventListener('touchend', event => {
      if (!start) return;
      const dx = start.clientX - event.changedTouches[0].clientX;
      const dy = start.clientY - event.changedTouches[0].clientY;
      if (Math.abs(dx) > Math.max(50, Math.abs(dy)*1.8)) {
        choose((intended + Math.sign(dx) + buttons.length) % buttons.length);
      }
      start = null;
    }, {passive:true});
    area.addEventListener('touchcancel', () => { start = null; }, {passive:true});
    if (initial && buttons[initial]) choose(initial,true);
  }
  return Object.freeze({oils,freeFrom,euros,bottles,watch,changeItem,stepper,remember,photographs});
})();
