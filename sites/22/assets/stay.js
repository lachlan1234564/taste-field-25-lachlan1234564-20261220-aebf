// All rates are whole euros for one room at the stated occupancy.
(() => {
  'use strict'
  const $ = selector => document.querySelector(selector)
  const each = (selector,fn) => document.querySelectorAll(selector).forEach(fn)
  const roomSelect=$('#zimmerwahl'), guests=$('#gaeste')
  const arrival=$('#anreise'), departure=$('#abreise')
  const fixed=document.body.dataset.fixedRoom
  const options=new Map([...roomSelect.options].map(option=>[option.value,{
    id:option.value, name:option.dataset.name, rate:Number(option.dataset.rate),
    guests:Number(option.dataset.guests), image:option.dataset.image, alt:option.dataset.alt
  }]))
  const vienna = new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Vienna',year:'numeric',month:'2-digit',day:'2-digit'})
  const today = () => vienna.format(new Date())
  const DAY=86400000
  const toDay = iso => Date.parse(iso+'T00:00:00Z')/DAY
  const toISO = day => new Date(day*DAY).toISOString().slice(0,10)
  const valid = iso => /^\d{4}-\d\d-\d\d$/.test(iso) && Number.isInteger(toDay(iso)) && toISO(toDay(iso))===iso
  const monthText = (iso, opts) => new Date(toDay(iso)*DAY).toLocaleDateString('de-AT',{timeZone:'UTC',...opts})
  const shortDate = iso => iso.split('-').reverse().join('.')
  const money = n=>n.toLocaleString('de-AT')+' €'
  const nights = n=>n+(n===1?' Nacht':' Nächte')
  const count = r=>r.guests===1?'1 Person':'2 Personen'
  const storageKey = 'haus-ufer.stay:'+location.pathname.slice(0,location.pathname.lastIndexOf('/')+1)
  const params = new URLSearchParams(location.search)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const error = $('#datumsfehler')
  const saved = () => {
    try {return JSON.parse(sessionStorage.getItem(storageKey)) || {}} catch {return {}}
  }
  const state = {id:'garten', anreise:'', abreise:''}
  let lastDouble='garten', lastRoom, previousTotal='', showMissing=false, pictureRevision=0
  function init(fromHistory=false) {
    const tab=saved()
    const entry=history.state?.hausStay
    const returning=fromHistory || performance.getEntriesByType('navigation')[0]?.type==='back_forward'
    const restored=returning && options.has(tab.id) ? tab : options.has(entry?.id) ? entry : null
    const stored=restored || tab
    const queryRoom=params.get('zimmer')
    state.id=fixed || restored?.id || (options.has(queryRoom) ? queryRoom : options.has(tab.id) ? tab.id : 'garten')
    lastDouble=['garten','see'].includes(stored.lastDouble) ? stored.lastDouble : 'garten'
    const hasURLDates=!restored && (params.has('anreise')||params.has('abreise'))
    for (const input of [arrival,departure]) {
      const date=hasURLDates ? params.get(input.id) : stored[input.id]
      input.value=valid(date) ? date : ''
    }
    showMissing=false
    render()
  }
  function validSpan(a,b) { return valid(a) && valid(b) && a>=today() && b>a }
  function readDates() {
    const a=arrival.value, b=departure.value
    const min=today()
    arrival.min=min
    arrival.max='9999-12-30'
    departure.min=toISO(toDay(valid(a) && a>=min && a<=arrival.max ? a : min)+1)
    departure.max='9999-12-31'
    let warning='', invalidInput
    if(arrival.validity.badInput || (a && (!valid(a)||a>arrival.max))) {
      warning='Bitte geben Sie ein gültiges Anreisedatum ein.'
      invalidInput=arrival
    } else if (a && a<min) {
      warning='Wählen Sie für die Anreise heute oder einen späteren Tag.'
      invalidInput=arrival
    } else if (!a && (showMissing || b)) {
      warning='Bitte wählen Sie Ihre Anreise.'
      invalidInput=arrival
    } else if (departure.validity.badInput || (b && !valid(b))) {
      warning='Bitte geben Sie ein gültiges Abreisedatum ein.'
      invalidInput=departure
    } else if (a && b && b<=a) {
      warning='Die Abreise muss nach der Anreise liegen.'
      invalidInput=departure
    } else if (!b && showMissing) {
      warning='Bitte wählen Sie Ihre Abreise.'
      invalidInput=departure
    }
    error.hidden=!warning
    error.textContent=warning
    for(const input of [arrival,departure]){
      const display=input.closest('.field').querySelector('.date-display')
      const value=valid(input.value) ? shortDate(input.value) : 'Datum wählen'
      display.textContent=value
      display.classList.toggle('empty',!valid(input.value))
      input.setAttribute('aria-invalid',String(invalidInput===input))
    }
    state.anreise=valid(a) && a>=min && a<=arrival.max ? a : ''
    state.abreise=validSpan(a,b) ? b : ''
    return invalidInput
  }
  // Keep private text out of navigation and browser storage. All paths remain relative.
  const links=[...document.links].map(a=>({a, original:a.getAttribute('href')})).filter(({original})=>/^(?:index|anfrage|zimmer-(?:garten|see|dach)|bildnachweise)\.html/.test(original))
  function passStay(room) {
    const choice={...state,lastDouble}
    try {sessionStorage.setItem(storageKey,JSON.stringify(choice))} catch {}
    // A reload must not apply stale link parameters over more recent edits.
    // This also works for file URLs where changing the query may be disallowed.
    try {history.replaceState({hausStay:choice},'')} catch {}
    for (const {a,original} of links) {
      const [path,hash]=original.split('#')
      let file=path.split('?')[0]
      if (a.hasAttribute('data-detail')) {
        file='zimmer-'+room.id+'.html'
        const name=a.querySelector('span')
        if(name) name.textContent=a.classList.contains('back-link') ? 'Zum Zimmer '+room.name : room.name+' ansehen'
      }
      const query=new URLSearchParams()
      if(!file.startsWith('zimmer-')) query.set('zimmer',room.id)
      if(state.anreise) query.set('anreise',state.anreise)
      if(state.abreise) query.set('abreise',state.abreise)
      const base=file+(query.size?'?'+query:'')
      a.setAttribute('href',base+(hash?'#'+hash:''))
    }
  }

  async function updatePhoto(box,room,revision){
    const original=box.querySelector('img:not(.ts-paint)')
    if(!original || original.getAttribute('src').endsWith('/'+room.image+'.jpg')) return
    const button=box.closest('.room-art')?.querySelector('.zoom')
    const base='assets/bilder/'+room.image
    const img=new Image()
    img.sizes=original.sizes
    img.srcset=[480,960,1440].map(w=>base+'-'+w+'.webp '+w+'w').join(', ')+', '+base+'.jpg 1920w'
    img.src=base+'.jpg'
    box.setAttribute('aria-busy','true')
    try {
      await img.decode()
      if (revision!==pictureRevision) return
      original.srcset=img.srcset
      original.src=img.getAttribute('src')
      original.alt=room.alt
      if(button) button.dataset.galleryStart=room.image
      if(!reduced.matches) original.animate([{opacity:.48},{opacity:1}],{duration:330,easing:'ease-out'})
    } catch {
      if (revision!==pictureRevision) return
      const announcement=$('[data-announcement]')
      if(announcement) announcement.textContent='Das neue Bild ist nicht verfügbar. Das bisherige Foto bleibt sichtbar.'
    } finally {
      if(revision===pictureRevision) box.removeAttribute('aria-busy')
    }
  }
  function chooseRoom(room) {
    if(room.guests===2) lastDouble=room.id
    roomSelect.value=room.id
    guests.value=String(room.guests)
    each('input[name="zimmerauswahl"]',r=>{r.checked=r.value===room.id})
    if (lastRoom===room.id) return
    const note={
      garten:'Garten ist stufenlos erreichbar.',
      see:'Für zwei Personen gibt es auch das stufenlose Zimmer Garten.',
      dach:'Für eine Person gibt es das Zimmer Dach.'
    }
    $('[data-fit]').textContent=note[room.id]
    each('[data-room-title]',h=>{h.textContent='Zimmer '+room.name})
    each('[data-stay-info]',p=>{p.textContent=count(room)+' · Frühstück inklusive'})
    if(lastRoom) each('[data-announcement]',p=>{p.textContent=room.name+' für '+count(room)+' gewählt, '+money(room.rate)+' pro Nacht.'})
    const revision=++pictureRevision
    each('[data-photo]',box=>{
      box.removeAttribute('aria-busy')
      updatePhoto(box,room,revision)
    })
    lastRoom=room.id
  }
  function quotation() {
    const room=options.get(state.id)
    const n=state.abreise ? toDay(state.abreise)-toDay(state.anreise) : 0
    return {...state,room,n,total:room.rate*n}
  }
  function render() {
    const invalid=readDates()
    const {room,n,total}=quotation()
    chooseRoom(room)
    passStay(room)
    const display=$('[data-total]')
    const calculation=$('[data-calculation]')
    const detail=$('[data-total-note]')
    const hasDates=n>0
    calculation.textContent=hasDates ? 'Gesamtpreis' : 'Preis pro Nacht'
    display.textContent=money(hasDates ? total : room.rate)
    detail.textContent=hasDates ? nights(n)+' × '+money(room.rate)+(fixed?' · Frühstück inklusive':'') : fixed ? 'Für '+count(room)+' mit Frühstück' : 'Mit Reisedaten sehen Sie den Gesamtpreis.'
    each('[data-when]',p=>{
      p.textContent=hasDates ? shortDate(state.anreise)+' – '+shortDate(state.abreise) : state.anreise ? 'Anreise am '+shortDate(state.anreise) : 'Anreise und Abreise noch offen'
    })
    const key=display.textContent+calculation.textContent
    if(previousTotal && key!==previousTotal && !reduced.matches) display.animate(
      [{opacity:.45,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],
      {duration:260,easing:'ease-out'}
    )
    previousTotal=key
    return invalid
  }

  for(const el of [roomSelect,guests,...document.querySelectorAll('input[name="zimmerauswahl"]')]) {
    el.addEventListener('change',()=>{
      state.id=fixed || (el===guests ? (guests.value==='1'?'dach':lastDouble) : el.value)
      render()
    })
  }
  for(const input of [arrival,departure]) {
    input.addEventListener('input',render)
    input.addEventListener('change',render)
    input.addEventListener('keydown',e=>{
      if(e.key==='Enter') {
        e.preventDefault()
        input.closest('.field').querySelector('[data-picker]').click()
      }
    })
  }
  init()
  addEventListener('pageshow', e=>{if(e.persisted) init(true)})
  document.addEventListener('visibilitychange',()=>{if(!document.hidden && !$('#kalender').open)render()})
  function requireDates(){
    showMissing=true
    const invalid=render()
    if(!invalid)return true
    invalid.focus({preventScroll:true})
    invalid.closest('.field').scrollIntoView({behavior:'instant',block:'center'})
    return false
  }
  each('[data-continue]',link=>link.addEventListener('click',e=>{
    if ((arrival.value||departure.value||arrival.validity.badInput||departure.validity.badInput) && !requireDates()) e.preventDefault()
  }))

  // Additional behavior lives on its own page or in the calendar dialog.
  window.HausStay={
    quote:quotation, today, valid, shortDate, toDay, toISO, monthText, money, nights, count, requireDates,
    validSpan, apply(a,b){
      arrival.value=a
      departure.value=b
      showMissing=false
      render()
    }
  }
})()
