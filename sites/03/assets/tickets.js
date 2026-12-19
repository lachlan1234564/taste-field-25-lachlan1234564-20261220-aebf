(() => {
  'use strict';
  const { $, all, shows, prices, rows, seats, state, resumeLinks, reveal } = window.KinoNord;
  const params = new URLSearchParams(location.search);
  // Keep fare quantities and seat numbers on the browser side of the URL.
  const details = new URLSearchParams(location.hash.slice(1));
  const reviewPage = document.body.dataset.page === 'auswahl';
  const show = shows.find(item => item.id===params.get('vorstellung'));
  const euro = amount => `${amount}\u00a0€`;
  const empty = () => ({regular:0, reduced:0, places:[]});
  const draftKey = 'tickets-'+show?.id;
  const addUp = d => d.regular+d.reduced;
  const total = d => prices.regular*d.regular+prices.reduced*d.reduced;
  const hasData = d => !!(addUp(d) || d.places.length);
  const ready = d => d && addUp(d)>0 && addUp(d)===d.places.length;
  const base = 'tickets.html?vorstellung='+show?.id;
  const maximum = show ? seats.length-show.taken.length : 0;

  function valid(draft) {
    if (!draft || !show || !Number.isInteger(draft.regular) || !Number.isInteger(draft.reduced)) return false;
    if (draft.regular<0 || draft.reduced<0 || addUp(draft)>maximum) return false;
    const chosen=draft.places;
    if (!Array.isArray(chosen) || chosen.length>maximum || new Set(chosen).size!==chosen.length) return false;
    return chosen.every(place=>seats.includes(place) && !show.taken.includes(place));
  }
  function decode() {
    if (!show) return null;
    const fromLink = ['regulaer','ermaessigt','plaetze'].some(name=>details.has(name));
    if (!fromLink) {
      const saved=state.get(draftKey);
      return valid(saved) ? saved : empty();
    }
    const number = key => {
      const value=details.get(key);
      return /^\d{1,2}$/.test(value) && details.getAll(key).length===1 ? Number(value) : NaN;
    };
    if (details.getAll('plaetze').length!==1) return null;
    const result = { regular:number('regulaer'), reduced:number('ermaessigt'), places:details.get('plaetze') ? details.get('plaetze').split('.') : [] };
    return valid(result) ? result : null;
  }
  let selection = decode();
  function path(review=false) {
    const fragment = new URLSearchParams({
      regulaer:selection.regular, ermaessigt:selection.reduced, plaetze:selection.places.join('.')
    });
    return (review?'auswahl':'tickets')+'.html?vorstellung='+show.id+'#'+fragment;
  }
  function remember(review=false) {
    if (hasData(selection)) {
      state.set(draftKey,selection);
      state.set('active',{id:show.id,review});
    } else {
      state.remove(draftKey);
      if (state.get('active')?.id===show.id) state.remove('active');
    }
    resumeLinks();
  }
  function tellFilm() {
    const { day,film,time,finish,captions } = show;
    document.title = (reviewPage?'Deine Auswahl':'Tickets')+' für '+film.title+' · Kino Nord Bremen';
    const poster=$('[data-current-poster]');
    poster.src='assets/fotos/'+film.id+'-320.webp';
    for (const link of all('[data-film-url]')) link.href=film.id+'.html';
    $('[data-title]').textContent=film.title;
    $('[data-date]').textContent=`${day.name}, ${day.date} 2027`;
    $('[data-time]').textContent=`${time} bis ${finish} Uhr`;
    $('[data-cc]').hidden=!captions;
    $('[data-language]').hidden=captions;
  }
  function pricesAndSeats() {
    for (const key of Object.keys(prices)) {
      $(`[data-n="${key}"]`).textContent=selection[key];
      $(`[data-price="${key}"]`).textContent=euro(selection[key]*prices[key]);
      $(`[data-row="${key}"]`).hidden=reviewPage && selection[key]===0;
    }
    $('[data-chosen]').textContent=selection.places.join(', ') || 'Keine';
    $('[data-total]').textContent=euro(total(selection));
  }
  if (reviewPage) {
    if (params.has('geloescht')) $('[data-message]').textContent='Deine Auswahl wurde gelöscht.';
    if (!ready(selection)) {
      if (show) {
        $('[data-message]').textContent='Die Auswahl ist unvollständig. Prüfe die Anzahl der Tickets und die freien Plätze.';
        $('[data-recover]').href=selection?path():base;
        $('[data-recover]').textContent='Auswahl prüfen und ändern';
      } else if (params.has('vorstellung')) {
        $('[data-message]').textContent='Diese Vorstellung gibt es nicht. Bitte wähle einen Termin aus dem Programm.';
      }
      return;
    }
    selection.places.sort();
    $('#review').hidden=false;
    $('#no-selection').hidden=true;
    tellFilm();
    pricesAndSeats();
    remember(true);
    $('[data-edit]').href=path();
    const long=$('[data-seats-long]');
    for (const row of rows) {
      const numbers = selection.places.filter(place=>place[0]===row).map(place=>place.slice(1));
      if (!numbers.length) continue;
      const rowLabel = document.createElement('span');
      rowLabel.textContent=`Reihe ${row}, ${numbers.length===1?'Platz':'Plätze'} ${new Intl.ListFormat('de').format(numbers)}`;
      long.append(rowLabel);
    }
    const dialog=$('dialog');
    $('[data-remove]').addEventListener('click',()=>dialog.showModal());
    $('[data-keep]').addEventListener('click',()=>dialog.close());
    $('[data-confirm]').addEventListener('click',()=>{
      state.remove(draftKey);
      if (state.get('active')?.id===show.id) state.remove('active');
      location.replace('auswahl.html?geloescht=1');
    });
    return;
  }

  if (!show) {
    if (params.has('vorstellung')) {
      $('.error-text').textContent='Diese Vorstellung gibt es nicht. Bitte wähle einen Termin aus dem Programm.';
      $('.error-text').hidden=false;
    }
    return;
  }
  const invalidLink=!selection;
  if (!selection) selection=empty();
  $('#choose-show').hidden=true;
  $('#ticket-editor').hidden=false;
  tellFilm();
  const chosen = () => selection.places.length;
  const check=$('#check');
  const map=$('#seat-rows');
  const controls = new Map();
  let anchor = selection.places[0] || seats.find(id=>!show.taken.includes(id));
  const seatName = id => `Reihe ${id[0]}, Platz ${id.slice(1)}`;
  function makeSeats() {
    for (const row of rows) {
      const line = document.createElement('div');
      line.className='seat-row';
      const name = document.createElement('span');
      name.textContent=row;
      name.setAttribute('aria-hidden','true');
      line.append(name);
      for (const id of seats.filter(id=>id[0]===row)) {
        const taken = show.taken.includes(id);
        const seat = document.createElement('button');
        seat.type='button';
        seat.className='seat';
        seat.dataset.seat=id;
        seat.disabled=taken;
        seat.tabIndex=anchor===id ? 0 : -1;
        seat.setAttribute('aria-label',seatName(id)+(taken?', belegt':''));
        seat.title=seatName(id)+(taken?' · belegt':'');
        const label=document.createElement('span');
        label.textContent=taken?'':id.slice(1);
        seat.append(label);
        controls.set(id,seat);
        line.append(seat);
      }
      map.append(line);
    }
  }
  function updateTab(id) {
    if (!id || !controls.has(id) || controls.get(id).disabled) return;
    controls.get(anchor).tabIndex=-1;
    anchor=id;
    controls.get(id).tabIndex=0;
  }
  function stepSeat(event) {
    const id=event.target.closest('[data-seat]')?.dataset.seat;
    if (!id || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(event.key)) return;
    event.preventDefault();
    let r=rows.indexOf(id[0]), column=Number(id.slice(1));
    const go=event.key;
    if (go==='Home') column=0;
    if (go==='End') column=9;
    do {
      if (go==='ArrowRight' || go==='Home') column++;
      if (go==='ArrowLeft' || go==='End') column--;
      if (go==='ArrowUp') r--;
      if (go==='ArrowDown') r++;
      if (r<0 || r>=rows.length || column<1 || column>8) return;
    } while (show.taken.includes(rows[r]+column));
    const next=rows[r]+column;
    updateTab(next);
    controls.get(next).focus();
  }
  function hint() {
    const n=addUp(selection);
    const remaining=n-chosen();
    if (!n && !chosen()) return 'Wähle für jedes Ticket einen Platz.';
    if (!remaining) return n===1?'Ein Platz ist ausgewählt.':`${n} von ${n} Plätzen ausgewählt.`;
    if (remaining>0) return `Wähle noch ${remaining===1?'einen Platz':remaining+' Plätze'}.`;
    const missing = -remaining;
    return missing===1?'Füge ein Ticket hinzu oder wähle einen Platz ab.':`Füge ${missing} Tickets hinzu oder wähle ${missing} Plätze ab.`;
  }
  function update(change=false) {
    selection.places.sort();
    const n=addUp(selection);
    for (const key of Object.keys(prices)) {
      $(`[data-count="${key}"]`).textContent=selection[key];
    }
    for (const adjust of all('[data-adjust]')) {
      adjust.disabled=adjust.dataset.adjust==='-1' ? selection[adjust.dataset.kind]===0 : n>=maximum;
    }
    for (const [id,seat] of controls) {
      if (!seat.disabled) seat.setAttribute('aria-pressed',String(selection.places.includes(id)));
    }
    pricesAndSeats();
    $('[data-subtotal]').textContent=euro(total(selection));
    $('#seat-hint').textContent=hint();
    $('#changes').textContent=`${n} ${n===1?'Ticket':'Tickets'}, ${chosen()} ${chosen()===1?'Platz':'Plätze'}, gesamt ${total(selection)} Euro.`;
    check.disabled=!ready(selection);
    $('[data-requirements]').textContent=check.disabled?(!hasData(selection)?'Wähle Tickets und Sitzplätze.':hint()):'';
    if (change || hasData(selection)) remember();
    if (change) {
      try { history.replaceState(null,'',path()) } catch { /* file: URL restrictions */ }
      reveal($('[data-total]'),3);
    }
  }
  makeSeats();
  update();
  if (invalidLink) $('#seat-hint').textContent='Diese Auswahl ist nicht mehr gültig. Wähle freie Plätze und die passende Anzahl an Tickets.';
  for (const btn of all('[data-adjust]')) {
    btn.addEventListener('click',()=>{
      const key=btn.dataset.kind;
      const next={...selection,[key]:selection[key]+Number(btn.dataset.adjust)};
      if (!valid(next)) return;
      selection=next;
      update(true);
      if(btn.disabled) $(`[data-kind="${key}"]:not(:disabled)`)?.focus({preventScroll:true});
    });
  }
  map.addEventListener('keydown',stepSeat);
  map.addEventListener('click',event=>{
    const seat=event.target.closest('[data-seat]');
    if (!seat || seat.disabled) return;
    const id=seat.dataset.seat;
    updateTab(id);
    if (selection.places.includes(id)) selection.places=selection.places.filter(item=>item!==id);
    else selection.places.push(id);
    update(true);
  });
  check.addEventListener('click',()=>{
    if (!valid(selection) || !ready(selection)) return;
    remember(true);
    location.href=path(true);
  });
})();

