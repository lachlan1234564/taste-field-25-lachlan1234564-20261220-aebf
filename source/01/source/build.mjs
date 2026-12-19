// Compile the shared templates to independently readable HTML. No runtime fetches.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { rooms, photos, icons } from './content.mjs';
const out = new URL('../site/', import.meta.url);
mkdirSync(out, { recursive: true });
const write = (file, html) => writeFileSync(new URL(file, out), html + '\n');
const entries = Object.entries(rooms);
const initial = rooms.garten;
const currency = amount => `${amount}&nbsp;€`;
const people = room => room.guests === 1 ? '1 Person' : '2 Personen';
const forWhom = room => room.guests === 1 ? 'für eine Person' : 'für zwei Personen';
const access = room => room.stepFree ? ' · stufenfrei' : '';
const icon = key => `<svg class="icon i-${key}" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${icons[key]}</svg>`;
const ferry = `<img src="assets/art/faehre.svg" width="194" height="103" alt="">`;
const logo = `<img src="assets/art/haus.svg" width="136" height="92" alt="">`;

function photo(id, sizes, attrs = '') {
  const url = `assets/img/${id}`;
  return `<img width="1920" height="1281" src="${url}-960.jpg"
        srcset="${url}-480.jpg 480w, ${url}-960.jpg 960w, ${url}-1440.jpg 1440w, ${url}.jpg 1920w"
        sizes="${sizes}" alt="${photos[id].alt}" ${attrs}>`;
}
function viewButton(id, sizes, className = '', attrs = '') {
  return `<button type="button" class="photo-button ${className}" data-photo="${id}" aria-haspopup="dialog" aria-label="${photos[id].caption} vergrößern">
      ${photo(id, sizes, attrs)}
      <span class="expand-icon">${icon('enlarge')}</span>
    </button>`;
}
function sliderButtons(scope) {
  return `<div class="gallery-keys" aria-label="Bildauswahl" role="group">
    <button class="icon-button" type="button" data-${scope}-prev aria-label="Vorheriges Bild">${icon('prev')}</button>
    <span class="gallery-count" aria-hidden="true"><span data-${scope}-num>1</span> <span class="divider">/</span> ${Object.keys(photos).length}</span>
    <button class="icon-button" type="button" data-${scope}-next aria-label="Nächstes Bild">${icon('next')}</button>
  </div>`;
}

function navigation(page) {
  const home = page === 'index';
  const origin = home ? '' : 'index.html';
  const current = rooms[page] ? 'zimmer' : page;
  const active = which => current === which ? ' aria-current="page"' : '';
  return `<header class="masthead">
    <nav class="menu" aria-label="Hauptmenü" data-ts-menu>
      <a class="mark" href="${home ? '#anfang' : 'index.html'}" aria-label="Haus Ufer, Startseite" rel="home">${logo}</a>
      <a href="${origin}#anfang"${active('index')} data-nav="index"><span class="long-nav">Das </span>Haus</a>
      <a href="${origin}#zimmer"${active('zimmer')} data-nav="zimmer">Zimmer</a>
      <a href="${origin}#lage" data-nav="lage">Lage</a>
      <a href="${page === 'anfrage' ? '#anfang' : 'anfrage.html'}"${active('anfrage')} data-ts-keep data-nav="anfrage">Anfrage</a>
    </nav>
  </header>`;
}
function footer(page) {
  const origin = page === 'index' ? '' : 'index.html';
  return `<footer class="ts-end">
  <div class="footer-inner">
    <div class="ts-identity">
      <a href="${origin}#anfang" aria-label="Haus Ufer, Startseite">${logo}<span>Haus Ufer</span></a>
      <p>Gmunden am Traunsee<br>Österreich</p>
    </div>
    <nav class="ts-routes" aria-label="Zimmer im Haus Ufer">
      <a href="${origin}#zimmer">Zimmer vergleichen</a>
      ${entries.map(([id, room]) => `<a href="${id}.html">${room.name}</a>`).join('\n      ')}
    </nav>
    <nav class="ts-routes" aria-label="Aufenthalt">
      <a href="${origin}#lage">Lage und Fähre</a>
      <a href="${origin}#aufenthalt">Reisedaten wählen</a>
      <a href="${page === 'anfrage' ? '#inhalt' : 'anfrage.html'}">Anfrage vorbereiten</a>
    </nav>
    <a href="#anfang" class="to-top">Nach oben ${icon('up')}</a>
    <div class="ts-terms">
      <span>Haus Ufer ist ein fiktives Gästehaus. Alle Fotos sind Beispielbilder.</span>
      <a href="bildnachweise.html">Bildnachweise</a>
    </div>
  </div>
</footer>`;
}

