// Keep the photo, serving suggestion and product link together during changes.
(() => {
  const scene = document.querySelector('[data-taste-scene="pairing"]')
  if (!scene || !('inert' in scene)) return
  const rows = [...scene.children]
  const menu = document.createElement('div')
  const status = document.createElement('span')
  menu.className='tp-choose'
  menu.setAttribute('role','group')
  menu.setAttribute('aria-label','Choose a dish')
  status.setAttribute('role','status')
  status.className='visually-hidden'
  let active = 0, request = 0
  const buttons = rows.map((row,index)=>{
    const btn=document.createElement('button')
    btn.type='button'
    btn.textContent=row.querySelector('.tp-name').textContent
    btn.addEventListener('click',()=>choose(index))
    menu.append(btn)
    return btn
  })
  function show(index, animate){
    rows.forEach((row,i)=>{
      row.inert=i!==index
      row.toggleAttribute('data-tp-current',i===index)
      buttons[i].setAttribute('aria-pressed',String(i===index))
    })
    const row=rows[index]
    if (animate) {
      status.textContent=row.querySelector('.tp-text').textContent.trim()
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches && row.animate) {
        const opts={duration:510,easing:'cubic-bezier(.2,.75,.25,1)'}
        row.querySelector('.tp-plate img').animate([{transform:'scale(1.055)'},{transform:'scale(1)'}],opts)
        row.querySelector('.tp-text').animate([{opacity:.1,transform:'translateY(7px)'},{opacity:1,transform:'none'}],opts)
      }
    }
    active=index
  }
  async function choose(index,animate=true){
    const token=++request
    menu.removeAttribute('aria-busy')
    if(index===active) return
    menu.setAttribute('aria-busy','true')
    const photo=rows[index].querySelector('img')
    photo.loading='eager'
    try {
      await photo.decode()
      if(request===token) {
        show(index,animate)
        if(animate) {
          try { history.replaceState({...history.state,pairing:index},'') } catch {}
        }
      }
    } catch {
      if(request===token) status.textContent='This photograph could not load. The previous pairing is still shown.'
    } finally {
      if(request===token) menu.removeAttribute('aria-busy')
    }
  }
  scene.prepend(menu,status)
  scene.setAttribute('data-tp-on','')
  show(0,false)
  if (history.state?.pairing===1) choose(1,false)
})()
