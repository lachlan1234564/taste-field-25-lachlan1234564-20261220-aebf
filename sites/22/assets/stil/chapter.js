// Pull back from breakfast, then follow the opposite edge toward the garden.
(() => {
  const root = document.querySelector('[data-taste-chapter="field"]')
  if (!root || !('IntersectionObserver' in window)) return
  const views = [...root.querySelectorAll('.tc-art')]
  const motion = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), print')
  const phone = matchMedia('(max-width:760px), (max-width:44em)')
  const clamp = t => Math.min(1,Math.max(0,t))
  let visible = false
  let frame = 0
  function draw() {
    frame = 0
    if (!visible || motion.matches) return
    const height = innerHeight, width = document.documentElement.clientWidth
    const section = root.getBoundingClientRect()
    const boxes = views.map(a=>a.getBoundingClientRect())
    boxes.forEach((box,i) => {
      const top = i ? height-box.bottom : box.top
      const t = clamp((top-height*.48)/(height*.42))
      const progress = t*t*(3-2*t)
      const style = views[i].style
      if(phone.matches) {
        style.setProperty('--grow',1+progress*.11)
      } else {
        const margin = i ? width-box.right : box.left
        const pad = i ? section.bottom-box.bottom : box.top-section.top
        style.setProperty('--grow-x',margin*progress+'px')
        style.setProperty('--grow-y',Math.max(0,pad)*progress+'px')
      }
    })
  }
  function request() {
    if (visible && !frame) frame=requestAnimationFrame(draw)
  }
  const observer = new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting
    request()
  },{rootMargin:'30% 0px'})
  observer.observe(root)
  addEventListener('scroll',request,{passive:true})
  addEventListener('resize',request)
  motion.addEventListener('change',()=>{
    for(const view of views) view.removeAttribute('style')
    request()
  })
})()
