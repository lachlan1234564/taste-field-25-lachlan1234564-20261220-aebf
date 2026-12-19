import { walks } from './trips.mjs'
import { icon } from './art.mjs'
import { back, photoPair, summaryMeta, slotTime } from './guide.mjs'
import { action, compareSheet, compareButton, dyn, demo, partyPicker, totals, reviewLink, meetingPoint } from './shared.mjs'

function departure(w,i) {
  return `<label class="departure">
  <input type="radio" name="walk" value="${w.id}" autocomplete="off" ${i===0 ? 'checked' : ''}>
  <span class="radio-marker"></span>
  <span class="departure-copy"><strong>${w.name}</strong>
    <span>${w.shortDate} 2027 · ${w.start}</span>
    <span>${w.distance} km · ${w.duration}</span>
  </span>
  <span class="rate">£${w.price}<small>per person</small></span>
</label>`
}

export function reservePage() {
  return `<div class="subpage wrap compact-page">
    ${back()}
    <h1 class="ts-title">Reserve a walk</h1>
    <div class="reservation-layout booking-layout">
      <div class="booking-details">
        <fieldset class="departures">
          <legend class="sr-only">Choose your departure</legend>
          <div class="departure-head"><h2>Departure</h2>${compareButton('Compare')}</div>
          ${walks.map(departure).join('')}
        </fieldset>
        ${partyPicker()}
        ${demo()}
      </div>
      <section class="ticket choice-ticket" aria-labelledby="ticket-title">
        <div class="ticket-details">
        ${photoPair('(max-width: 800px) 95vw, 450px')}
        <div class="ticket-copy">
          <h2 id="ticket-title" aria-live="polite">${dyn('name','Barafundle Bay')}</h2>
          <p class="ticket-fact">${icon('calendar')}${dyn('date','Saturday 12 June 2027')}</p>
          <p class="ticket-fact">${icon('clock')}<span>${slotTime()} · ${dyn('distance',6)} km</span></p>
          <p class="ticket-fact">${icon('pin')}<span>Stackpole Quay at ${dyn('arrive','09:45')}</span></p>
        </div>
        </div>
        <div class="ticket-cost">
          ${totals()}
          ${reviewLink()}
        </div>
      </section>
    </div>
    ${compareSheet()}
  </div>`
}

export function reviewPage() {
  return `<div class="subpage wrap compact-page">
    ${back('reserve.html','Edit walk or party')}
    <h1 class="ts-title">Reservation review</h1>
    <div class="reservation-layout review-layout">
      <section class="review-detail" aria-labelledby="walk-picked">
        ${photoPair('(max-width: 800px) 95vw, 560px')}
        <h2 id="walk-picked">${dyn('name','Barafundle Bay')}</h2>
        ${summaryMeta()}
        <p>Meet your guide outside the tea-room at <strong>${dyn('arrive','09:45')}</strong>. The walk finishes back here at ${dyn('finish','13:00')}.</p>
        ${meetingPoint()}
        <div class="more-links">
         ${action('route.html','Route guide','','text-link')}
         ${action('packing.html','What to bring','','text-link')}
        </div>
      </section>
      <section class="ticket review-ticket" aria-labelledby="summary-title">
        <div class="ticket-copy">
          <h2 id="summary-title">Your walk</h2>
          <dl class="review-lines">
            <div><dt>Route</dt><dd>${dyn('name','Barafundle Bay')} · ${dyn('distance',6)} km</dd></div>
            <div><dt>Date</dt><dd>${dyn('date','Saturday 12 June 2027')}</dd></div>
            <div><dt>Walk time</dt><dd>${slotTime()}</dd></div>
            <div><dt>Party size</dt><dd data-party>2 walkers</dd></div>
            <div><dt>Per person</dt><dd>£${dyn('price',32)}</dd></div>
          </dl>
          ${totals()}
          <p class="review-note">${icon('info')}<span>This is a sample reservation. No places have been booked and no payment has been taken.</span></p>
          ${action('reserve.html','Edit reservation','','btn dark')}
          ${action('index.html#walks','Back to walks','','text-link return-link')}
        </div>
      </section>
    </div>
  </div>`
}
