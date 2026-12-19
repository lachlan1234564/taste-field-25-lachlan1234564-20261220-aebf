// Render plain HTML. No runtime router, dependencies or server.
import {writeFileSync,readFileSync,mkdirSync,copyFileSync} from 'node:fs'
import {rooms, photos} from './content.mjs'
import {icon} from './icons.mjs'
import {price, people, route, picture, page, nav, galleryControls} from './layout.mjs'
import {planner,stayResult} from './stay.mjs'

const boat = `<img class="steamship" src="assets/traunsee.svg" width="384" height="191" alt="">`
const galleryLink = (id, sizes, eager=false) => `<button type="button" class="photo-button" data-gallery-start="${id}" aria-label="${photos[id].label}, Bild vergrößern" aria-haspopup="dialog">${picture(id,sizes,'',eager)}</button>`

const home = `    <section id="haus" class="ts-salon" aria-labelledby="home-title">
      ${nav('home')}
      <div class="other">
        ${galleryLink('zimmer','(max-width:760px) 75vw, 44vw',true)}
      </div>
      <div class="lake-art">${boat}</div>
      <div class="intro">
        <h1 class="title ts-title" id="home-title" tabindex="-1">Drei Zimmer<br>am Traunsee.</h1>
        <p class="context">In Gmunden, sechs Gehminuten von der Fähre. <span>Ab 92 € pro Nacht inklusive Frühstück.</span></p>
        <a href="#zimmer" class="button">Zimmer ansehen ${icon('down')}</a>
      </div>
      <div class="work" data-carousel role="region" aria-label="Einblicke ins Haus">
        <button type="button" class="photo-button cover" data-swipe data-gallery-start="hof-a" aria-haspopup="dialog" aria-label="Foto groß ansehen">
          ${picture('hof-a','(max-width:760px) 92vw, 51vw','fetchpriority="high"',true)}
        </button>
        ${galleryControls()}
        <p data-error role="status" class="sr-only"></p>
      </div>
    </section>
    <div class="ts-flow">
      <section class="piece-2 rooms" id="zimmer" aria-labelledby="room-title">
        <div class="wrap room-layout">
          <div class="room-heading">
            <h2 id="room-title" class="ts-title">Zimmer & Preise</h2>
            <p>Der Preis gilt pro Zimmer und Nacht.<br>Das Frühstück ist immer dabei.</p>
          </div>
          <div class="work room-art">
            <figure data-taste-scene="panes" data-focus="55 48">
              <div class="ts-window" data-photo>${picture(rooms.garten.image,'(max-width:760px) 92vw, 51vw')}</div>
            </figure>
            <button type="button" class="zoom" data-gallery-start="maulbeerzimmer" aria-label="Zimmerbild vergrößern" aria-haspopup="dialog">${icon('expand')}</button>
          </div>
          <fieldset class="records piece-4">
            <legend class="sr-only">Zimmer auswählen</legend>
            ${Object.entries(rooms).map(([id,r])=>`<label class="room-option">
              <input type="radio" name="zimmerauswahl" value="${id}" ${id==='garten'?'checked':''}>
              <span class="radio-mark" aria-hidden="true"></span>
              <span class="room-option-name">${r.name}<small>${people(r.guests)}${id==='garten'?' · stufenlos':''}</small></span>
              <span class="room-option-price">${price(r.rate)}</span>
            </label>`).join('\n            ')}
          </fieldset>
          <div class="actions room-actions">
            <a href="${route('garten')}" class="button light" data-detail><span>Garten ansehen</span>${icon('forward')}</a>
            <a href="anfrage.html?zimmer=garten" data-continue class="text-link">${icon('calendar')} Daten wählen</a>
          </div>
          <p class="sr-only" data-announcement role="status"></p>
        </div>
      </section>

      <div class="guide wrap">
        <section class="piece-3 access" id="zugang" aria-labelledby="access-title">
          <h2 class="ts-title" id="access-title">Ohne Stufen<br>ins Zimmer</h2>
          <p>Das Zimmer Garten erreichen Sie ohne Stufen. Falls Sie mehr zum Zugang wissen möchten, können Sie Ihre Frage im Entwurf ergänzen.</p>
          <a href="${route('garten')}" class="text-link">Zum Zimmer Garten ${icon('arrow')}</a>
        </section>
        <div class="other">${galleryLink('hof-b','(max-width:760px) 92vw, 54vw')}</div>
        <section class="example" aria-labelledby="example-title">
          <h2 class="ts-title" id="example-title">Von Freitag bis Sonntag</h2>
          <p>Die Beispielpreise gelten für zwei Nächte mit Frühstück.</p>
          <dl class="figures">
            ${Object.entries(rooms).map(([id,r])=>`<div><dt><a href="${route(id)}">${r.name}</a></dt><dd>${price(2*r.rate)}<small>${people(r.guests)}</small></dd></div>`).join('')}
          </dl>
          <a class="text-link" href="#reise" data-weekend><span>Reisedaten wählen</span> ${icon('calendar')}</a>
        </section>
      </div>
    </div>

    <div data-taste-chapter="field" id="fruehstueck">
      <section aria-labelledby="food-title" class="morning">
        <div class="tc-art">${picture('kueche','(max-width:760px) 100vw, 72vw','fetchpriority="low"')}</div>
        <div class="tc-copy">
          <h2 id="food-title" class="ts-title">Frühstück im Haus</h2>
          <p>Ihr Frühstück ist im Zimmerpreis enthalten, auch am Morgen der Abreise.</p>
        </div>
      </section>
      <section class="ferry" id="lage" aria-labelledby="ferry-title">
        <div class="tc-art">${picture('garten','(max-width:760px) 100vw, 70vw','fetchpriority="low"')}</div>
        <div class="tc-copy">
          ${boat}
          <h2 id="ferry-title" class="ts-title">Zu Fuß zur Fähre</h2>
          <p>Vom Haus Ufer sind Sie zu Fuß in sechs Minuten am Fähranleger in Gmunden.</p>
        </div>
      </section>
    </div>

    <div data-taste-surface="window" id="reise">
      <div class="ts-light" aria-hidden="true"></div>
      <div class="wrap trip">
        <section class="piece-7" aria-labelledby="dates-title">
          <h2 id="dates-title" class="ts-title">Wann möchten Sie kommen?</h2>
          ${planner('home')}
        </section>
        <section class="piece-8" aria-labelledby="next-title">
          <div class="miniature" data-photo>${picture('maulbeerzimmer','(max-width:760px) 44vw, 19vw')}</div>
          <div>
            <h2 class="ts-title" id="next-title" data-room-title>Zimmer Garten</h2>
            <p data-stay-info>2 Personen · Frühstück inklusive</p>
            <p data-when>Anreise und Abreise noch offen</p>
            <a data-detail class="text-link" href="${route('garten')}">Zimmerdetails ${icon('arrow')}</a>
          </div>
          <div class="stay-receipt">${stayResult('garten','home')}</div>
        </section>
      </div>
    </div>`

