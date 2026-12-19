// Walk, party and checklist selections live in the local page URL.
// Nothing is posted, and opening a fresh tab without parameters starts a fresh plan.
(() => {
  'use strict'
  const $ = sel => document.querySelector(sel)
  const $$ = sel => [...document.querySelectorAll(sel)]
  const {walks, kit, limit} = JSON.parse($('#guide-data').textContent)
  const partyInput = $('#party')
  const selection = $$('input[name=walk], select[name=walk]')
  const steps = $$('[data-step]')
  const review = $('.review-link')
  const kitBoxes = $$('.kit-check')
  const status = $('#pack-progress')
  const fullList = $('.clear-packing')
  const money = value => '£' + value
  const people = n => n === 1 ? '1 walker' : n + ' walkers'
  const isValid = n => Number.isInteger(n) && n >= 1 && n <= limit
  const links = $$('a[data-go]').map(link => {
    const [url, anchor] = link.getAttribute('href').split('#')
    return {link, file:url.split('?')[0], anchor:anchor ? '#'+anchor : ''}
  })
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  reduced.addEventListener('change',event=>{
    if (event.matches) $('[data-total]')?.getAnimations().forEach(motion=>motion.finish())
  })
  let current, count, checked, photoVersion = 0
  const dataFor = id => walks.find(walk => walk.id === id) || walks[0]

  function params(id=current.id) {
    const values = new URLSearchParams({walk:id,party:String(count)})
    const packed = kit.filter(key => checked.has(key)).join(',')
    if (packed) values.set('kit',packed)
    return '?' + values.toString()
  }

  function syncLinks(updateURL=false) {
    for (const {link,file,anchor} of links) {
      link.setAttribute('href', file+params(link.dataset.for)+anchor)
    }
    // Some browsers limit history updates for files opened directly from disk.
    // In that case ordinary relative links still carry the complete plan.
    if (updateURL) {
      try { history.replaceState(history.state,'',params()+location.hash) } catch {}
    }
  }

  function showPacking() {
    if (!status) return
    const active = kitBoxes.filter(box => !box.closest('[data-only]') || box.closest('[data-only]').dataset.only === current.id)
    kitBoxes.forEach(box => box.checked = checked.has(box.value))
    const done = active.filter(box => box.checked).length
    status.textContent = done === active.length ? 'All '+done+' packed' : done+' of '+active.length+' packed'
    $('.check-meter div').style.width = (100*done/active.length)+'%'
    fullList.disabled = done === 0
  }

  function showParty(animate=false) {
    const total = $('[data-total]')
    if (!total) return
    const valid = !partyInput || (partyInput.validity.valid && isValid(partyInput.valueAsNumber))
    if (partyInput) {
      $('#party-error').hidden = valid
      partyInput.setAttribute('aria-invalid',String(!valid))
      steps.forEach(step => {
        const proposed = count + Number(step.dataset.step)
        step.disabled = valid && !isValid(proposed)
      })
    }
    if (review) {
      if (valid) {
        review.removeAttribute('aria-disabled')
        review.removeAttribute('tabindex')
        review.removeAttribute('role')
      } else {
        review.removeAttribute('href')
        review.setAttribute('aria-disabled','true')
        review.setAttribute('tabindex','0')
        review.setAttribute('role','link')
      }
    }
    const value = valid ? money(current.price * count) : '—'
    if (animate && valid && value !== total.textContent && !reduced.matches && total.animate) {
      total.getAnimations().forEach(motion => motion.cancel())
      total.animate([{opacity:.35,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:240,easing:'ease-out'})
    }
    total.textContent = value
    $('[data-equation]').textContent = valid ? people(count)+' × '+money(current.price) : 'Check your party size'
    const party = $('[data-party]')
    if (party) party.textContent = people(count)
  }

  async function changePhoto() {
    const frames = $$('.photo-frame')
    const next = frames.find(frame => frame.dataset.picture === current.id)
    const version = ++photoVersion
    if (!next || next.classList.contains('current-frame')) return
    const image = next.querySelector('img')
    try { await image.decode() } catch { if (!image.naturalWidth) return }
    if (photoVersion !== version) return
    for (const frame of frames) {
      frame.classList.toggle('current-frame',frame === next)
      frame.setAttribute('aria-hidden',String(frame !== next))
    }
  }

  function showWalk(updateURL=false) {
    document.documentElement.dataset.walk = current.id
    for (const control of selection) {
      if (control.type === 'radio') control.checked = control.value === current.id
      else control.value = current.id
    }
    for (const node of $$('[data-field]')) {
      const value = String(current[node.dataset.field])
      if (node.textContent !== value) node.textContent = value
    }
    changePhoto()
    syncLinks(updateURL)
    showParty(updateURL)
    showPacking()
  }

  function start() {
    const query = new URLSearchParams(location.search)
    current = dataFor(query.get('walk'))
    const n = Number(query.get('party'))
    count = isValid(n) ? n : 2
    checked = new Set((query.get('kit') || '').split(',').filter(key=>kit.includes(key)))
    if (partyInput) partyInput.value = String(count)
    showWalk()
  }

  for (const control of selection) {
    control.addEventListener('change', () => {
      current = dataFor(control.value)
      showWalk(true)
    })
  }
  for (const box of kitBoxes) {
    box.addEventListener('change', () => {
      if (box.checked) checked.add(box.value)
      else checked.delete(box.value)
      showPacking()
      syncLinks(true)
    })
  }
  fullList?.addEventListener('click', () => {
    kitBoxes.filter(box => box.getClientRects().length).forEach(box=>checked.delete(box.value))
    showPacking()
    syncLinks(true)
    kitBoxes[0].focus({preventScroll:true})
  })
  if (partyInput) {
    function changeParty() {
      const next = partyInput.valueAsNumber
      if (partyInput.validity.valid && isValid(next)) {
        count = next
        syncLinks(true)
      }
      showParty(true)
    }
    steps.forEach(step=>step.addEventListener('click', () => {
      const delta = Number(step.dataset.step)
      const n = partyInput.valueAsNumber
      const base = isValid(n) ? n : count
      partyInput.value = String(Math.max(1,Math.min(limit,base+delta)))
      changeParty()
      if (step.disabled) partyInput.focus({preventScroll:true})
    }))
    partyInput.addEventListener('input', changeParty)
    partyInput.addEventListener('change', changeParty)
    partyInput.addEventListener('keydown', event => {
      if (event.key === 'Enter') {
        event.preventDefault()
        changeParty()
        if (review.hasAttribute('href')) review.click()
      }
    })
    const invalidAttempt = event => {
      if (!review.hasAttribute('href')) {
        event.preventDefault()
        partyInput.focus()
      }
    }
    review.addEventListener('click',invalidAttempt)
    review.addEventListener('keydown',event=>{ if (event.key==='Enter') invalidAttempt(event) })
  }
  window.addEventListener('pageshow', event => { if (event.persisted) start() })
  window.addEventListener('popstate',start)
  start()
})()
