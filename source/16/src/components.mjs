export const oils = [
  {
    id: 'biancolilla', name: 'Biancolilla', flavour: 'Mild', price: 24, colour: 'sky-blue',
    food: 'Warm focaccia', dish: 'Focaccia', partner: 'bread',
    description: 'A mild Sicilian olive oil that lets delicate flavours come through. Pour a little into a shallow dish for dipping warm bread.',
    pairTitle: 'Warm focaccia', pairing: 'Tear the bread while it’s still warm. Dip the soft centre in Biancolilla and let the mild oil soak in.',
    photoAlt: 'Sky-blue Biancolilla beside a dish of olive oil and a torn piece of focaccia.'
  },
  {
    id: 'tonda-iblea', name: 'Tonda Iblea', flavour: 'Peppery', price: 29, colour: 'lemon-yellow',
    food: 'Ripe tomatoes', dish: 'Tomato salad', partner: 'tomatoes',
    description: 'A Sicilian olive oil with a peppery finish. Drizzle it over ripe tomatoes just before serving for a little extra bite.',
    pairTitle: 'Tomatoes and basil', pairing: 'Slice ripe tomatoes and add a pinch of salt. Finish with basil and Tonda Iblea for a peppery bite.',
    photoAlt: 'Lemon-yellow Tonda Iblea beside sliced red tomatoes dressed with olive oil and fresh basil.'
  }
]

export const icon = (name, size=22) => {
  const drawings = {
    bag: '<path d="m4.1 7.4-1.2 13.1a1 1 0 0 0 1 1.1h16.2a1 1 0 0 0 1-1.1L19.9 7.4z"/><path d="M8.2 9V6a3.8 3.8 0 0 1 7.6 0v3"/>',
    truck: '<path d="M2 17H1V5h13.5v12H8m6.5-9h4l4 5v4H21m-3.9 0h-2.6m1-4.5H22"/><circle cx="5.5" cy="17.5" r="2.3"/><circle cx="19" cy="17.5" r="2.3"/>',
    down: '<path d="M12 2.5V21M4.5 13.5 12 21l7.5-7.5"/>',
    next: '<path d="M2.5 12H21M13.5 4.5 21 12l-7.5 7.5"/>',
    back: '<path d="M21.5 12H3m7.5-7.5L3 12l7.5 7.5"/>',
    plus: '<path d="M4.5 12h15M12 4.5v15"/>',
    minus: '<path d="M4.5 12h15"/>',
    close: '<path d="m5 5 14 14M19 5 5 19"/>',
    check: '<path d="m3.5 12 5.2 5.2L20.5 5.4"/>',
    menu: '<path d="M2 8h20M2 16h20"/>',
    up: '<path d="M12 21.5V3M4.5 10.5 12 3l7.5 7.5"/>'
  }
  return '<svg aria-hidden="true" class="icon icon-' + name + '" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+drawings[name]+'</svg>'
}

export const wordmark = '<a class="wordmark" href="index.html" rel="home" aria-label="Oria home"><img src="images/oria.svg" alt="Oria" width="294" height="103"></a>'

export function nav(page) {
  const to = page==='home' ? '' : 'index.html'
  return `<nav class="menu" aria-label="Main">
    ${wordmark}
    <noscript><a href="#site-links">Menu</a></noscript>
    <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="routes" aria-label="Menu">${icon('menu', 24)}${icon('close', 24)}</button>
    <div class="routes" id="routes">
      <a href="${to}#oils">Our oils</a>
      <a href="${to}#pairings">Pairings</a>
      <a href="${to}#delivery">Delivery</a>
    </div>
    <a class="bag-link" href="bag.html"${page==='bag'?' aria-current="page"':''}>${icon('bag',22)} <span>Bag (<span data-bag-count>0</span>)</span></a>
  </nav>`
}

export const footer = `<footer class="ts-end" id="site-links">
  <div class="ts-identity">${wordmark}<p>Sicilian olive oil</p></div>
  <nav class="ts-routes" aria-label="Shop">
    <a href="index.html#oils">Compare oils</a>
    <a href="biancolilla.html">Biancolilla</a>
    <a href="tonda-iblea.html">Tonda Iblea</a>
  </nav>
  <nav class="ts-service" aria-label="More">
    <a href="index.html#pairings">Pairings</a>
    <a href="index.html#delivery">Delivery</a>
    <a href="bag.html">Your bag (<span data-bag-count>0</span>)</a>
  </nav>
  <a class="ts-top" href="#top">Back to top ${icon('up',18)}</a>
</footer>`

export function photo(oil,{serving=false, sizes='50vw', priority=false, alt, cls=''}={}) {
  const name=oil.id + (serving ? '-serving' : '')
  const widths=serving ? [640,960,1536] : [320,640,1122]
  const srcset=widths.map(w => 'images/'+name+'-'+w+'.webp '+w+'w').join(', ')
  const description=alt ?? (serving ? oil.photoAlt : 'Oria '+oil.name+' in a 500 ml bottle with a '+oil.colour+' label.')
  return `<img${cls ? ' class="'+cls+'"' : ''} width="${widths[2]}" height="${serving?1024:1402}" alt="${description}" src="images/${name}-${widths[2]}.webp" srcset="${srcset}" sizes="${sizes}"${priority?' fetchpriority="high"':' loading="lazy" decoding="async"'}>`
}

// A close outline keeps the glass edge intact on the two identically framed studio views.
export const bottleShape = `<svg class="svg-defs" width="0" height="0" aria-hidden="true"><defs>
  <clipPath id="bottle" clipPathUnits="objectBoundingBox">
    <path transform="scale(.000891266 .000713267)" d="M479 129L479 90Q479 78 505 77Q554 72 612 77Q635 79 635 89L635 127Q630 135 633 143L632 150Q637 160 634 177L624 185L630 282Q632 308 648 319C699 345 718 377 718 428L718 554L719 557L719 1011L717 1016C716 1151 721 1271 712 1296C704 1317 658 1328 563 1329C457 1328 419 1314 408 1298C398 1265 404 1140 402 1017L400 1012L400 556L400 426C400 377 420 346 467 321Q486 309 487 278L492 185Q478 181 481 168L481 157L484 148L482 137Z"/>
  </clipPath>
</defs></svg>`

export function cutout(oil, sizes, priority=false) {
  return `<span class="bottle-cutout">${photo(oil,{alt:'',sizes,priority})}</span>`
}

export function counter(oil,initial=1) {
  return `<div class="stepper" data-stepper="${oil.id}" role="group" aria-label="${oil.name} quantity">
    <button type="button" data-step="-1" aria-label="Decrease ${oil.name} quantity">${icon('minus',17)}</button>
    <input aria-label="${oil.name} quantity" value="${initial}" type="number" min="1" step="1" inputmode="numeric" autocomplete="off" spellcheck="false" size="2">
    <button type="button" data-step="1" aria-label="Increase ${oil.name} quantity">${icon('plus',17)}</button>
  </div>`
}

export function purchase(oil,showPrice=true) {
  return `<div class="purchase" data-buy="${oil.id}">
    ${counter(oil)}
    <button type="button" class="ts-button add" data-add="${oil.id}">Add to bag <span data-line-total${showPrice?'':' hidden'}>€${oil.price}</span></button>
  </div>`
}

export const delivery = `<span class="delivery">${icon('truck',22)} <span>€5 delivery <span class="dot-sep">·</span> Free from €60</span></span>`