function room(id,r) {
  return `    <article class="detail wrap">
      <a class="text-link back-link" href="index.html#zimmer">${icon('back')} Alle Zimmer</a>
      <div class="detail-grid">
        <div class="room-intro">
          <h1 class="ts-title">Zimmer ${r.name}</h1>
          <ul class="room-highlights">
            <li>${icon('person')} ${people(r.guests)}</li>
            <li>${icon('cup')} Frühstück inklusive</li>
            ${id==='garten'?`<li>${icon('key')} Stufenlos</li>`:''}
          </ul>
        </div>
        <div class="work detail-picture" role="region" data-carousel aria-label="Bilder vom Haus">
          <button type="button" class="photo-button cover" data-swipe data-gallery-start="${r.image}" aria-haspopup="dialog" aria-label="Bild vergrößern">${picture(r.image,'(max-width:760px) 92vw, 51vw','fetchpriority="high"',true)}</button>
          ${galleryControls(r.image)}
          <p class="sr-only" role="status" data-error></p>
        </div>
        <div class="room-details">
          <p class="room-description">${r.description}</p>
          ${planner('room',id)}
        </div>
      </div>
      <div class="detail-second">
        <div>
          <h2 class="ts-title">${id==='garten'?'Fragen zum Zugang':id==='see'?'Lieber ohne Stufen?':'Zu zweit unterwegs?'}</h2>
          <p>${r.detail}</p>
          <div class="actions">
            ${id==='garten'?`<a class="text-link" href="anfrage.html?zimmer=garten#wunsch" data-continue>Frage ergänzen ${icon('arrow')}</a>`:
              r.alternatives.map(alt=>`<a class="text-link" href="${route(alt)}">Zimmer ${rooms[alt].name} ansehen ${icon('arrow')}</a>`).join('')}
          </div>
        </div>
        ${galleryLink(r.extra, '(max-width:760px) 90vw, 34vw')}
      </div>
    </article>`
}

