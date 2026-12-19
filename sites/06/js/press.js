/* Shared local state and controls for Drift Press. No requests or submissions. */
(() => {
  'use strict';

  const root = document.documentElement;
  root.classList.add('enhanced');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const storageKey = 'drift-press/low-sun/1/' + new URL('.', location.href).pathname;
  const editions = {
    paperback: {name:'Paperback', price:38, image:'assets/books/paperback'},
    hardback: {name:'Signed hardback', price:64, image:'assets/books/hardback'}
  };
  const currency = new Intl.NumberFormat('en-US', {style:'currency',currency:'USD',maximumFractionDigits:0});
  const cost = amount => currency.format(amount);
  const quantity = (n, min = 0) => Math.min(99, Math.max(min, Math.floor(Number(n)) || min));

  // On file URLs and when session storage is blocked, carry just the book
  // choices in relative links. No cookies, IDs or personal data are used.
  let local = location.protocol === 'file:';
  function read() {
    try { return JSON.parse(sessionStorage.getItem(storageKey)) || {}; }
    catch { local=true; return {}; }
  }
  const params = new URLSearchParams(location.search);
  const stored = read();
  // Back can revisit a file URL whose quantities predate an edit or a
  // completed review. Prefer the latest tab state when it is available.
  const returning = performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
  const useParams = local && !(returning && stored.paperback != null);
  const item = (id, key) => quantity(useParams && params.has(key) ? params.get(key) : stored[id]);
  const bag = {
    paperback:item('paperback','pb'),
    hardback:item('hardback','hb')
  };
  let binding = (params.get('edition') || stored.binding) === 'hardback' ? 'hardback':'paperback';
  const count = () => bag.paperback + bag.hardback;
  const total = () => Object.keys(editions).reduce((sum,key) => sum + editions[key].price * bag[key], 0);

  function route(url) {
    if (!local || !url || url.startsWith('#')) return url;
    const target = new URL(url,location.href);
    if (!target.pathname.endsWith('.html')) return url;
    const q = target.searchParams;
    q.delete('pb'); q.delete('hb');
    if (count()) {
      q.set('pb', bag.paperback);
      q.set('hb', bag.hardback);
    }
    return target.pathname.split('/').pop() + target.search + target.hash;
  }
  function sync() {
    document.querySelectorAll('[data-count]').forEach(el => { el.textContent = count(); });
    if (local) {
      document.querySelectorAll('a[href]').forEach(a => {
        const path = a.getAttribute('href');
        if (!path.startsWith('#')) a.setAttribute('href',route(path));
      });
      const here = location.pathname.split('/').pop() + location.search + location.hash;
      const updated = route(here);
      if (here !== updated) {
        try { history.replaceState(history.state,'',updated); }
        catch { /* Links still carry the quantities in restricted file viewers. */ }
      }
    }
  }
  function save() {
    try { sessionStorage.setItem(storageKey, JSON.stringify({...bag,binding})); }
    catch { local=true; }
    sync();
  }
  function setEdition(id) {
    if (!Object.hasOwn(editions,id)) return;
    binding = id;
    save();
  }
  save();
  addEventListener('pageshow', event => {
    if (!event.persisted) return;
    const state = read();
    if (state.paperback != null) {
      bag.paperback = quantity(state.paperback);
      bag.hardback = quantity(state.hardback);
      if (Object.hasOwn(editions,state.binding)) binding=state.binding;
      sync();
    }
  });

  const mast = document.querySelector('.masthead');
  const toggle = mast.querySelector('.toggle');
  const nav = mast.querySelector('.primary');
  function menu(open, restore = false) {
    mast.classList.toggle('is-open',open);
    toggle.setAttribute('aria-expanded',String(open));
    toggle.setAttribute('aria-label',open ? 'Close menu':'Open menu');
    if (open) nav.querySelector('a').focus({preventScroll:true});
    else if (restore) toggle.focus({preventScroll:true});
  }
  toggle.addEventListener('click',() => menu(!mast.classList.contains('is-open')));
  document.addEventListener('keydown',e => {
    if (e.key === 'Escape' && mast.classList.contains('is-open')) {
      e.preventDefault(); menu(false,true);
    }
  });
  document.addEventListener('click',e => {
    if (!mast.classList.contains('is-open') || toggle.contains(e.target)) return;
    if (!mast.contains(e.target) || e.target.closest('a')) menu(false);
  });
  mast.addEventListener('focusout',e => {
    if (e.relatedTarget && !mast.contains(e.relatedTarget)) menu(false);
  });
  matchMedia('(max-width:750px)').addEventListener('change',() => menu(false));
  document.querySelectorAll('dialog').forEach(dialog => {
    dialog.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click',() => dialog.close()));
    dialog.addEventListener('click',e => {
      if (e.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) dialog.close();
    });
  });

  async function loadImage(src, alt = '') {
    const img = new Image();
    img.alt = alt;
    img.decoding = 'async';
    img.draggable = false;
    img.src = src;
    if (img.decode) await img.decode();
    else await new Promise((resolve,reject) => {
      img.onload=resolve;
      img.onerror=reject;
    });
    return img;
  }

  // Requests may resolve out of order. Keep the old photograph until the last
  // requested view is decoded, including when a visitor reverses a change.
  function imageSwap(host, error) {
    let generation = 0;
    let effect;
    return async function change(src,alt,options = {}) {
      const current = ++generation;
      if (error) error.textContent='';
      host.setAttribute('aria-busy','true');
      try {
        const img = await loadImage(src,alt);
        if (current!==generation) return false;
        const old = host.querySelector('img');
        img.className = options.className || '';
        if (old) old.replaceWith(img);
        else host.append(img);
        effect?.cancel();
        if (!motion.matches && img.animate) {
          const dir = options.direction || 0;
          effect = img.animate([
            {opacity:.46, transform:'translateX('+(dir*12)+'px) scale(.993)'},
            {opacity:1,transform:'translateX(0) scale(1)'}
          ],{duration:280,easing:'cubic-bezier(.22,.76,.24,1)'});
        }
        return true;
      } catch {
        if (current===generation && error) error.textContent='This image could not load. The previous view is still open.';
        return false;
      } finally {
        if (current===generation) host.removeAttribute('aria-busy');
      }
    };
  }

  // Native vertical scroll and pinch gestures coexist with one-finger turns.
  function swipe(el, turn) {
    let start = null;
    let suppress = false;
    el.addEventListener('touchstart',e => {
      suppress=false;
      start = e.touches.length === 1 ? e.touches[0] : null;
    },{passive:true});
    el.addEventListener('touchcancel',() => {start=null;},{passive:true});
    el.addEventListener('touchend',e => {
      if (!start || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX-start.clientX;
      const dy = e.changedTouches[0].clientY-start.clientY;
      start=null;
      if (Math.abs(dx)>42 && Math.abs(dx)>Math.abs(dy)*1.6) {
        suppress=true;
        turn(dx<0 ? 1:-1);
        setTimeout(() => {suppress=false;},420);
      }
    },{passive:true});
    el.addEventListener('click',e => {
      if (suppress && e.detail) {e.preventDefault();e.stopImmediatePropagation();}
    },true);
  }
  // Share the same keyboard, touch and validation behaviour in both views.
  function stepper(host, initial, error, update) {
    const input = host.querySelector('input');
    const minus = host.querySelector('[data-change="-1"]');
    const plus = host.querySelector('[data-change="1"]');
    let previous = quantity(initial,1);
    input.value=previous;
    function refresh(report=true) {
      const value=input.valueAsNumber;
      const valid=Number.isInteger(value) && value>=1 && value<=99;
      minus.disabled=valid && value<=1;
      plus.disabled=valid && value>=99;
      error.textContent=valid?'':'Enter a whole number from 1 to 99.';
      input.setAttribute('aria-invalid',String(!valid));
      if(valid) previous=value;
      if(report) update(valid?value:null);
    }
    let firstClick=false;
    input.addEventListener('focus',()=>{ input.select(); firstClick=true; });
    input.addEventListener('click',()=>{
      if(firstClick) input.select();
      firstClick=false;
    });
    input.addEventListener('input',()=>{firstClick=false;refresh();});
    input.addEventListener('keydown',e=>{
      if(e.key==='Enter') {e.preventDefault();if(input.validity.valid)input.blur();else refresh();}
    });
    for(const button of [minus,plus]) {
      button.addEventListener('click',()=>{
        input.value=quantity(previous+Number(button.dataset.change),1);
        refresh();
      });
    }
    refresh(false);
    return {input, value:()=>input.validity.valid?input.valueAsNumber:null};
  }

  window.Drift = {
    motion, bag, quantity, editions, count, total, cost, save, route, setEdition,
    selected:() => binding, stepper, loadImage, imageSwap, swipe
  };
})();
