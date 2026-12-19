// Cross-page state lives in relative links. No cookies or analytics.
(() => {
  'use strict';
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  const query = new URLSearchParams(location.search);
  const defaults = {page:'exports', format:'json', lang:'js', count:'10000'};
  const state = {
    page:query.get('page') === 'roles' ? 'roles' : 'exports',
    format:query.get('format') === 'markdown' ? 'markdown' : 'json',
    lang:query.get('lang') === 'curl' ? 'curl' : 'js',
    count:/^\d{1,15}$/.test(query.get('count')) ? String(Number(query.get('count'))) : defaults.count
  };
  const links = $$('[data-route], [data-role-example]').map(a => [a,a.getAttribute('href')]);
  function sync(updateURL = true) {
    const params = new URLSearchParams();
    for (const [k,v] of Object.entries(state)) if (v !== defaults[k]) params.set(k,v);
    const search = params.size ? '?' + params.toString() : '';
    for (const [link,href] of links) {
      if (link.hasAttribute('data-role-example')) {
        link.setAttribute('href', 'index.html?page=roles' + (state.count === defaults.count ? '' : '&count='+state.count) + '#playground');
      } else if (!href.startsWith('#')) {
        const [file,hash] = href.split('#');
        link.setAttribute('href',file + search + (hash ? '#' + hash : ''));
      }
    }
    if (!updateURL || location.search === search) return;
    // Some file:// browsers don't allow changing the query on the current entry.
    try { history.replaceState(history.state,'',location.pathname + search + location.hash); } catch {}
  }
  let noticeTimer;
  function notify(message) {
    const box = $('#notice');
    clearTimeout(noticeTimer);
    box.textContent = message;
    noticeTimer = setTimeout(() => { box.textContent = ''; }, 2700);
  }
  function motion(element) {
    if (element && element.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      element.animate([{opacity:.5,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],
        {duration:245,easing:'cubic-bezier(.22,.73,.23,1)'});
    }
  }
  const number = new Intl.NumberFormat('en-US');
  sync(false);
  window.RillUI = {$,$$,state,sync,notify,motion,number};
})();
