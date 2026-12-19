import { documentPage, navigation, deliveryLink, products, icon, image, pack, add, delivery, freeFrom, pairPrice } from './layout.mjs';
const [blue, yellow] = products;
const opening = `<header class="ts-light opening">
  ${navigation(true)}
  <div class="work still">
    <div class="wall" aria-hidden="true">${image(yellow,true,'(max-width: 760px) 180vw, 110vw',{eager:true,alt:''})}</div>
    <div class="stone" aria-hidden="true">${image(blue,true,'(max-width: 760px) 321vw, 188vw',{eager:true,alt:''})}</div>
    ${products.map(oil=>`<a href="${oil.id}.html" class="bottle ${oil.tone}" aria-label="View ${oil.name}, ${oil.label} label">
      <span class="cast"></span>
      ${pack(oil,'(max-width: 760px) 73vw, 44vw','fetchpriority="high"')}
    </a>`).join('\n    ')}
  </div>
  <div class="offer">
    <h1 class="title ts-title">Sicilian <br>olive oil</h1>
    <p class="measure">500 ml per bottle</p>
    <div class="context">
      ${products.map(oil=>`<a class="hero-oil ${oil.tone}" href="${oil.id}.html">
        <span class="swatch"></span><span>${oil.flavour} ${oil.name}</span><span>€${oil.price}</span>
      </a>`).join('\n      ')}
    </div>
    <div class="action"><a class="ts-button" href="#oils">Compare oils ${icon('down')}</a></div>
  </div>
  <div class="woodcut" aria-hidden="true"></div>
  ${deliveryLink(true)}
</header>`;

const comparison = `<section class="ts-flow oils" id="oils" aria-labelledby="compare-title">
  <h2 class="ts-title section-heading" id="compare-title">Mild or peppery?</h2>
  <div class="piece-3">
    ${products.map(oil=>`<article class="choice ${oil.tone}" aria-labelledby="compare-${oil.id}">
      <a class="product-shot" href="${oil.id}.html" aria-label="See ${oil.name} details">
        ${image(oil,false,'(max-width: 760px) 56vw, 39vw')}
      </a>
      <div class="description">
        <h3 id="compare-${oil.id}" class="ts-title"><a href="${oil.id}.html">${oil.name}</a></h3>
        <p class="choice-price"><strong>€${oil.price}</strong> <span>500 ml</span></p>
        <p class="choice-flavour">${oil.compare}</p>
        <div class="choice-actions">
          ${add(oil)}
          <a class="text-link" href="${oil.id}.html">View details<span class="sr-only"> for ${oil.name}</span></a>
        </div>
      </div>
    </article>`).join('\n    ')}
  </div>
</section>`;

const pairing = `<section id="pairings" aria-label="Food pairings" data-taste-scene="pairing">
  ${products.map(oil=>`<article class="${oil.tone}">
    <p class="tp-name">${oil.dish}</p>
    <div class="tp-stage">
      <div class="tp-order"><div class="tp-plate">${image(oil,true,'(max-width: 760px) 119vw, 66vw')}</div></div>
    </div>
    <div class="tp-text">
      <h2 class="ts-title">${oil.pairing}</h2>
      <p>${oil.tip}</p>
      <a class="text-link" href="${oil.id}.html">Shop ${oil.name} <span>€${oil.price}</span></a>
    </div>
  </article>`).join('\n  ')}
</section>`;

const chapter = `<div class="chapter" data-taste-chapter="drift">
  <section>
    <div class="tc-art grove"><img src="assets/grove.svg" alt="An illustration of olive trees on a hillside by the sea." width="900" height="635" loading="lazy"></div>
    <div class="tc-copy">
      <h2 class="ts-title">Two Sicilian olives</h2>
      <p>Each oil takes its name from a Sicilian olive variety. The sky-blue label marks mild Biancolilla and the lemon-yellow label marks peppery Tonda Iblea.</p>
    </div>
  </section>
  <section>
    <div class="tc-art dipping">${image(blue,true,'(max-width: 760px) 218vw, 120vw',{alt:'A piece of focaccia and a shallow dish of olive oil.'})}</div>
    <div class="tc-copy">
      <h2 class="ts-title">Taste them together</h2>
      <p>Pour a little of each oil into separate bowls. Try the same bread with both, starting with Biancolilla. Notice the peppery finish when you switch to Tonda Iblea.</p>
    </div>
  </section>
</div>`;

const order = `<div class="ts-flow bundle" data-taste-surface="canopy">
  <div class="ts-light" aria-hidden="true"></div>
  <section class="piece-6" aria-labelledby="duo-title">
    <div class="work duo" aria-hidden="true">${products.map(oil=>pack(oil,'(max-width:760px) 73vw, 32vw')).join('')}</div>
    <div class="action">
      <h2 class="ts-title" id="duo-title">One of each</h2>
      <p>Biancolilla and Tonda Iblea<br>Two 500 ml bottles for €${pairPrice}</p>
      <button type="button" data-add="both" class="ts-button">Add both to bag <span>€${pairPrice}</span></button>
    </div>
  </section>
  <div id="delivery" class="delivery-and-bag">
    <section class="piece-7" aria-labelledby="delivery-title">
      <h2 class="ts-title" id="delivery-title">Delivery</h2>
      <p>Delivery costs €${delivery} per order. It’s free when you spend €${freeFrom} or more on oils.</p>
    </section>
    <section class="piece-8" aria-labelledby="bag-title">
      <h2 class="ts-title" id="bag-title">Your bag</h2>
      <p data-home-summary>Your bag is empty.</p>
      <a href="bag.html" class="text-link">View bag</a>
    </section>
  </div>
</div>`;

export default documentPage({
  title:'Oria — Sicilian olive oil',
  description:`Compare mild Biancolilla and peppery Tonda Iblea from Oria. Two Sicilian olive oils in 500 ml bottles, from €${Math.min(blue.price,yellow.price)}. Delivery is free from €${freeFrom}.`,
  kind:'home',
  content: `${opening}
  <main id="main" tabindex="-1">
    ${comparison}
    ${pairing}
    ${chapter}
    ${order}
  </main>`
});
