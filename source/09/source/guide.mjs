import { walks, kit } from './trips.mjs'
import { icon } from './art.mjs'
import { action, dyn, variants, editorialPhoto, mapPanel, routePhoto, selectWalk, meetingPoint } from './shared.mjs'

export const photoPair = (sizes='(max-width: 740px) 92vw, 42vw') =>
  `<div class="photo-pair">${walks.map((w,i)=>`<div class="photo-frame${i ? '' : ' current-frame'}" data-picture="${w.id}" ${i ? 'aria-hidden="true"' : ''}>${routePhoto(w,'',sizes,true)}</div>`).join('')}</div>`

export const back = (href='index.html#walks',text='All walks') => `<a href="${href}" data-go class="back-link">${icon('prev')}${text}</a>`
export const guideHead = title => `<div class="guide-heading">
    <h1 class="ts-title">${title}</h1>
    ${selectWalk()}
  </div>`
export const summaryMeta = () => `<div class="walk-meta">
  <span>${icon('trail')}${dyn('distance',6)} km</span>
  <span>${icon('clock')}${dyn('briefTime','3 hrs')}</span>
  <span>${icon('map')}${dyn('type','Out and back')}</span>
</div>`
export const planLink = () => action('reserve.html','Choose this walk','','btn gold')
export const slotTime = () => `${dyn('start','10:00')}–${dyn('finish','13:00')}`

export function routePage() {
  return `<div class="wrap subpage">
    ${back()}
    ${guideHead('Route guide')}
    <section class="route-intro" aria-labelledby="walk-title">
      <div class="route-about">
        ${photoPair()}
        <h2 class="walk-heading" id="walk-title" aria-live="polite">${dyn('name','Barafundle Bay')}</h2>
        ${summaryMeta()}
        ${variants(w=>w.intro,'p','walk-intro')}
        <div class="route-booking">${planLink()} <span><strong>£${dyn('price',32)}</strong> per person</span></div>
      </div>
      <div class="map-column">
        ${mapPanel()}
        <div class="trail-condition">
          <h3>Underfoot</h3>
          ${variants(w=>w.access,'p')}
        </div>
      </div>
    </section>
    <section id="itinerary" class="itinerary" aria-labelledby="itinerary-title">
      <div class="itinerary-overview">
        <h2 class="ts-title" id="itinerary-title">On the day</h2>
        <p class="walk-date">${icon('calendar')}${dyn('date','Saturday 12 June 2027')}</p>
        <p>${icon('clock')}<span>Meet at ${dyn('arrive','09:45')} · Walk ${slotTime()}</span></p>
        ${meetingPoint()}
        <p class="small-print">This itinerary is an example. Check local conditions, tides and path closures before a real walk.</p>
      </div>
      ${variants(w=>w.stages.map(([name,detail])=>`<li><h3>${name}</h3><p>${detail}</p></li>`).join(''),'ol','trail-stops')}
    </section>
    <section class="guide-ending" aria-labelledby="snack-title">
      ${editorialPhoto('kit','A canvas day pack and waterproof jacket above the bay')}
      <div><h2 id="snack-title" class="ts-title">What to bring</h2>
        ${variants(w=>w.food,'p')}
        ${action('packing.html','Open packing list','','text-link')}
      </div>
      ${action('reserve.html','Reserve a walk','','btn dark')}
    </section>
  </div>`
}

export function packingPage() {
  return `<div class="wrap subpage">
    ${back('route.html','Route guide')}
    ${guideHead('What to bring')}
    <div class="pack-layout">
      <div class="packing-about">
        ${editorialPhoto('kit','A canvas day pack with a flask and waterproof jacket on a wall above the coast',true)}
        <h2 aria-live="polite">${dyn('name','Barafundle Bay')}</h2>
        ${summaryMeta()}
        ${variants(w=>w.food,'p')}
        ${action('route.html','See the route','','text-link')}
      </div>
      <section class="checklist" aria-labelledby="packed">
        <div class="check-heading"><h2 id="packed">Packing list</h2>
          <span aria-live="polite" role="status" id="pack-progress">0 of 7 packed</span>
        </div>
        <div class="check-meter" aria-hidden="true"><div></div></div>
        <ul>${kit.map(k=>`<li${k.only ? ' data-only="'+k.only+'"' : ''}>
          <label>
            <input type="checkbox" class="kit-check" value="${k.key}" autocomplete="off">
            <span class="check-marker">${icon('check')}</span>
            <span><strong>${k.label}</strong><span>${k.note}</span></span>
          </label>
        </li>`).join('')}</ul>
        <div class="check-bottom"><button type="button" class="text-link clear-packing" disabled>Clear ticks</button>
          ${action('reserve.html','Plan your walk','','btn dark')}
        </div>
      </section>
    </div>
  </div>`
}
