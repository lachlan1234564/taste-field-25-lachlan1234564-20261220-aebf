// Swap the kitchen views only after all three photos have decoded.
(() => {
  const field = document.querySelector('[data-taste-chapter="field"]')
  if (!field || !('IntersectionObserver' in window)) return

  const large = matchMedia('(min-width:901px) and (min-height:590px) and (prefers-reduced-motion: no-preference)')
  const steps = Array.from(field.querySelectorAll('.school-step'))
  const captions = steps.map(step => step.querySelector('.tc-copy'))
  const photos = steps.map(step => step.querySelector('img'))
  let ready = false
  let visible = false
  let current = -1
  let frame = 0

  function align() {
    frame = 0
    if (!large.matches || !ready) return
    const middle = innerHeight / 2
    const offsets = captions.map(caption => {
      const box = caption.getBoundingClientRect()
      return Math.abs(box.top + box.height / 2 - middle)
    })
    const next = offsets.indexOf(Math.min(...offsets))
    if (current === next) return
    current = next
    steps.forEach((step, i) => step.toggleAttribute('data-active', i === current))
  }

  function request() {
    if (visible && ready && large.matches && !frame) frame = requestAnimationFrame(align)
  }

  function layout() {
    field.toggleAttribute('data-run', ready && large.matches)
    if (ready && large.matches) align()
  }

  const watch = new IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting
    if (visible && !ready && large.matches) {
      photos.forEach(photo => { photo.loading = 'eager' })
      Promise.all(photos.map(photo => photo.decode())).then(() => {
        ready = true
        layout()
      }).catch(() => { field.removeAttribute('data-run') })
    }
    request()
  }, { rootMargin: '120% 0px' })
  watch.observe(field)
  addEventListener('scroll', request, { passive: true })
  addEventListener('resize', request)
  large.addEventListener('change', () => {
    layout()
    if (large.matches && !ready) {
      watch.unobserve(field)
      watch.observe(field)
    }
  })
})()
