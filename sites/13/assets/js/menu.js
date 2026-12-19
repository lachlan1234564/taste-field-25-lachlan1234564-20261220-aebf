(() => {
  const nav = document.querySelector('.main-nav');
  const toggle = nav.querySelector('.menu-toggle');
  const mobile = matchMedia('(max-width: 50em)');
  const links = nav.querySelector('.nav-links');
  function show(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
  }
  nav.classList.add('has-menu');
  toggle.hidden = false;
  toggle.addEventListener('click', () => show(toggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || toggle.getAttribute('aria-expanded') !== 'true') return;
    event.preventDefault();
    show(false);
    toggle.focus({preventScroll:true});
  });
  document.addEventListener('click', event => {
    if (!toggle.contains(event.target)) show(false);
  });
  document.addEventListener('focusin', event => {
    if (!nav.contains(event.target)) show(false);
  });
  mobile.addEventListener('change', () => {
    if (mobile.matches && links.contains(document.activeElement)) toggle.focus({preventScroll:true});
    if (!mobile.matches && toggle === document.activeElement) links.querySelector('a').focus({preventScroll:true});
    show(false);
  });
  window.addEventListener('pageshow', () => show(false));
})();
