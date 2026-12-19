/* Shared navigation and local photographs */
(() => {
  'use strict'
  const menu = document.querySelector('.menu-trigger')
  const nav = document.querySelector('.main-nav')
  function toggleMenu(open) {
    menu.setAttribute('aria-expanded', String(open))
    menu.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen')
  }
  menu.addEventListener('click', () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true'))
  nav.addEventListener('click', () => toggleMenu(false))
  for (const event of ['pointerdown', 'focusin']) {
    document.addEventListener(event, e => {
      if (!nav.contains(e.target) && !menu.contains(e.target)) toggleMenu(false)
    })
  }
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      toggleMenu(false)
      menu.focus()
    }
  })
  matchMedia('(max-width:760px), (max-width:44em)').addEventListener('change', () => toggleMenu(false))
  addEventListener('pageshow', () => toggleMenu(false))

  const dialog = document.querySelector('.gallery')
  if (!dialog) return
  const thumbs = [...dialog.querySelectorAll('[data-thumb]')]
  const photoNames = thumbs.map(button => button.dataset.thumb)
  const max = thumbs.length
  const stage = dialog.querySelector('.gallery-picture')
  const label = dialog.querySelector('[data-caption]')
  const error = dialog.querySelector('[data-error]')
  const status = 'Bild konnte nicht geladen werden. Bitte versuchen Sie es erneut.'
  const cycle = n => (n % max + max) % max
  const byId = id => photoNames.indexOf(id)
  const carousel = document.querySelector('[data-carousel]')
  const returns = carousel.querySelector('.cover')
  const current = carousel.querySelector('[data-count]')
  const quiet = matchMedia('(prefers-reduced-motion: reduce)')
  let sliderIndex=byId(returns.dataset.galleryStart), slide=0
  let galleryRequest=0, carouselRequest=0
  let origin

  function reveal(image) {
    if (quiet.matches) return
    image.classList.remove('photo-in')
    image.getBoundingClientRect()
    image.classList.add('photo-in')
  }
  async function ready(index, full) {
    const img=thumbs[index].querySelector('img').cloneNode()
    img.loading='eager'
    if (full) {
      img.removeAttribute('srcset')
      img.removeAttribute('sizes')
    } else {
      img.sizes = returns.querySelector('img').sizes
    }
    img.draggable=false
    await img.decode()
    return img
  }
  async function setCarousel(index) {
    const id=++carouselRequest
    const target=cycle(index)
    const problem=carousel.querySelector('[data-error]')
    sliderIndex=target
    returns.setAttribute('aria-busy','true')
    problem.textContent=''
    try {
      const img=await ready(target,false)
      if (id!==carouselRequest) return
      returns.replaceChildren(img)
      reveal(img)
      current.textContent=target+1
      for (const button of carousel.querySelectorAll('[data-gallery-start]')) {
        button.dataset.galleryStart=photoNames[target]
      }
    } catch {
      if(id===carouselRequest) {
        sliderIndex=byId(returns.dataset.galleryStart)
        problem.textContent=status
      }
    } finally {
      if(id===carouselRequest) returns.removeAttribute('aria-busy')
    }
  }
  async function setGallery(index) {
    const id=++galleryRequest
    slide=cycle(index)
    const thumbnail=thumbs[slide]
    stage.setAttribute('aria-busy','true')
    error.textContent=''
    try {
      const img=await ready(slide,true)
      if(id!==galleryRequest || !dialog.open) return
      stage.replaceChildren(img)
      reveal(img)
      label.textContent=thumbnail.dataset.label + ' · ' + (slide+1) + ' / ' + max
      for (const b of thumbs) {
        if(b===thumbnail) b.setAttribute('aria-current','true')
        else b.removeAttribute('aria-current')
      }
    } catch {
      if(id===galleryRequest) {
        error.textContent=status
        label.textContent='Bild nicht verfügbar'
      }
    } finally {
      if (id===galleryRequest) stage.removeAttribute('aria-busy')
    }
  }
  function swipe(element,step) {
    let start
    element.addEventListener('touchstart',e=>{
      start=e.touches.length===1 ? e.touches[0] : null
    },{passive:true})
    element.addEventListener('touchend',e=>{
      if(!start) return
      const dx=e.changedTouches[0].clientX-start.clientX
      const dy=e.changedTouches[0].clientY-start.clientY
      if (Math.abs(dx)>45 && Math.abs(dx)>1.35*Math.abs(dy)) {
        step(dx>0 ? -1 : 1)
        if(e.cancelable) e.preventDefault()
      }
      start=null
    },{passive:false})
    element.addEventListener('touchcancel',()=>{start=null})
  }
  swipe(returns,d=>setCarousel(sliderIndex+d))
  swipe(stage,d=>setGallery(slide+d))
  for(const control of document.querySelectorAll('[data-gallery-start]')) {
    control.addEventListener('click',() => {
      origin=control
      label.textContent='Bilder vom Haus'
      stage.replaceChildren()
      dialog.showModal()
      setGallery(byId(control.dataset.galleryStart))
    })
  }
  for(const b of carousel.querySelectorAll('[data-photo-step]')) {
    b.addEventListener('click',()=>setCarousel(sliderIndex+Number(b.dataset.photoStep)))
  }
  carousel.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft' || e.key==='ArrowRight') {
      e.preventDefault()
      setCarousel(sliderIndex+(e.key==='ArrowLeft' ? -1 : 1))
    }
  })
  for(const b of thumbs) b.addEventListener('click',()=>setGallery(byId(b.dataset.thumb)))
  for(const b of dialog.querySelectorAll('[data-slide]')) {
    b.addEventListener('click',()=>setGallery(slide+Number(b.dataset.slide)))
  }
  dialog.querySelector('[data-close]').addEventListener('click',()=>dialog.close())
  dialog.addEventListener('close',()=>{
    ++galleryRequest
    if(origin && carousel.contains(origin) && !error.textContent && !stage.hasAttribute('aria-busy') && slide!==sliderIndex) setCarousel(slide)
    origin?.focus({preventScroll:true})
  })
  dialog.addEventListener('keydown',e => {
    const destinations={ArrowLeft:slide-1,ArrowRight:slide+1,Home:0,End:max-1}
    if(!Object.hasOwn(destinations,e.key))return
    e.preventDefault()
    setGallery(destinations[e.key])
    if (e.target.closest('[data-thumb]')) thumbs[slide].focus({preventScroll:true})
  })
})()
