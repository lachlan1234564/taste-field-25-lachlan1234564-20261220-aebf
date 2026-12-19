// No form action, network request or contact-data storage. The only output is editable text.
(() => {
  'use strict'
  const {quote,requireDates,shortDate,money,nights}=window.HausStay
  const byId=id=>document.getElementById(id)
  const name=byId('gastname'), email=byId('email'), message=byId('wunsch')
  const make=byId('entwurf-erstellen'), result=byId('entwurf')
  const text=byId('anfragetext'), status=byId('kopierstatus')
  const edit=byId('bearbeiten'), copy=byId('kopieren')
  const errors=byId('emailfehler')
  const previous=byId('vorheriger-entwurf')
  const heading=document.querySelector('.request > h1')
  const lead=document.querySelector('.request > .lead')
  const initial={heading:heading.textContent,lead:lead.textContent}
  const summary=result.querySelector('p')
  const groups=[document.querySelector('.stay-fields'),document.querySelector('.draft-fields')]
  let previousSource=''
  function compose(){
    const {room,anreise,abreise,n,total}=quote()
    const party=room.guests===2?'zwei Personen':'eine Person'
    return [
      'Liebes Team vom Haus Ufer,',
      'ist das Zimmer '+room.name+' vom '+shortDate(anreise)+' bis zum '+shortDate(abreise)+' für '+party+' frei?',
      n===1 ? 'Können Sie den Preis von '+money(total)+' für 1 Nacht mit Frühstück bestätigen?' :
        'Für '+nights(n)+' zu je '+money(room.rate)+' komme ich auf '+money(total)+' inklusive Frühstück. Können Sie mir den Gesamtpreis bitte bestätigen?',
      message.value.trim(),
      'Freundliche Grüße'+(name.value.trim()?'\n'+name.value.trim():'')+(email.value.trim()?'\n'+email.value.trim():'')
    ].filter(Boolean).join('\n\n')
  }
  function mode(prepared){
    groups.forEach(group=>{group.hidden=prepared})
    result.hidden=!prepared
    heading.textContent=prepared?'Ihr Entwurf':initial.heading
    lead.textContent=prepared?summary.textContent:initial.lead
    document.querySelector('.request').classList.toggle('prepared',prepared)
    status.textContent=''
    heading.tabIndex=-1
    heading.focus({preventScroll:true})
    heading.scrollIntoView({behavior:'instant',block:'start'})
  }

  make.addEventListener('click',()=>{
    if(!requireDates())return
    if(!email.validity.valid){
      errors.textContent='Bitte prüfen Sie die E-Mail-Adresse oder lassen Sie das Feld leer.'
      errors.hidden=false
      email.setAttribute('aria-invalid','true')
      email.focus()
      return
    }
    const source=compose()
    // Leave an edited draft available if a changed date or room requires a fresh quote.
    if (source!==previousSource && previousSource && text.value.trim() && text.value!==previousSource) {
      previous.querySelector('pre').textContent=text.value
      previous.open=false
      previous.hidden=false
    }
    if (source!==previousSource || !text.value.trim()) text.value=source
    previousSource=source
    copy.disabled=!text.value.trim()
    mode(true)
  })
  email.addEventListener('input',()=>{
    email.removeAttribute('aria-invalid')
    errors.hidden=true
  })
  edit.addEventListener('click',()=>mode(false))
  text.addEventListener('input',()=>{
    copy.disabled=!text.value.trim()
    status.textContent=''
  })
  copy.addEventListener('click', async()=>{
    try {
      await navigator.clipboard.writeText(text.value)
      status.textContent='Der Text wurde in die Zwischenablage kopiert.'
    } catch {
      text.focus()
      text.select()
      text.setSelectionRange(0,text.value.length)
      status.textContent='Der Text ist markiert. Wählen Sie „Kopieren“ auf Ihrem Gerät.'
    }
  })
  // A restored page may have a newer room/date choice than its old text.
  addEventListener('pageshow',e=>{
    if(e.persisted && !result.hidden && compose()!==previousSource) mode(false)
  })
})()
