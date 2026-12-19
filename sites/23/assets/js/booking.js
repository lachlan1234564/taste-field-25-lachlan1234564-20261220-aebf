// The URL is the only place we keep selections. No form or network endpoint.
(() => {
  'use strict'
  const current = new URL(location.href)
  const params = current.searchParams
  const euro = n => `${n} €`
  const seats = n => n === 1 ? '1 Platz' : `${n} Plätze`
  const lowMotion = matchMedia('(prefers-reduced-motion: reduce)')
  const root = document.querySelector('[data-calendar], [data-course-booking], [data-planner]')
  if (!root) return

  function replace(values) {
    for (const [name, value] of Object.entries(values)) {
      if (value == null) params.delete(name)
      else params.set(name, value)
    }
    current.hash = location.hash
    try {
      history.replaceState(history.state, '', current.href)
    } catch {
      // Some local file viewers restrict replaceState. The current controls still work.
    }
  }

  function total(node, price, animate) {
    const amount = euro(price)
    if (node.textContent === amount) return
    node.textContent = amount
    if (!animate || lowMotion.matches || !node.animate) return
    for (const animation of node.getAnimations()) animation.cancel()
    node.animate([
      { transform:'translateY(-4px)', opacity:.38, color:'#c8341d' },
      { transform:'translateY(0)', opacity:1 }
    ], { duration:260, easing:'ease-out' })
  }

  const picker = root.querySelector('[data-quantity]')
  const display = picker.querySelector('[data-count]')
  const changes = [...picker.querySelectorAll('[data-delta]')]
  const maximum = Number(picker.dataset.max)
  const initial = Number.parseInt(display.textContent,10)
  const fromQuery = Number(params.get('plaetze'))
  let count = Number.isInteger(fromQuery) && fromQuery > 0 && fromQuery <= maximum ? fromQuery : initial

  function showCount() {
    const suffix = document.createElement('span')
    suffix.className = 'sr'
    suffix.textContent = count === 1 ? ' Platz' : ' Plätze'
    display.replaceChildren(String(count), suffix)
    changes.forEach(button => {
      const target = count + Number(button.dataset.delta)
      const focused = button === document.activeElement
      button.disabled = target < 1 || target > maximum
      if (focused && button.disabled) changes.find(b => b !== button).focus({preventScroll:true})
    })
  }

  function planner() {
    const link = root.querySelector('[data-plan-link]')
    return function update(animate) {
      for (const row of root.querySelectorAll('[data-unit]')) {
        total(row.querySelector('[data-sum]'), count * Number(row.dataset.unit), animate)
      }
      link.querySelector('span').textContent = `Termine für ${seats(count)}`
      link.href = `termine.html?plaetze=${count}`
      if (animate) replace({plaetze:count})
    }
  }

  function calendar() {
    const radios = [...root.querySelectorAll('input[name="kurs"]')]
    const slots = [...root.querySelectorAll('.slot')]
    const report = root.querySelector('[data-results]')
    const valid = radios.find(radio => radio.value === params.get('kurs'))
    if (valid) valid.checked = true

    function update(userAction) {
      const filter = radios.find(radio => radio.checked)?.value || 'alle'
      let matches = 0
      for (const item of slots) {
        const offered = filter === 'alle' || item.dataset.course === filter
        const fits = Number(item.dataset.free) >= count
        item.hidden = !offered
        item.toggleAttribute('data-short', !fits)
        const link = item.querySelector('a')
        link.hidden = !fits
        link.setAttribute('href', link.getAttribute('href').replace(/plaetze=\d+/, 'plaetze='+count))
        item.querySelector('.unavailable').hidden = fits
        const sum = item.querySelector('[data-sum]')
        sum.textContent = count === 1 || !fits ? '' : `${euro(count * Number(item.dataset.unit))} gesamt`
        if (offered && fits) matches++
      }
      const dates = matches === 1 ? '1 Termin' : matches+' Termine'
      report.textContent = `${dates} für ${seats(count)}${filter==='alle'?'':' · '+radios.find(r=>r.checked).nextElementSibling.textContent}`
      if (userAction) replace({kurs:filter === 'alle' ? null : filter, plaetze:count})
    }

    radios.forEach(radio => radio.addEventListener('change', () => update(true)))
    return update
  }

  function course() {
    const unit = Number(root.dataset.unit)
    const radios = [...root.querySelectorAll('input[name="termin"]')]
    const notice = root.querySelector('[data-notice]')
    const prepare = root.querySelector('[data-prepare]')
    const dialog = root.querySelector('[data-review]')
    const ingredients = root.querySelector('.ingredients-toggle')
    const summary = ingredients.querySelector('summary')
    const heading = dialog.querySelector('h2')
    const simulate = dialog.querySelector('[data-simulate]')
    const alternate = document.querySelector('[data-alternate]')
    const datesLinks = document.querySelectorAll('a[href="termine.html"]')
    const priceTotals = [...root.querySelectorAll('[data-total]')]
    const fits = radio => Number(radio.dataset.free) >= count
    const queryDate = params.get('termin')
    const requested = radios.find(r => r.value === queryDate)
    let choice = requested || radios.find(fits)
    let invalid = queryDate !== null && !requested

    function update(userAction) {
      const ok = Boolean(choice && fits(choice) && !invalid)
      radios.forEach(r => {
        r.disabled = !fits(r)
        r.checked = ok && r === choice
      })
      prepare.disabled = !ok
      if (ok) notice.textContent = ''
      if (invalid || !choice) {
        notice.textContent = 'Diesen Termin gibt es nicht. Bitte wähle einen der angezeigten Termine.'
      } else if (!ok) {
        const available = Number(choice.dataset.free)
        const day = choice.closest('label').querySelector('time').dataset.long.split(', ')[1]
        notice.textContent = `Am ${day} ${available === 1 ? 'ist' : 'sind'} ${seats(available)} frei. Wähle einen anderen Termin für ${seats(count)}.`
      }
      for (const element of root.querySelectorAll('[data-calculation]')) {
        element.textContent = `${count} × ${euro(unit)}`
      }
      priceTotals.forEach(node => total(node, count * unit, userAction))
      dialog.querySelector('[data-seats-text]').textContent = seats(count)
      if (ok) {
        const row = choice.closest('.date-choice')
        dialog.querySelector('[data-date-text]').textContent = row.querySelector('time').dataset.long
        dialog.querySelector('[data-time-text]').textContent = row.querySelector('.time').textContent
      }
      if (userAction) replace({plaetze:count, termin:invalid ? queryDate : choice?.value})
      for (const link of datesLinks) link.href = `termine.html?plaetze=${count}`
      const target = alternate.getAttribute('href').split('?')[0]
      alternate.href = `${target}?plaetze=${count}`
    }

    radios.forEach(radio => radio.addEventListener('change', () => {
      choice = radio
      invalid = false
      update(true)
    }))

    if (location.hash === '#zutaten') ingredients.open = true
    document.querySelector('[data-ingredients-link]').addEventListener('click', event => {
      event.preventDefault()
      ingredients.open = true
      summary.focus({preventScroll:true})
      ingredients.scrollIntoView({behavior:lowMotion.matches ? 'instant' : 'smooth', block:'start'})
    })

    function preview(done) {
      heading.textContent = done ? 'Anfrage simuliert' : 'Deine Anfrage'
      dialog.querySelector('[data-preview]').hidden = done
      dialog.querySelector('[data-finished]').hidden = !done
      dialog.querySelector('[data-finish-link]').hidden = !done
      simulate.hidden = done
      if (!dialog.open) {
        // Keep a reliable return target even when tapping does not focus a button.
        prepare.focus({preventScroll:true})
        dialog.showModal()
      }
      dialog.scrollTop = 0
      dialog.querySelector('.review-body').scrollTop = 0
      heading.focus({preventScroll:true})
    }

    prepare.addEventListener('click', () => {
      if (choice?.checked && fits(choice)) preview(false)
    })
    simulate.addEventListener('click', () => preview(true))
    dialog.querySelectorAll('[data-close]').forEach(button =>
      button.addEventListener('click', () => dialog.close(button.hasAttribute('data-edit') ? 'edit' : '')))
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close()
    })
    dialog.addEventListener('close', () => {
      const edit = dialog.returnValue === 'edit'
      dialog.returnValue = ''
      // The browser can restore focus before dispatching the close event.
      // Respect a new control the visitor has already moved to.
      const active = document.activeElement
      if (dialog.open || (active !== document.body && active !== prepare && !dialog.contains(active))) return
      if (edit) {
        root.scrollIntoView({block:'start', behavior:'instant'})
        choice.focus({preventScroll:true})
      } else if (active !== prepare) prepare.focus({preventScroll:true})
    })
    return update
  }

  const update = root.hasAttribute('data-calendar') ? calendar() :
    root.hasAttribute('data-course-booking') ? course() : planner()

  changes.forEach(button => button.addEventListener('click', () => {
    const next = count + Number(button.dataset.delta)
    if (next < 1 || next > maximum) return
    count = next
    showCount()
    update(true)
  }))
  showCount()
  update(false)
  addEventListener('pageshow', () => { showCount(); update(false) })
})()
