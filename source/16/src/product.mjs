import {oils, nav, icon, photo, purchase} from './components.mjs'

export function product(oil) {
  const other=oils.find(item=>item!==oil)
  return `<header class="site-header">${nav(oil.id)}</header>
<main id="content">
  <section class="product" aria-labelledby="product-name">
    <div class="gallery" data-gallery>
      <div class="product-image">
        ${photo(oil,{sizes:'(max-width: 760px) 100vw, 45vw',priority:true,cls:'bottle-picture'})}
        ${photo(oil,{sizes:'(max-width: 760px) 100vw, 52vw',serving:true,cls:'food-picture'})}
      </div>
      <div class="image-switch" role="group" aria-label="Product photo">
        <button type="button" data-photo="0" aria-pressed="true">Bottle</button>
        <button type="button" data-photo="1" aria-pressed="false">Serving</button>
      </div>
      <span class="visually-hidden" role="status" data-photo-status></span>
    </div>
    <div class="product-copy" data-product="${oil.id}">
      <a class="back-link" href="index.html#oils">${icon('back',18)} Compare oils</a>
      <h1 class="ts-title page-title" id="product-name">${oil.name}</h1>
      <p class="product-price">€${oil.price} <span class="dot-sep">·</span> 500 ml</p>
      <p class="product-description">${oil.description}</p>
      <nav class="flavours" aria-label="Choose a flavour">
        ${oils.map(item=>`<a href="${item.id}.html" ${item===oil?'aria-current="page" ':''}aria-label="${item.flavour}, ${item.name}"><span class="swatch ${item.id}"></span>${item.flavour}</a>`).join('\n')}
      </nav>
      ${purchase(oil)}
      <div class="order-preview">
        <div class="estimate">
          <span>${icon('truck',21)} <span data-estimate-label>Total with delivery</span></span>
          <strong data-estimate>€${oil.price+5}</strong>
        </div>
        <p class="shipping-terms">€5 delivery per order. Free from €60.</p>
      </div>
    </div>
  </section>
  <section class="product-pairing" aria-labelledby="pairing-title">
    <div class="pairing-copy">
      <h2 class="ts-title display" id="pairing-title">${oil.pairTitle}</h2>
      <p>${oil.pairing}</p>
      <a class="text-link" href="${other.id}.html">Try ${other.flavour.toLowerCase()} ${other.name}</a>
    </div>
    ${photo(oil,{serving:true,sizes:'(max-width: 760px) 100vw, 58vw'})}
  </section>
</main>`
}