const request = `    <div class="request wrap">
      <a class="text-link back-link" data-detail href="${route('garten')}">${icon('back')} <span>Zum Zimmer Garten</span></a>
      <h1 class="ts-title">Anfrage vorbereiten</h1>
      <p class="lead">Sie erstellen hier einen Entwurf. Diese Demo prüft keine Verfügbarkeit und verschickt keine Nachrichten.</p>
      ${planner('request')}
    </div>`

const sourceList = readFileSync('inputs/CREDITS.md','utf8').split('\n').filter(line=>line.startsWith('- ')).map(row => {
  const [,id,caption,source] = row.match(/^-[^\x60]*\x60([\w-]+)\.jpg\x60.*?\[([^\]]+)\]\(([^)]+)\)/)
  return `<li>${picture(id,'120px')}<div><span>${caption}</span><small>R.List · Wikimedia Commons · CC BY-SA 4.0</small><code>${decodeURIComponent(source)}</code></div></li>`
}).join('\n        ')

const credits = `    <div class="credits wrap">
      <a class="text-link back-link" href="index.html">${icon('back')} Zum Haus</a>
      <h1 class="ts-title">Bildnachweise</h1>
      <p class="lead">Haus Ufer ist ein fiktives Gästehaus. Alle sechs Beispielfotos zeigen das Gästehaus Oberjäger in Lackenbach, Österreich. Die Aufnahmen stammen von R.List und zeigen keine tatsächlichen Zimmer oder Ausblicke in Gmunden.</p>
      <p>Die Bilder wurden für diese Seite in verschiedenen Größen gespeichert und teils im Ausschnitt dargestellt. Die Fotos und ihre abgeleiteten Fassungen stehen unter Creative Commons Namensnennung – Weitergabe unter gleichen Bedingungen 4.0 International.</p>
      <code>https://creativecommons.org/licenses/by-sa/4.0/</code>
      <ul>${sourceList}</ul>
      <h2 class="ts-title">Schrift und Gestaltung</h2>
      <p>Figtree von The Figtree Project Authors, 2022, <a href="assets/schrift/OFL.txt">SIL Open Font License 1.1</a>. Layout und Bewegung nach Taste Skill von Leonxlnx, 2026, <a href="assets/stil/LICENSE.txt">MIT-Lizenz</a>. Das Hauszeichen und die Zeichnung des Schiffs wurden für diese Seite entworfen.</p>
    </div>`

function write(name, options) {
  writeFileSync('site/'+name,page(options).replace(/^ +$/gm,'').replace(/\n\n+/g,'\n'))
}
mkdirSync('site',{recursive:true})
copyFileSync('CREDITS.md','site/CREDITS.md')
write('index.html',{title:'Drei Zimmer in Gmunden am Traunsee', description:'Garten, See oder Dach? Vergleichen Sie drei Zimmer im Haus Ufer in Gmunden. Ab 92 € pro Nacht mit Frühstück.',current:'home',body:home})
for (const [id,r] of Object.entries(rooms)){
  write(route(id),{title:'Zimmer '+r.name+' in Gmunden',description:r.description,current:'room',id,body:room(id,r)})
}
write('anfrage.html',{title:'Anfrage vorbereiten',description:'Zimmer und Reisedaten wählen, den Preis für den Aufenthalt berechnen und eine Anfrage als Text vorbereiten.',current:'request',body:request,hasGallery:false})
write('bildnachweise.html',{title:'Bildnachweise',description:'Quellen und Lizenzen der Beispielfotos für Haus Ufer.',current:'credits',body:credits,hasGallery:false})
