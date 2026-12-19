// Editable templates for the four static pages. Run from the workspace root.
import { writeFileSync } from "node:fs";
import "../site/js/catalogue.js";
const { oils, volume, delivery, freeFrom } = globalThis.Oria;
const both = oils.reduce((sum, oil) => sum + oil.price, 0);
const euros = amount => "€" + amount;
const size = volume + " ml";
const shipping = `Delivery is ${euros(delivery)} per order, free from ${euros(freeFrom)}.`;
const icons = {
  bag: '<path d="M4.4 7.5h15.2l1.25 12.4a1.65 1.65 0 0 1-1.65 1.8H4.8a1.65 1.65 0 0 1-1.65-1.8L4.4 7.5Z"/><path d="M8.1 9V6.2a3.9 3.9 0 1 1 7.8 0V9"/>',
  minus: '<path d="M5 12h14"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  down: '<path d="M12 2v19m-7-7 7 7 7-7"/>',
  next: '<path d="M3 12h18m-7-7 7 7-7 7"/>',
  back: '<path d="M21 12H3m7-7-7 7 7 7"/>',
  cross: '<path d="m5 5 14 14M5 19 19 5"/>',
  van: '<path d="M2 18V5h12v13H9m-4 0H2m12 0h2m4 0h2v-7l-4-3h-4m0 5h8"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>'
};
const icon = id => `<svg class="icon icon-${id}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${icons[id]}</svg>`;
const sprig = '<img class="branch" src="images/branch.svg" width="482" height="422" alt="">';
const logo = (home = false) => `<a class="brand" href="${home ? "#top" : "index.html"}" rel="home" aria-label="Oria home"><img src="images/oria.svg" width="300" height="111" alt="Oria"></a>`;
const bagLink = (current = false) => `<a class="bag-link" href="bag.html"${current ? ' aria-current="page"' : ''}>${icon("bag")}<span>Bag (<span data-bag-count>0</span>)</span></a>`;
const links = (url = "") => `<a href="${url}#oils">Our oils</a>
        <a href="${url}#pairings">Pairings</a>
        <a href="${url}#delivery">Delivery</a>`;
const navigation = (page) => `<nav aria-label="${page === "home" ? "Shop" : "Main"}" class="shop-nav menu">
      ${logo(page === "home")}
      <div class="routes">
        ${links(page === "home" ? "" : "index.html")}
      </div>
      ${bagLink(page === "bag")}
    </nav>`;
const altFor = o => `Oria ${o.name} olive oil with a ${o.label} label, ${size}`;
function photo(o, serving, sizes, {high = false, alt = null, classes = ""} = {}) {
  const [small,medium,large] = serving ? [640,1008,1536] : [488,800,1122];
  const base = "images/" + o.id + (serving ? "-serving-" : "-");
  const srcset = [small,medium,large].map(w=>base+w+".webp "+w+"w").join(", ");
  return `<img${classes ? ' class="' + classes + '"' : ""} src="${base}${medium}.webp" srcset="${srcset}" sizes="${sizes}" width="${large}" height="${serving ? 1024 : 1402}" ${high ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'} alt="${alt ?? (serving ? o.alt : altFor(o))}">`;
}
const bottle = (o, mini = false) => `<img class="bottle" src="images/${o.id}-${mini ? "mini" : "bottle"}.webp" width="${mini ? 104 : 336}" height="${mini ? 394 : 1272}" alt="">`;
const swatch = o => `<span class="swatch ${o.id}" aria-hidden="true"></span>`;
const steps = (o, bag = false) => `<div class="stepper" role="group" aria-label="${o.name} quantity">
      <button type="button" data-step="-1" aria-label="Decrease ${o.name} quantity"${bag ? "" : " disabled"}>${icon("minus")}</button>
      <input type="number" min="1" step="1" required value="1" inputmode="numeric" aria-label="Number of ${o.name} bottles" autocomplete="off">
      <button type="button" data-step="1" aria-label="Increase ${o.name} quantity">${icon("plus")}</button>
    </div>`;
