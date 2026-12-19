import { walks, kit, meeting, partyLimit } from './trips.mjs'
import { icon, sun } from './art.mjs'
import { mapArt } from './map.mjs'

const current = (page, id) => page === id ? ' aria-current="page"' : ''
const brand = () => `<a class="brand" rel="home" href="index.html" aria-label="Low Tide home" data-go>${sun()}Low Tide</a>`

function header(page) {
  return `<a class="skip" href="#main">Skip to content</a>
  <header class="masthead ${page==='index' ? 'on-photo' : ''}" id="top">
    <nav class="menu wrap" aria-label="Main">
      ${brand()}
      <div class="menu-pages" id="site-pages">
        <a href="index.html#walks" data-go>Our walks</a>
        <a href="route.html" data-go${current(page,'route')}>Route guide</a>
        <a href="packing.html" data-go${current(page,'packing')}>What to bring</a>
      </div>
      <a href="reserve.html" class="nav-reserve" data-go${current(page,'reserve')}>${icon('calendar')}<span>Reserve<span class="wide-only"> a walk</span></span></a>
      <button type="button" class="menu-toggle" aria-label="Open menu" aria-controls="site-pages" aria-expanded="false">${icon('menu')}${icon('close')}</button>
    </nav>
  </header>`
}

function footer() {
  return `<footer class="ts-end">
  <div class="wrap foot">
    <div class="foot-links">
      ${brand()}
      <nav aria-label="Footer">
        <a href="index.html#walks" data-go>Our walks</a>
        <a href="route.html" data-go>Route guide</a>
        <a href="packing.html" data-go>What to bring</a>
        <a href="reserve.html" data-go>Plan a walk</a>
      </nav>
      <a href="#top" class="back-top">Back to top ${icon('up')}</a>
    </div>
    <div class="fine-print"><span>Low Tide · Pembrokeshire, Wales</span><span>Sample walks and illustrative views. No live bookings.</span></div>
  </div>
</footer>`
}

export function documentFor(page, title, description, html) {
  const home = page === 'index'
  const styles=['body','menu','chapter','scene','reflow']
  const scripts=['menu','planner','scene','chapter']
  const metadata = { walks: walks.map(({id,name,price,distance,arrive,start,finish,shortDate,date,duration,type,briefTime,image,alt}) => ({id,name,price,distance,arrive,start,finish,shortDate,date,duration,type,briefTime,image,alt})), kit:kit.map(item=>item.key), limit:partyLimit }
  return `<!doctype html>
<html lang="en-GB" data-walk="bay">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="description" content="${description}">
  <title>${title} | Low Tide</title>
  <meta name="theme-color" content="${home ? '#214452':'#f8f7ef'}">
  <link rel="icon" href="assets/icons/sun.svg" type="image/svg+xml">
  <link rel="stylesheet" href="assets/fonts/font.css">
  ${styles.map(s=>`<link rel="stylesheet" href="assets/css/${s}.css">`).join('\n  ')}
  <script type="application/json" id="guide-data">${JSON.stringify(metadata)}</script>
  ${scripts.map(s=>`<script defer src="assets/js/${s}.js"></script>`).join('\n  ')}
</head>
<body class="page-${page}">
  ${header(page)}
  <main id="main" tabindex="-1">
    ${html}
  </main>
  ${footer()}
</body>
</html>
`
}

export function routePhoto(walk, className='', sizes='(max-width: 740px) 92vw, 44vw', eager=false) {
  const base='assets/images/'+walk.image
  return `<img class="route-photo ${className}" src="${base}-medium.webp" srcset="${base}-small.webp 640w, ${base}-medium.webp 1120w, ${base}.webp 1860w" sizes="${sizes}" width="1860" height="846" alt="${walk.alt}" decoding="async" ${eager?'':'loading="lazy"'}>`
}
export function editorialPhoto(file, alt, eager=false) {
  return `<img src="assets/images/${file}.webp" width="762" height="506" alt="${alt}" decoding="async"${eager ? '' : ' loading="lazy"'}>`
}

export const action = (url, label, walk='', cls='btn dark', arrow='') => `<a class="${cls}" href="${url}${walk ? '?walk='+walk : ''}" data-go${walk ? ' data-for="'+walk+'"' : ''}>${label}${arrow ? icon(arrow) : ''}</a>`
export const dyn = (field, value) => `<span data-field="${field}">${value}</span>`
export const variants = (render, tag='div', cls='') => walks.map(walk => `<${tag} class="${cls}" data-only="${walk.id}">${render(walk)}</${tag}>`).join('')
export const stepper = () => `<div class="stepper">
    <button type="button" aria-label="Remove one walker" data-step="-1">${icon('minus')}</button>
    <input id="party" type="number" inputmode="numeric" min="1" max="${partyLimit}" step="1" value="2" required aria-describedby="party-help party-error" autocomplete="off">
    <button type="button" aria-label="Add one walker" data-step="1">${icon('plus')}</button>
  </div>`
