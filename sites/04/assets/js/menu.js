/* The menu is a disclosure. The entire page stays usable with the keyboard. */
(() => {
  const nav = document.querySelector('[data-ts-menu]');
  if (!nav) return;
  const trigger = nav.querySelector('.ts-fold');
  const routes = nav.querySelector('.ts-routes');
  const small = window.matchMedia('(max-width: 56rem)');
  const isOpen = () => trigger.getAttribute('aria-expanded') === 'true';
  const close = () => trigger.setAttribute('aria-expanded', 'false');
  nav.classList.add('enhanced');
  trigger.addEventListener('click', () => trigger.setAttribute('aria-expanded', String(!isOpen())));
  routes.addEventListener('click', event => {
    if (event.target.closest('a')) close();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && isOpen()) {
      close();
      trigger.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!nav.contains(event.target)) close();
  });
  nav.addEventListener('focusout', event => {
    if (event.relatedTarget && !nav.contains(event.relatedTarget)) close();
  });
  small.addEventListener('change', event => {
    const active = document.activeElement;
    close();
    if (event.matches && routes.contains(active)) trigger.focus({ preventScroll: true });
    if (!event.matches && active === trigger) routes.querySelector('a').focus({ preventScroll: true });
  });
  window.addEventListener('pageshow', close);
})();