const buy = (o) => `<div class="buy" data-buy="${o.id}">
    ${steps(o)}
    <button type="button" class="ts-button buy-button" data-add="${o.id}">Add to bag<span class="sr-only">, ${o.name}</span><span class="buy-value" data-value>${euros(o.price)}</span></button>
  </div>`;
function header(title,description,page) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="${page === "home" ? "#192f23" : "#faf8f0"}">
  <meta name="description" content="${description}">
  <title>${title}</title>
  <link rel="icon" type="image/svg+xml" href="images/olive.svg">
  <link rel="stylesheet" href="css/font.css">
  <link rel="stylesheet" href="css/base.css">
  ${page === "home" ? `<link rel="stylesheet" href="css/surface.css">
  <link rel="stylesheet" href="css/body.css">
  <link rel="stylesheet" href="css/scene.css">
  <link rel="stylesheet" href="css/chapter.css">
  <link rel="stylesheet" href="css/opening.css">` : '<link rel="stylesheet" href="css/' + page + '.css">'}
  <link rel="stylesheet" href="css/reflow.css">
  <script defer src="js/catalogue.js"></script>
  <script defer src="js/shop.js"></script>
  ${page === "home" ? `<script defer src="js/scene.js"></script>
  <script defer src="js/chapter.js"></script>` : page === "oil" ? '<script defer src="js/scene.js"></script>' : ''}
</head>
<body class="${page}-page" id="top">
  <a class="skip" href="${page === "home" ? "#oils" : "#main"}">Skip to ${page === "home" ? "the oils" : "content"}</a>
  <noscript>Turn on JavaScript to change quantities and build your bag.</noscript>
  ${page === "home" ? "" : navigation(page)}`;
}
function footer(home = false) {
  return `  <footer class="ts-end dark">
    <div class="ts-identity">
      ${logo(home)}
      <p>Sicilian olive oil</p>
    </div>
    <nav class="ts-routes" aria-label="Olive oils">
      ${oils.map(o=>`<a href="${o.id}.html">${swatch(o)}${o.name}</a>`).join("\n      ")}
    </nav>
    <nav class="ts-service" aria-label="Shopping links">
      <a href="${home ? "" : "index.html"}#oils">Compare oils</a>
      <a href="${home ? "" : "index.html"}#delivery">Delivery</a>
      <a href="bag.html">Bag (<span data-bag-count>0</span>)</a>
    </nav>
    ${sprig}
  </footer>
  <aside class="notice" data-notice hidden aria-label="Bag update">
    <span data-notice-text></span>
    <a href="bag.html" data-view-bag>View bag</a>
    <button type="button" data-undo hidden>Undo</button>
    <button type="button" data-dismiss aria-label="Dismiss">${icon("cross")}</button>
  </aside>
  <p class="sr-only" role="status" aria-atomic="true" data-status></p>
