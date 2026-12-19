import { writeFile, mkdir } from 'node:fs/promises';
import { rooms, photos, questions } from './data.mjs';
import { roomEntries, photoEntries, icon, image, menu, footer, arrows, viewer,
  photoButton, guestCount, questionsForm, roomSelect, dateFields, rateOutput, calendarDialog, stayPreview } from './parts.mjs';

const base = new URL('../site/', import.meta.url);
await mkdir(new URL('./assets/',base), {recursive:true});
const firstPrice = Math.min(...roomEntries.map(([,room]) => room.price));
const difference = rooms.see.price - rooms.garten.price;
const comparisonText = difference === 0
  ? 'Zu zweit zahlen Sie hier genauso viel wie im Zimmer See.'
  : `Zu zweit zahlen Sie hier ${Math.abs(difference)}&nbsp;€ ${difference > 0 ? 'weniger' : 'mehr'} pro Nacht als im Zimmer See.`;
const boat = `<img class="steamer" src="assets/dampfer.svg" width="380" height="172" alt="">`;
const buttons = `<a class="button" href="anfrage.html" data-stay-link>Anfrage vorbereiten</a>`;
const roomLink = (key,label) => `<a class="text-link" data-room-link="${key}" href="${key}.html">${label}</a>`;

function opening() {
  return `<section class="ts-salon" aria-labelledby="angebot">
    <div class="drawing">${boat}</div>
    <div class="other">
      ${photoButton('zimmer','(max-width: 760px) 64vw, 38vw',{className:'portrait',expand:false,now:true,alt:'Doppelbett mit blauer Tagesdecke im warmen Licht einer Nachttischlampe'})}
    </div>
    <div class="intro">
      <h1 class="title ts-title" id="angebot">Drei Zimmer<br> am Traunsee.</h1>
      <p class="context">Unser Gästehaus in Gmunden liegt sechs Gehminuten von der Fähre entfernt. Ab ${firstPrice}&nbsp;€ pro Nacht mit Frühstück.</p>
      <a class="button" href="#zimmer">Zimmer ansehen ${icon('down')}</a>
    </div>
    <figure class="work" data-gallery role="group" aria-label="Bilder vom Haus">
      ${photoButton('hof-a','(max-width: 760px) 92vw, 52vw',{className:'lead',expand:false,now:true,attr:'fetchpriority="high"'})}
      <figcaption>
        <div class="gallery-steps">${arrows(' auf der Startseite')} <span aria-live="polite" class="counter" data-counter>1 / ${photoEntries.length}</span></div>
        <button class="all-photos" type="button" data-show-all aria-haspopup="dialog" aria-controls="bilder">${icon('grid')}Alle Bilder</button>
      </figcaption>
    </figure>
  </section>`;
}

function comparison() {
  return `<section id="zimmer" class="piece-2 room-board inverse" aria-labelledby="room-heading">
    <div class="room-head">
      <h2 id="room-heading" class="ts-title">Zimmer &amp; Preise</h2>
      <p data-rates-intro>Pro Zimmer und Nacht, inklusive Frühstück.</p>
    </div>
    <fieldset class="room-rates">
      <legend class="sr-only">Zimmer auswählen</legend>
      ${roomEntries.map(([key,r],index) => `<label>
        <input type="radio" name="zimmer-option" value="${key}"${!index ? ' checked' : ''}>
        <span class="radio-dot"></span>
        <span class="choice-name">${r.name}</span>
        <span class="choice-detail">${guestCount(r)}${r.access ? '<span>Stufenlos</span>' : ''}</span>
        <span class="choice-price"><span data-rate="${key}">${r.price}&nbsp;€</span><small hidden>${r.price}&nbsp;€/Nacht</small></span>
      </label>`).join('\n      ')}
    </fieldset>
    <div class="work">
      <div class="room-frame">
        <figure data-taste-scene="panes" data-focus="48 50">
          <div class="ts-window" data-room-image>${image('maulbeerzimmer','(max-width: 760px) 90vw, 50vw')}</div>
        </figure>
        <button class="room-photo photo-link" type="button" aria-label="Zimmer Garten vergrößern" data-picture="maulbeerzimmer" aria-haspopup="dialog" aria-controls="bilder">
          <span class="expand">${icon('expand')}</span>
        </button>
      </div>
    </div>
    <div class="room-actions">
      <a class="button" data-detail href="garten.html"><span data-detail-label>Garten ansehen</span></a>
      <a class="text-link" href="#reisezeit" data-change-dates>Reisezeit wählen</a>
    </div>
  </section>`;
}