function gallery() {
  return `<dialog id="bilder" class="gallery-dialog" aria-label="Bilder des Gästehauses">
  <div class="gallery-inner">
    <div class="gallery-tools">
      <span>Haus Ufer</span>
      <button class="icon-button" type="button" data-close aria-label="Galerie schließen" autofocus>${icon('close')}</button>
    </div>
    <div class="gallery-frame" data-gallery-frame></div>
    <div class="gallery-bar">
      <div>
        <p data-gallery-caption aria-live="polite" aria-atomic="true"></p>
        <a href="bildnachweise.html">R.List · CC BY-SA 4.0</a>
      </div>
      ${sliderButtons('gallery')}
    </div>
    <p class="sr-only" role="status" data-gallery-status></p>
  </div>
</dialog>`;
}

function opening() {
  return `<section class="ts-salon" aria-labelledby="titel">
    <div class="intro">
      <h1 class="title ts-title" id="titel">Haus Ufer</h1>
      <p class="location">Gästehaus in Gmunden am Traunsee</p>
    </div>
    <div class="other">
      ${viewButton('zimmer', '(max-width: 760px) 80vw, 48vw', 'portrait', 'fetchpriority="high"')}
    </div>
    <figure class="work">
      ${viewButton('hof-a', '(max-width: 760px) 95vw, 53vw', 'landscape', 'fetchpriority="high" data-lead')}
      <figcaption class="gallery-bar">
        <span aria-live="polite" aria-atomic="true" data-lead-caption>${photos['hof-a'].caption}</span>
        ${sliderButtons('lead')}
      </figcaption>
    </figure>
    <div class="context">
      <p>Drei Zimmer mit Frühstück. Ab 92&nbsp;€ pro&nbsp;Nacht.</p>
      <a class="ts-button choose" href="#zimmer">Zimmer wählen ${icon('down')}</a>
    </div>
    <a class="ferry-note" href="#lage">${ferry}<span>6 Min. zu Fuß<br>zur Fähre</span></a>
  </section>`;
}

function comparison() {
  return `<div class="ts-flow rooms-flow" id="zimmer">
    <div class="rooms-layout">
      <section class="piece-2 room-stage" aria-labelledby="rooms-title">
        <h2 class="ts-title" id="rooms-title">Unsere Zimmer</h2>
        <div class="work">
          <figure data-taste-scene="panes" data-focus="52 54">
            <div class="ts-window" data-room-visual>
              ${photo(initial.photo, '(max-width: 760px) 94vw, 53vw', 'loading="lazy" data-room-photo')}
            </div>
          </figure>
          <button class="expand-icon" type="button" data-photo="${initial.photo}" aria-label="Zimmer Garten vergrößern" aria-haspopup="dialog">${icon('enlarge')}</button>
        </div>
      </section>
      <section class="piece-4 room-rates" aria-label="Zimmerauswahl">
        <p id="rate-basis">Preise pro Nacht mit Frühstück.</p>
        <fieldset aria-describedby="rate-basis">
          <legend class="sr-only">Zimmer wählen</legend>
          ${entries.map(([id, room]) => `<label class="rate">
            <input type="radio" name="zimmer" value="${id}" ${id === 'garten' ? 'checked' : ''}>
            <span class="rate-label"><span class="rate-name">${room.name}</span>
              <span class="capacity">${people(room)}${access(room)}</span>
            </span>
            <span class="rate-value">
              <span data-room-rate="${id}">${currency(room.rate)}</span>
              <span class="capacity per-night" hidden>${currency(room.rate)} / Nacht</span>
            </span>
          </label>`).join('\n          ')}
        </fieldset>
      </section>
      <section class="piece-3 room-difference" aria-label="Zimmer im Detail">
        <div class="room-remark" aria-live="polite" aria-atomic="true">
          <p data-room-note>${initial.note}</p>
        </div>
        <a href="garten.html" class="inline-link" data-room-link>Zimmer Garten ansehen</a>
      </section>
      <a class="ts-button reverse rate-action" href="#aufenthalt"><span>Reisedaten wählen</span> ${icon('calendar')}</a>
    </div>
  </div>`;
}