</body>
</html>
`;
}

// Adaptation of the light sequence. Shoppers can act at the comparison,
// choose by dish, or put both oils together without leaving this page.
const comparison = `<section class="piece-3 compare" id="oils" aria-labelledby="compare-title">
      <h2 class="ts-title" id="compare-title">Compare the oils</h2>
      <div class="comparison">
        ${oils.map((o,i)=>`<article class="choice ${i ? 'other' : 'work'}">
          <a class="choice-photo" href="${o.id}.html" aria-label="View ${o.name}">
            ${photo(o,false,"(max-width: 720px) 60vw, (max-width: 1450px) 46vw, 620px")}
          </a>
          <div class="choice-title">
            <h3 class="ts-title"><a href="${o.id}.html">${o.name}</a></h3>
            <span class="unit-price"><span>${euros(o.price)}</span><span class="line-amount"></span></span>
          </div>
          <p class="facts">${swatch(o)}${o.taste}<span class="separator"></span>${size}</p>
          <p class="use">${o.use}</p>
          <a class="text-link" href="${o.id}.html">View details<span class="sr-only"> for ${o.name}</span></a>
          ${buy(o)}
        </article>`).join("\n        ")}
      </div>
      <div class="comparison-delivery">
        ${icon("van")}<span data-bag-cost>${shipping}</span>
        <a class="text-link" data-inline-bag hidden href="bag.html">View bag</a>
      </div>
    </section>`;
const pairings = `<section class="serving" id="pairings" aria-labelledby="serving-title">
      <div data-taste-scene="pairing">
        <h2 id="serving-title" class="ts-title">What are you serving?</h2>
        <div class="tp-choose" role="group" aria-label="Choose a dish">
          ${oils.map((o,i)=>`<button type="button" aria-pressed="${i===1}" aria-controls="dish-${i}" data-dish="${i}">${o.dish}</button>`).join("\n          ")}
        </div>
        ${oils.map((o,i)=>`<article id="dish-${i}"${i ? "" : " hidden"} class="tp-pair">
          <div class="tp-stage">${photo(o,true,"(max-width: 760px) 100vw, (max-width: 1720px) 58vw, 985px")}</div>
          <div class="tp-text">
            <h3>${swatch(o)}${o.name}</h3>
            <p>${o.pairing}</p>
            <a class="text-link" href="${o.id}.html">Shop ${o.name} · ${euros(o.price)}</a>
          </div>
        </article>`).join("\n        ")}
      </div>
    </section>`;
const tasting = `<div data-taste-chapter="drift">
      <section class="source">
        <div class="tc-art grove">${photo(oils[0], true, "(max-width: 740px) 145vw, 75vw", {alt: "Green olives on the branch above a stone table"})}</div>
        <div class="tc-copy">
          <h2 class="ts-title">Two Sicilian olives</h2>
          <p>Each oil takes its name from the olive. Look for the sky-blue label for mild Biancolilla and the lemon-yellow one for peppery Tonda Iblea.</p>
        </div>
      </section>
      <section class="taste">
        <div class="tc-art bread">${photo(oils[0], true, "(max-width: 740px) 165vw, 83vw", {alt: "A small bowl of golden oil beside freshly torn focaccia"})}</div>
        <div class="tc-copy">
          <h2 class="ts-title">Taste them together</h2>
          <p>Pour a little of each into separate dishes. Dip a piece of plain bread into Biancolilla first, then try Tonda Iblea on a fresh piece. Notice how the finish changes.</p>
        </div>
      </section>
    </div>`;
const closing = `<div data-taste-surface="canopy" class="closing">
      <div class="ts-light" aria-hidden="true"></div>
      <div class="ts-flow">
        <section class="piece-6 together" aria-labelledby="both-title">
          <div class="work" aria-hidden="true">${oils.map(o=>bottle(o)).join("")}</div>
          <div class="action">
            <h2 class="ts-title" id="both-title">One of each</h2>
            <p>A ${size} bottle of Biancolilla and a ${size} bottle of Tonda Iblea.</p>
            <button type="button" class="ts-button" data-add="both">Add both to bag <span class="buy-value">${euros(both)}</span></button>
          </div>
        </section>
        <section class="piece-7 delivery" id="delivery">
          <h2 class="ts-title">Delivery</h2>
          <div class="records">
            <p>Delivery costs ${euros(delivery)} for the whole bag. Spend ${euros(freeFrom)} or more on oil and delivery is free.</p>
            <p>One bottle of each comes to ${euros(both + globalThis.Oria.deliveryFor(both))} delivered. Any three bottles qualify for free delivery.</p>
          </div>
        </section>
        <section class="piece-8 bag-preview">
          <h2 class="ts-title">Your bag</h2>
          <p data-bag-line>Your bag is empty.</p>
          <a class="text-link" href="bag.html" data-bag-return>View bag</a>
        </section>
      </div>
    </div>`;

function opening(){
  return `<section class="ts-light opening dark" aria-labelledby="headline">
      <nav class="menu" aria-label="Main">
        ${logo(true)}
        <div class="routes">
          ${links()}
        </div>
        ${bagLink()}
      </nav>
      <div class="work">
        <div class="sunlit">
          ${photo(oils[0],true,"(max-width: 760px) max(660px, 158vw), 102vw",{high:true,classes:"table-photo",alt:"Both Oria olive oils on a sunlit table with warm bread and a dish of oil"})}
          <a class="second-bottle" href="tonda-iblea.html" aria-label="View Tonda Iblea">
            ${bottle(oils[1])}
            <span class="facing" aria-hidden="true"></span>
          </a>
          <a class="front-bottle" href="biancolilla.html" aria-label="View Biancolilla"></a>
        </div>
      </div>
      ${sprig}
      <div class="offer">
        <h1 class="ts-title title" id="headline">Sicilian<br> olive oil</h1>
        <div class="context">
          ${oils.map(o=>`<a href="${o.id}.html">${swatch(o)}<span>${o.name}</span><span class="taste-name">${o.taste}</span><span>${euros(o.price)}</span></a>`).join("\n          ")}
        </div>
        <p>${size} per bottle</p>
        <div class="action">
          <a class="ts-button light-button" href="#oils">Compare oils ${icon("down")}</a>
        </div>
      </div>
    </section>`;
}
function homepage() {
  return `${header("Oria | Sicilian olive oil", "Compare mild Biancolilla and peppery Tonda Iblea. Two Sicilian olive oils, €24 and €29 per 500 ml bottle. Free delivery from €60.", "home")}
  <main id="main">
    ${opening()}
    ${navigation("home")}
    ${comparison}
    ${pairings}
    ${tasting}
    ${closing}
  </main>
