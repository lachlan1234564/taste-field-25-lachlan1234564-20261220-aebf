import {oils, nav, icon, photo, cutout, purchase, delivery} from './components.mjs'

const [mild, bold] = oils
function compareOil(oil) {
  return `<article class="choice" aria-labelledby="${oil.id}-title">
    <a class="choice-art" href="${oil.id}.html" aria-label="View ${oil.name} olive oil">
      ${photo(oil,{sizes:'(max-width: 700px) 52vw, 42vw',alt:''})}
    </a>
    <div class="choice-heading">
      <h3 class="ts-title" id="${oil.id}-title"><a href="${oil.id}.html">${oil.name}</a></h3>
      <span class="choice-price">€${oil.price}</span>
    </div>
    <div class="choice-taste"><span class="swatch ${oil.id}"></span>${oil.flavour} <span class="dot-sep">·</span> 500 ml</div>
    <p class="choice-food">Try with ${oil.food.toLowerCase()}.</p>
    <a class="text-link details-link" href="${oil.id}.html" aria-label="View ${oil.name} details">View details</a>
    ${purchase(oil, false)}
  </article>`
}

function pairedDish(oil) {
  return `<article data-pair="${oil.id}">
      <h3 class="tp-name">${oil.dish}</h3>
      <div class="tp-stage">
        <div class="tp-plate">${photo(oil,{serving:true,sizes:'(max-width: 760px) 100vw, 56vw'})}</div>
      </div>
      <div class="tp-text">
        <h2 class="ts-title">${oil.pairTitle}</h2>
        <p>${oil.pairing}</p>
        <a class="text-link" href="${oil.id}.html">Shop ${oil.name} <span class="dot-sep">·</span> €${oil.price}</a>
      </div>
    </article>`
}

const comparison = `<section id="oils" class="piece-3 section-pad" aria-labelledby="compare-title">
  <h2 class="ts-title display" id="compare-title">Compare the oils</h2>
  <div class="choices">${oils.map(compareOil).join('\n    ')}</div>
</section>`

const serving = `<section id="pairings" aria-label="Food pairings" data-taste-scene="pairing">
  ${oils.map(pairedDish).join('\n  ')}
</section>`

const tasting = `<div data-taste-chapter="drift">
  <section>
    <div class="tc-art">
      <div class="close-crop crop-grove">${photo(mild,{serving:true, sizes:'100vw',alt:'A branch of green olives in the sun.'})}</div>
    </div>
    <div class="tc-copy">
      <h2 class="ts-title">Two olives from Sicily</h2>
      <p>Each oil takes its name from the olive it comes from. Look for the sky-blue label on Biancolilla and lemon yellow on Tonda Iblea.</p>
    </div>
  </section>
  <section>
    <div class="tc-art">
      <div class="close-crop crop-tasting">${photo(mild,{serving:true,sizes:'100vw',alt:'Olive oil in a shallow dish beside a piece of focaccia.'})}</div>
    </div>
    <div class="tc-copy">
      <h2 class="ts-title">Taste them side by side</h2>
      <p>Pour a little of each oil into separate bowls. Try the mild Biancolilla with a piece of plain bread first. Take a sip of water, then taste the peppery finish of Tonda Iblea.</p>
    </div>
  </section>
</div>`

const order = `<div data-taste-surface="canopy">
  <div class="ts-light" aria-hidden="true"></div>
  <section class="piece-6" aria-labelledby="pair-title">
    <div class="work" aria-hidden="true">
      ${cutout(mild,'(max-width: 720px) 50vw, 26vw')}
      ${cutout(bold,'(max-width: 720px) 50vw, 26vw')}
    </div>
    <div class="action">
      <h2 id="pair-title" class="display ts-title">One of each</h2>
      <p>One bottle of Biancolilla and one of Tonda Iblea.</p>
      <p class="pair-price">2 × 500 ml <span class="dot-sep">·</span> €53</p>
      <button type="button" class="ts-button" data-add="both">Add both to bag ${icon('bag',20)}</button>
    </div>
  </section>
  <section class="piece-7" id="delivery" aria-labelledby="delivery-title">
    <h2 id="delivery-title" class="heading ts-title">${icon('truck',31)} Delivery</h2>
    <div class="records">
      <p>Delivery is €5 per order and free when you spend €60 or more.</p>
      <p>One bottle of each costs €58 with delivery. Any three bottles ship free.</p>
    </div>
  </section>
</div>
<section id="bag-summary" class="piece-8" aria-labelledby="summary-title">
  <div class="context"><h2 class="heading ts-title" id="summary-title">Your bag</h2>
  <p data-bag-summary>Your bag is empty.</p></div>
  <a class="ts-button" data-summary-link href="#oils">Choose your oils</a>
</section>`

const opening = `<section class="ts-light opening" aria-labelledby="main-title">
  ${nav('home')}
  <div class="work" aria-label="Our olive oils" role="group">
    <div class="still-life">
      ${photo(mild,{cls:'stone',alt:'',serving:true,priority:true,sizes:'(max-width: 760px) 180vw, 130vw'})}
      ${photo(bold,{cls:'wall',alt:'',serving:true,priority:true,sizes:'(max-width: 760px) 160vw, 110vw'})}
      <a class="standing rear" href="tonda-iblea.html" aria-label="Shop Tonda Iblea, the peppery oil">
        <span class="shadow"></span>${cutout(bold,'(max-width: 760px) 62vw, 36vw',true)}
      </a>
      <a class="standing front" href="biancolilla.html" aria-label="Shop Biancolilla, the mild oil">
        <span class="shadow"></span>${cutout(mild,'(max-width: 760px) 65vw, 40vw',true)}
      </a>
    </div>
  </div>
  <div class="intro">
    <h1 class="ts-title title" id="main-title">Sicilian <br>olive oil</h1>
    <div class="context">
      <div class="oil-key">
        ${oils.map(oil=>`<a href="${oil.id}.html" data-oil="${oil.id}" aria-label="${oil.flavour} ${oil.name}, ${oil.colour} label, €${oil.price}">
          <span class="swatch ${oil.id}"></span>
          <span class="key-name">${oil.flavour} ${oil.name}</span>
          <span class="key-price">€${oil.price}</span>
        </a>`).join('\n        ')}
      </div>
      <p class="unit">500 ml per bottle</p>
    </div>
    <div class="action"><a class="ts-button" href="#oils">Compare oils ${icon('down',21)}</a></div>
  </div>
  <a class="shipping-link" href="#delivery">${delivery}</a>
</section>`

export const home = [opening,comparison,serving,tasting,order].join('\n')
