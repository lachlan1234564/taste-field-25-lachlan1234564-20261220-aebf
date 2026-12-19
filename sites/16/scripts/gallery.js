(() => {
  const gallery = document.querySelector('[data-gallery]')
  const photos = [...gallery.querySelectorAll('.product-image img')]
  const buttons = [...gallery.querySelectorAll('[data-photo]')]
  const status = gallery.querySelector('[data-photo-status]')
  let active = 0, ticket = 0
  function show(index) {
    const stamp=++ticket
    status.textContent=''
    if (index===active) return
    const next=photos[index]
    next.loading='eager'
    next.decode().then(()=>{
      if(stamp !== ticket) return
      photos.forEach((image,i)=>image.setAttribute('aria-hidden',String(i!==index)))
      buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)))
      active=index
      try { history.replaceState({...history.state,photo:index},'') } catch {}
      status.textContent=next.alt
    }).catch(()=>{
      if(stamp===ticket) status.textContent='Photo unavailable. The previous photo is still shown.'
    })
  }
  photos[1].setAttribute('aria-hidden','true')
  buttons.forEach((btn,index)=>btn.addEventListener('click',()=>show(index)))
  if(history.state?.photo===1) show(1)
  let gesture
  gallery.addEventListener('touchstart',event=>{
    gesture=event.touches.length===1 ? event.touches[0] : null
  },{passive:true})
  gallery.addEventListener('touchend',event=>{
    if(!gesture) return
    const end=event.changedTouches[0]
    const distance=end.clientX - gesture.clientX
    if (Math.abs(distance)>44 && Math.abs(end.clientY-gesture.clientY)<Math.abs(distance)*.6) {
      show(distance<0 ? 1 : 0)
    }
    gesture=null
  },{passive:true})
})()