${footer(true)}`;
}
writeFileSync("site/index.html", homepage());

function productPage(o, alternative) {
  const photoSizes = "(max-width: 760px) 100vw, (max-width: 1580px) 53vw, 810px";
  return `${header(`${o.name} | Oria Sicilian olive oil`, `${o.taste} Sicilian olive oil, ${euros(o.price)} for ${size}. ${o.use} ${shipping}`, "oil")}
  <main id="main">
    <article class="product" aria-labelledby="oil-title">
      <a href="index.html#oils" class="compare-link">${icon("back")} Compare oils</a>
      <div class="gallery" data-gallery role="group" aria-label="${o.name} photos">
        <div class="photos" id="photos">
          <div class="studio ${o.id}" data-view="0">
            ${photo(o,false,photoSizes,{high:true})}
          </div>
          <div class="table-view" data-view="1" hidden>
            ${photo(o,true,photoSizes)}
          </div>
        </div>
        <div class="photo-picker">
          <button type="button" data-photo="0" aria-pressed="true" aria-controls="photos" aria-label="Bottle photo">
            ${photo(o,false,"72px",{alt:""})}
          </button>
          <button type="button" data-photo="1" aria-pressed="false" aria-controls="photos" aria-label="Serving photo with ${o.dish.toLowerCase()}">
            ${photo(o,true,"84px",{alt:""})}
          </button>
        </div>
      </div>
      <div class="product-copy">
        <h1 id="oil-title" class="ts-title">${o.name}</h1>
        <div class="product-facts">
          <p class="facts">${swatch(o)}${o.taste}<span class="separator"></span>${size}</p>
          <p class="unit-price">${euros(o.price)}</p>
        </div>
        <p class="description">${o.description}</p>
        ${buy(o)}
        <p class="delivery-note">${icon("van")}<span>${shipping}</span></p>
        <div class="attributes">
          <details>
            <summary>About the oil${icon("plus")}</summary>
            <p>${o.name} is the olive variety. This Sicilian oil comes in a ${size} glass bottle with a ${o.label} label.</p>
          </details>
          <details>
            <summary>Serving idea${icon("plus")}</summary>
            <p>${o.pairing}</p>
          </details>
        </div>
      </div>
    </article>
    <section class="alternative" aria-label="The other oil">
      <a href="${alternative.id}.html">
        ${bottle(alternative, true)}
        <span>${o.taste==="Mild" ? "Prefer a peppery finish?" : "Prefer a milder oil?"}
          <span class="alt-name ts-title">${alternative.name} · ${euros(alternative.price)}</span>
        </span>
        ${icon("next")}
      </a>
    </section>
  </main>
