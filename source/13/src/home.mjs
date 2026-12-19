import {layout,services,formatPrice,duration,photo,icon,shears,hours,addressLines} from './ui.mjs';

const gallery = `<section class="ts-proofs" aria-labelledby="titel">
    <div class="proof-stage" role="region" aria-label="Einblicke in den Barbershop" aria-roledescription="Bildergalerie">
      <div class="frames">
        ${['laden','schnitt','bart'].map((slug,i)=>`<div class="proof proof-${slug}" data-frame="${i-1}" ${i===1?'aria-current="true"':'aria-hidden="true"'}>${photo(slug, i===1?'(max-width: 680px) 100vw, 58vw':'(max-width: 680px) 30vw, 28vw', `data-photo="${slug}" fetchpriority="${i===1?'high':'auto'}" draggable="false"`)}</div>`).join('\n        ')}
      </div>
      <button hidden class="gallery-step previous" type="button" aria-label="Vorheriges Bild" data-step="-1"><span>${icon('back')}</span></button>
      <button hidden class="gallery-step next" type="button" aria-label="Nächstes Bild" data-step="1"><span>${icon('next')}</span></button>
      <span role="status" class="sr-only" data-caption></span>
    </div>
    <div class="offer">
      <h1 id="titel" class="title">Barbershop <span>${shears} in Köln</span></h1>
      <p class="offer-prices">
        <a href="termin.html?leistung=schnitt" data-book data-service="schnitt">Haarschnitt <strong>${formatPrice('schnitt')}</strong></a>
        ${icon('star')}
        <a href="termin.html?leistung=bart" data-book data-service="bart">Haarschnitt + Bart <strong>${formatPrice('bart')}</strong></a>
      </p>
    </div>
  </section>`;

const prices = `<section class="piece-2 prices wrap" id="preise" aria-labelledby="preistitel">
      <h2 id="preistitel" class="heading">Leistungen &amp; Preise</h2>
      <p class="compare-note">Mit Barttrimmen dauert dein Termin ${services.bart.minutes - services.schnitt.minutes} Minuten länger und kostet ${services.bart.price - services.schnitt.price} € mehr.</p>
      <div class="price-list">
        ${Object.entries(services).map(([key,service])=>`<div class="price-row">
          <div class="service-copy">
            <h3>${service.name}</h3>
            <p>${service.detail}</p>
          </div>
          <span class="duration">${icon('time')}${duration(key)}</span>
          <strong class="price">${formatPrice(key)}</strong>
          <a class="button outline" href="termin.html?leistung=${key}" data-book data-service="${key}" aria-label="Termin wählen für ${service.name}, ${service.price} Euro">Termin wählen</a>
        </div>`).join('\n        ')}
      </div>
    </section>`;

const examples = `<div class="examples wrap" data-taste-chapter="field">
      <section class="piece-3">
        <div class="tc-art">${photo('locken','(max-width: 700px) 82vw, 36vw')}</div>
        <div class="tc-copy">
          <h2>Oben bleiben die Locken</h2>
          <p>Hier hat Toni nur die Spitzen gekürzt. Der Übergang beginnt knapp über dem Ohr, damit die Locken auch an den Seiten noch Platz haben.</p>
          <a class="text-link" href="team.html#toni">Mehr über Toni</a>
        </div>
      </section>
      <section class="piece-4">
        <div class="tc-art">${photo('kontur','(max-width: 700px) 82vw, 36vw')}</div>
        <div class="tc-copy">
          <h2>Mehr Länge am Kinn</h2>
          <p>Malik hat die Wangenlinie mit dem Messer nachgezogen. Am Kinn hat er etwas mehr Länge gelassen, damit der Bart dort voll bleibt.</p>
          <a class="text-link" href="team.html#malik">Mehr über Malik</a>
        </div>
      </section>
    </div>`;

const people = `<section class="piece-5 people wrap" aria-labelledby="barbiere">
        <a href="team.html#toni" class="people-photo toni" aria-label="Zum Profil von Toni">
          <figure data-taste-scene="panes" data-focus="50 45"><div class="ts-window">${photo('toni','(max-width: 680px) 48vw, 26vw')}</div></figure>
          <span>Toni</span>
        </a>
        <div class="people-copy">
          <h2 class="heading" id="barbiere">Deine Barbiere</h2>
          <p>Toni schneidet gern Locken, Malik arbeitet am liebsten mit der Schere. Für Haare und Bart kannst du zu beiden.</p>
          <a class="button" href="team.html">Barbiere kennenlernen</a>
        </div>
        <a href="team.html#malik" class="people-photo malik" aria-label="Zum Profil von Malik">
          <figure data-taste-scene="panes" data-focus="50 45"><div class="ts-window">${photo('malik','(max-width: 680px) 48vw, 26vw')}</div></figure>
          <span>Malik</span>
        </a>
      </section>`;

const prep = `<section class="piece-6 before">
          <h2 class="heading">Zum ersten Mal hier?</h2>
          <p>Bring gern ein Foto von einem Schnitt mit, der dir gefällt. Wie kurz die Seiten werden und wie viel oben bleibt, besprechen wir vorm Spiegel.</p>
          <img class="comb" src="assets/images/kamm.svg" width="230" height="105" alt="" loading="lazy">
        </section>`;

const times = `<section class="piece-7 time-preview" aria-labelledby="termintitel">
          <h2 id="termintitel" class="heading">Wann passt es dir?</h2>
          <div class="day-preview" hidden>
            <div class="quick-service">${Object.keys(services).map(key=>`<button type="button" data-quick="${key}" aria-pressed="false">${services[key].name} <strong>${formatPrice(key)}</strong></button>`).join('')}</div>
            <p class="day-intro">Nächste Termine <span data-with></span></p>
            <div class="quick-days" aria-label="Tag wählen" role="group"></div>
            <p class="quick-result" role="status"></p>
          </div>
          <a class="button" href="termin.html" data-book>${icon('calendar')}Termin wählen</a>
          <small>Demo ohne echte Buchung</small>
        </section>`;

const visit = `<section class="piece-8 visit" id="laden" aria-labelledby="ladentitel">
      <div class="storefront">${photo('front','(max-width: 790px) 100vw, 55vw')}</div>
      <div class="visit-copy">
        <h2 class="heading" id="ladentitel">Unser Laden in Ehrenfeld</h2>
        <address>${addressLines}</address>
        <h3>Öffnungszeiten</h3>
        ${hours}
      </div>
    </section>`;

export default layout({
  page:'index', title:'Seitensprung · Barbershop in Köln-Ehrenfeld',
  description:'Haarschnitt für 34 €, mit Barttrimmen für 48 €. Entdecke die Schnitte von Toni und Malik und wähle deinen Termin in Köln-Ehrenfeld.',
  css:['opening','chapter','scene','home'], js:['gallery','chapter','scene','home'],
  content:`${gallery}
    <div class="ts-flow">
      <div class="cut-study">
        ${prices}
        ${examples}
      </div>
      ${people}
      <div class="planning wrap">
        ${prep}
        ${times}
      </div>
      ${visit}
    </div>`
});