// The body follows the Salon stay sequence. Related views share a single wall.
function story() {
  return `<div class="ts-flow">
    ${comparison()}
    <section class="piece-3 access" aria-labelledby="stufenlos">
      <div class="work">${photoButton('hof-b','(max-width: 760px) 92vw, min(83vw,1504px)')}</div>
      <div class="context">
        <img class="key-art" src="assets/schluessel.svg" width="160" height="96" alt="">
        <div>
          <h2 class="ts-title" id="stufenlos">Ohne Stufen ins Zimmer</h2>
          <p>Das ${roomLink('garten','Zimmer Garten')} erreichen Sie stufenlos. ${comparisonText}</p>
        </div>
      </div>
    </section>
    <section id="reisezeit" class="piece-4 rate-section" aria-labelledby="reisezeit-heading">
      <div class="context">
        <h2 class="ts-title" id="reisezeit-heading">Wann reisen<br> Sie an?</h2>
        <p>Wählen Sie die Reisedaten, um den Gesamtpreis für Ihren Aufenthalt zu sehen.</p>
      </div>
      <div class="records" role="group" aria-label="Aufenthalt berechnen">
        ${roomSelect()}
        ${dateFields()}
        ${rateOutput()}
        <div class="form-actions">${buttons}<a class="text-link" href="#zimmer">Zimmer vergleichen</a></div>
      </div>
    </section>
  </div>
  <div data-taste-chapter="field" id="lage">
    <section aria-labelledby="morgen">
      <div class="tc-art">${image('kueche','100vw')}</div>
      <div class="tc-copy"><h2 class="ts-title" id="morgen">Frühstück<br> im Haus</h2>
        <p>Das Frühstück ist bei uns immer dabei. Wenn Sie früh auf die Fähre möchten, fragen Sie gleich nach der Frühstückszeit.</p>
        <button type="button" class="text-link" data-add-question="fruehstueck" aria-pressed="false">Frühstückszeit erfragen</button>
      </div>
    </section>
    <section aria-labelledby="faehre">
      <div class="tc-art">${image('garten','100vw')}</div>
      <div class="tc-copy">${boat}<h2 class="ts-title" id="faehre">Zur Fähre</h2>
        <p>Von der Haustür bis zur Fähre am Traunsee sind es sechs Minuten zu Fuß. Sie können die Wegbeschreibung gleich mit anfragen.</p>
        <button type="button" class="text-link" data-add-question="faehre" aria-pressed="false">Wegbeschreibung erfragen</button>
      </div>
    </section>
  </div>
  <div data-taste-surface="window" class="end-window">
    <div class="ts-light" aria-hidden="true"></div>
    <div class="ts-flow ending">
      <section class="piece-7" aria-labelledby="wunsch">
        <div>
          <h2 class="ts-title" id="wunsch">Vor der Anreise</h2>
          <p>Wählen Sie aus, was Sie vorab wissen möchten. Die Fragen stehen dann in Ihrem Entwurf.</p>
        </div>
        ${questionsForm()}
      </section>
      <section class="piece-8" aria-label="Ihr Aufenthalt im Überblick">
        ${stayPreview('garten', false)}
        <div class="action">
          <div>
            <p class="when" data-when>Reisezeit offen</p>
            <p data-final-price>${rooms.garten.price} € pro Nacht</p>
            <a href="#reisezeit" class="text-link" data-change-dates>Reisezeit wählen</a>
          </div>
          ${buttons}
        </div>
      </section>
    </div>
  </div>`;
}

