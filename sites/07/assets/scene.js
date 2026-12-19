'use strict';
// Adapted from the supplied pairing scene. The serving photos already include
// the matching pack, so the dish, description and shopping link change as one.
(() => {
  const host = document.querySelector('[data-taste-scene="pairing"]');
  const rows = [...host.querySelectorAll(':scope > article')];
  if (rows.length < 2 || !('inert' in host)) return;
  const menu = document.createElement('div');
  menu.className = 'tp-choose';
  menu.setAttribute('role','group');
  menu.setAttribute('aria-label','Choose a dish');
  const status = document.createElement('span');
  status.className = 'sr-only';
  status.setAttribute('role','status');
  const buttons = rows.map((row, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = row.className;
    button.textContent = row.querySelector('.tp-name').textContent;
    button.setAttribute('aria-pressed', String(i === 0));
    menu.append(button);
    return button;
  });
  host.prepend(menu, status);
  function change(index, restoring = true) {
    rows.forEach((row,i) => {
      row.inert = i !== index;
      row.toggleAttribute('data-tp-current',i === index);
    });
    Oria.remember('dish',index);
    // A choice at the bottom of a small screen should reveal its pairing.
    if (!restoring && host.clientHeight <= innerHeight - 48) {
      host.scrollIntoView({block:'nearest',inline:'nearest'});
    }
  }
  const initial = history.state?.dish ?? 0;
  change(0);
  host.setAttribute('data-tp-on','');
  Oria.photographs({buttons, views:rows, area:host, status, change, initial});
})();
