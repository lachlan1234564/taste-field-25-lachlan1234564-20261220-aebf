// Only the margin of each photo moves, with ordinary scrolling.
(() => {
  const art = [...document.querySelectorAll('[data-taste-chapter="drift"] .tc-art')]
  const still = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), print')
  let pending
  function position() {
    pending = false
    const rects = art.map(el => el.getBoundingClientRect())
    art.forEach((el, i) => {
      const {top,height} = rects[i]
      const progress = Math.min(1, Math.max(0, (innerHeight - top) / (innerHeight + height)))
      el.style.setProperty('--tc-y', (still.matches ? 0 : (i%2 ? 1 : -1) * (5-10*progress)) + '%')
    })
  }
  function move() {
    if (!pending) pending = requestAnimationFrame(position)
  }
  function mount(){
    position()
    if(still.matches) {
      removeEventListener('scroll',move)
      removeEventListener('resize',move)
    } else {
      addEventListener('scroll',move,{passive:true})
      addEventListener('resize',move)
    }
  }
  still.addEventListener('change',mount)
  mount()
})()
