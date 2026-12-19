import {documentPage, header, products, image, deliveryLink, stepper, add, delivery, freeFrom} from './layout.mjs';

export default function detail(oil) {
  const other = products.find(item=>item.id!==oil.id);
  const sizes = '(max-width: 760px) 100vw, 44vw';
  return documentPage({
    title:oil.name + ' · ' + oil.flavour + ' Sicilian olive oil | Oria',
    description:`${oil.flavour} Sicilian olive oil with a ${oil.label} label. A 500 ml bottle of ${oil.name} costs €${oil.price}. Delivery is €${delivery}, free from €${freeFrom}.`,
    kind:'product',
    content:`${header()}
  <main id="main" class="detail ${oil.tone}" data-product="${oil.id}">
    <div class="gallery" aria-label="${oil.name} photographs" role="group">
      <div class="gallery-stage">
        <div class="gallery-view" id="bottle">${image(oil,false,sizes,{eager:true,attributes:'fetchpriority="high"'})}</div>
        <div class="gallery-view" id="serving" hidden>${image(oil,true,'(max-width:760px) 145vw, 78vw')}</div>
        <span class="sr-only" role="status" data-photo-message></span>
      </div>
      <div class="thumbnails" role="group" aria-label="Choose a photograph">
        <button type="button" aria-pressed="true" aria-controls="bottle" aria-label="Show bottle">${image(oil,false,'80px',{alt:'',eager:true})}</button>
        <button type="button" aria-pressed="false" aria-controls="serving" aria-label="Show with ${oil.dish.toLowerCase()}">${image(oil,true,'80px',{alt:'',eager:true})}</button>
      </div>
    </div>
    <div class="product-information">
      <h1 class="ts-title">${oil.name}</h1>
      <p class="specification"><span class="product-flavour"><span class="swatch"></span>${oil.flavour}</span> <span class="divider">·</span> 500&nbsp;ml <span class="price">€${oil.price}</span></p>
      <p class="description">${oil.description}</p>
      <div class="purchase">
        ${stepper(oil)}
        ${add(oil, true)}
      </div>
      <p class="quantity-error" role="status" hidden>Enter a whole number of bottles, starting at 1.</p>
      ${deliveryLink()}
      <div class="other-choice">
        <p>${oil===products[0]?'Prefer a peppery finish?':'Prefer a milder oil?'}</p>
        <a href="${other.id}.html" class="${other.tone}"><span class="swatch"></span><span class="text-link">${other.name}</span> <span>€${other.price}</span></a>
      </div>
    </div>
  </main>`
  });
}
