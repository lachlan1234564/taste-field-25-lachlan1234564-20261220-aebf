(() => {
  const compare = document.querySelector('.comparison')
  const map = document.querySelector('.route-map')
  const sheet = document.querySelector('.map-dialog')
  // WebKit can leave focus on the previous link after a pointer press.
  // Set the return target before the native dialog saves it.
  document.querySelector('[data-compare]')?.addEventListener('click', event => {
    event.currentTarget.focus({preventScroll:true})
    compare.showModal()
    compare.querySelector('.sheet-scroll').scrollTop=0
  })

  if (map) {
    const frame = map.querySelector('.map-window')
    const art = map.querySelector('.map-art')
    const full = sheet.querySelector('.large-map')
    const zoom = sheet.querySelector('.magnify-btn')
    function enlarge(on) {
      full.classList.toggle('zoom',on)
      zoom.querySelector('span').textContent=on ? 'Zoom out' : 'Zoom in'
      zoom.setAttribute('aria-pressed',String(on))
      if (on) {
        full.scrollLeft=(full.scrollWidth-full.clientWidth)*.7
        full.scrollTop=(full.scrollHeight-full.clientHeight)*.46
      }
    }
    map.querySelector('.map-open').addEventListener('click', event => {
      event.currentTarget.focus({preventScroll:true})
      full.append(art)
      sheet.showModal()
    })
    zoom.addEventListener('click',()=>enlarge(!full.classList.contains('zoom')))
    sheet.addEventListener('close',() => {
      enlarge(false)
      frame.prepend(art)
    })
  }

  document.querySelectorAll('dialog').forEach(dialog => {
    dialog.querySelector('[data-close]').addEventListener('click',()=>dialog.close())
    dialog.addEventListener('click',event=>{
      const rect = dialog.getBoundingClientRect()
      if (event.target===dialog && (event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom)) dialog.close()
    })
  })
})()
