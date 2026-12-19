import {layout,services,team,address,formatPrice,duration,portrait,icon} from './ui.mjs';
const serviceChoice = `<fieldset class="service-choice">
          <legend>Leistung</legend>
          <div class="service-options">
            ${Object.entries(services).map(([key,s])=>`<label class="service-choice-label">
              <input type="radio" name="leistung" value="${key}" ${key==='schnitt'?'checked':''}>
              <img src="assets/images/${s.image}-300.webp" alt="" width="300" height="200">
              <span class="service-label">${s.name}<small>${duration(key)}${key==='bart'?' · inkl. Barttrimmen':''}</small></span>
              <strong>${formatPrice(key)}</strong>
            </label>`).join('\n            ')}
          </div>
        </fieldset>`;
const barberChoice = `<fieldset class="barber-choice" aria-describedby="barber-note">
          <legend>Barbier</legend><p id="barber-note">„Alle“ zeigt dir die Termine von Toni und Malik.</p>
          <div class="barber-options">
            <label><input type="radio" name="barbier" value="alle" checked><span class="group">${icon('people')}</span>Alle</label>
            ${Object.entries(team).map(([key,p])=>`<label><input type="radio" name="barbier" value="${key}">${portrait(key)}${p.name}</label>`).join('\n            ')}
          </div>
        </fieldset>`;
const dateChoice = `<section class="calendar" id="zeitwahl" aria-labelledby="day-heading">
          <div class="calendar-head">
            <h2 id="day-heading">Tag <span data-month></span></h2>
            <div class="browse">
              <button class="prev-days" type="button" aria-label="Vorherige fünf Öffnungstage">${icon('left')}</button>
              <button class="next-days" type="button" aria-label="Nächste fünf Öffnungstage">${icon('right')}</button>
            </div>
          </div>
          <div class="days" role="group" aria-label="Tag auswählen"></div>
        </section>
        <section class="times" aria-labelledby="time-heading">
          <h2 id="time-heading">Uhrzeit <span data-weekday></span></h2>
          <div class="time-slots" role="group" aria-label="Uhrzeit auswählen"></div>
          <p class="sr-only" role="status" id="changes"></p>
        </section>`;
const summary = `<aside class="ticket" id="zusammenfassung" aria-labelledby="summary-title">
        <h2 id="summary-title">Dein Termin</h2>
        <div class="ticket-photo"><img data-ticket-photo src="assets/images/schnitt-820.webp" alt="" width="820" height="547"></div>
        <div class="ticket-body">
          <div class="ticket-line"><strong data-name>${services.schnitt.name}</strong><strong data-price>${formatPrice('schnitt')}</strong></div>
          <p class="ticket-meta"><span data-duration>${duration('schnitt')}</span><span data-who></span></p>
          <div class="ticket-detail">${icon('calendar')}<div><span data-date></span><span data-time></span></div></div>
          <div class="ticket-detail location">${icon('pin')}<span>${address}</span></div>
          <button type="button" class="button book-demo" disabled>Auswahl prüfen</button>
          <button type="button" class="button outline edit-demo" hidden>${icon('edit')}Auswahl ändern</button>
          <small class="ticket-note">Wähle eine Uhrzeit aus.</small>
        </div>
      </aside>`;
export default layout({
  page:'termin', title:'Termin buchen · Seitensprung Köln',
  description:'Wähle deinen Haarschnitt, deinen Barbier und einen passenden Termin. Lokale Demo ohne echte Buchung.',
  css:['appointment'], js:['appointment'],
  content:`<div class="booking-page wrap" id="auswahl">
      <div class="book-intro">
        <h1 class="page-title" tabindex="-1">Termin buchen</h1>
        <p>Demo zum Ausprobieren. Es wird kein echter Termin gebucht.</p>
      </div>
      <noscript><p class="no-script">Bitte aktiviere JavaScript, um einen Beispieltermin auszuwählen. <a class="text-link" href="index.html#preise">Preise vergleichen</a></p></noscript>
      <div class="book-grid" hidden>
        <div class="picker">
          ${serviceChoice}
          ${barberChoice}
          ${dateChoice}
        </div>
        ${summary}
      </div>
      <div class="mobile-selection" hidden>
        <p><strong data-mobile-name></strong><span data-mobile-info></span></p>
        <button class="button mobile-next" type="button">Uhrzeit wählen</button>
      </div>
    </div>`
});