function chapter() {
  return `<div class="house-tour" data-taste-chapter="field">
    <section class="piece-5">
      <div class="tc-art">
        ${viewButton('kueche', '(max-width: 760px) 90vw, 52vw', '', 'loading="lazy"')}
      </div>
      <div class="tc-copy">
        <h2 class="ts-title">Frühstück im Haus</h2>
        <p>Das Frühstück gehört zu jeder Übernachtung. Im Doppelzimmer ist es für beide Gäste inklusive.</p>
      </div>
    </section>
    <section class="piece-6" id="lage">
      <div class="tc-art">
        ${viewButton('hof-b', '(max-width: 760px) 90vw, 48vw', '', 'loading="lazy"')}
      </div>
      <div class="tc-copy">
        ${ferry}
        <h2 class="ts-title">Zur Fähre</h2>
        <p>Vom Haus Ufer in Gmunden sind es sechs Minuten zu Fuß bis zur Fähre am Traunsee.</p>
      </div>
    </section>
  </div>`;
}

function selectRoom(id) {
  return `<div class="field room-select">
    <label for="zimmerwahl">Zimmer</label>
    <div class="select-wrap">
      <select id="zimmerwahl" name="zimmerwahl">
        ${entries.map(([key, room]) => `<option value="${key}" ${key === id ? 'selected' : ''}>${room.name} · ${people(room)} · ${currency(room.rate)} / Nacht</option>`).join('\n        ')}
      </select>
      ${icon('chevron')}
    </div>
  </div>`;
}

function dates() {
  return `<div class="dates">
    ${['Anreise','Abreise'].map((name,i)=> `<div class="field date-field">
      <label for="${name.toLowerCase()}">${name}</label>
      <div class="date-wrap">
        <input type="date" id="${name.toLowerCase()}" name="${name.toLowerCase()}" lang="de-AT" min="2000-01-01" max="9999-12-${i ? 31 : 30}" required aria-describedby="date-error">
        <span class="date-value" data-day-label="${i}" aria-hidden="true">TT.MM.JJJJ</span>
        <button type="button" class="date-open" aria-haspopup="dialog" aria-describedby="date-error" data-open-date="${i}" aria-label="Kalender für ${name} öffnen">${icon('calendar')}</button>
      </div>
    </div>`).join('\n    ')}
    <p class="message error" role="alert" id="date-error" hidden></p>
  </div>`;
}

function calendar() {
  return `<dialog class="calendar" id="kalender" aria-labelledby="calendar-title">
    <div class="calendar-inner">
      <div class="calendar-head">
        <h2 class="ts-title" id="calendar-title">Reisedaten wählen</h2>
        <button class="icon-button" data-close type="button" aria-label="Kalender schließen">${icon('close')}</button>
      </div>
      <div class="date-summary" aria-label="Reisezeitraum">
        <button type="button" data-mode="0">Anreise<strong>Datum wählen</strong></button>
        <button type="button" data-mode="1">Abreise<strong>Datum wählen</strong></button>
      </div>
      <p id="calendar-help" class="sr-only">Mit den Pfeiltasten einen Tag wählen. Mit der Eingabetaste bestätigen. Mit Escape schließen.</p>
      <div class="month-nav">
        <button type="button" class="icon-button" aria-label="Vorheriger Monat" data-month="-1">${icon('chevronLeft')}</button>
        <button type="button" class="icon-button" aria-label="Nächster Monat" data-month="1">${icon('chevronRight')}</button>
      </div>
      <div class="months"></div>
      <div class="calendar-status" aria-live="polite" aria-atomic="true"></div>
      <div class="calendar-actions">
        <button type="button" class="inline-link" data-clear>Zurücksetzen</button>
        <button type="button" class="ts-button" data-apply>Daten übernehmen</button>
      </div>
    </div>
  </dialog>`;
}

