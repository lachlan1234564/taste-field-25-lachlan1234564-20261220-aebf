// Mantiene Inicio y Mi pedido a la vista al plegar la navegación.
(() => {
  'use strict';
  const nav = document.querySelector('[data-ts-menu]');
  const button = nav.querySelector('.ts-fold');
  const panel = nav.querySelector('.ts-routes');
  const compact = window.matchMedia('(max-width: 800px), (max-width: 50em)');
  let open = false;
  function layout(show) {
    button.hidden = !compact.matches;
    open = compact.matches && show;
    panel.hidden = compact.matches && !open;
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  }
  panel.classList.add('js-menu');
  button.addEventListener('click', () => layout(!open));
  document.addEventListener('keydown', event => {
    if (open && event.key === 'Escape') {
      layout(false);
      button.focus();
    }
  });
  document.addEventListener('click', event => {
    if (open && !button.contains(event.target)) layout(false);
  });
  nav.addEventListener('focusout', event => {
    if (open && event.relatedTarget && !nav.contains(event.relatedTarget)) layout(false);
  });
  compact.addEventListener('change', () => {
    const focus = document.activeElement;
    layout(false);
    if (panel.hidden && panel.contains(focus)) button.focus({ preventScroll: true });
    else if (button.hidden && focus === button) panel.querySelector('a').focus({ preventScroll: true });
  });
  layout(false);
  window.addEventListener('pageshow', () => layout(false));
})();
