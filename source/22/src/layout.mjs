import { icon, logo } from './icons.mjs'
import { photos, rooms } from './content.mjs'

export const price = amount => amount + ' €'
export const people = guests => guests===1 ? '1 Person' : '2 Personen'
export const route = id => 'zimmer-' + id + '.html'
export const wordmark = `<a class="wordmark" href="index.html" rel="home" aria-label="Haus Ufer, Startseite">${logo}<span>Haus Ufer</span></a>`

export function picture(id, sizes='(max-width:760px) 91vw, 46vw', attrs='', eager=false){
  const base = 'assets/bilder/' + id
  return `<img src="${base}.jpg" srcset="${base}-480.webp 480w, ${base}-960.webp 960w, ${base}-1440.webp 1440w, ${base}.jpg 1920w" sizes="${sizes}" width="1920" height="1281" alt="${photos[id].alt}" ${eager?'':'loading="lazy" '}decoding="async" ${attrs}>`
}

export function nav(current) {
  const home = current==='home' ? '' : 'index.html'
  const links = [['home','Das Haus',home+'#haus'],['room','Zimmer',home+'#zimmer'],['location','Frühstück & Lage',home+'#fruehstueck']]
  return `<header class="site-header ${current==='home'?'index-nav':''}">
    ${wordmark}
    <button type="button" class="menu-trigger" aria-expanded="false" aria-controls="main-nav" aria-label="Menü öffnen">${icon('menu','open-mark')}${icon('close','close-mark')}</button>
    <nav class="main-nav" id="main-nav" aria-label="Hauptnavigation">
      ${links.map(([id,name,url])=>`<a href="${url}"${id===current?' aria-current="page"':''}>${name}</a>`).join('\n      ')}
    </nav>
    <a class="enquire-link" href="anfrage.html" ${current==='request'?'aria-current="page"':''}>${icon('calendar')}<span>Anfrage</span></a>
  </header>`
}

export function galleryControls(first='hof-a') {
  const names = Object.keys(photos)
  return `<div class="picture-tools">
    <button type="button" class="gallery-open" data-gallery-start="${first}" aria-haspopup="dialog">${icon('grid')}<span>Alle Bilder</span></button>
    <div class="walk">
      <button type="button" data-photo-step="-1" class="plain" aria-label="Vorheriges Bild">${icon('back')}</button>
      <span class="counter" aria-live="polite" aria-atomic="true"><span class="sr-only">Bild </span><span data-count>${names.indexOf(first)+1}</span><span class="bar" aria-hidden="true">/</span><span class="sr-only"> von </span>${names.length}</span>
      <button type="button" data-photo-step="1" class="plain" aria-label="Nächstes Bild">${icon('forward')}</button>
    </div>
  </div>`
}

function gallery() {
  return `<dialog class="gallery" id="galerie" aria-label="Bilder vom Gästehaus">
    <div class="gallery-wrap">
      <div class="gallery-top">
        <span class="caption" data-caption aria-live="polite">Im Hof</span>
        <button type="button" class="plain" data-close aria-label="Galerie schließen" autofocus>${icon('close')}</button>
      </div>
      <div class="gallery-stage">
        <button type="button" class="plain" data-slide="-1" aria-label="Vorheriges Bild">${icon('back')}</button>
        <div class="gallery-picture" data-swipe></div>
        <button type="button" class="plain" data-slide="1" aria-label="Nächstes Bild">${icon('forward')}</button>
      </div>
      <div class="gallery-bottom">
        <div class="thumbs" role="group" aria-label="Bilder auswählen">
          ${Object.entries(photos).map(([id,photo],i)=>`<button type="button" data-thumb="${id}" aria-label="Bild ${i+1}, ${photo.label}" data-label="${photo.label}">${picture(id,'74px')}</button>`).join('\n          ')}
        </div>
        <span class="attribution">Beispielfotos von R.List · <a href="bildnachweise.html">Bildnachweise</a></span>
      </div>
      <p class="sr-only" role="status" data-error></p>
    </div>
  </dialog>`
}

function footer(current) {
  const home = current==='home' ? '' : 'index.html'
  return `<footer class="ts-end">
    <div class="wrap footer-wrap">
      <div class="footer-identity">
        ${wordmark}
        <p>Gmunden am Traunsee<br>Österreich</p>
      </div>
      <nav aria-label="Gästehaus">
        <a href="${home}#zimmer">Zimmer & Preise</a>
        <a href="${home}#fruehstueck">Frühstück & Lage</a>
        <a href="anfrage.html">Anfrage</a>
      </nav>
      <nav aria-label="Die einzelnen Zimmer">
        ${Object.entries(rooms).map(([id,r])=>`<a href="${route(id)}">Zimmer ${r.name}</a>`).join('\n        ')}
      </nav>
      <a class="to-top" aria-label="Nach oben" href="#oben">${icon('up')}</a>
      <div class="colophon"><span>Haus Ufer ist ein fiktives Gästehaus.</span><a href="bildnachweise.html">Bildnachweise</a></div>
    </div>
  </footer>`
}

export const page = ({title, description, current, body, id='', hasGallery=true}) => `<!doctype html>
<html lang="de-AT">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f8f7ef">
  <meta name="description" content="${description}">
  <meta name="referrer" content="no-referrer">
  <meta name="robots" content="noindex,nofollow">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self' data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'; style-src 'self' 'unsafe-inline'">
  <title>${title} · Haus Ufer</title>
  <link rel="icon" href="assets/ufer.svg" type="image/svg+xml">
  <link rel="stylesheet" href="assets/schrift/font.css">
  <link rel="stylesheet" href="assets/stil/body.css">
  ${current==='home'?`<link rel="stylesheet" href="assets/stil/scene.css">
  <link rel="stylesheet" href="assets/stil/chapter.css">
  <link rel="stylesheet" href="assets/stil/surface.css">
  <link rel="stylesheet" href="assets/stil/opening.css">`:''}
  <link rel="stylesheet" href="assets/stil/pages.css">
  <link rel="stylesheet" href="assets/stil/stay.css">
  <link rel="stylesheet" href="assets/stil/reflow.css">
  <script defer src="assets/haus.js"></script>
  ${current==='home'?`<script defer src="assets/stil/scene.js"></script>
  <script defer src="assets/stil/chapter.js"></script>`:''}
  ${current!=='credits'?'<script defer src="assets/stay.js"></script>\n  <script defer src="assets/kalender.js"></script>':''}
  ${current==="request"?'<script defer src="assets/entwurf.js"></script>':""}
</head>
<body class="page-${current}" data-page="${current}" ${id?`data-fixed-room="${id}"`:''} id="oben">
  <a class="skip" href="${current==='home'?'#home-title':'#inhalt'}">Zum Inhalt</a>
  ${current==='home'?'':nav(current)}
  <main id="inhalt">
${body}
  </main>
  ${footer(current)}
  ${hasGallery?gallery():''}
</body>
</html>
`
