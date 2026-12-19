import { walks } from './trips.mjs'
import { action, compareButton, compareSheet, dyn, editorialPhoto, mapPanel, routePhoto, selectWalk, meetingPoint, partyPicker, totals, demo, reviewLink } from './shared.mjs'
import { icon, swoosh, gulls } from './art.mjs'

function hero() {
  return `<section class="ts-diptych" aria-labelledby="opening">
    <div class="seascape" data-index="0">
      <picture class="hero-art is-current">
        <source media="(max-aspect-ratio: 4/5)" srcset="assets/images/coast-mobile.webp">
        <img src="assets/images/headland.webp" srcset="assets/images/headland-medium.webp 1120w, assets/images/headland.webp 1860w" sizes="100vw" alt="Two walkers follow the path above the sea on a sunlit Pembrokeshire headland" width="1860" height="846" fetchpriority="high">
      </picture>
      <template id="other-views">${walks.map(w=>`<picture class="hero-art">${routePhoto(w,'','(max-width: 810px) 165vw, 100vw',true)}</picture>`).join('')}</template>
    </div>
    <div class="hero-content wrap">
      <div class="hero-copy">
        <h1 class="title ts-title" id="opening">Walk the<br>Welsh <span>coast${swoosh}</span></h1>
        <p>Guided day walks in Pembrokeshire.<br class="copy-break"> ${walks[0].distance} km for £${walks[0].price} or ${walks[1].distance} km for £${walks[1].price} per person.</p>
        <a href="#walks" class="btn gold hero-cta">Explore walks ${icon('down')}</a>
      </div>
      <div class="hero-foot">
        <button type="button" class="location" aria-haspopup="dialog" title="View full image" aria-live="polite" aria-atomic="true"><span class="sr-only">View full image of </span>${icon('pin')}<span data-place>Stackpole Head<span class="place-region">, Pembrokeshire</span></span></button>
        <div class="hero-controls" role="group" aria-label="Coastal views">
          <span class="slide-steps" aria-hidden="true"><b>01</b><span class="progress-line"><i></i></span>03</span>
          <button type="button" class="round" data-slide="-1" aria-label="Previous coastal view">${icon('prev')}</button>
          <button type="button" class="round" data-slide="1" aria-label="Next coastal view">${icon('next')}</button>
        </div>
      </div>
    </div>
    <div id="view-message" role="status" class="sr-only"></div>
    <dialog class="lightbox photo-dialog" aria-label="Full coastal view">
      <div class="lightbox-head"><strong>Stackpole Head</strong><button type="button" class="round" data-close aria-label="Close full view">${icon('close')}</button></div>
      <div class="full-photo"></div>
    </dialog>
    <div class="paper-edge" aria-hidden="true"></div>
  </section>`
}

function walkCard(walk) {
  return `<article class="walk-option">
    <a class="walk-option-img" href="route.html?walk=${walk.id}" data-go data-for="${walk.id}" aria-label="Explore the ${walk.name} route">
      ${routePhoto(walk,'','(max-width: 700px) 92vw, 44vw',true)}
    </a>
    <div class="walk-copy">
      <div class="walk-meta"><time datetime="${walk.iso}">${icon('calendar')}${walk.shortDate} 2027</time>
        <span>${icon('trail')}${walk.distance} km</span>
        <span>${icon('clock')}${walk.briefTime}</span>
      </div>
      <div class="walk-name"><h3>${walk.name}</h3><span class="walk-price">£${walk.price}<small>per person</small></span></div>
      <p>${walk.short}</p>
      <div class="walk-actions">
        ${action('reserve.html','Choose '+walk.distance+' km',walk.id)}
        ${action('route.html','View route<span class="sr-only"> for '+walk.name+'</span>',walk.id,'text-link')}
      </div>
    </div>
  </article>`
}

