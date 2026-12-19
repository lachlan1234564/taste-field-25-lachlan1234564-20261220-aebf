import {rooms, photos, questions} from './data.mjs';
export const roomEntries = Object.entries(rooms);
export const photoEntries = Object.entries(photos);

const drawings = {
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  left: '<path d="M20 12H4m6 6-6-6 6-6"/>',
  down: '<path d="M12 3v17m-6-6 6 6 6-6"/>',
  up: '<path d="M12 21V4m-6 6 6-6 6 6"/>',
  plus: '<path d="M4 12h16M12 4v16"/>',
  grid: '<rect x="3.5" y="3.5" width="6.5" height="6.5" rx=".5"/><rect x="14" y="3.5" width="6.5" height="6.5" rx=".5"/><rect x="3.5" y="14" width="6.5" height="6.5" rx=".5"/><rect x="14" y="14" width="6.5" height="6.5" rx=".5"/>',
  expand: '<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  close: '<path d="m5 5 14 14M5 19 19 5"/>',
  menu: '<path d="M2 8h20M2 16h20"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="16" rx="2.1"/><path d="M7.8 3v4m8.4-4v4M4.4 10.2h15.2"/>',
  copy: '<rect x="7.5" y="7" width="13" height="14" rx="1.8"/><path d="M16 4V3H5a1.5 1.5 0 0 0-1.5 1.5V17h1"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  pencil: '<path d="m4 16-.8 5 5-.8L21 7.4a2 2 0 0 0 0-2.8l-1.5-1.5a2 2 0 0 0-2.8 0L4 16zm10.5-10.5 4.3 4.3"/>',
  pin: '<path d="M19 10c0 5-7 11-7 11s-7-6-7-11a7 7 0 1 1 14 0z"/><circle cx="12" cy="10" r="2.4"/>',
};
export const icon = name => `<svg aria-hidden="true" class="icon i-${name}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${drawings[name]}</svg>`;
export const guestCount = r => r.guests === 1 ? '1 Person' : '2 Personen';
export const srcset = key => [480, 800, 1200, 1600, 1920].map(w => `assets/fotos/${key}${w === 1920 ? '.jpg' : '-' + w + '.webp'} ${w}w`).join(', ');
export function image(key, size, {attr = '', alt = photos[key].alt, now = false} = {}) {
  return `<img src="assets/fotos/${key}.jpg" srcset="${srcset(key)}" sizes="${size}" width="1920" height="1281" alt="${alt}" decoding="async" ${now ? '' : 'loading="lazy" '}${attr}>`;
}
export const brand = (home = false) => `<a href="${home ? '#haus' : 'index.html'}" class="brand" rel="home" aria-label="Haus Ufer, Startseite"><img src="assets/haus.svg" alt="" width="54" height="50">Haus Ufer</a>`;

export function menu(current) {
  const home = current === 'haus';
  const link = (id, text) => `<a href="${home ? '' : 'index.html'}#${id}"${id === current ? ' aria-current="page"' : ''}>${text}</a>`;
  return `<header class="masthead">
    ${brand(home)}
    <nav class="menu" id="navigation" aria-label="Hauptnavigation">
      ${link('haus','Das Haus')}
      ${link('zimmer','Zimmer &amp; Preise')}
      ${link('lage','Frühstück &amp; Lage')}
    </nav>
    <a class="quick" href="anfrage.html" data-stay-link${current === 'anfrage' ? ' aria-current="page"' : ''}>${icon('calendar')}<span>Anfragen</span></a>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-label="Menü öffnen" aria-controls="navigation" hidden>${icon('menu')}${icon('close')}</button>
  </header>`;
}

export function footer(home = false) {
  return `<footer class="ts-end">
    <div class="ts-identity">${brand(home)}<p>Gmunden am Traunsee<br>Österreich</p></div>
    <nav class="ts-routes" aria-label="Zimmer">
      ${roomEntries.map(([key,r]) => `<a href="${key}.html" data-room-link="${key}">Zimmer ${r.name}</a>`).join('\n      ')}
    </nav>
    <nav class="ts-service" aria-label="Aufenthalt">
      <a href="${home ? '' : 'index.html'}#zimmer">Zimmer &amp; Preise</a>
      <a href="${home ? '' : 'index.html'}#lage">Frühstück &amp; Lage</a>
      <a href="anfrage.html" data-stay-link>Anfrage vorbereiten</a>
    </nav>
    <div class="ts-terms"><a href="bildnachweise.html">Bildnachweise</a><span>Lokale Demoversion</span></div>
    <a href="#haus" class="circle to-top" aria-label="Zurück nach oben">${icon('up')}</a>
  </footer>`;
}

