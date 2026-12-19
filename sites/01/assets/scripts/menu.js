// Keep the current page and the enquiry within the same short index.
(() => {
  const menu = document.querySelector('[data-ts-menu]');
  if (!menu) return;
  function fitMenu() {
    menu.classList.remove('compact');
    if (!matchMedia('(max-width: 760px)').matches) return;
    if (menu.lastElementChild.offsetTop > menu.firstElementChild.offsetTop + 24) {
      menu.classList.add('compact');
    }
  }
  fitMenu();
  document.fonts.ready.then(fitMenu);
  window.addEventListener('resize', fitMenu, {passive: true});
})();
