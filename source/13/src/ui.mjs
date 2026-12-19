import '../site/assets/js/data.js';
export const { services,team,address,formatPrice,duration } = globalThis.Salon;

const icons = {
  calendar: '<rect x="3.25" y="5" width="17.5" height="16" rx="2.5"/><path d="M3.5 10h17M8 3v4m8-4v4"/><path d="M8 14h.1m3.9 0h.1m3.9 0h.1M8 17.5h.1m3.9 0h.1" stroke-width="2.1"/>',
  back: '<path d="M20 12H4m7-7-7 7 7 7"/>',
  next: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  up: '<path d="M12 20V4m-7 7 7-7 7 7"/>',
  down: '<path d="M12 4v16m-7-7 7 7 7-7"/>',
  left: '<path d="m15 5-7 7 7 7"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  tick: '<path d="m4.5 12 5 5 10-11"/>',
  time: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  pin: '<path d="M19.5 10c0 5-7.5 11.5-7.5 11.5S4.5 15 4.5 10a7.5 7.5 0 1 1 15 0Z"/><circle cx="12" cy="10" r="2.6"/>',
  people: '<circle cx="9" cy="8.5" r="3.7"/><path d="M2.5 19.8v-.7c0-3 2.8-5.2 6.5-5.2s6.5 2.2 6.5 5.2v.7M15 5a3.6 3.6 0 0 1 0 7m2.7 2.5q4 1.2 4 5"/>',
  edit: '<path d="m4 16-1 5 5-1L20 8a2.8 2.8 0 0 0-4-4L4 16Zm10-10 4 4"/>',
  star: '<path fill="currentColor" stroke="none" d="M12 0c1.2 8.4 3.6 10.8 12 12-8.4 1.2-10.8 3.6-12 12C10.8 15.6 8.4 13.2 0 12 8.4 10.8 10.8 8.4 12 0Z"/>'
};
export const icon = key => `<svg class="icon icon-${key}" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">${icons[key]}</svg>`;
export const shears = '<img class="shears" src="assets/images/schere.svg" alt="" width="120" height="104">';
const photoSizes = {
  schnitt:[1536,1024,820], bart:[1536,1024,820], laden:[1536,1024,820],
  front:[1250,833,640], locken:[1122,1402,640], kontur:[1122,1402,640],
  toni:[900,1350,540], malik:[900,1350,540]
};
export const alt = {
  schnitt:'Die Haarschneidemaschine formt einen weichen Übergang unter den dunklen Locken.',
  bart:'Die Bartkante an der Wange wird mit einem Rasiermesser nachgezogen.',
  laden:'Zwei schwarze Lederstühle vor Spiegeln und einer langen Holztheke.',
  locken:'Der fertige Haarschnitt mit kurzen Seiten und längeren Locken oben.',
  kontur:'Gleichmäßig gekürzter Vollbart mit sauberer Wangenlinie.',
  toni:'Toni mit Schnurrbart und dunkler Schürze vor dem Spiegel.',
  malik:'Malik lächelt vor der Holztheke im Laden.',
  front:'Die offene Ladentür neben dem Seitensprung-Schriftzug im Schaufenster.'
};
export const photo = (key, sizes, attrs = 'loading="lazy"', description = alt[key]) => {
  const [w,h,small] = photoSizes[key];
  const base = 'assets/images/' + key;
  return `<img src="${base}.webp" srcset="${base}-${small}.webp ${small}w, ${base}.webp ${w}w" sizes="${sizes}" width="${w}" height="${h}" alt="${description}" ${attrs}>`;
};
export const portrait = key => `<img class="portrait" src="assets/images/${key}-160.webp" width="160" height="240" alt="">`;
export const addressLines = address.replace(', ','<br>');
const mark = '<img class="wordmark" src="assets/images/seitensprung.webp" alt="Seitensprung" width="860" height="287">';
const homeLink = `<a class="brand" href="index.html" rel="home" aria-label="Seitensprung, Startseite">${mark}</a>`;
function header(page) {
  const home=page==='index'?'':'index.html';
  return `<a class="skip" href="#inhalt">Zum Inhalt</a>
  <header class="masthead" id="anfang">
    <nav class="main-nav" aria-label="Hauptmenü">
      ${homeLink}
      <button hidden type="button" class="menu-toggle" aria-expanded="false" aria-controls="nav-links" aria-label="Menü öffnen"><span></span><span></span></button>
      <div class="nav-links" id="nav-links">
        <a href="${home}#preise">Preise</a>
        <a href="team.html"${page==='team'?' aria-current="page"':''}>Barbiere</a>
        <a href="${home}#laden">Der Laden</a>
      </div>
      <a class="button booking-link" ${page==='termin'?'aria-current="page" href="#auswahl"':'href="termin.html" data-book'}>${icon('calendar')}${page==='termin'?'Dein Termin':'Termin buchen'}</a>
    </nav>
  </header>`;
}
export const hours = `<dl class="hours">
  <div><dt>Di – Fr</dt><dd>10:00 – 19:00 Uhr</dd></div>
  <div><dt>Sa</dt><dd>10:00 – 16:00 Uhr</dd></div>
  <div><dt>So &amp; Mo</dt><dd>Geschlossen</dd></div>
</dl>`;
function footer(page) {
  return `<footer class="ts-end">
    <div class="ts-identity">${homeLink}${page === "index" ? "" : `<p>${addressLines}</p>`}</div>
    <nav aria-label="Fußmenü" class="ts-routes">
      <a href="index.html#preise">Preise</a>
      <a href="team.html">Barbiere</a>
      ${page === "index" ? "" : '<a href="index.html#laden">Der Laden</a>'}
      <a ${page==='termin'?'href="#auswahl"':'href="termin.html" data-book'}>Termin buchen</a>
    </nav>
    ${page === "index" ? "" : `<div class="ts-service">${hours}</div>` }
    <div class="ts-terms"><small>Demoseite mit fiktiven Daten. Es werden keine Termine gebucht.</small>
      <a href="#anfang">Nach oben ${icon('up')}</a>
    </div>
  </footer>`;
}
export const layout = ({page, title, description, content, css = [], js = []}) => `<!doctype html>
<html lang="de">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <meta name="robots" content="noindex,nofollow">
  <meta name="theme-color" content="#f7f4ec">
  <meta name="referrer" content="no-referrer">
  <link rel="icon" type="image/svg+xml" href="assets/images/favicon.svg">
  <link rel="stylesheet" href="assets/fonts/font.css">
  ${['body','menu',...css].map(name=>`<link rel="stylesheet" href="assets/css/${name}.css">`).join('\n  ')}
  ${['data','menu','site',...js].map(name=>`<script defer src="assets/js/${name}.js"></script>`).join('\n  ')}
</head>
<body class="page-${page}">
  ${header(page)}
  <main id="inhalt">
    ${content}
  </main>
  ${footer(page)}
</body>
</html>
`;
