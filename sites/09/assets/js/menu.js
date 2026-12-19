(() => {
  const nav = document.querySelector('.menu')
  const toggle = nav.querySelector('.menu-toggle')
  const pages = nav.querySelector('.menu-pages')
  const mobile = matchMedia('(max-width:920px), (max-width:59em)')
  const opened = () => nav.classList.contains('is-open')
  function show(open, restore=false) {
    nav.classList.toggle('is-open',open)
    toggle.setAttribute('aria-expanded',String(open))
    toggle.setAttribute('aria-label',open ? 'Close menu' : 'Open menu')
    if (open) pages.querySelector('a').focus({preventScroll:true})
    else if (restore) toggle.focus({preventScroll:true})
  }
  toggle.addEventListener('click', () => show(!opened()))
  nav.addEventListener('click', event => { if(event.target.closest('a')) show(false) })
  document.addEventListener('keydown',event => {
    if(event.key === 'Escape' && opened()) show(false,true)
  })
  document.addEventListener('pointerdown',event => {
    if (opened() && !nav.contains(event.target)) show(false)
  })
  document.addEventListener('focusin',event => {
    if (opened() && !nav.contains(event.target)) show(false)
  })
  mobile.addEventListener('change',() => show(false))
  window.addEventListener('pageshow',() => show(false))
})()