function result(id, compact = false) {
  const room = rooms[id];
  return `<div class="estimate${compact ? ' compact' : ''}" aria-live="polite" aria-atomic="true">
    <p class="subtotal" data-breakdown>${currency(room.rate)} pro Nacht ${forWhom(room)}</p>
    <div class="total"><span>Gesamtpreis</span> <strong data-price>–</strong></div>
    <p data-inclusive>Frühstück inklusive</p>
  </div>`;
}
function selectedRoom(id) {
  const room = rooms[id];
  return `<div class="selected" data-summary>
    <div class="thumb">${photo(room.photo, '(max-width: 760px) 110px, 185px', 'loading="lazy" data-summary-photo')}</div>
    <div class="selected-details">
      <h3 class="ts-title" data-room-name>${room.name}</h3>
      <span data-room-capacity>${people(room)}${access(room)}</span>
      <a class="inline-link" href="${id}.html" data-room-link>Zimmerdetails</a>
    </div>
  </div>`;
}
function planner() {
  return `<div data-taste-surface="window" class="stay-surface">
    <div class="ts-light" aria-hidden="true"></div>
    <div class="ts-flow plan-layout" id="aufenthalt">
      <section class="piece-7">
        <h2 class="ts-title">Ihr Aufenthalt</h2>
        <div class="controls">
          ${selectRoom('garten')}
          ${dates()}
        </div>
      </section>
      <section class="piece-8" aria-label="Gewählter Aufenthalt">
        ${selectedRoom('garten')}
        ${result('garten')}
        <a class="ts-button" href="anfrage.html" data-continue>Zur Anfrage ${icon('next')}</a>
      </section>
    </div>
  </div>`;
}