export function photoButton(key, sizes, options = {}) {
  const {label = photos[key].title, className = '', expand = true} = options;
  return `<button type="button" class="photo-link ${className}" data-picture="${key}" aria-haspopup="dialog" aria-controls="bilder" aria-label="${label} vergrößern">${image(key, sizes, options)}${expand ? `<span class="expand">${icon('expand')}</span>` : ''}</button>`;
}
export function arrows(area) {
  return `<div class="arrows">
    <button type="button" class="circle" data-back aria-label="Vorheriges Bild${area}">${icon('left')}</button>
    <button type="button" class="circle" data-forward aria-label="Nächstes Bild${area}">${icon('arrow')}</button>
  </div>`;
}

export function viewer() {
  return `<dialog class="viewer" id="bilder" aria-label="Bilder von Haus Ufer">
    <div class="viewer-shell">
      <div class="viewer-top"><p aria-live="polite"><span data-counter></span><span data-photo-title></span></p>
        <button class="circle" type="button" data-close aria-label="Bilder schließen" autofocus>${icon('close')}</button>
      </div>
      <div class="viewer-stage" data-stage></div>
      <div class="viewer-bottom">${arrows('')}
        <div class="thumbs" role="group" aria-label="Bild auswählen">${photoEntries.map(([key,{title}]) => `<button type="button" data-thumb="${key}" aria-label="${title}"><img loading="lazy" src="assets/fotos/${key}-480.webp" width="72" height="48" alt=""></button>`).join('')}</div>
        <small>Foto von R.List · <span>CC BY-SA 4.0</span><br><a href="bildnachweise.html">Bildnachweise</a></small>
      </div>
      <p role="status" class="viewer-status"></p>
    </div>
  </dialog>`;
}
export function questionsForm() {
  return `<fieldset class="questions">
    <legend>Wonach möchten Sie fragen?</legend>
    ${Object.entries(questions).map(([id,[name]]) => `<label><input type="checkbox" name="frage" value="${id}"><span>${icon('check')}</span>${name}</label>`).join('\n    ')}
  </fieldset>`;
}

export function roomSelect() {
  return `<div class="field room-field">
    <label for="zimmerwahl">Zimmer</label>
    <div class="field-control">
      <select id="zimmerwahl" name="zimmer">
        ${roomEntries.map(([key,r]) => `<option value="${key}">${r.name} · ${guestCount(r)} · ${r.price} € pro Nacht</option>`).join('\n        ')}
      </select>${icon('chevron')}
    </div>
  </div>`;
}

export function dateFields() {
  return `<div class="date-fields">
    ${['Anreise', 'Abreise'].map(label => {
      const id = label.toLowerCase();
      return `<div class="field">
        <label for="${id}">${label}</label>
        <div class="field-control date-control">
          <input id="${id}" name="${id}" type="text" inputmode="numeric" autocomplete="off" placeholder="TT.MM.JJJJ" required aria-describedby="${id}-fehler" maxlength="10">
          <button type="button" class="date-open" data-calendar="${id}" aria-haspopup="dialog" aria-label="Kalender für die ${label} öffnen">${icon('calendar')}</button>
        </div>
        <p class="error" id="${id}-fehler" role="alert" hidden></p>
      </div>`;
    }).join('\n    ')}
  </div>`;
}
export const rateOutput = (room = rooms.garten) => `<div class="cost" role="status" aria-live="polite" aria-atomic="true">
    <div class="cost-main"><span data-price-label>Preis pro Nacht</span><strong data-price>${room.price} €</strong></div>
    <p data-calculation>${room.name} für ${guestCount(room)}, Frühstück inklusive.</p>
  </div>`;

export const calendarDialog = () => `<dialog id="kalender" class="calendar" aria-labelledby="kalender-titel">
  <header><h2 class="ts-title" id="kalender-titel" aria-live="polite">Anreise wählen</h2><button type="button" class="circle" aria-label="Kalender schließen" data-close>${icon('close')}</button></header>
  <div class="month-nav">
    <button class="circle" data-previous type="button" aria-label="Vorheriger Monat">${icon('left')}</button>
    <span id="monat" aria-live="polite"></span>
    <button class="circle" data-next type="button" aria-label="Nächster Monat">${icon('arrow')}</button>
  </div>
  <div class="calendar-days" role="grid" aria-labelledby="monat"></div>
  <div class="calendar-actions"><button type="button" class="text-link" data-clear>Datum löschen</button><button type="button" class="text-link" data-first>Heute</button></div>
</dialog>`;
export function stayPreview(key, showLink = true) {
  const r = rooms[key];
  return `<aside class="stay-preview" aria-label="Ihr Aufenthalt" data-stay-preview>
    <div class="stay-image" data-stay-image>${image(r.photo,'(max-width: 760px) 90vw, 37vw',{now:true})}</div>
    <div class="stay-about"><h2 class="ts-title" data-room-name>Zimmer ${r.name}</h2>
      <p><span data-stay-facts>${guestCount(r)}</span><span data-step-free${r.access ? '' : ' hidden'}>&nbsp;· Stufenlos</span><span class="includes">Frühstück inklusive</span></p>
      ${showLink ? `<a class="text-link" data-detail href="${key}.html">Zimmer ansehen</a>` : ''}
    </div>
  </aside>`;
}

