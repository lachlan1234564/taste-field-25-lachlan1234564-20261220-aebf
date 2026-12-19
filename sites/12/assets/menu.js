(() => {
  const header = document.querySelector('.masthead');
  const toggle = header.querySelector('.nav-toggle');
  const menu = header.querySelector('nav');
  const phone = matchMedia('(max-width: 760px), (max-width: 47.5em)');
  function setOpen(open, focus = false) {
    menu.toggleAttribute('data-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
    if (focus) (open ? menu.querySelector('a') : toggle).focus({preventScroll:true});
  }
  function fit() {
    const active = document.activeElement;
    toggle.hidden = !phone.matches;
    setOpen(false, phone.matches && menu.contains(active));
    if (!phone.matches && active === toggle) menu.querySelector('a').focus({preventScroll:true});
  }
  toggle.addEventListener('click', () => setOpen(!menu.hasAttribute('data-open'), true));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
  header.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.hasAttribute('data-open')) { setOpen(false, true); e.preventDefault(); }
  });
  document.addEventListener('pointerdown', e => { if (!header.contains(e.target)) setOpen(false); });
  document.addEventListener('focusin', e => { if (!header.contains(e.target)) setOpen(false); });
  header.setAttribute('data-enhanced','');
  phone.addEventListener('change', fit);
  fit();
})();
