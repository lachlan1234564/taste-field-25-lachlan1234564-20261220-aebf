/* Shared markup. Nothing is loaded over the network at runtime. */
export const catalog = {
  price: 150,
  finishes: { poppy: 'Poppy red', cobalt: 'Cobalt blue' },
  arms: { short: { cm: 35, extra: 0 }, long: { cm: 50, extra: 30 } },
  mounts: { base: 'Desk base', clamp: 'Desk clamp' },
  fit: { minThickness: 15, maxThickness: 50, depth: 60, diameter: 180 },
  initial: { finish: 'poppy', arm: 'short', mount: 'base' }
};

export const paths = {
  home: 'index.html',
  configure: 'configure.html',
  guide: 'fitting-guide.html'
};

const icons = {
  bag: '<path d="M4.7 7.3h14.6l1.1 13H3.6l1.1-13Z"/><path d="M8.4 9.5V6.9a3.6 3.6 0 0 1 7.2 0v2.6"/>',
  menu: '<path d="M2.8 8.5h18.4m-18.4 7h18.4"/>',
  close: '<path d="M5.5 5.5l13 13m-13 0 13-13"/>',
  plus: '<path d="M5 12h14m-7-7v14"/>',
  minus: '<path d="M5 12h14"/>',
  right: '<path d="M2.5 12h18.6m-7.4-7.4L21.1 12l-7.4 7.4"/>',
  left: '<path d="M21.5 12H2.9m7.4-7.4L2.9 12l7.4 7.4"/>',
  down: '<path d="M12 3v17.7m-6.8-6.8 6.8 6.8 6.8-6.8"/>',
  up: '<path d="M12 21V3.3m-6.8 6.8L12 3.3l6.8 6.8"/>',
  check: '<path d="M4 12.4 9.5 18l11-12"/>',
  expand: '<path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5"/>',
  light: '<circle cx="12" cy="12" r="4.16"/><path d="M12 1.5v2.1m0 16.8v2.1M1.5 12h2.1m16.8 0h2.1M4.57 4.57l1.5 1.5m11.86 11.86 1.5 1.5M4.57 19.43l1.5-1.5M17.93 6.07l1.5-1.5"/>',
  ruler: '<g transform="rotate(-45 12 12)"><rect x="1.5" y="7.7" width="21" height="8.6" rx="1.3"/><path d="M5.4 7.8v3m3.3-3v2m3.3-2v3m3.3-3v2m3.3-2v3"/></g>',
  chevron: '<path d="M5 9l7 7 7-7"/>',
  previous: '<path d="m14.5 5-7 7 7 7"/>',
  next: '<path d="m9.5 5 7 7-7 7"/>',
  base: '<path d="M3 16c0-2.7 18-2.7 18 0v2c0 2.6-18 2.6-18 0v-2Zm0 0c0 2.7 18 2.7 18 0M12 15.2v-5M11.2 6.8l2.7-4.4"/><circle cx="12" cy="8.5" r="1.8"/>',
  clamp: '<path d="M6.4 7.7h10.2a1 1 0 0 1 1 1V16a1 1 0 0 1-1 1h-6.2m-4-7.3h9v3.4h-9m5.8-.1v8m-2 0h4M12 7.7V5.4m-.2-3.1 1-1.2"/><circle cx="12" cy="4.2" r="1.4"/>'
};
export function icon(name, size = 22) {
  return `<svg aria-hidden="true" focusable="false" class="icon icon-${name}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
}

// Three open rings share one centre and a single cut.
export const mark = `<svg aria-hidden="true" class="mark" width="36" height="36" viewBox="0 0 36 36" fill="none">
  <path d="M32.5 9.9a16 16 0 1 0 0 16.2M28.22 12.4a11.05 11.05 0 1 0 0 11.2M23.96 14.9a6.11 6.11 0 1 0 0 6.2" stroke="currentColor" stroke-width="3.05"/>
</svg>`;

function brand() {
  return `<a href="index.html" rel="home" class="brand" aria-label="Contour home">${mark}<span>Contour</span></a>`;
}

function links(page) {
  return Object.entries({home: 'Overview', configure: 'Configure', guide: 'Fitting guide'})
    .map(([id,text]) => `<a href="${paths[id]}"${id===page?' aria-current="page"':''}>${text}</a>`).join('\n');
}

export function header(page) {
  return `<a class="skip" href="#main">Skip to content</a>
  <header class="site-header" id="top">
    ${brand()}
    <nav class="main-nav" aria-label="Main">${links(page)}</nav>
    <div class="utilities">
      <button class="bag-button" type="button" aria-haspopup="dialog" aria-controls="bag" data-open="bag">${icon('bag',23)}<span>Bag (<span data-count>0</span>)</span></button>
      <button class="menu-button icon-button" type="button" aria-label="Open menu" aria-haspopup="dialog" aria-controls="menu" data-open="menu">${icon('menu',26)}</button>
    </div>
  </header>`;
}

export function footer(page) {
  return `<footer class="site-footer">
    ${brand()}
    <nav aria-label="Footer">${links(page)}</nav>
    <a class="to-top" href="#top">Back to top ${icon('up',17)}</a>
    <p>Demo shop. Prices in USD.</p>
  </footer>`;
}

export function dialogs(page) {
  return `<dialog id="menu" class="side-sheet site-menu" aria-labelledby="menu-title">
    <div class="sheet-heading"><h2 id="menu-title">Menu</h2>${close('menu')}</div>
    <nav aria-label="Mobile">${links(page)}</nav>
  </dialog>
  <dialog id="bag" class="side-sheet bag-sheet" aria-labelledby="bag-heading">
    <div class="sheet-heading">
      <h2 id="bag-heading">Your bag</h2>
      ${close('bag')}
    </div>
    <div class="bag-main">
      <div data-empty>
        ${icon('bag',40)}
        <p>Your bag is empty.</p>
        <a class="text-link" href="configure.html">Configure a lamp</a>
      </div>
      <ul class="bag-lines" aria-label="Lamps in your bag"></ul>
    </div>
    <div class="bag-footer">
      <div class="total-row" aria-live="polite" aria-atomic="true">
        <span>Total</span><span data-bag-total>$0 USD</span>
      </div>
      <p class="demo">This is a demo bag. No orders or payments are taken.</p>
      <button class="ts-button wide" type="button" data-close>Continue shopping</button>
    </div>
    <div role="status" class="visually-hidden" data-bag-status></div>
  </dialog>
  <template id="bag-line">
    <li class="bag-item">
      <img width="152" height="152" alt="">
      <div class="bag-product">
        <div class="line-name"><h3>Contour Desk Lamp</h3><span data-line-price></span></div>
        <p data-line-options></p>
        <div class="line-controls">
          <div class="quantity">
            <button data-delta="-1" type="button" aria-label="Decrease quantity">${icon('minus',16)}</button>
            <span data-quantity></span>
            <button data-delta="1" type="button" aria-label="Increase quantity">${icon('plus',16)}</button>
          </div>
          <a class="text-link" href="configure.html" data-edit>Edit</a>
          <button class="text-link" type="button" data-remove>Remove</button>
        </div>
      </div>
    </li>
  </template>`;
}
export function close(label) {
  return `<button type="button" class="icon-button close" aria-label="Close ${label}" data-close autofocus>${icon('close',25)}</button>`;
}
export function configure(text = 'Configure yours') {
  return `<a class="ts-button primary" href="configure.html"><span>${text}</span>${icon('right',22)}</a>`;
}
export function fitLink(text='Fitting guide') {
  return `<a class="fit-link" href="fitting-guide.html">${icon('ruler',20)}<span class="text-link">${text}</span></a>`;
}

export function swatches(id, names=false) {
  const options = Object.entries(catalog.finishes).map(([value, name]) => `
    <label class="swatch-option">
      <input type="radio" name="${id}-finish" data-option="finish" value="${value}" ${value===catalog.initial.finish?'checked':''}>
      <span aria-hidden="true" class="sample ${value}"></span>
      <span class="${names?'option-name':'visually-hidden'}">${name}</span>
    </label>`).join('');
  return `<fieldset class="finishes ${names?'named':''}">
    <legend class="${names?'':'visually-hidden'}">Finish</legend>
    <div class="swatches">${options}
      ${names?'':'<span class="current-finish" aria-hidden="true" data-finish>Poppy red</span>'}
    </div>
  </fieldset>`;
}

export function arms(id, compact=false) {
  return `<fieldset class="choices ${compact?'compact':''}">
    <legend class="${compact?'visually-hidden':''}">Arm length</legend>
    <div class="options">
      ${Object.entries(catalog.arms).map(([value, {cm,extra}]) => `
      <label class="option">
        <input type="radio" name="${id}-arm" data-option="arm" value="${value}" ${value===catalog.initial.arm?'checked':''}>
        <span>${cm} cm</span>
        ${extra?`<span class="extra">+$${extra}</span>`:''}
      </label>`).join('')}
    </div>
  </fieldset>`;
}

export function mounts(id, compact=false) {
  return `<fieldset class="choices ${compact?'compact':''}">
    <legend class="${compact?'visually-hidden':''}">Mount</legend>
    <div class="options">
      ${Object.entries(catalog.mounts).map(([value,name]) => `
      <label class="option">
        <input type="radio" name="${id}-mount" data-option="mount" value="${value}" ${value===catalog.initial.mount?'checked':''}>
        ${icon(value,24)} <span>${name}</span>
      </label>`).join('')}
    </div>
  </fieldset>`;
}

export function image(id, src, alt, { lazy=true, extra='', size=1200 } = {}) {
  return `<img src="assets/images/${src}.webp" width="${size}" height="${size}" alt="${alt}"${id?` data-photo="${id}"`:''}${lazy?' loading="lazy"':''} decoding="async" ${extra}>`;
}

export const summary = `<span data-summary>Poppy red · 35 cm arm · Desk base</span>`;
export const total = `<span data-total>$150 USD</span>`;

