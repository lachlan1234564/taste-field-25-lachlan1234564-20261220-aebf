import {documentPage, header, products, image, stepper, icon, pack, delivery, freeFrom} from './layout.mjs';
const rows = products.map(oil=>`<li class="bag-row ${oil.tone}" data-line="${oil.id}" hidden>
      <a class="bag-photo" href="${oil.id}.html" aria-label="View ${oil.name}">${image(oil,false,'140px',{alt:''})}</a>
      <div class="line-info">
        <h2 class="ts-title"><a href="${oil.id}.html">${oil.name}</a></h2>
        <p><span class="swatch"></span>${oil.flavour} <span>·</span> 500 ml <span>·</span> €${oil.price} each</p>
      </div>
      <p class="line-total" data-line-total>€${oil.price}</p>
      <div class="line-controls">
        ${stepper(oil)}
        <button type="button" class="text-link remove" data-remove>Remove<span class="sr-only"> ${oil.name}</span></button>
      </div>
    </li>`).join('\n    ');

function totals() {
  return `<dl class="totals">
      <div><dt>Subtotal <span data-bottles></span></dt><dd data-subtotal>€0</dd></div>
      <div><dt>Delivery</dt><dd data-delivery>€0</dd></div>
      <div class="grand-total"><dt>Total</dt><dd data-total>€0</dd></div>
    </dl>`;
}
const empty = `<div class="empty" data-empty hidden>
      <div class="duo" aria-hidden="true">${products.map(oil=>pack(oil,'(max-width:760px) 73vw, 32vw')).join('')}</div>
      <div>
        <h1 class="ts-title" tabindex="-1">Your bag is empty</h1>
        <p>Try the mild Biancolilla, the peppery Tonda Iblea or one of each.</p>
        <a href="index.html#oils" class="ts-button">Compare oils</a>
      </div>
    </div>`;

const review = `<dialog aria-labelledby="review-title" id="review">
    <div class="review-inner">
      <button type="button" data-return class="close" aria-label="Close order review">${icon('close')}</button>
      <h2 class="ts-title" id="review-title">Your order</h2>
      <ul class="review-lines">
        ${products.map(oil=>`<li data-review="${oil.id}" class="${oil.tone}"><span class="swatch"></span><span><span data-quantity></span> × ${oil.name}<small>500 ml each</small></span><span data-cost></span></li>`).join('\n        ')}
      </ul>
      ${totals()}
      <p class="demo-note">This is a demo. No order has been sent and no payment has been taken.</p>
      <button type="button" class="ts-button" data-return>Back to bag</button>
    </div>
  </dialog>`;
export default documentPage({
  title:'Your bag | Oria',
  description:'Adjust the quantities of your Oria oils and see the total including delivery.',
  kind:'bag',
  content:`${header(true)}
  <main id="main" class="bag-main">
    <div class="undo" hidden>
      <span role="status"></span>
      <button type="button" class="text-link">Undo</button>
    </div>
    ${empty}
    <div class="filled" hidden>
      <div class="lines">
        <h1 class="ts-title" tabindex="-1">Your bag</h1>
        <ul aria-label="Bottles in your bag">
          ${rows}
        </ul>
      </div>
      <section class="summary" data-taste-surface="canopy" aria-labelledby="summary-title">
        <div class="ts-light" aria-hidden="true"></div>
        <h2 id="summary-title" class="ts-title">Order summary</h2>
        ${totals()}
        <div class="delivery-info">
          ${icon('truck')}
          <p data-shipping-hint>€${delivery} delivery, free from €${freeFrom}.</p>
        </div>
        <button type="button" class="ts-button" data-open-review aria-haspopup="dialog">Review order</button>
        <p class="demo-note">Demo only. No order will be placed.</p>
      </section>
      <div class="more">
        <a href="index.html#oils" class="text-link">Continue shopping</a>
      </div>
    </div>
    <span role="status" aria-atomic="true" class="sr-only" data-bag-status></span>
  </main>
  ${review}`
});