function roomPage(key, r) {
  return `<div class="room-page">
    <a class="back-link" href="index.html#zimmer">${icon('left')}Alle Zimmer</a>
    <section class="detail-hero" aria-labelledby="name">
      <div class="detail-intro">
        <h1 id="name" class="ts-title">Zimmer ${r.name}</h1>
        <p class="detail-price">${r.price}&nbsp;€ pro Nacht für ${r.guests === 1 ? 'eine Person' : 'zwei'}</p>
        <p class="detail-facts">${r.text}</p>
      </div>
      <figure class="detail-photo">
        ${photoButton(r.photo,'(max-width: 860px) 90vw, 49vw',{now:true,attr:'fetchpriority="high"'})}
        ${key === 'dach' ? '<figcaption>Das Haus von der Gartenseite</figcaption>' : ''}
      </figure>
      <div class="detail-task">
        ${dateFields()}
        ${rateOutput(r)}
        ${buttons}
      </div>
    </section>
    <section class="more-rooms" aria-labelledby="more">
      <div><h2 class="ts-title" id="more">Die anderen Zimmer</h2><p>${r.extra}</p></div>
      <div class="other-options">
        ${roomEntries.filter(([id])=>id!==key).map(([id,room])=>`<a href="${id}.html" data-room-link="${id}">
          ${image(room.photo,'140px',{alt:''})}
          <span><strong>${room.name}</strong><small>${guestCount(room)}${room.access ? ' · Stufenlos' : ''}</small></span>
          <span>${room.price}&nbsp;€<small>pro Nacht</small></span>${icon('arrow')}
        </a>`).join('\n        ')}
      </div>
    </section>
  </div>`;
}

function enquiry() {
  return `<div class="request-page">
    <a class="back-link" href="index.html#zimmer">${icon('left')}Zimmer vergleichen</a>
    <div class="request-grid">
      <section id="planung" aria-labelledby="plan-heading">
        <h1 class="ts-title" id="plan-heading">Anfrage vorbereiten</h1>
        <p class="request-lead">Hier entsteht Ihr Text zum Kopieren. Es wird nichts verschickt oder reserviert.</p>
        <div class="request-fields" role="form" aria-label="Zimmeranfrage">
          ${roomSelect()}
          ${dateFields()}
          ${rateOutput()}
          ${questionsForm()}
          <div class="field">
            <label for="nachricht">Ihre Nachricht <span>(optional)</span></label>
            <textarea id="nachricht" rows="3" placeholder="Was möchten Sie uns noch sagen?" maxlength="1800"></textarea>
          </div>
          <div class="field">
            <label for="name">Ihr Name <span>(optional)</span></label>
            <input id="name" type="text" autocomplete="off" maxlength="120">
          </div>
          <button class="button" type="button" id="erstellen">Entwurf erstellen</button>
          <p class="small-note">Diese Demo prüft keine Verfügbarkeit. Ihre Angaben bleiben in diesem Browser.</p>
        </div>
      </section>
      <section id="entwurf" hidden aria-labelledby="draft-heading">
        <h1 class="ts-title" id="draft-heading" tabindex="-1">Ihre Anfrage</h1>
        <p class="request-lead">Ihr Entwurf ist fertig. Es wurde nichts verschickt oder gebucht.</p>
        <label class="sr-only" for="anfragetext">Text der Anfrage</label>
        <textarea readonly id="anfragetext" rows="14"></textarea>
        <div class="form-actions">
          <button class="button" type="button" id="kopieren">${icon('copy')}Text kopieren</button>
          <button class="text-link" type="button" id="bearbeiten">Angaben ändern</button>
        </div>
        <p class="copy-status" role="status"></p>
      </section>
      ${stayPreview('garten')}
    </div>
  </div>`;
}

