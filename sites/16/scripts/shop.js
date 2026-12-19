(() => {
  'use strict'
  const one = (selector, parent=document) => parent.querySelector(selector)
  const all = (selector, parent=document) => Array.from(parent.querySelectorAll(selector))
  const write = (selector, text, parent=document) => {
    for (const node of all(selector, parent)) node.textContent = text
  }
  const {oils, flatRate, freeFrom} = JSON.parse(one('#catalogue').textContent)
  const oilById = Object.fromEntries(oils.map(oil => [oil.id, oil]))
  const money = amount => '€' + amount.toLocaleString('en-IE')
  const shipping = subtotal => subtotal > 0 && subtotal < freeFrom ? flatRate : 0
  const drawer = one('.bag-drawer')
  const review = one('.review')
  const pageKey = 'oria:bag:v1:' + new URL('.', location.href).pathname
  // Leave enough headroom for the sum of every line to be an exact integer.
  const maximum = Math.floor(Number.MAX_SAFE_INTEGER / oils.reduce((sum, oil) => sum + oil.price, 1))
  const valid = value => Number.isSafeInteger(value) && value > 0 && value <= maximum
  const normalize = data => Object.fromEntries(oils.map(({id}) => [id, valid(data?.[id]) ? data[id] : 0]))
  let undo = null

  // The demo only stores bottle counts. A path-specific key keeps sibling shops independent.
  function openStorage() {
    for (const kind of ['localStorage','sessionStorage']) {
      try {
        const store = window[kind]
        store.setItem(pageKey + ':probe','1')
        store.removeItem(pageKey + ':probe')
        return store
      } catch { /* Storage can be unavailable in private browsing. */ }
    }
    return null
  }
  let storage = openStorage()
  function load() {
    if (storage) {
      try { return normalize(JSON.parse(storage.getItem(pageKey))) }
      catch { return normalize(null) }
    }
    const raw = new URLSearchParams(location.search).get('bag')?.split('-') || []
    return normalize(Object.fromEntries(oils.map(({id},i)=>[id,Number(raw[i])])))
  }
  let bag = load()
  function withBag(href) {
    const url = new URL(href, location.href)
    url.searchParams.set('bag',oils.map(oil=>bag[oil.id]).join('-'))
    return url
  }
  function store() {
    if (storage) {
      try { storage.setItem(pageKey,JSON.stringify(bag)); return }
      catch { storage = null }
    }
    try { history.replaceState(history.state,'',withBag(location.href)) }
    catch { /* Keep in-memory quantities if the file viewer forbids history changes. */ }
  }

  function totals() {
    let subtotal = 0, count = 0
    for (const {id,price} of oils) {
      count += bag[id]
      subtotal += price * bag[id]
    }
    const delivery = shipping(subtotal)
    return { count, subtotal, delivery, total: subtotal + delivery }
  }

  function setStepper(stepper, quantity) {
    const input = one('input',stepper)
    stepper.dataset.quantity = quantity
    input.style.setProperty('--digits',String(quantity).length)
    if (Number(input.value) !== quantity || input !== document.activeElement) input.value = quantity
    one('[data-step="-1"]',stepper).setAttribute('aria-disabled',String(quantity <= 1))
    one('[data-step="1"]',stepper).setAttribute('aria-disabled',String(quantity >= maximum))
  }

  // A comparison quantity is a draft. Only the Add button puts it in the bag.
  function rememberQuantity(id, quantity) {
    const quantities = {...history.state?.quantities, [id]:quantity}
    try { history.replaceState({...history.state, quantities},'') }
    catch { /* Some offline readers provide no writable history. */ }
  }

  function updatePurchase(group) {
    const oil = oilById[group.dataset.buy]
    const qty = Number(one('[data-stepper]',group).dataset.quantity)
    const value = qty * oil.price
    write('[data-line-total]',money(value),group)
    if (group.closest('.choice')) one('[data-line-total]',group).hidden=qty===1
    const button = one('[data-add]',group)
    button.setAttribute('aria-label','Add to bag, '+qty+' × '+oil.name+', '+money(value))
    const detail = group.closest('[data-product]')
    const links = detail ? all('.flavours a',detail) : all('a',group.closest('.choice'))
    for (const link of links) {
      const dest = new URL(link.href)
      if (qty === 1) dest.searchParams.delete('qty')
      else dest.searchParams.set('qty',qty)
      link.setAttribute('href',dest.pathname.split('/').pop()+dest.search+dest.hash)
    }
    if (detail) {
      const {count,subtotal} = totals()
      const order = subtotal + value
      write('[data-estimate-label]',count ? 'New bag total with delivery' : 'Total with delivery',detail)
      write('[data-estimate]',money(order + shipping(order)),detail)
    }
  }

  function updateLinks() {
    // Without Web Storage the two counts travel only on same-folder page links.
    if (storage) return
    for (const link of all('a[href]')) {
      if (link.getAttribute('href').startsWith('#')) continue
      const dest = withBag(link.href)
      if (new URL('.',dest).href === new URL('.',location.href).href) {
        link.setAttribute('href',dest.pathname.split('/').pop()+dest.search+dest.hash)
      }
    }
  }

  function render() {
    const {count,subtotal,delivery,total} = totals()
    write('[data-bag-count]',count)
    write('[data-subtotal]',money(subtotal))
    write('[data-delivery]',delivery ? money(delivery) : 'Free')
    write('[data-total]',money(total))
    write('[data-shipping-message]',delivery ? money(freeFrom - subtotal) + ' more for free delivery.' : 'Your order includes free delivery.')
    for (const node of all('[data-when]')) {
      node.hidden = node.dataset.when === 'filled' ? !count : !!count
    }
    for (const row of all('[data-item]')) {
      const id = row.dataset.item
      const qty = bag[id]
      row.hidden = !qty
      if (qty) {
        setStepper(one('[data-stepper]', row),qty)
        write('[data-item-price]',money(qty * oilById[id].price),row)
      }
    }
    for (const line of all('[data-review]')) {
      const id = line.dataset.review
      line.hidden = !bag[id]
      write('.item-count',bag[id],line)
      write('.review-line',money(bag[id] * oilById[id].price),line)
    }
    if (review?.open && !count) review.close()
    const suggestions = one('.suggestions')
    if (suggestions) {
      suggestions.hidden = (drawer && !count) || oils.every(oil => bag[oil.id])
      for (const tile of all('[data-suggest]',suggestions)) tile.hidden = !!bag[tile.dataset.suggest]
    }
    for (const group of all('[data-buy]')) updatePurchase(group)
    for (const area of all('[data-undo-row]')) {
      area.hidden = !undo
      if (undo) write('[data-removed]', oilById[undo.id].name + ' removed.', area)
    }
    const summary = one('[data-bag-summary]')
    if (summary) {
      const link = one('[data-summary-link]')
      summary.textContent = count
        ? count+' '+(count===1?'bottle':'bottles')+' · '+money(total)+' with delivery'
        : 'Your bag is empty.'
      link.textContent = count ? 'View bag' : 'Choose your oils'
      link.setAttribute('href',count ? 'bag.html' : '#oils')
    }
    updateLinks()
  }

  function announce(message) {
    const region = one('[data-shop-status]')
    const where = drawer?.open ? drawer : document.body
    if (region.parentElement !== where) where.append(region)
    region.textContent = message
  }

  function save(message) {
    store()
    const confirmation = one('[data-confirmation]')
    if (confirmation) {
      confirmation.hidden = !!undo
      if(!undo) write('span',message,confirmation)
    }
    render()
    const {count,total} = totals()
    announce(message + (count ? ' Total with delivery '+money(total)+'.' : ' Your bag is empty.'))
  }

  function changeQuantity(stepper, qty) {
    if (!valid(qty)) return
    const id = stepper.dataset.stepper
    setStepper(stepper,qty)
    const group = stepper.closest('[data-buy]')
    if (group) {
      rememberQuantity(id,qty)
      updatePurchase(group)
      const detail = group.closest('[data-product]')
      const estimate = detail ? ' '+one('[data-estimate-label]',detail).textContent+' '+one('[data-estimate]',detail).textContent+'.' : ''
      announce(qty+' × '+oilById[id].name+', '+money(qty * oilById[id].price)+'.'+estimate)
    } else {
      bag[id] = qty
      undo = null
      save(qty+' × '+oilById[id].name+'.')
    }
  }

  function add(button) {
    const key = button.dataset.add
    const group = button.closest('[data-buy]')
    const qty = group ? Number(one('[data-stepper]',group).dataset.quantity) : 1
    const selected = key === 'both' ? oils : [oilById[key]]
    if (selected.some(oil => !valid(qty + bag[oil.id]))) {
      announce('This quantity is too large. Choose fewer bottles.')
      return
    }
    undo = null
    for (const oil of selected) bag[oil.id] += qty
    if (group) {
      setStepper(one('[data-stepper]',group),1)
      rememberQuantity(group.dataset.buy,1)
    }
    const added = key === 'both' ? 'One of each oil added.' : qty+' × '+selected[0].name+' added.'
    save(added)
    if (drawer) {
      if (drawer.open) {
        one('[data-item="'+key+'"] .line-name a',drawer).focus()
      } else {
        openDialog(drawer,button)
      }
    } else {
      const target = one('[data-item="'+key+'"] .line-name a')
      target?.focus()
    }
  }

  function openDialog(dialog,trigger) {
    if(dialog.open) return
    dialog.addEventListener('close', () => {
      if (trigger.isConnected && trigger.getClientRects().length) trigger.focus({preventScroll:true})
      if (dialog===drawer && undo) {
        undo = null
        render()
      }
    },{once:true})
    dialog.showModal()
    dialog.scrollTop = 0
  }
  for (const dialog of all('dialog')) {
    dialog.addEventListener('click', event => {
      if (event.target === dialog || event.target.closest('[data-dismiss]')) dialog.close()
    })
  }

  for (const stepper of all('[data-stepper]')) {
    const input = one('input',stepper)
    const queryQty = stepper.closest('[data-product]') ? Number(new URLSearchParams(location.search).get('qty')) : 0
    const savedQty = history.state?.quantities?.[stepper.dataset.stepper]
    const initial = valid(savedQty) ? savedQty : valid(queryQty) ? queryQty : 1
    setStepper(stepper, stepper.closest('[data-buy]') ? initial : 1)
    input.addEventListener('focus', () => input.select())
    input.addEventListener('input', () => {
      if (valid(Number(input.value))) changeQuantity(stepper,Number(input.value))
    })
    input.addEventListener('blur', () => {
      if (!valid(Number(input.value))) announce('Use a whole number of bottles, starting at one.')
      input.value = stepper.dataset.quantity
    })
    input.addEventListener('keydown', event => {
      if (event.key === 'Enter') input.blur()
    })
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('button')
    if (!button || button.getAttribute('aria-disabled') === 'true') return
    if (button.hasAttribute('data-step')) {
      const group = button.closest('[data-stepper]')
      changeQuantity(group,Number(group.dataset.quantity)+Number(button.dataset.step))
    } else if (button.dataset.add) {
      add(button)
    } else if (button.dataset.remove) {
      const id = button.dataset.remove
      undo = {id,quantity:bag[id]}
      bag[id] = 0
      save(oilById[id].name+' removed.')
      one('[data-undo]').focus()
    } else if (button.hasAttribute('data-undo') && undo) {
      const {id,quantity} = undo
      bag[id] = quantity
      undo = null
      save(oilById[id].name+' restored.')
      one('[data-remove="'+id+'"]').focus()
    } else if (button.hasAttribute('data-open-review')) {
      openDialog(review,button)
    }
  })

  const nav = one('.menu')
  const toggle = one('.menu-toggle',nav)
  const menuOpen = () => toggle.getAttribute('aria-expanded')==='true'
  function closeMenu() { toggle.setAttribute('aria-expanded','false') }
  toggle.addEventListener('click',()=>toggle.setAttribute('aria-expanded',String(!menuOpen())))
  document.addEventListener('click',event=>{
    if (!toggle.contains(event.target)) closeMenu()
  })
  document.addEventListener('keydown',event=>{
    if (event.key==='Escape' && menuOpen()) {
      closeMenu()
      toggle.focus()
    }
  })
  nav.addEventListener('focusout',event=>{
    if (event.relatedTarget && !nav.contains(event.relatedTarget)) closeMenu()
  })
  matchMedia('(min-width: 43.8125em)').addEventListener('change',closeMenu)

  function sync() {
    bag = load()
    undo = null
    render()
  }
  addEventListener('storage',event=>{
    if (event.key===pageKey || event.key===null) sync()
  })
  addEventListener('pageshow',event=>{
    if (event.persisted) {
      if (drawer?.open) drawer.close()
      closeMenu()
      sync()
    }
  })
  render()
})()