${footer()}`;
}
for(const o of oils) {
  writeFileSync(`site/${o.id}.html`,productPage(o, oils.find(other => other !== o)));
}

const bagRow = o => `<li class="bag-row" data-row="${o.id}" hidden>
            <a href="${o.id}.html" class="bag-photo" aria-label="View ${o.name}">${bottle(o,true)}</a>
            <div class="row-name">
              <h3 class="ts-title"><a href="${o.id}.html">${o.name}</a></h3>
              <p class="facts">${swatch(o)}${o.taste}<span class="separator"></span>${size}</p>
              <p class="per-bottle">${euros(o.price)} each</p>
            </div>
            <span class="row-price" data-line-price>${euros(o.price)}</span>
            <div class="row-controls">
              ${steps(o,true)}
              <button class="text-link" type="button" data-remove="${o.id}">Remove<span class="sr-only"> ${o.name}</span></button>
            </div>
          </li>`;
const receipt = `<dl class="totals">
          <div><dt>Subtotal</dt><dd data-subtotal>€0</dd></div>
          <div><dt>Delivery</dt><dd data-delivery>€0</dd></div>
          <div class="grand-total"><dt>Total</dt><dd data-total>€0</dd></div>
        </dl>`;
function bag() {
  return `${header("Your bag | Oria", "Check your bottles, quantities and delivery total. Free delivery on €60 or more of Oria Sicilian olive oil.", "bag")}
  <main id="main" data-cart>
    <h1 class="ts-title" tabindex="-1">Your bag</h1>
    <section data-empty class="empty" hidden aria-labelledby="empty-heading">
      <div class="empty-art" aria-hidden="true">${oils.map(o=>bottle(o)).join("")}</div>
      <h2 class="ts-title" id="empty-heading">Your bag is empty</h2>
      <p>Choose a mild oil, a peppery one or both.</p>
      <a class="ts-button" href="index.html#oils">Compare oils</a>
    </section>
    <div class="bag-grid" data-full hidden>
      <section class="contents" aria-label="Bottles in your bag">
        <h2 class="sr-only">Your oils</h2>
        <ul class="bag-items">
          ${oils.map(bagRow).join("\n          ")}
        </ul>
      </section>
      <section class="summary" aria-labelledby="summary-title">
        <h2 id="summary-title" class="ts-title">Order summary</h2>
        ${receipt}
        <div class="delivery-info">
          ${icon("van")}
          <div>
            <p class="shipping-condition">${shipping}</p>
            <p data-shipping-text></p>
          </div>
        </div>
        <button class="ts-button" type="button" data-review>Review order</button>
        <p class="demo">This is a demo. No payment or order will be taken.</p>
      </section>
      <a href="index.html#oils" class="compare-link">${icon("back")} Continue shopping</a>
    </div>
    <dialog aria-labelledby="review-title" class="review">
      <div class="review-inner">
        <div class="review-top">
          <h2 class="ts-title" id="review-title">Your order</h2>
          <button type="button" data-close aria-label="Close order review">${icon("cross")}</button>
        </div>
        <p class="review-count" data-order-count></p>
        <ul class="review-list">
          ${oils.map(o=>`<li data-review-row="${o.id}">${swatch(o)}<span data-review-name>${o.name}</span> <span data-line-price></span></li>`).join("\n          ")}
        </ul>
        ${receipt}
        <p class="review-note">This is a preview of your bag. No order has been sent and no payment has been made.</p>
        <button class="ts-button" type="button" data-close>Back to bag</button>
      </div>
    </dialog>
  </main>
${footer()}`;
}
writeFileSync("site/bag.html",bag());
