// A small cut gallery for each course. All interaction stays local.
for (const gallery of document.querySelectorAll('[data-taste-scene="cut"]')) {
  const stage = gallery.querySelector('.scene-stage')
  const pictures = [...stage.querySelectorAll('img')]
  const buttons = [...gallery.querySelectorAll('[data-view]')]
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const length = pictures.length
  if (length < 2 || length !== buttons.length) continue
  let current = 0
  let wanted = 0
  let ticket = 0
  let animation
  let origin

  function available(index, direction) {
    for (let i = 0; i < length; i++) {
      const target = (index + length) % length
      if (!buttons[target].disabled) return target
      index += direction
    }
    return current
  }

  function display(index) {
    pictures.forEach((picture, i) => {
      picture.toggleAttribute('data-active', i === index)
      picture.setAttribute('aria-hidden', String(i !== index))
      picture.removeAttribute('data-out')
      picture.draggable = false
    })
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)))
  }

  async function show(index) {
    const id = ++ticket
    const next = wanted = index
    if (next === current) return
    const incoming = pictures[next]
    incoming.loading = 'eager'
    try {
      if (incoming.decode) await incoming.decode()
      if (id !== ticket) return
      if (!incoming.naturalWidth) throw new Error('Empty image')
    } catch {
      if (ticket === id) {
        wanted = current
        if (buttons[next] === document.activeElement) buttons[current].focus({preventScroll:true})
        buttons[next].disabled = true
        buttons[next].title = 'Dieses Bild konnte nicht geladen werden.'
      }
      return
    }
    animation?.cancel()
    const previous = pictures[current]
    const direction = next > current
    current = next
    display(current)
    if (reduced.matches || !incoming.animate) return
    previous.setAttribute('data-out','')
    animation = incoming.animate([
      { clipPath: direction ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)', transform:'scale(1.05)' },
      { clipPath: 'inset(0 0 0 0)', transform:'scale(1)' }
    ], { duration: 490, easing: 'cubic-bezier(.2,.75,.18,1)' })
    animation.onfinish = () => previous.removeAttribute('data-out')
  }

  buttons.forEach((button, i) => {
    button.addEventListener('click', () => show(i))
    button.addEventListener('keydown', event => {
      const start = {ArrowRight: i+1, ArrowLeft:i-1, Home:0, End:length-1}[event.key]
      if (!Number.isInteger(start)) return
      event.preventDefault()
      const next = available(start, ['ArrowLeft','End'].includes(event.key) ? -1 : 1)
      buttons[next].focus({preventScroll:true})
      show(next)
    })
  })
  stage.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.isPrimary) return
    origin = { id:event.pointerId, x:event.clientX, y:event.clientY }
    stage.setPointerCapture(event.pointerId)
  })
  stage.addEventListener('pointerup', event => {
    if (!origin || origin.id !== event.pointerId) return
    const distance = event.clientX - origin.x
    const across = Math.abs(distance) > Math.abs(event.clientY - origin.y) * 1.4
    if (across && Math.abs(distance) > 38) {
      const direction = distance > 0 ? -1 : 1
      show(available(wanted + direction, direction))
    }
    origin = null
  })
  stage.addEventListener('pointercancel', () => { origin = null })
  reduced.addEventListener('change', () => { if (reduced.matches) animation?.finish() })
  display(current)
  gallery.setAttribute('data-ready','')
}
