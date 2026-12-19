// Generate the HTML from the shared, local programme. Run with Node from any directory.
import { copyFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import '../site/assets/programm.js';
const { days, films, shows, prices } = globalThis.KinoNord;
const output = fileURLToPath(new URL('../site/', import.meta.url));
copyFileSync(new URL('../CREDITS.md', import.meta.url), output+'CREDITS.md');

const glyphs = {
  ticket: '<path d="M3 5h18v4.3a2.7 2.7 0 0 0 0 5.4V19H3v-4.3a2.7 2.7 0 0 0 0-5.4z"/><path d="M15 5v2m0 4v2m0 4v2"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  forward: '<path d="M3 12h18m-8-8 8 8-8 8"/>',
  back: '<path d="M21 12H3m8-8-8 8 8 8"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  down: '<path d="m5 9 7 7 7-7"/>',
  up: '<path d="M12 21V3m-8 8 8-8 8 8"/>',
  cc: '<rect x="1.75" y="4.5" width="20.5" height="15" rx="2"/><path d="M10 10a2.25 2.25 0 0 0-4.25 1v2A2.25 2.25 0 0 0 10 14m8-4a2.25 2.25 0 0 0-4.25 1v2A2.25 2.25 0 0 0 18 14"/>',
  menu: '<path d="M2 8h20M2 16h20"/>',
  x: '<path d="m5 5 14 14M5 19 19 5"/>',
  pin: '<path d="M20 10c0 5.4-8 12-8 12S4 15.4 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.75"/>',
  plus: '<path d="M5 12h14m-7-7v14"/>',
  minus: '<path d="M5 12h14"/>',
  edit: '<path d="m15 5 4 4M4 16l12-12a2.83 2.83 0 0 1 4 4L8 20l-5 1z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.25"/>'
};
const icon = name => `<svg class="icon icon-${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${glyphs[name]}</svg>`;

const rayMark = `<svg class="burst" viewBox="0 0 48 48" aria-hidden="true" fill="currentColor">${Array.from({ length: 8 }, (_, i) => `<path transform="rotate(${i * 22.5} 24 24)" d="M21.85 1h4.3L25 24l1.15 23h-4.3L23 24Z"/>`).join('')}<circle cx="24" cy="24" r="6"/></svg>`;
const letters = `<svg class="lettering" fill="currentColor" viewBox="0 0 184 32" aria-hidden="true">
  <path d="M0 1h7.5v12L13 1h8l-7.3 14L21 31h-8.4L7.5 18v13H0zm23 0h7.6v30H23zm11 0h7.4l6.5 15V1H55v30h-7.4L41 15.8V31h-7z"/>
  <path fill-rule="evenodd" d="M58 10Q58 .4 68.7.4T79.4 10v12q0 9.6-10.7 9.6T58 22zm7.6-.5v13c0 4.1 6.2 4.1 6.2 0v-13c0-4.1-6.2-4.1-6.2 0z"/>
  <path d="M90 1h7.4l6.5 15V1h7.1v30h-7.4L97 15.8V31h-7z"/>
  <path fill-rule="evenodd" d="M114 10q0-9.6 10.7-9.6t10.7 9.6v12q0 9.6-10.7 9.6T114 22zm7.6-.5v13c0 4.1 6.2 4.1 6.2 0v-13c0-4.1-6.2-4.1-6.2 0zM138.4 1H149q10 0 10 9.2 0 6.3-4.6 8.5l5.6 12.3h-8.3l-4.4-11h-1.5v11h-7.4zm7.4 6v7h2q3.6 0 3.6-3.5T147.8 7zM162 1h10.7q10.6 0 10.6 10.2v9.6Q183.3 31 172.7 31H162zm7.5 6.3v17.4h2.7q3.5 0 3.5-3.6V10.9q0-3.6-3.5-3.6z"/>
</svg>`;
const logo = `<a class="brand" href="index.html" rel="home" aria-label="Kino Nord Bremen, Startseite">${rayMark}${letters}</a>`;
writeFileSync(output + 'assets/stern.svg', rayMark.replace('class="burst"', 'xmlns="http://www.w3.org/2000/svg"').replace('currentColor', '#ffda52'));
const link = (title, url) => `<a class="line-link" href="${url}">${title}${icon('forward')}</a>`;
const ticketLink = (show, title = 'Tickets', style = 'btn-dark') =>
  `<a class="btn ${style}" href="tickets.html?vorstellung=${show.id}" aria-label="${title} für ${show.film.title}, ${show.day.name}, ${show.time} Uhr">${icon('ticket')}${title}</a>`;
const pic = (name, alt, sizes, options = '') => {
  const isWide = name.includes('-szene');
  const steps = isWide ? [480, 960, 1920] : ['kino-nord','saal'].includes(name) ? [768, 1536] : [320, 640, 1024];
  const src = size => `assets/fotos/${name}-${size}.webp`;
  const [w,h] = isWide ? [1920, 818] : ['kino-nord','saal'].includes(name) ? [1536,1024] : [1024,1536];
  return `<img src="${src(steps[0])}" srcset="${steps.map(size => `${src(size)} ${size}w`).join(', ')}" sizes="${sizes}" alt="${alt}" width="${w}" height="${h}" ${options}>`;
};
const poster = (film, sizes, options='') => pic(film.id, film.poster, sizes, options);
const still = (film, sizes, options='') => pic(film.id+'-szene', film.still, sizes, options);
const venuePhoto = (sizes, options) => pic('kino-nord', 'Die roten Leuchtbuchstaben von Kino Nord über dem Eingang und der Kinokasse.', sizes, options);
const captionLabel = `<span class="captions">${icon('cc')}Mit deutschen Untertiteln</span>`;
const duration = film => `${film.minutes} Min.`;
const meta = film => `<span class="meta"><span>${film.genre}</span><span>${duration(film)}</span><span>${film.year}</span></span>`;
const firstFor = film => shows.find(show => show.film.id === film.id);
const dateText = show => `${show.day.name}, ${show.day.date}`;
const time = show => `<time datetime="${show.day.iso}T${show.time}">${show.time} Uhr</time>`;

function header(page) {
  const venue = page === 'kino';
  return `<header class="site-header" id="anfang">
    <div class="wrap header-inner">
      ${logo}
      <nav id="menu" aria-label="Hauptmenü">
        <a ${page === 'start' ? 'class="current"' : ''} href="${page === 'start' ? '' : 'index.html'}#programm">Programm</a>
        <a ${venue ? 'aria-current="page"' : ''} data-kino-link href="kino.html">Unser Kino</a>
        <a data-price-link href="kino.html#preise">Preise &amp; Infos</a>
      </nav>
      <a class="nav-tickets" href="tickets.html" data-resume>${icon('ticket')}<span>Meine Auswahl</span><span class="selection-n" hidden></span></a>
      <button type="button" class="nav-toggle" aria-label="Menü öffnen" aria-controls="menu" aria-expanded="false" hidden>${icon('menu')}${icon('x')}</button>
    </div>
  </header>`;
}

function footer() {
  return `<footer class="footer curtain"><div class="wrap">
    <div class="footer-main">
      <div class="footer-brand">${logo}<p>Stadtteilkino in Bremen</p></div>
      <nav aria-label="Weitere Links">
        <a href="index.html#programm">Programm</a>
        <a href="kino.html">Unser Kino</a>
        <a data-price-link href="kino.html#preise">Preise &amp; Infos</a>
        <a href="tickets.html" data-resume>Meine Auswahl</a>
      </nav>
      <a class="circle" href="#anfang" aria-label="Nach oben">${icon('up')}</a>
    </div>
    <p class="footer-note">Demoprogramm für den 15. und 16. Januar 2027. Alle Filme und Vorstellungen sind frei erfunden.</p>
  </div></footer>`;
}
function write(name, title, description, page, content, script = '') {
  const html = `<!doctype html>
<html lang="de">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#120f0e">
  <meta http-equiv="Content-Security-Policy" content="connect-src 'none'; form-action 'none'; object-src 'none'; base-uri 'none'">
  <title>${title} · Kino Nord Bremen</title>
  <meta name="description" content="${description}">
  <link rel="icon" type="image/svg+xml" href="assets/stern.svg">
  <link rel="stylesheet" href="assets/schrift/font.css">
  <link rel="stylesheet" href="assets/body.css">
  ${script ? `<link rel="stylesheet" href="assets/${script}.css">` : ''}
  <script defer src="assets/programm.js"></script>
  <script defer src="assets/app.js"></script>
  ${script ? `<script defer src="assets/${script}.js"></script>` : ''}
</head>
<body data-page="${page}">
  <a href="#inhalt" class="skip">Zum Inhalt</a>
  ${header(page)}
  <main id="inhalt">${content}</main>
  ${footer()}
</body>
</html>`;
  writeFileSync(output + name + '.html', html + '\n');
  console.log(`Wrote site/${name}.html`);
}

function featureCopy(film, i) {
  const show = firstFor(film);
  return `<div class="feature-copy" data-feature="${i}" ${i ? 'inert aria-hidden="true"' : ''}>
    <p class="feature-date">${icon('calendar')}<span data-feature-day>${dateText(show)}</span><span class="middot">·</span>${time(show)}</p>
    <h1 class="ts-title">${film.title}</h1>
    <p class="feature-meta"><span class="meta"><span>${film.genre}</span><span>${duration(film)}</span><span data-feature-format>${show.captions?icon('cc')+'Mit Untertiteln':'Deutsch'}</span></span></p>
    <p class="synopsis">${film.description}</p>
    <div class="feature-actions">
      ${ticketLink(show, 'Tickets wählen', 'btn-gold')}
      ${link('Zum Film', film.id + '.html')}
    </div>
  </div>`;
}

function edition() {
  return `<section class="edition curtain" aria-label="Filme im Programm" aria-roledescription="Karussell">
    <div class="wrap stage">
      <div class="covers" role="group" aria-label="Filmplakate">
        ${films.map((film,i) => `<a class="poster" data-poster="${i}" data-slot="${i}" href="${film.id}.html" aria-label="${film.title}${i ? ' anzeigen' : ', zum Film'}">
          ${poster(film,'(max-width: 720px) 42vw, (max-width: 1520px) 24vw, 365px',i===0 ? 'fetchpriority="high"' : '')}
        </a>`).join('\n')}
      </div>
      <div class="bill">
        <div class="bill-details" aria-live="polite" aria-atomic="true">${films.map(featureCopy).join('')}</div>
        <div class="gallery-controls" hidden>
          <button class="circle" type="button" data-prev aria-label="Vorheriger Film">${icon('back')}</button>
          <button class="circle" type="button" data-next aria-label="Nächster Film">${icon('forward')}</button>
          <div class="progress" aria-hidden="true">${films.map((_,i)=>`<i${i===0?' class="on"':''}></i>`).join('')}</div>
        </div>
      </div>
    </div>
  </section>`;
}

function programmeRow(show, forTickets) {
  const film = show.film;
  return `<li class="screening" data-show="${show.id}" data-captions="${show.captions}">
    <div class="run-time">${time(show)}<span>bis ${show.finish} Uhr</span></div>
    <a class="scene-link" href="${film.id}.html" aria-hidden="true" tabindex="-1">${still(film,'(max-width: 740px) 33vw, 188px','loading="lazy"')}</a>
    <div class="show-info">
      <h3><a href="${film.id}.html">${film.title}${icon('right')}</a></h3>
      <p class="row-data"><span class="meta"><span>${film.genre}</span><span>${duration(film)}</span><span>Deutsch</span></span></p>
      ${show.captions ? captionLabel : ''}
    </div>
    ${ticketLink(show,forTickets ? 'Auswählen' : 'Tickets', 'btn-outline')}
  </li>`;
}
function programme(forTickets=false) {
  const heading = forTickets ? 'h1':'h2';
  return `<section class="programme wrap" id="programm" aria-labelledby="program-title">
    <${heading} class="ts-title" id="program-title">${forTickets?'Vorstellung wählen':'Programm'}</${heading}>
    ${forTickets?`<p class="chooser-note">Wähle einen Film und eine Uhrzeit für deine Tickets. Regulär ${prices.regular}&nbsp;€, ermäßigt ${prices.reduced}&nbsp;€.</p>`:''}
    <div class="filter-bar" hidden>
      <div class="days" role="group" aria-label="Spieltag auswählen">${days.map((day,i) => `<button type="button" data-day="${day.id}" aria-pressed="${i === 0}" aria-controls="tag-${day.id}">
        <span class="long-date">${day.name}, ${day.date}</span><span class="short-date">${day.short}, ${day.numeric}</span>
      </button>`).join('')}</div>
      <label class="cc-only"><input id="untertitel" type="checkbox"><span class="switch" aria-hidden="true"></span>${icon('cc')}Nur mit Untertiteln</label>
    </div>
    <p class="visually-hidden" role="status" data-results></p>
    ${days.map(day => `<div class="day" id="tag-${day.id}" data-schedule="${day.id}">
      <h3 class="day-name">${day.name}, ${day.date} 2027</h3>
      <ul aria-label="${day.name}, ${day.date}">${shows.filter(show => show.day === day).map(show => programmeRow(show,forTickets)).join('')}</ul>
    </div>`).join('')}
    <div class="nothing" hidden>
      <p>Am Samstag gibt es keine Vorstellung mit Untertiteln.</p>
      <button type="button" class="text-action" data-caption-day>Gegenstrom am Freitag anzeigen</button>
      <button type="button" class="text-action" data-clear-filter>Alle Filme am Samstag anzeigen</button>
    </div>
    ${forTickets?'':atAGlance()}
  </section>`;
}
function atAGlance() {
  return `<div class="at-a-glance">
    <section class="entry-prices">
      <h3>Eintritt</h3>
      <p>Regulär <b>${prices.regular}&nbsp;€</b><span>·</span>Ermäßigt <b>${prices.reduced}&nbsp;€</b></p>
      <a href="kino.html#preise">Wer bekommt eine Ermäßigung?</a>
    </section>
    <section class="open-times">
      <h3>Einlass</h3>
      <p class="door-pair"><span>Freitag ab <b>16:30 Uhr</b></span><span>Samstag ab <b>14:30 Uhr</b></span></p>
      <p>Kasse und Foyer öffnen 30 Minuten vor dem ersten Film.</p>
    </section>
  </div>`;
}
function special() {
  const show = shows.find(s => s.captions);
  return `<section class="special" aria-labelledby="special-title">
    <div class="scene-wide">${still(show.film,'100vw','loading="lazy"')}</div>
    <div class="wrap">
      <div class="special-copy">
        ${icon('cc')}<h2 class="ts-title" id="special-title">Gegenstrom<br>mit Untertiteln</h2>
        <p>Am Freitag um 17 Uhr zeigen wir den Film mit deutschen Untertiteln. Neben den Dialogen beschreiben sie auch Geräusche und Musik.</p>
        ${link('Zur Vorstellung', 'tickets.html?vorstellung='+show.id)}
      </div>
    </div>
  </section>`;
}
const hallPhoto = (sizes, options) => pic('saal','Rote Samtsessel am Mittelgang vor dem geschlossenen Kinovorhang.',sizes,options);
const venueIntro = `<div class="venue-intro wrap">
  <div class="venue-images">
    <div class="front-view">${venuePhoto('(max-width: 740px) 78vw, 44vw','loading="lazy"')}</div>
    <div class="room-view">${hallPhoto('(max-width: 740px) 58vw, 31vw','loading="lazy"')}</div>
  </div>
  <div class="venue-intro-copy">
    <section>
      <h2 class="ts-title">Unser Kino</h2>
      <p>Du findest uns in Bremen-Walle, gleich um die Ecke vom Waller Ring. Dein Rad kannst du direkt vor der Tür abstellen.</p>
    </section>
    <section>
      <h3>Im Saal</h3>
      <p>Sechs Reihen mit je acht roten Sesseln. Der Mittelgang trennt die Plätze 4 und 5.</p>
    </section>
    <section>
      <h3>Stufenlos ins Kino</h3>
      <p>Vom Gehweg kommst du ohne Stufen durch das Foyer bis in Reihe A.</p>
    </section>
    ${link('Mehr zum Kino','kino.html')}
  </div>
</div>`;
write('index', 'Programm', 'Drei Filme an zwei Tagen im Kino Nord in Bremen-Walle. Entdecke das Programm für Freitag und Samstag und wähle deine Sitzplätze.', 'start',
  edition() + programme() + special() + venueIntro, 'edition');

function filmScreening(show) {
  return `<li class="film-show">
    <div>
      <div class="screening-date">${dateText(show)}</div>
      <div class="screening-hour">${time(show)} <span>bis ${show.finish} Uhr</span></div>
      ${show.captions ? captionLabel : '<span class="plain-language">Deutsch ohne Untertitel</span>'}
    </div>
    ${ticketLink(show, 'Tickets', 'btn-gold')}
  </li>`;
}

function filmPage(film) {
  const lineup = shows.filter(show => show.film === film);
  const dayLink = 'index.html#programm';
  return `<div class="film-still">
      ${still(film,'100vw','fetchpriority="high"')}
      <div class="wrap"><a class="circle back-program" href="${dayLink}" aria-label="Zurück zum Programm">${icon('back')}</a></div>
    </div>
    <div class="film-content wrap">
      <article class="story">
        <h1 class="ts-title">${film.title}</h1>
        <p class="film-meta">${meta(film)}</p>
        <p class="lede">${film.description}</p>
        <p>${film.story}</p>
        <dl class="credits">
          <div><dt>Regie</dt><dd>${film.director}</dd></div>
          <div><dt>Mit</dt><dd>${film.cast}</dd></div>
          <div><dt>Land</dt><dd>${film.country}</dd></div>
          <div><dt>Sprache</dt><dd>Deutsch</dd></div>
        </dl>
      </article>
      <section id="vorstellungen" class="film-times" aria-label="Vorstellungen für ${film.title}">
        <h2 class="ts-title">Vorstellungen</h2>
        <ul>${lineup.map(filmScreening).join('')}</ul>
        <p>Regulär ${prices.regular}&nbsp;€ · Ermäßigt ${prices.reduced}&nbsp;€</p>
        <a href="kino.html#preise">Wer bekommt eine Ermäßigung?</a>
      </section>
    </div>
    <section class="film-note curtain">
      <div class="wrap">
        ${poster(film,'(max-width: 740px) 44vw, 255px','loading="lazy"')}
        <div>
          <h2 class="ts-title">Eine Szene aus dem Film</h2>
          <p>${film.moment}</p>
          ${link('Alle Vorstellungen', dayLink)}
        </div>
      </div>
    </section>`;
}
for (const film of films) write(film.id,film.title, film.description,'film',filmPage(film));

function venuePage() {
  return `<section class="kino-home wrap">
    <div>
      <h1 class="ts-title">Kino Nord</h1>
      <p class="lede">Unser Stadtteilkino liegt in Bremen-Walle, gleich um die Ecke vom Waller Ring.</p>
      <p>Hinter den roten Türen liegt unser Saal mit 48 Plätzen. Durch das kleine Fenster neben der Kasse kannst du vor dem Film einen Blick in den Vorführraum werfen.</p>
      <p class="address">${icon('pin')} Lichthof 8, 28219 Bremen</p>
      <p class="demo-label">Fiktive Adresse für dieses Demoprogramm.</p>
    </div>
    ${venuePhoto('(max-width: 740px) 100vw, 54vw', 'fetchpriority="high"')}
  </section>
  <div class="visitor wrap" id="preise">
    <section class="admission">
      <h2 class="ts-title">Eintrittspreise</h2>
      <dl>
        <div><dt>Regulär</dt><dd>${prices.regular}&nbsp;€</dd></div>
        <div><dt>Ermäßigt</dt><dd>${prices.reduced}&nbsp;€</dd></div>
      </dl>
      <p>Die Ermäßigung gilt, wenn du zur Schule gehst, studierst oder eine Ausbildung machst. Bring bitte deinen Nachweis mit.</p>
      ${link('Zum Programm','index.html#programm')}
    </section>
    <div class="visit">
      <section>
        <h2 class="ts-title">Einlass</h2>
        <p>Am Freitag öffnen wir um 16:30 Uhr, am Samstag um 14:30 Uhr. Im Foyer kannst du deine Jacke an der Garderobe abgeben.</p>
      </section>
      <section>
        <h2 class="ts-title">Zugang zum Saal</h2>
        <p>Vom Gehweg kommst du stufenlos ins Foyer und zur ersten Reihe. Die barrierefreie Toilette liegt links neben der Kasse.</p>
      </section>
      <section>
        <h2 class="ts-title">Untertitel</h2>
        <p>Bei „Gegenstrom“ am Freitag um 17 Uhr kannst du Dialoge, Musik und Geräusche auf Deutsch mitlesen. Die anderen Vorstellungen laufen ohne Untertitel.</p>
        ${link('Mehr zu Gegenstrom', 'gegenstrom.html')}
      </section>
    </div>
  </div>
  <figure class="auditorium-view">${hallPhoto('100vw', 'loading="lazy"')}</figure>`;
}
write('kino','Unser Kino und Preise','Adresse, Einlass, Ticketpreise und Zugang zum Kinosaal in Bremen-Walle.', 'kino', venuePage());

const ticketCount = (key, label) => `<div class="fare-line">
  <div><h3>${label}</h3><span>${prices[key]}&nbsp;€ pro Ticket</span></div>
  <div class="quantity" role="group" aria-label="${label}">
    <button class="circle" type="button" data-adjust="-1" data-kind="${key}" aria-label="${label}, ein Ticket weniger">${icon('minus')}</button>
    <output data-count="${key}" aria-label="Anzahl ${label}">0</output>
    <button class="circle" type="button" data-adjust="1" data-kind="${key}" aria-label="${label}, ein Ticket mehr">${icon('plus')}</button>
  </div>
</div>`;

function screeningCard() {
  return `<div class="booking-film">
    <a data-film-url tabindex="-1" aria-hidden="true"><img alt="" width="320" height="480" data-current-poster></a>
    <div>
      <h2 class="ts-title"><a data-film-url data-title></a></h2>
      <p data-date></p><p data-time></p>
      <p data-cc hidden>${captionLabel}</p>
      <p data-language>Deutsch ohne Untertitel</p>
    </div>
  </div>`;
}
function breakdown() {
  return `<dl class="breakdown">
    <div data-row="regular"><dt><span data-n="regular">0</span> × Regulär</dt><dd data-price="regular">0&nbsp;€</dd></div>
    <div data-row="reduced"><dt><span data-n="reduced">0</span> × Ermäßigt</dt><dd data-price="reduced">0&nbsp;€</dd></div>
    <div class="chosen-places"><dt>Plätze</dt><dd data-chosen>Keine</dd></div>
    <div class="total"><dt>Gesamt</dt><dd data-total>0&nbsp;€</dd></div>
  </dl>`;
}
const demo = `<p class="demo-notice">${icon('info')}<span>Dies ist eine Demo. Es wird nichts gebucht oder bezahlt.</span></p>`;
function ticketPage() {
  return `<div class="wrap booking" id="ticket-editor" hidden>
    <div class="booking-head">
      <a href="tickets.html#programm" class="plain-back">${icon('back')}Vorstellung ändern</a>
      <h1 class="ts-title">Tickets &amp; Plätze</h1>
      ${screeningCard()}
    </div>
    <div class="booking-controls">
      <section class="fares" aria-labelledby="how-many">
        <div class="fare-heading"><h2 class="ts-title" id="how-many">Wie viele Tickets?</h2><span class="mobile-price"><span class="visually-hidden">Gesamtbetrag </span><span data-subtotal>0&nbsp;€</span></span></div>
        ${ticketCount('regular','Regulär')}${ticketCount('reduced','Ermäßigt')}
        <details>
          <summary>Wer bekommt eine Ermäßigung? ${icon('down')}</summary>
          <p>Du zahlst ${prices.reduced}&nbsp;€, wenn du zur Schule gehst, studierst oder eine Ausbildung machst. Bring bitte deinen Nachweis mit.</p>
        </details>
      </section>
      <section class="seat-section" aria-labelledby="seat-title">
        <h2 class="ts-title" id="seat-title">Plätze wählen</h2>
        <p role="status" id="seat-hint"></p>
        <div id="sitzplan" role="group" aria-label="Sitzplan, Reihe A liegt vorne" aria-describedby="seat-hint">
          <div class="screen"><svg viewBox="0 0 360 26" fill="none" aria-hidden="true"><path d="M2 24Q180-15 358 24" stroke="currentColor" stroke-width="3"/></svg>Leinwand</div>
          <div id="seat-rows" aria-describedby="seat-keys" role="group" aria-label="Freie und belegte Sitzplätze"></div>
          <div class="seat-key" aria-hidden="true"><span><i></i>Frei</span><span><i class="picked"></i>Ausgewählt</span><span><i class="taken"></i>Belegt</span></div>
          <p class="visually-hidden" id="seat-keys">Mit den Pfeiltasten wechselst du den Platz. Mit der Leertaste oder der Eingabetaste wählst du ihn aus oder ab.</p>
        </div>
      </section>
    </div>
    <section class="card-summary" aria-labelledby="summary-title">
      <h2 class="ts-title" id="summary-title">Deine Auswahl</h2>
      ${breakdown()}
      <p class="visually-hidden" role="status" id="changes"></p>
      <button type="button" id="check" class="btn btn-gold" disabled>Auswahl prüfen${icon('forward')}</button>
      <p class="requirements" data-requirements></p>
      ${demo}
    </section>
  </div>
  <div id="choose-show">
    <div class="wrap"><p class="error-text" role="status" hidden></p></div>
    ${programme(true)}
    <noscript><p class="wrap noscript">Bitte aktiviere JavaScript, um Sitzplätze und Tickets auszuwählen.</p></noscript>
  </div>`;
}
write('tickets', 'Tickets und Sitzplätze', 'Wähle eine Vorstellung, deine Tickets und die Plätze im Kino Nord.', 'tickets', ticketPage(), 'tickets');

function reviewPage() {
  return `<div class="wrap review" id="review" hidden>
    <h1 class="ts-title">Deine Auswahl</h1>
    <div class="ticket-review">
      <div class="stub-head">${rayMark}<span>Kino Nord · Bremen</span></div>
      ${screeningCard()}
      <p class="review-seats" data-seats-long></p>
      ${breakdown()}
      <div class="review-commands">
        <a class="btn btn-dark" data-edit href="tickets.html">${icon('edit')}Auswahl ändern</a>
        <a class="text-action" href="tickets.html#programm">Andere Vorstellung</a>
      </div>
    </div>
    ${demo}
    <div class="after-review">${link('Zurück zum Programm', 'index.html#programm')}<button class="text-action" data-remove type="button">Auswahl löschen</button></div>
    <dialog aria-labelledby="delete-title">
      <h2 class="ts-title" id="delete-title">Auswahl löschen?</h2>
      <p>Damit entfernst du die Tickets und Plätze für diese Vorstellung.</p>
      <div class="confirm-buttons">
        <button type="button" data-keep class="btn btn-outline" autofocus>Abbrechen</button>
        <button type="button" data-confirm class="btn btn-dark">Löschen</button>
      </div>
    </dialog>
  </div>
  <section class="empty-review wrap" id="no-selection">
    <h1 class="ts-title">Deine Auswahl</h1>
    <p data-message>Du hast noch keine Tickets ausgewählt.</p>
    <a class="btn btn-dark" data-recover href="tickets.html">Vorstellung wählen</a>
  </section>`;
}
write('auswahl','Deine Auswahl', 'Prüfe Vorstellung, Ticketarten, Sitzplätze und Gesamtbetrag. Lokale Demo ohne Buchung.', 'auswahl', reviewPage(), 'tickets');