export const partyPicker = () => `<div class="party-row">
  <div><label for="party">Party size</label><p id="party-help">1 to ${partyLimit} walkers</p></div>${stepper()}
  <p role="alert" id="party-error" hidden>Enter a whole number from 1 to ${partyLimit}.</p>
</div>`
export const totals = () => `<div class="price-row" aria-live="polite" aria-atomic="true">
   <div><span class="total-label">Total</span><p data-equation>2 walkers × £32</p></div><strong data-total>£64</strong>
</div>`
export const demo = () => `<p class="demo-note">${icon('info')}<span>This is a demo. No places will be booked and no payment will be taken.</span></p>`
export const reviewLink = () => action('review.html','Review reservation','','btn gold review-link','next')
export const selectWalk = (className='') => `<fieldset class="route-switch ${className}"><legend class="sr-only">Choose a walk</legend>
  ${walks.map((w,i)=>`<label><input type="radio" name="walk" value="${w.id}"${i===0 ? ' checked' : ''}><span>${w.distance} km <span class="switch-name">${w.name}</span></span></label>`).join('')}
</fieldset>`
export const meetingPoint = () => `<address>${icon('pin')}<span>${meeting}</span></address>`
export const mapPanel = () => `<figure class="route-map">
  <div class="map-window">${mapArt()}
    <button type="button" class="map-open round" aria-label="Enlarge route map" aria-haspopup="dialog">${icon('expand')}</button>
  </div>
  <figcaption>Route sketch only. Use a walking map for navigation.</figcaption>
</figure>
<dialog class="lightbox map-dialog" aria-label="Enlarged route sketch">
  <div class="lightbox-head"><strong>${dyn('distance',6)} km · ${dyn('name','Barafundle Bay')}</strong>
    <button type="button" data-close class="round" aria-label="Close map">${icon('close')}</button>
  </div>
  <div class="large-map" tabindex="0" role="region" aria-label="Route sketch"></div>
  <div class="lightbox-foot"><p>Sketch only. Not for navigation.</p><button class="magnify-btn" type="button" aria-pressed="false">${icon('magnify')}<span>Zoom in</span></button></div>
</dialog>`
export const compareButton = (word='Compare<span class="compare-full">&nbsp;walks</span>') => `<button type="button" class="compare-button" aria-haspopup="dialog" data-compare>${icon('compare')}<span>${word}</span></button>`

export function compareSheet() {
  const rows = [
    ['Distance', w=>w.distance+' km'],
    ['Price per person',w=>'£'+w.price],
    ['Departure',w=>w.day+' 2027'],
    ['Walk time',w=>w.start+'–'+w.finish],
    ['Duration',w=>w.duration],
    ['Route',w=>w.type],
    ['Pace',w=>w.pace],
    ['Terrain',w=>w.terrain],
    ['Food to pack',w=>w.id==='bay'?'A snack':'Lunch and snacks']
  ]
  return `<dialog class="comparison" aria-labelledby="compare-title">
    <div class="sheet-head"><h2 class="ts-title" id="compare-title">Compare walks</h2><button type="button" class="round" data-close aria-label="Close comparison" autofocus>${icon('close')}</button></div>
    <div class="sheet-scroll" tabindex="0" role="region" aria-label="Walk comparison">
      <p>Both walks start and finish at Stackpole Quay.</p>
      <table>
        <thead><tr><td></td>${walks.map(w=>`<th scope="col">${w.name.split(' ').map(part=>`<span>${part}</span>`).join(' ')}</th>`).join('')}</tr></thead>
        <tbody>
          ${rows.map(([label,render])=>`<tr><th scope="row">${label}</th>${walks.map(w=>`<td>${render(w)}</td>`).join('')}</tr>`).join('')}
        </tbody>
        <tfoot><tr><th scope="row">Reserve</th>${walks.map(w=>`<td>${action('reserve.html','Choose '+w.distance+' km',w.id,'btn dark small')}</td>`).join('')}</tr></tfoot>
      </table>
      <p class="small-print">Sample departures. Prices include a guide for the walk.</p>
    </div>
  </dialog>`
}
