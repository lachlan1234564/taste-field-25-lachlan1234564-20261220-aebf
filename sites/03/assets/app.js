/* Session data stays in this tab. Review links also carry their validated selection. */
(() => {
  'use strict';
  const kino = window.KinoNord;
  const $ = (selector, root=document) => root.querySelector(selector);
  const all = (selector, root=document) => Array.from(root.querySelectorAll(selector));
  const prefix = `kino-nord-v1:${location.pathname.slice(0,location.pathname.lastIndexOf('/')+1)}`;
  const memory = new Map();
  const state = {
    get(key) {
      try { return JSON.parse(sessionStorage.getItem(prefix+key)) ?? memory.get(key) }
      catch { return memory.get(key) }
    },
    set(key, val) {
      memory.set(key,val);
      try { sessionStorage.setItem(prefix+key, JSON.stringify(val)) } catch { /* file: and storage restrictions */ }
    },
    remove(key) {
      memory.delete(key);
      try { sessionStorage.removeItem(prefix+key) } catch { /* no persistent data */ }
    }
  };
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  function reveal(node, from=6) {
    if (!motion.matches && node?.animate) {
      node.animate([{opacity:.45,transform:`translateY(${from}px)`},{opacity:1,transform:'translateY(0)'}],
        {duration:290,easing:'cubic-bezier(.16,.8,.29,1)'});
    }
  }
  const nav = $('#menu');
  const toggle = $('.nav-toggle');
  const compact = matchMedia('(max-width: 800px)');
  function setMenu(open = false) {
    nav.hidden = compact.matches && !open;
    toggle.hidden = !compact.matches;
    toggle.setAttribute('aria-expanded',String(open));
    toggle.setAttribute('aria-label',open?'Menü schließen':'Menü öffnen');
  }
  setMenu();
  toggle.addEventListener('click',()=>{
    const opening=nav.hidden;
    setMenu(opening);
    if (opening) $('a',nav).focus({preventScroll:true});
  });
  if (document.body.dataset.page==='kino') {
    function indicatePage() {
      const pricing=location.hash==='#preise';
      $('[data-price-link]').removeAttribute('aria-current');
      $('[data-kino-link]').removeAttribute('aria-current');
      $(pricing?'[data-price-link]':'[data-kino-link]').setAttribute('aria-current',pricing?'location':'page');
    }
    indicatePage();
    addEventListener('hashchange',indicatePage);
  }
  compact.addEventListener('change',()=>setMenu());
  nav.addEventListener('click',event=>{ if (event.target.closest('a')) setMenu() });
  document.addEventListener('click',event=>{
    if (!event.target.closest('.site-header')) setMenu();
  });
  document.addEventListener('focusin',event=>{
    if (compact.matches && !nav.hidden && !event.target.closest('.site-header')) setMenu();
  });
  document.addEventListener('keydown',event=>{
    if (event.key==='Escape' && compact.matches && !nav.hidden) { setMenu(); toggle.focus() }
  });

  function resumeLinks() {
    const active = state.get('active');
    const show = kino.shows.find(item=>item.id===active?.id);
    const draft = show && state.get('tickets-'+show.id);
    const n = draft ? draft.regular+draft.reduced : 0;
    const target = show ? (active.review?'auswahl':'tickets')+'.html?vorstellung='+show.id : 'tickets.html';
    for (const a of all('[data-resume]')) a.href = target;
    const count = $('.selection-n');
    count.hidden = !n;
    count.textContent = n || '';
    $('.nav-tickets').setAttribute('aria-label', n ? `Meine Auswahl, ${n} ${n===1?'Ticket':'Tickets'}` : 'Meine Auswahl');
  }
  resumeLinks();
  addEventListener('pageshow',()=>{ setMenu(); resumeLinks() });
  Object.assign(kino,{ $, all, state, motion, reveal, resumeLinks });

  const program = $('#programm');
  if (!program) return;
  const buttons = all('[data-day]');
  const toggleCC = $('#untertitel');
  const noResults = $('.nothing');
  const ready = () => {
    const saved = state.get('filter');
    const date = kino.days.find(day=>day.id===saved?.day)?.id || kino.days[0].id;
    return {day:date, cc:saved?.cc===true};
  };
  function display({ day, cc }, animate = true) {
    toggleCC.checked = cc;
    for (const btn of buttons) btn.setAttribute('aria-pressed',String(btn.dataset.day===day));
    let matches = 0;
    const active = $(`[data-schedule="${day}"]`);
    for (const schedule of all('[data-schedule]')) {
      const isDay = schedule===active;
      schedule.hidden=!isDay;
      for (const row of all('[data-show]',schedule)) {
        row.hidden = cc && row.dataset.captions!=='true';
        if (isDay && !row.hidden) ++matches;
      }
    }
    active.hidden=!matches;
    noResults.hidden = !!matches;
    const label = kino.days.find(item=>item.id===day).name;
    $('[data-results]').textContent=`${label}, ${matches} ${matches===1?'Vorstellung':'Vorstellungen'}${cc?' mit Untertiteln':''}`;
    if (animate) reveal(matches?active:noResults);
    program.dispatchEvent(new CustomEvent('programmwechsel',{detail:day}));
  }
  function setFilter(day,cc) {
    const filter = {day,cc};
    state.set('filter',filter);
    display(filter);
  }
  $('.filter-bar').hidden = false;
  display(ready(),false);
  buttons.forEach(btn=>btn.addEventListener('click',()=>setFilter(btn.dataset.day,toggleCC.checked)));
  toggleCC.addEventListener('change',()=>setFilter($('[data-day][aria-pressed=true]').dataset.day,toggleCC.checked));
  $('[data-caption-day]').addEventListener('click',()=>{
    setFilter('fr',true);
    buttons[0].focus({preventScroll:true});
  });
  $('[data-clear-filter]').addEventListener('click',()=>{
    setFilter('sa',false);
    toggleCC.focus({preventScroll:true});
  });
  addEventListener('pageshow',()=>display(ready(),false));
})();

