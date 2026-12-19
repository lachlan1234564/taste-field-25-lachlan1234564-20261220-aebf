(() => {
  const nav = document.querySelector('[data-ts-menu]');
  const startLink = nav.querySelector('.start-link');
  const toggle = nav.querySelector('.ts-fold');
  const panel = nav.querySelector('.nav-links');
  const projects = nav.querySelector('.project-choices');
  const summary = projects.querySelector('summary');
  const small = matchMedia('(max-width: 46.25em)');

  function setMenu(open) {
    panel.hidden = small.matches && !open;
    projects.open = small.matches || open;
    toggle.setAttribute('aria-expanded', String(open));
  }

  function layout() {
    const inside = panel.contains(document.activeElement) || toggle === document.activeElement;
    nav.classList.toggle('compact', small.matches);
    if (small.matches) toggle.before(startLink);
    else nav.append(startLink);
    toggle.hidden = !small.matches;
    setMenu(false);
    if (inside) (small.matches ? toggle : summary).focus({ preventScroll: true });
  }

  toggle.addEventListener('click', () => setMenu(panel.hidden));
  document.addEventListener('click', event => {
    if (!nav.contains(event.target) || event.target.closest('a')) setMenu(false);
  });
  nav.addEventListener('focusout', event => {
    if (event.relatedTarget && !nav.contains(event.relatedTarget)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || (small.matches ? panel.hidden : !projects.open)) return;
    setMenu(false);
    (small.matches ? toggle : summary).focus();
  });
  small.addEventListener('change', layout);
  window.addEventListener('pageshow', () => setMenu(false));
  layout();
})();
