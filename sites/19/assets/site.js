(() => {
  'use strict';
  const get = (css, root = document) => root.querySelector(css);
  const all = (css, root = document) => [...root.querySelectorAll(css)];
  const menu = get('#mobile-navigation');
  const toggle = get('.menu-toggle');
  const header = get('.site-header');
  const phone = matchMedia('(max-width: 43.75em)');
  function navigation(open, returnFocus = false) {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (returnFocus) toggle.focus({preventScroll:true});
  }
  toggle.addEventListener('click', () => navigation(menu.hidden));
  menu.addEventListener('click', () => navigation(false));
  document.addEventListener('click', event => {
    if (!menu.hidden && !header.contains(event.target)) navigation(false);
  });
  document.addEventListener('focusin', event => {
    if (!menu.hidden && !header.contains(event.target)) navigation(false);
  });
  document.addEventListener('keydown', event => {
    if (!menu.hidden && event.key === 'Escape') navigation(false, true);
  });
  phone.addEventListener('change', () => navigation(false));

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const film = get('[data-scroller]');
  if (film) {
    const arrows = all('[data-scroll]');
    function measure() {
      const max = Math.max(0, film.scrollWidth - film.clientWidth);
      arrows[0].setAttribute('aria-disabled', String(film.scrollLeft < 2));
      arrows[1].setAttribute('aria-disabled', String(film.scrollLeft >= max - 2));
    }
    function move(dir) {
      const step = film.children[1].offsetLeft - film.children[0].offsetLeft;
      const left = (Math.round(film.scrollLeft / step) + dir) * step;
      film.scrollTo({ left, behavior: reduced.matches ? 'instant' : 'smooth' });
    }
    arrows.forEach(b => b.addEventListener('click', () => {
      if (b.getAttribute('aria-disabled') !== 'true') move(Number(b.dataset.scroll));
    }));
    film.addEventListener('keydown', e => {
      if (e.target !== film || !['ArrowLeft','ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      move(e.key === 'ArrowLeft' ? -1 : 1);
    });
    film.addEventListener('scroll', measure, {passive:true});
    new ResizeObserver(measure).observe(film);
    measure();
  }

  // Store presentation choices with this history entry for the return trip
  // from a profile. The URL stays shareable, with stable plain-HTML paths.
  const updateHistory = values => history.replaceState({...history.state,...values}, '');
  const stageButtons = all('[data-stage]');
  function filterStage(stage, animate) {
    const cards = all('[data-in-stage]');
    const active = stageButtons.find(b => b.dataset.stage === stage) || stageButtons[0];
    stageButtons.forEach(b => b.setAttribute('aria-pressed', String(b === active)));
    cards.forEach(card => {
      card.hidden = stage !== 'all' && card.dataset.inStage !== stage;
      if (!card.hidden && animate && !reduced.matches) {
        card.animate([{opacity:.5,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:220,easing:'ease-out'});
      }
    });
    get('.filter-report').textContent = cards.filter(c=>!c.hidden).length + ' artists, ' + active.textContent;
  }
  if (stageButtons.length) {
    stageButtons.forEach(btn => btn.addEventListener('click', () => {
      updateHistory({stage:btn.dataset.stage});
      filterStage(btn.dataset.stage, true);
    }));
    filterStage(history.state?.stage || 'all', false);
  }

  const views = all('[data-view]');
  function chooseView(which) {
    views.forEach(button => {
      const current = button.dataset.view === which;
      button.setAttribute('aria-pressed',String(current));
      get('#' + button.dataset.view + '-view').hidden = !current;
    });
  }
  if (views.length) {
    views.forEach(btn => btn.addEventListener('click', () => {
      updateHistory({view:btn.dataset.view});
      chooseView(btn.dataset.view);
    }));
    chooseView(history.state?.view || 'list');
  }
  const links = all('main a[href$=".html"], main a[href*=".html?"]');
  links.forEach((link,index) => link.addEventListener('click', event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey) return;
    updateHistory({returnTo:index, galleryLeft:film?.scrollLeft || 0});
  }));
  window.addEventListener('pageshow', () => {
    if (history.state?.returnTo == null) return;
    const target = links[history.state.returnTo];
    if (film) film.scrollTo({left:history.state.galleryLeft,behavior:'instant'});
    if (target?.getClientRects().length) target.focus({preventScroll:true});
    updateHistory({returnTo:null});
  });
})();

// Let the chosen portrait expand from the lineup when both documents
// support same-origin transitions. Regular links cover every other case.
(() => {
  if (!('onpageswap' in window) || !('onpagereveal' in window)) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const page = document.body.dataset.page;
  function matchPortrait(transition, neighbour) {
    if (!transition) return;
    // A document can decline a transition after the other has started it.
    // The normal navigation has already succeeded in that case.
    transition.ready.catch(() => {});
    if (reduced.matches || !neighbour) return transition.skipTransition();
    const nextFile = new URL(neighbour).pathname.split('/').pop() || 'index.html';
    const listing = nextFile === 'lineup.html' || nextFile === 'index.html';
    let image = null;
    if (page === 'artist' && listing) image = document.querySelector('.profile-photo img');
    else if (page === 'lineup' || page === 'home') {
      const link = [...document.querySelectorAll('.artist-link')].find(a=>new URL(a.href).pathname.endsWith('/'+nextFile));
      image = link?.querySelector('img');
    }
    if (!image?.complete || !image.naturalWidth) return transition.skipTransition();
    const box = image.getBoundingClientRect();
    if (!box.height || box.bottom <= 0 || box.y >= innerHeight || box.right<=0 || box.x>=innerWidth) return transition.skipTransition();
    image.style.viewTransitionName = 'artist-portrait';
    const clearPortrait = () => image.style.removeProperty('view-transition-name');
    transition.finished.then(clearPortrait,clearPortrait);
  }
  window.addEventListener('pageswap',e=>matchPortrait(e.viewTransition,e.activation?.entry?.url));
  window.addEventListener('pagereveal',e=>matchPortrait(e.viewTransition,window.navigation?.activation?.from?.url));
})();