function credits() {
  return `<section class="credits">
    <a class="back-link" href="index.html">${icon('left')}Zur Startseite</a>
    <h1 class="ts-title">Bildnachweise</h1>
    <p>Haus Ufer in Gmunden ist ein fiktives Gästehaus. Die Fotos zeigen das Gästehaus Oberjäger in Lackenbach. Die Namen und die Zuordnung der Zimmer dienen als Beispiel.</p>
    <p>Alle sechs Aufnahmen stammen von R.List über Wikimedia Commons. Die Lizenz CC BY-SA 4.0 gilt auch für die verkleinerten Fassungen und Ausschnitte.</p>
    <ul>${photoEntries.map(([key,p])=>`<li>${photoButton(key,'(max-width: 600px) 80vw, 20vw',{expand:false})}<span>${p.credit.replace('.jpg','')}</span></li>`).join('\n')}</ul>
    <h2 class="ts-title">Schrift und Illustrationen</h2>
    <p>Figtree von The Figtree Project Authors, SIL Open Font License 1.1. Die Zeichnungen entstanden eigens für Haus Ufer.</p>
    <a class="text-link" href="CREDITS.md">Quellen und Lizenzen im Detail</a>
  </section>`;
}

function page(id, title, description, main) {
  const home = id === 'index';
  const detail = !!rooms[id];
  const enquiry = id === 'anfrage';
  const hasDates = id !== 'bildnachweise';
  const styles = ['font','base','menu','body',...(home ? ['opening','scene','chapter','surface'] : []),...(hasDates ? ['stay'] : []),'viewer','reflow'];
  const scripts = ['menu',...(home ? ['scene','chapter'] : []),'photos',...(hasDates ? ['calendar'] : []),'stay'];
  return `<!doctype html>
<html lang="de-AT">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="description" content="${description}">
  <meta name="theme-color" content="#f9f8f1">
  <meta name="referrer" content="no-referrer">
  <meta name="robots" content="noindex,nofollow">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self' data:; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'; style-src 'self' 'unsafe-inline'">
  <title>${title} · Haus Ufer</title>
  <link rel="icon" href="assets/haus.svg" type="image/svg+xml">
  ${styles.map(name=>`<link rel="stylesheet" href="assets/${name}.css">`).join('\n  ')}
  <script defer src="assets/data.js"></script>
  ${scripts.map(name=>`<script defer src="assets/${name}.js"></script>`).join('\n  ')}
</head>
<body id="haus" class="${home ? 'home' : detail ? 'detail' : enquiry ? 'request' : 'legal'}"${detail ? ` data-fixed-room="${id}"` : ''}>
  <a class="skip" href="#inhalt">Zum Inhalt</a>
  ${menu(home ? 'haus' : detail ? 'zimmer' : id)}
  <main id="inhalt">
    <noscript>Für Bildergalerie, Preisberechnung und Entwurf aktivieren Sie bitte JavaScript. Die Zimmer finden Sie auch in der Fußzeile.</noscript>
    ${main}
  </main>
  ${footer(home)}
  ${viewer()}
  ${hasDates ? calendarDialog() : ''}
</body>
</html>`;
}

const data = {
  rooms: Object.fromEntries(roomEntries.map(([k,{name,guests,price,photo}])=>[k,{name,guests,price,photo}])),
  photos: Object.fromEntries(photoEntries.map(([k,{title,alt}])=>[k,{title,alt}])),
  questions,
};
await writeFile(new URL('assets/data.js',base), `// Generated by src/build.mjs from src/data.mjs.\nwindow.Ufer = ${JSON.stringify(data,null,2)};\n`);
const pages = [
  ['index', 'Drei Zimmer in Gmunden am Traunsee', `Garten, See und Dach für eine oder zwei Personen. Ab ${firstPrice} € pro Nacht mit Frühstück. Zimmer vergleichen und Anfrage vorbereiten.`, opening() + '\n  ' + story()],
  ...roomEntries.map(([key,r])=>[key, `Zimmer ${r.name} in Gmunden`, `Zimmer ${r.name} für ${guestCount(r)}. ${r.price} € pro Nacht mit Frühstück.${r.access ? ' Stufenlos erreichbar.' : ''}`,roomPage(key,r)]),
  ['anfrage','Anfrage vorbereiten','Zimmer und Reisedaten wählen, Gesamtpreis berechnen und eine Anfrage für Haus Ufer vorbereiten.',enquiry()],
  ['bildnachweise','Bildnachweise','Bildquellen und Lizenzen der Beispielseite Haus Ufer.',credits()]
];
for (const args of pages) {
  const file = args[0] + '.html';
  await writeFile(new URL(file,base),page(...args)+'\n');
  console.log('site/' + file);
}

