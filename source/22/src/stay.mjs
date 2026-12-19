import { rooms, photos } from './content.mjs'
import { icon } from './icons.mjs'
import { picture, people, price, route } from './layout.mjs'

function roomControls(id, fixed) {
  return `<div class="pair choice-fields"${fixed?' hidden':''}>
    <label class="field">
      <span>Zimmer</span>
      <span class="control select-control">
        <select id="zimmerwahl" name="zimmer">
          ${Object.entries(rooms).map(([key,r])=>`<option value="${key}" data-rate="${r.rate}" data-guests="${r.guests}" data-name="${r.name}" data-image="${r.image}" data-alt="${photos[r.image].alt}"${key===id?' selected':''}>${r.name} · ${price(r.rate)}</option>`).join('\n          ')}
        </select>
        ${icon('select')}
      </span>
    </label>
    <label class="field">
      <span>Gäste</span>
      <span class="control select-control">
        <select id="gaeste" name="gaeste">
          <option value="1"${rooms[id].guests===1?' selected':''}>1 Person</option>
          <option value="2"${rooms[id].guests===2?' selected':''}>2 Personen</option>
        </select>
        ${icon('select')}
      </span>
    </label>
  </div>
  <p class="choice-note" data-fit aria-live="polite"${fixed?' hidden':''}>${id==='garten'?'Garten ist stufenlos erreichbar.':id==='see'?'Zu zweit können Sie auch Garten wählen.':'Dach ist unser Zimmer für eine Person.'}</p>`
}

function dateControl(id, text) {
  return `<div class="field">
    <label for="${id}">${text}</label>
    <div class="control date-control">
      <span class="date-display" aria-hidden="true">Datum wählen</span>
      <input type="date" name="${id}" id="${id}" required aria-describedby="datumsfehler">
      <button type="button" class="pick-date" aria-label="${text} im Kalender wählen" title="${text} im Kalender wählen" data-picker="${id}" aria-haspopup="dialog">${icon('calendar')}</button>
    </div>
  </div>`
}

function calendar(){
  return `<dialog class="calendar" id="kalender" aria-labelledby="kalender-titel">
    <div class="calendar-body">
      <div class="calendar-top"><h2 id="kalender-titel" class="ts-title">Reisedaten</h2>
        <button type="button" class="plain" data-close aria-label="Kalender schließen">${icon('close')}</button>
      </div>
      <div class="calendar-selection">
        <button type="button" data-mode="anreise">Anreise <strong>Datum wählen</strong></button>
        <button type="button" data-mode="abreise">Abreise <strong>Datum wählen</strong></button>
      </div>
      <div class="month-picker">
        <button type="button" class="plain" data-month="-1" aria-label="Voriger Monat">${icon('back')}</button>
        <span aria-live="polite" data-month-label></span>
        <button type="button" class="plain" data-month="1" aria-label="Nächster Monat">${icon('forward')}</button>
      </div>
      <div class="month-body" role="group" aria-label="Kalendertage">
        <div class="week" aria-hidden="true"><span>Mo</span><span>Di</span><span>Mi</span><span>Do</span><span>Fr</span><span>Sa</span><span>So</span></div>
        <div class="days"></div>
      </div>
      <p class="calendar-note" aria-live="polite"></p>
      <div class="calendar-actions">
        <button type="button" class="text-link" data-clear-dates>Daten löschen</button>
        <button type="button" class="button" data-apply-dates>Übernehmen</button>
      </div>
    </div>
  </dialog>`
}

export function stayResult(id, location) {
  const r = rooms[id]
  const detail = location==='room'
  return `<div class="sum" aria-live="polite" aria-atomic="true">
    <div class="sum-top">
      <span data-calculation>Preis pro Nacht</span>
      <strong data-total>${price(r.rate)}</strong>
    </div>
    <div class="sum-bottom" data-total-note>Für ${people(r.guests)} mit Frühstück.</div>
  </div>
  ${location==='request'?'':`<a class="button" data-continue href="anfrage.html?zimmer=${id}">${detail?'Zimmer anfragen':'Weiter zur Anfrage'} ${icon('forward')}</a>`}`
}

export function planner(location, id='garten'){
  const r = rooms[id], detail = location==='room', enquiry = location==='request'
  return `<div data-planner class="planner ${location}-planner">
    <div class="stay-fields">
      ${roomControls(id, detail)}
      <div class="pair date-fields">
        ${dateControl('anreise','Anreise')}
        ${dateControl('abreise','Abreise')}
      </div>
      <p class="input-error" id="datumsfehler" aria-live="polite" hidden></p>
      ${detail?stayResult(id,location):''}
    </div>
    ${enquiry?`<aside class="summary" aria-labelledby="aufenthalt">
      <div class="summary-photo" data-photo>${picture(r.image,'(max-width:760px) 92vw, 34vw','',true)}</div>
      <div class="summary-inner">
        <h2 class="ts-title" id="aufenthalt" data-room-title>Zimmer ${r.name}</h2>
        <p class="summary-info" data-stay-info>${people(r.guests)} · Frühstück inklusive</p>
        <p class="summary-dates" data-when>Anreise und Abreise noch offen</p>
        ${stayResult(id,location)}
        <a class="text-link" data-detail href="${route(id)}">Zimmerdetails ${icon('arrow')}</a>
      </div>
    </aside>`:''}
    ${enquiry?draftForm():''}
    <noscript><p>Bitte aktivieren Sie JavaScript, um den Gesamtpreis zu berechnen und Ihren Entwurf zu erstellen.</p></noscript>
  </div>
  ${calendar()}`
}

function draftForm(){
  return `<div class="draft-fields">
    <div class="pair">
      <label class="field"><span>Ihr Name <span class="optional">(optional)</span></span>
        <input class="control" type="text" id="gastname" autocomplete="name" maxlength="120">
      </label>
      <label class="field"><span>E-Mail-Adresse <span class="optional">(optional)</span></span>
        <input class="control" type="email" id="email" autocomplete="email" maxlength="254" aria-describedby="emailfehler">
      </label>
    </div>
    <p class="input-error" id="emailfehler" hidden></p>
    <label class="field message"><span>Fragen oder Wünsche <span class="optional">(optional)</span></span>
      <textarea class="control" id="wunsch" rows="3" maxlength="2000"></textarea>
    </label>
    <button type="button" class="button" id="entwurf-erstellen">Entwurf erstellen ${icon('forward')}</button>
  </div>
  <section id="entwurf" class="draft-result" hidden>
    <h2 tabindex="-1" class="ts-title">Ihr Entwurf</h2>
    <p>Sie können den Text bearbeiten und kopieren. Es wurde nichts verschickt oder reserviert.</p>
    <label class="field"><span class="sr-only">Anfragetext bearbeiten</span>
      <textarea id="anfragetext" class="control" rows="11" spellcheck="true"></textarea>
    </label>
    <div class="actions">
      <button type="button" class="button" id="kopieren">${icon('clipboard')} Text kopieren</button>
      <button type="button" class="text-link" id="bearbeiten">${icon('edit')} Angaben ändern</button>
    </div>
    <p id="kopierstatus" role="status"></p>
    <details id="vorheriger-entwurf" hidden>
      <summary>Vorherigen Text mit meinen Änderungen anzeigen</summary>
      <pre></pre>
    </details>
  </section>`
}