function roomPage(id, room) {
  return `<article class="detail page-body">
    <div class="detail-intro">
      <a class="back-link" href="index.html#zimmer">${icon('prev')} Alle Zimmer</a>
      <h1 class="ts-title">Zimmer ${room.name}</h1>
    </div>
    <figure class="detail-figure">
      ${viewButton(room.photo, '(max-width: 850px) 95vw, 50vw', 'detail-photo', 'fetchpriority="high"')}
      <figcaption class="gallery-bar">
        <span>${id === 'dach' ? 'Gartenseite · Außenansicht' : 'Beispielbild'}</span>
        <button type="button" class="inline-link" data-photo="${room.photo}" aria-haspopup="dialog">Alle Bilder</button>
      </figcaption>
    </figure>
    <div class="detail-description">
      <h2 class="night-price"><span>${currency(room.rate)}</span> pro Nacht</h2>
      <ul class="features">
        <li>${icon('guest')} ${room.guests === 1 ? 'Einzelzimmer für eine Person' : 'Doppelzimmer für zwei Personen'}</li>
        <li>${icon('cup')} Frühstück inklusive</li>
        ${room.stepFree ? `<li>${icon('steps')} Stufenfrei erreichbar</li>` : ''}
      </ul>
    </div>
    <section class="detail-stay" aria-label="Reisedaten und Preis">
      ${dates()}
      ${result(id, true)}
      <a class="ts-button" href="anfrage.html?zimmer=${id}" data-continue>Zur Anfrage ${icon('next')}</a>
    </section>
  </article>
  <section class="other-rooms">
    <div>
      <h2 class="ts-title">Die anderen Zimmer</h2>
      <div class="more-choices">
        ${entries.filter(([key]) => key !== id).map(([key, item]) => `<a class="room-reference" href="${key}.html">
          ${photo(item.photo, '(max-width: 760px) 110px, 185px', 'loading="lazy"')}
          <div><h3 class="ts-title">${item.name}</h3><p>${people(item)}${access(item)}</p>
          <p>${currency(item.rate)} pro Nacht</p>
          <p data-reference-rate="${key}" hidden></p></div> ${icon('next')}
        </a>`).join('\n        ')}
      </div>
    </div>
  </section>`;
}
function enquiry() {
  return `<div class="page-body inquiry">
    <div class="inquiry-intro">
      <a class="back-link" href="index.html#zimmer">${icon('prev')} Alle Zimmer</a>
      <h1 class="ts-title" id="inquiry-title">Ihre Anfrage</h1>
      <p data-privacy>Hier erstellen Sie einen Entwurf. Es wird nichts verschickt oder reserviert.</p>
    </div>
    <div class="controls" data-edit>
      ${selectRoom('garten')}
      ${dates()}
    </div>
    <section class="check-stay" aria-label="Ihr Aufenthalt">
      ${selectedRoom('garten')}
      <p data-stay-span hidden></p>
      ${result('garten')}
    </section>
    <div class="about-guest" data-edit>
      <fieldset class="guest-fields">
        <legend>Ihre Angaben <span>(optional)</span></legend>
        <div class="field">
          <label for="name">Name</label>
          <input type="text" id="name" maxlength="100" autocomplete="off">
        </div>
        <div class="field">
          <label for="email">E-Mail-Adresse</label>
          <input type="email" id="email" autocomplete="off" maxlength="180" aria-describedby="mail-error">
          <p id="mail-error" class="message error" role="alert" hidden>Bitte prüfen Sie die E-Mail-Adresse oder lassen Sie das Feld leer.</p>
        </div>
        <div class="field">
          <label for="wuensche">Fragen oder Wünsche</label>
          <textarea id="wuensche" rows="3" maxlength="1500"></textarea>
        </div>
      </fieldset>
      <button class="ts-button" type="button" id="prepare">Anfrage vorbereiten ${icon('edit')}</button>
    </div>
    <section class="draft" hidden aria-label="Vorbereitete Anfrage">
      <label for="draft-text">Anfragetext</label>
      <textarea id="draft-text" rows="13" readonly spellcheck="false"></textarea>
      <div class="draft-actions">
        <button class="ts-button" type="button" id="copy">Text kopieren ${icon('copy')}</button>
        <button class="inline-link" type="button" id="revise">Angaben ändern</button>
      </div>
      <p role="status" id="copy-status"></p>
    </section>
  </div>`;
}

