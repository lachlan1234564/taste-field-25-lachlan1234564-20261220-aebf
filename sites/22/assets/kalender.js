/* A range picker with a separate working copy. Escape never commits a partial range. */
(() => {
  'use strict'
  const {quote,today,valid,toDay,toISO,shortDate,monthText,money,nights,apply,validSpan}=window.HausStay
  const dialog=document.getElementById('kalender')
  const grid=dialog.querySelector('.days')
  const controls=[...dialog.querySelectorAll('[data-mode]')]
  const heading=dialog.querySelector('[data-month-label]')
  const note=dialog.querySelector('.calendar-note')
  const confirm=dialog.querySelector('[data-apply-dates]')
  const back=dialog.querySelector('[data-month="-1"]')
  const next=dialog.querySelector('[data-month="1"]')
  const shiftMonth=(iso,n)=>{
    const d=new Date(iso+'T00:00:00Z')
    const day=d.getUTCDate()
    d.setUTCDate(1)
    d.setUTCMonth(d.getUTCMonth()+n)
    const year=d.getUTCFullYear()
    if(year>9999) return '9999-12-31'
    const last=new Date(Date.UTC(year,d.getUTCMonth()+1,0)).getUTCDate()
    d.setUTCDate(Math.min(day,last))
    return d.toISOString().slice(0,10)
  }
  const firstDay=iso=>iso.substring(0,8)+'01'
  const plusDay=(iso,delta)=>toISO(Math.min(toDay('9999-12-31'),toDay(iso)+delta))
  const weekday=iso=>(toDay(iso)+3)%7
  let draft={}, mode='', shown='', active='', origin
  const minimum=()=>mode==='abreise' && draft.anreise ? plusDay(draft.anreise,1) : today()
  const maximum=()=>mode==='anreise'?'9999-12-30':'9999-12-31'
  function focusDate(iso) {
    active=iso<minimum() ? minimum() : iso>maximum() ? maximum() : iso
    shown=firstDay(active)
  }
  function pickMode(id) {
    mode=id==='abreise' && draft.anreise ? 'abreise' : 'anreise'
    focusDate(draft[mode] || minimum())
  }
  function focusActiveDay() {
    const day=grid.querySelector('[tabindex="0"]')
    if(!day)return
    day.focus({preventScroll:true})
    // Keep keyboard navigation in sight without moving the page behind the dialog.
    const frame=dialog.getBoundingClientRect()
    const bounds=day.getBoundingClientRect()
    const top=Math.max(frame.top,heading.parentElement.getBoundingClientRect().bottom)
    if(bounds.top<top) dialog.scrollTop-=top-bounds.top+4
    else if(bounds.bottom>frame.bottom) dialog.scrollTop+=bounds.bottom-frame.bottom+4
  }

  function draw(focus=false){
    const {anreise:a,abreise:b}=draft
    const complete=validSpan(a,b)
    const min=minimum(), max=maximum()
    for(const item of controls) {
      const date=draft[item.dataset.mode]
      item.querySelector('strong').textContent=date ? shortDate(date) : 'Datum wählen'
      item.setAttribute('aria-pressed',String(mode===item.dataset.mode))
      item.disabled=item.dataset.mode==='abreise' && !a
    }
    heading.textContent=monthText(shown,{month:'long',year:'numeric'})
    back.disabled=shown<=firstDay(min)
    next.disabled=shown>=firstDay(max)
    confirm.disabled=!complete
    const n=complete ? toDay(b)-toDay(a) : 0
    note.textContent=complete ? nights(n)+' · '+money(quote().room.rate*n)+' gesamt' : mode==='anreise' ? 'Wählen Sie Ihre Anreise.' : 'Wählen Sie jetzt Ihre Abreise.'
    const last=shown==='9999-12-01' ? 31 : toDay(shiftMonth(shown,1))-toDay(shown)
    const days=[]
    for(let i=0;i<last;i++){
      const date=plusDay(shown,i)
      const day=document.createElement('button')
      day.type='button'
      day.dataset.day=date
      day.textContent=i+1
      day.disabled=date<min || date>max
      day.tabIndex=date===active?0:-1
      const selected=date===a || date===b
      day.setAttribute('aria-pressed',String(selected))
      const suffix=date===a?', Anreise':date===b?', Abreise':''
      day.setAttribute('aria-label',monthText(date,{weekday:'long',day:'numeric',month:'long',year:'numeric'})+suffix)
      if(date===today())day.setAttribute('aria-current','date')
      if(i===0)day.style.gridColumn=weekday(date)+1
      if(complete && date>a && date<b)day.className='between'
      if(date===a)day.classList.add('start')
      if(date===b)day.classList.add('end')
      days.push(day)
    }
    grid.replaceChildren(...days)
    if(focus) focusActiveDay()
  }
  function select(date){
    if(mode==='anreise') {
      draft.anreise=date
      if(date>=draft.abreise) draft.abreise=''
      mode='abreise'
      focusDate(plusDay(date,1))
    } else {
      draft.abreise=date
      focusDate(date)
    }
    draw(true)
  }
  function month(delta, focus=false) {
    focusDate(shiftMonth(active,delta))
    draw(focus)
  }
  function open(button) {
    if(dialog.open)return
    const stay=quote()
    draft={
      anreise:valid(stay.anreise)&&stay.anreise>=today()?stay.anreise:'',
      abreise:validSpan(stay.anreise,stay.abreise)?stay.abreise:''
    }
    origin=button
    pickMode(button.dataset.picker)
    draw()
    dialog.showModal()
    dialog.scrollTop=0
    focusActiveDay()
  }
  document.querySelectorAll('[data-picker]').forEach(b=>b.addEventListener('click',()=>open(b)))
  controls.forEach(b=>b.addEventListener('click',()=>{pickMode(b.dataset.mode);draw(true)}))
  back.addEventListener('click',()=>month(-1))
  next.addEventListener('click',()=>month(1))
  grid.addEventListener('click',event=>{
    const button=event.target.closest('[data-day]')
    if(button && !button.disabled)select(button.dataset.day)
  })
  grid.addEventListener('keydown',event=>{
    const date=event.target.dataset.day
    if(!date || event.altKey || event.metaKey || event.ctrlKey) return
    const key=event.key
    const move={ArrowRight:1,ArrowLeft:-1,ArrowUp:-7,ArrowDown:7,Home:-weekday(date),End:6-weekday(date)}
    if(Object.hasOwn(move,key)){
      event.preventDefault()
      focusDate(plusDay(date,move[key]))
      draw(true)
    } else if(key==='PageUp' || key==='PageDown') {
      event.preventDefault()
      month((key==='PageUp'?-1:1)*(event.shiftKey?12:1),true)
    }
  })
  confirm.addEventListener('click',()=>{
    if(validSpan(draft.anreise,draft.abreise)) {
      apply(draft.anreise,draft.abreise)
      dialog.close()
    }
  })
  dialog.querySelector('[data-clear-dates]').addEventListener('click',()=>{
    apply('','')
    dialog.close()
  })
  dialog.querySelector('[data-close]').addEventListener('click',()=>dialog.close())
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()})
  dialog.addEventListener('close',()=>origin?.focus({preventScroll:true}))
})()