export default function homePage() {
  return `${hero()}
    <div class="ts-flow wrap">
      <section id="walks" class="walks" aria-labelledby="choices">
        <div class="compare-head">
          <h2 class="ts-title" id="choices">Choose your walk</h2>
          ${compareButton()}
        </div>
        <div class="walk-pair">${walks.map(walkCard).join('')}</div>
        <p class="comparison-note">Both prices include your guide. Bring your own food and water. These are sample departures.</p>
      </section>

      <section class="split map-split" aria-labelledby="follow">
        <div class="story-copy">
          <h2 id="follow" class="ts-title">Along the coast</h2>
          <p>Both walks leave from Stackpole Quay. The first stretch takes us across Barafundle Bay and up to the limestone arches at Stackpole Head.</p>
          ${selectWalk('compact')}
          <div class="switch-copy" aria-live="polite">
            <p data-only="bay">On the 6 km walk we stop at the headland, then follow the coast back to the quay.</p>
            <p data-only="loop">On the 14 km walk we carry on to Broad Haven South and return by the lily ponds at Bosherston.</p>
          </div>
          ${action('route.html','See the route guide','','text-link')}
        </div>
        ${mapPanel()}
      </section>

      <div class="field" role="group" aria-label="Wildlife on the walks">
        <section class="field-view">
          <div class="view-photo">${editorialPhoto('oystercatcher','An oystercatcher with a bright orange bill on the rocks')}</div>
          <h2>At the water’s edge</h2>
          <p>When the tide goes out at Barafundle, look for a flash of orange against the rocks. That long beak belongs to the oystercatcher.</p>
        </section>
        <section class="field-view">
          <div class="view-photo">${editorialPhoto('lilies','White water lilies floating below a stone bridge')}</div>
          <h2>Beyond the dunes</h2>
          <p>The 14 km walk follows the water inland. June is a good time to see the first white lilies opening on Bosherston’s ponds.</p>
        </section>
        ${gulls}
      </div>

      <section class="split meeting-split" id="meet" aria-labelledby="meeting">
        <div class="story-photo">${editorialPhoto('quay','Small boats floating in the sheltered water beside a stone quay')}</div>
        <div class="story-copy">
          <h2 id="meeting" class="ts-title">Meet at Stackpole Quay</h2>
          <p>Find your guide outside the tea-room, 15 minutes before we set off. Both walks finish here too.</p>
          ${meetingPoint()}
          <dl class="meeting-times">${walks.map(w=>`<div><dt>${w.shortDate} · ${w.distance} km</dt><dd>Meet at ${w.arrive}</dd></div>`).join('')}</dl>
          <p class="small-print">There are toilets and a pay car park at the quay.</p>
        </div>
      </section>

      <section class="essentials" aria-labelledby="kit">
        <h2 class="ts-title" id="kit">What to bring</h2>
        <ul class="kit-drawings">
          <li><img src="assets/images/boots.webp" width="386" height="386" alt="" loading="lazy">
            <h3>Walking boots</h3><p>Good grip for wet stone steps.</p></li>
          <li><img src="assets/images/coat.webp" width="386" height="386" alt="" loading="lazy">
            <h3>Waterproofs</h3><p>A jacket, trousers and a warm layer.</p></li>
          <li><img src="assets/images/bottle.webp" width="386" height="386" alt="" loading="lazy">
            <h3>Drinking water</h3><p>Enough for your whole walk.</p></li>
          <li><img src="assets/images/sandwich.webp" width="386" height="386" alt="" loading="lazy">
            <h3>Food for the day</h3><p>Snacks for both walks and lunch for the 14 km day.</p></li>
        </ul>
        ${action('packing.html','Open packing list','','btn dark')}
      </section>

      <section class="trip-builder" aria-labelledby="plan">
        <div class="builder-intro">
          <h2 class="ts-title" id="plan">Plan your walk</h2>
          <p>Choose a departure to see the total for your party.</p>
          ${demo()}
        </div>
        <div class="builder-tools">
          <label for="departure">Departure · ${dyn("name","Barafundle Bay")}</label>
          <div class="select-wrap">
            <select id="departure" name="walk" autocomplete="off">
              ${walks.map(w=>`<option value="${w.id}">${w.distance} km · ${w.shortDate} · £${w.price}</option>`).join('')}
            </select>
            ${icon('chevron')}
          </div>
          ${partyPicker()}
          ${totals()}
          ${reviewLink()}
        </div>
      </section>
    </div>
    ${compareSheet()}`
}