const creditSource = readFileSync(new URL('../inputs/CREDITS.md', import.meta.url), 'utf-8');
const creditRE = /- .([^`]+). — \[([^\]]+)\]\(([^)]+)\)/g;
function credits() {
  return `<article class="page-body sources">
    <div class="sources-intro">
      <a href="index.html" class="back-link">${icon('prev')} Zur Startseite</a>
      <h1 class="ts-title">Bild&shy;nachweise</h1>
      <p>Haus Ufer ist ein fiktives Gästehaus in Gmunden. Die Fotos zeigen das Gästehaus Oberjäger in Lackenbach und dienen hier als Beispiele. Die Zimmernamen gehören zum fiktiven Angebot.</p>
      <p>Alle sechs Fotografien stammen von R.List und stehen unter der Lizenz <strong>Creative Commons Namensnennung – Weitergabe unter gleichen Bedingungen 4.0 International</strong> (CC BY-SA 4.0). Die verkleinerten Fassungen und die im Layout gezeigten Ausschnitte stehen unter derselben Lizenz.</p>
      <p class="source-url">https://creativecommons.org/licenses/by-sa/4.0/</p>
    </div>
    <div class="photo-sources">
      ${[...creditSource.matchAll(creditRE)]
        .sort((a,b) => Object.keys(photos).indexOf(a[1].split('.')[0]) - Object.keys(photos).indexOf(b[1].split('.')[0]))
        .map(([,file,title,url])=>{
        const key = file.split('.')[0];
        return `<figure>
        ${viewButton(key, '(max-width: 760px) 88vw, 31vw', '', 'loading="lazy"')}
        <figcaption><strong>${title}</strong><span>R.List · Wikimedia Commons · CC BY-SA 4.0</span><span class="source-url">${decodeURIComponent(url)}</span></figcaption>
      </figure>`;
      }).join('\n      ')}
    </div>
    <div class="source-notes">
      <h2 class="ts-title">Schrift und Gestaltung</h2>
      <p>Figtree von The Figtree Project Authors, <a href="assets/styles/OFL.txt">SIL Open Font License 1.1</a>.</p>
      <p>Die Zeichnungen und Symbole sind für Haus Ufer entstanden. Teile der Gestaltung und der Animationen basieren auf Taste Skill 2.6 von Leonxlnx, <a href="assets/LICENSE.txt">MIT-Lizenz</a>.</p>
    </div>
  </article>`;
}

function document(page, title, description, content) {
  const home = page === 'index';
  const hasCalendar = page !== 'bildnachweise';
  const scripts = ['menu', 'house', ...hasCalendar ? ['calendar'] : [], ...home ? ['scene', 'chapter'] : []];
  const styles = ['font', 'base', 'menu', ...home ? ['opening', 'body', 'scene', 'chapter', 'surface'] : ['pages'], ...hasCalendar ? ['stay'] : []];
  return `<!doctype html>
<html lang="de-AT">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f9f7f0">
  <meta name="description" content="${description}">
  <meta name="referrer" content="no-referrer">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; base-uri 'none'; object-src 'none'; form-action 'none'; connect-src 'none'; img-src 'self' data:; font-src 'self' data:; style-src 'self' 'unsafe-inline'">
  <title>${title}</title>
  <link rel="icon" type="image/svg+xml" href="assets/art/icon.svg">
  ${styles.map(s => `<link rel="stylesheet" href="assets/styles/${s}.css">`).join('\n  ')}
  <script type="application/json" id="house-data">${JSON.stringify({rooms, photos}).replace(/</g,'\\u003c')}</script>
  ${scripts.map(s => `<script defer src="assets/scripts/${s}.js"></script>`).join('\n  ')}
</head>
<body id="anfang" data-page="${page}">
  <a href="#inhalt" class="skip">Zum Inhalt</a>
  ${navigation(page)}
  <main id="inhalt">
  ${content}
  </main>
  ${footer(page)}
  ${gallery()}
  ${hasCalendar ? calendar() : ''}
  <noscript>Zum Berechnen des Preises und Vorbereiten der Anfrage aktivieren Sie bitte JavaScript.</noscript>
</body>
</html>`;
}
write('index.html', document('index','Haus Ufer · Gästehaus in Gmunden am Traunsee',
  'Drei Zimmer in Gmunden ab 92 € pro Nacht mit Frühstück. Wählen Sie Ihr Zimmer und Ihre Reisedaten und bereiten Sie eine Anfrage vor.',
  [opening(), comparison(), chapter(), planner()].join('\n  ')));
for (const [id,room] of entries) {
  write(`${id}.html`, document(id, `Zimmer ${room.name} · Haus Ufer in Gmunden`,
    `Zimmer ${room.name} ${forWhom(room)}. ${room.rate} € pro Nacht, Frühstück inklusive. ${room.stepFree ? 'Stufenfreier Zugang.' : 'Gesamtpreis berechnen und Anfrage vorbereiten.'}`, roomPage(id,room)));
}
write('anfrage.html', document('anfrage', 'Anfrage vorbereiten · Haus Ufer',
  'Wählen Sie ein Zimmer und Ihre Reisedaten. Prüfen Sie den Gesamtpreis und erstellen Sie einen Anfrageentwurf für Haus Ufer in Gmunden.', enquiry()));
write('bildnachweise.html', document('bildnachweise', 'Bildnachweise · Haus Ufer',
  'Quellen und Lizenzen der Fotografien, der Schrift und der Illustrationen auf der Beispielseite Haus Ufer.', credits()));
console.log('Haus Ufer · 6 Seiten erstellt.');

