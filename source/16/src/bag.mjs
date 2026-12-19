import { oils, counter, nav, icon, photo, delivery } from './components.mjs'

function row(oil) {
  return `<li class="bag-row" data-item="${oil.id}" hidden>
    <a class="line-art" href="${oil.id}.html" tabindex="-1" aria-hidden="true">${photo(oil,{alt:'',sizes:'125px'})}</a>
    <div class="line-name">
      <h3 class="ts-title"><a href="${oil.id}.html">${oil.name}</a></h3>
      <p>500 ml <span class="dot-sep">·</span> €${oil.price} each</p>
    </div>
    <div class="line-actions">
      ${counter(oil)}
      <button type="button" class="remove text-link" data-remove="${oil.id}" aria-label="Remove ${oil.name}">Remove</button>
    </div>
    <span class="line-price" data-item-price>€${oil.price}</span>
  </li>`
}

function summary(title) {
  return `<section class="totals" aria-label="${title}">
    <dl>
      <div><dt>Subtotal</dt><dd data-subtotal>€0</dd></div>
      <div><dt>Delivery</dt><dd data-delivery>€0</dd></div>
      <div class="grand"><dt>Total with delivery</dt><dd data-total>€0</dd></div>
    </dl>
  </section>`
}

function undo() {
  return `<div class="undo" hidden data-undo-row><span data-removed></span> <button type="button" class="text-link" data-undo>Undo</button></div>`
}

function suggestion(oil) {
  return `<article data-suggest="${oil.id}">
    <a class="suggest-photo" href="${oil.id}.html" aria-label="View ${oil.name}">${photo(oil,{alt:'',sizes:'128px'})}</a>
    <div class="suggest-info">
      <h3 class="ts-title"><a href="${oil.id}.html">${oil.name}</a></h3>
      <p>${oil.flavour} <span class="dot-sep">·</span> 500 ml</p>
      <strong>€${oil.price}</strong>
    </div>
    <button class="quick-add" type="button" data-add="${oil.id}" aria-label="Add one ${oil.name} to bag">${icon('plus',17)} Add</button>
  </article>`
}

export const drawer = `<dialog class="bag-drawer" aria-labelledby="drawer-title">
  <div class="drawer-shell">
    <header class="drawer-header">
      <h2 class="ts-title" id="drawer-title">Your bag (<span data-bag-count>0</span>)</h2>
      <button type="button" class="close" aria-label="Close bag" data-dismiss autofocus>${icon('close',24)}</button>
    </header>
    <p class="confirmation" data-confirmation role="status" hidden>${icon('check',19)} <span></span></p>
    ${undo()}
    <div class="drawer-lines">
      <ul class="bag-rows" aria-label="Bottles in your bag">${oils.map(row).join('\n')}</ul>
      <p class="empty-message" data-when="empty">Your bag is empty.</p>
      <section class="suggestions" aria-label="Add another oil" data-when="filled" hidden>
        <h3 class="ts-title">Try the other oil</h3>
        ${oils.map(suggestion).join('\n')}
      </section>
    </div>
    <div class="drawer-end">
      <div data-when="filled">
        ${summary('Bag totals')}
        <p class="delivery-note">${icon('truck',21)} <span data-shipping-message></span></p>
        <a class="ts-button wide" href="bag.html">View bag ${icon('bag',19)}</a>
      </div>
      <button type="button" class="text-link continue" data-dismiss>Continue shopping</button>
    </div>
  </div>
</dialog>`

const review = `<dialog class="review" aria-labelledby="review-title">
  <div class="review-sheet">
    <header class="drawer-header">
      <h2 class="ts-title" id="review-title">Review your order</h2>
      <button type="button" class="close" aria-label="Close review" data-dismiss autofocus>${icon('close',24)}</button>
    </header>
    <ul class="order-items">
      ${oils.map(oil=>`<li data-review="${oil.id}">
        <span class="swatch ${oil.id}"></span>
        <span><b class="item-count">1</b> × ${oil.name} <small>500 ml</small></span>
        <span class="review-line"></span>
      </li>`).join('\n')}
    </ul>
    ${summary('Order summary')}
    <p class="small-print">This is a demo. No order will be sent and no payment will be taken.</p>
    <button type="button" class="ts-button wide" data-dismiss>Back to bag</button>
  </div>
</dialog>`

export const bag = `<header class="site-header">${nav('bag')}</header>
<main id="content" class="bag-main">
  <div class="bag-heading">
    <h1 class="ts-title page-title" tabindex="-1">Your bag</h1>
    <a class="text-link" href="index.html#oils" data-when="filled" hidden>Continue shopping</a>
  </div>
  ${undo()}
  <div class="empty-bag" data-when="empty">
    <p>Your bag is empty. Choose an oil to get started.</p>
    <a class="ts-button" href="index.html#oils">Compare oils</a>
  </div>
  <div class="bag-layout" data-when="filled" hidden>
    <section class="bag-bottles" aria-label="Bottles in your bag">
      <ul class="bag-rows">${oils.map(row).join('\n')}</ul>
    </section>
    <aside class="receipt" aria-labelledby="order-title">
      <h2 class="ts-title" id="order-title">Order summary</h2>
      ${summary('Current order totals')}
      <p class="delivery-note">${icon('truck',22)} <span data-shipping-message></span></p>
      <button type="button" class="ts-button wide" data-open-review>Review order</button>
      <p class="demo-note">Demo only. No orders or payments are processed.</p>
    </aside>
  </div>
  <section class="suggestions" aria-label="Add another oil">
    <h2 class="ts-title" data-when="filled">Try the other oil</h2>
    <div class="suggestions-grid">${oils.map(suggestion).join('\n')}</div>
    <p class="bag-shipping" data-when="empty">${delivery}</p>
  </section>
</main>
${review}`
