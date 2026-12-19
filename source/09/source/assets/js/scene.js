// A pair of photographs share the frame during each change, then the old one leaves.
(() => {
  const hero = document.querySelector('.ts-diptych')
  if (!hero) return
  const canvas = hero.querySelector('.seascape')
  const templates = hero.querySelector('#other-views')
  const first = canvas.querySelector('.hero-art')
  const frames = [first,...templates.content.querySelectorAll('.hero-art')]
  const caption = hero.querySelector('[data-place]')
  const status = hero.querySelector('#view-message')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const names = ['Stackpole Head','Barafundle Bay','Limestone arches']
  let current = 0, wanted = 0, sequence = 0, animation, touch
  reduced.addEventListener('change',event=>{
    if (event.matches) animation?.finish()
  })

  function discardTransition() {
    animation?.cancel()
    animation = null
    for (const frame of frames) frame.classList.remove('is-entering')
  }
  async function shift(step) {
    const index = (wanted+step+frames.length) % frames.length
    const job = ++sequence
    wanted = index
    discardTransition()
    status.textContent = ''
    if (index===current) return
    const next = frames[index]
    if (!canvas.contains(next)) {
      next.setAttribute('aria-hidden','true')
      canvas.append(next)
    }
    const image = next.querySelector('img')
    try { await image.decode() }
    catch {
      if (job !== sequence) return
      if (!image.naturalWidth) {
        wanted = current
        status.textContent='Could not load that view. The previous image is still shown.'
        return
      }
    }
    if (job !== sequence) return
    if (!reduced.matches && next.animate) {
      next.classList.add('is-entering')
      const closed = step > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)'
      animation = next.animate([{clipPath:closed},{clipPath:'inset(0 0 0 0)'}],
        {duration:590,easing:'cubic-bezier(.7,0,.2,1)',fill:'both'})
      try { await animation.finished } catch { return }
    }
    if (job !== sequence) return
    frames[current].classList.remove('is-current')
    frames[current].setAttribute('aria-hidden','true')
    next.removeAttribute('aria-hidden')
    next.classList.add('is-current')
    current = index
    discardTransition()
    canvas.dataset.index = current
    caption.firstChild.nodeValue = names[current]
    hero.querySelector('.slide-steps b').textContent = String(current+1).padStart(2,'0')
    hero.querySelector('.progress-line i').style.transform = 'translateX('+(100*current)+'%)'
  }
  hero.querySelectorAll('[data-slide]').forEach(button=>button.addEventListener('click',()=>shift(Number(button.dataset.slide))))
  hero.querySelector('.hero-controls').addEventListener('keydown',event=>{
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      shift(event.key === 'ArrowRight' ? 1 : -1)
    }
  })
  hero.addEventListener('touchstart', event=>{
    const finger = event.touches[0]
    touch = event.touches.length===1 && !event.target.closest('button,a,dialog') ? [finger.clientX,finger.clientY] : null
  },{passive:true})
  hero.addEventListener('touchend',event=>{
    if(!touch || !event.changedTouches.length) return
    const finger = event.changedTouches[0]
    const dx=finger.clientX-touch[0],dy=finger.clientY-touch[1]
    if (Math.abs(dx)>60 && Math.abs(dx)>Math.abs(dy)*2) shift(dx<0 ? 1 : -1)
    touch=null
  },{passive:true})
  hero.addEventListener('touchcancel',()=>touch=null,{passive:true})

  const dialog=hero.querySelector('.photo-dialog')
  const opener=hero.querySelector('.location')
  opener.addEventListener('click', async () => {
    const index=current
    const photo = frames[index].querySelector('img').cloneNode()
    photo.srcset = ''
    photo.removeAttribute('sizes')
    photo.src = ['headland','bay','arch'].map(name=>'assets/images/'+name+'.webp')[index]
    try { await photo.decode() }
    catch { if (!photo.naturalWidth) return }
    if (index !== current || document.querySelector('dialog[open]')) return
    dialog.querySelector('.full-photo').replaceChildren(photo)
    dialog.querySelector('strong').textContent=names[index]+', Pembrokeshire'
    opener.focus({preventScroll:true})
    dialog.showModal()
  })
})()
