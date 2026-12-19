(() => {
  'use strict';
  const { services,team,formatPrice,duration,formatDay,days,slots,finish,choice,remember,saveAddress,dayButton } = Salon;
  const $ = selector => document.querySelector(selector);
  const app = $('.booking-page');
  const picker = $('.picker');
  const heading = $('.book-intro h1');
  const intro = $('.book-intro p');
  const dayRail = $('.days');
  const timeRail = $('.time-slots');
  const prev = $('.prev-days');
  const next = $('.next-days');
  const action = $('.book-demo');
  const edit = $('.edit-demo');
  const mobile = $('.mobile-selection');
  const mobileAction = $('.mobile-next');
  const note = $('.ticket-note');
  const live = $('#changes');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 53.125em)');
  const pageSize = 5;
  let state = 'choose';
  let returnTo = null;
  let photoRequest = 0;
  const groupStart = () => Math.floor(days.indexOf(choice.day) / pageSize) * pageSize;
  const available = () => slots(choice.day, choice.service, choice.barber);
  const selectedSlot = () => available().find(slot => slot.time === choice.time);
  const monthOf = day => formatDay(day,{month:'long',year:'numeric'});
  const monthShort = day => formatDay(day,{month:'short',year:'numeric'});
  const dateLong = day => formatDay(day,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  const labelOf = id => id === 'alle' ? 'Toni oder Malik' : team[id].name;
  const setText = (selector,text) => { $(selector).textContent = text; };

  function changeServicePhoto() {
    const image = $('[data-ticket-photo]');
    const target = 'assets/images/' + services[choice.service].image + '-820.webp';
    const ticket = ++photoRequest;
    if (image.getAttribute('src') === target) return;
    const fresh = new Image();
    fresh.src = target;
    fresh.decode().then(() => {
      if (ticket !== photoRequest) return;
      image.src = target;
      if (!reduce.matches) image.animate([{opacity:.5, transform:'scale(1.04)'},{opacity:1, transform:'scale(1)'}],
        {duration:270, easing:'ease-out'});
    }).catch(() => { /* Leave the previously decoded photograph in place. */ });
  }

  function renderCalendar() {
    const start = groupStart();
    const group = days.slice(start, start + pageSize);
    const first = group[0], last = group.at(-1);
    const label = monthOf(first) === monthOf(last) ? monthOf(first)
      : first.slice(0,4) === last.slice(0,4)
        ? formatDay(first,{month:'short'}) + ' – ' + formatDay(last,{month:'short',year:'numeric'})
        : monthShort(first) + ' – ' + monthShort(last);
    setText('[data-month]',label);
    prev.disabled = start === 0;
    next.disabled = start + pageSize >= days.length;
    if (dayRail.firstElementChild?.dataset.day !== first) {
      dayRail.replaceChildren(...group.map(day => dayButton(day, day === choice.day)));
    } else {
      for (const item of dayRail.children) item.setAttribute('aria-pressed', String(item.dataset.day === choice.day));
    }
  }
  function renderTimes() {
    setText('[data-weekday]',formatDay(choice.day));
    const buttons = available().map(({time}) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.timeSlot = time;
      button.textContent = time;
      button.setAttribute('aria-label',time + ' Uhr');
      button.setAttribute('aria-pressed',String(choice.time === time));
      return button;
    });
    timeRail.replaceChildren(...buttons);
  }
  function updateSummary() {
    const {service,barber,day,time} = choice;
    const existing = selectedSlot();
    const name = services[service].name;
    const who = labelOf(existing ? existing.person : barber);
    const hour = existing ? time + ' – ' + finish(time, service) + ' Uhr' : 'Uhrzeit offen';
    setText('[data-name]', name);
    setText('[data-price]', formatPrice(service));
    setText('[data-duration]',duration(service));
    setText('[data-who]', 'bei ' + who);
    setText('[data-date]',dateLong(day));
    setText('[data-time]',hour);
    action.disabled = !existing;
    if (state === 'choose') {
      note.textContent = existing ? 'Du kannst deine Auswahl noch ändern.' : 'Wähle eine Uhrzeit aus.';
      setText('[data-mobile-name]',name + ' · ' + formatPrice(service));
      setText('[data-mobile-info]',duration(service) + ' · ' +
        formatDay(day,{day:'2-digit',month:'2-digit'}) + (existing ? ' · ' + time : ''));
      mobileAction.textContent = existing ? 'Auswahl prüfen' : 'Uhrzeit wählen';
    }
    changeServicePhoto();
  }

  function repaint() {
    for (const input of picker.querySelectorAll('input[name=leistung]')) input.checked = input.value === choice.service;
    for (const input of picker.querySelectorAll('input[name=barbier]')) input.checked = input.value === choice.barber;
    renderCalendar();
    renderTimes();
    updateSummary();
  }

  function change(value) {
    const wasSelected = choice.time;
    remember({...value, time:''});
    repaint();
    if (!reduce.matches) timeRail.animate([{opacity:.52,transform:'translateY(.28rem)'},{opacity:1,transform:'none'}],
      {duration:220,easing:'ease-out'});
    live.textContent = services[choice.service].name + ', ' + formatPrice(choice.service) + ', ' +
      labelOf(choice.barber) + '. ' + dateLong(choice.day) + ', ' + available().length + ' freie Zeiten.' +
      (wasSelected ? ' Bitte wähle eine neue Uhrzeit.' : '');
  }
  function browse(offset) {
    const index = days.indexOf(choice.day) + offset * pageSize;
    if (!days[index]) return;
    const current = offset < 0 ? prev : next;
    const wasFocused = document.activeElement === current;
    change({day:days[index]});
    if (current.disabled && wasFocused) dayRail.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
  }

  // The review and local result have their own history entries. Editing takes
  // the visitor back to the selected slot without losing date or focus.
  function linkSummary() {
    const target = state === 'choose' && compact.matches ? '#zeitwahl' : '#zusammenfassung';
    $('.booking-link').setAttribute('href', target);
  }
  compact.addEventListener('change',linkSummary);
  function showStep(step, {navigate = false, focus = false} = {}) {
    if (step !== 'choose' && !selectedSlot()) step = 'choose';
    const previous = state;
    state = step;
    const choose = step === 'choose';
    const done = step === 'done';
    if (navigate) saveAddress(choose ? '' : done ? 'beispiel' : 'pruefen', true);
    app.dataset.step = step;
    picker.hidden = !choose;
    mobile.hidden = !choose;
    edit.hidden = choose;
    heading.textContent = choose ? 'Termin buchen' : done ? 'Demo abgeschlossen' : 'Termin prüfen';
    intro.textContent = choose ? 'Demo zum Ausprobieren. Es wird kein echter Termin gebucht.'
      : done ? 'Dein Beispieltermin steht. Im Laden wurde kein Termin reserviert.'
      : 'Prüfe deine Auswahl. Die Demo reserviert keinen echten Termin.';
    setText('#summary-title',done ? 'Dein Beispieltermin' : 'Dein Termin');
    action.textContent = choose ? 'Auswahl prüfen' : done ? 'Neu planen' : 'Demo abschließen';
    note.hidden = !choose;
    updateSummary();
    linkSummary();
    if (focus) {
      if (choose && returnTo && previous !== 'choose') {
        const target = returnTo.element?.isConnected && returnTo.element.getClientRects().length ?
          returnTo.element : timeRail.querySelector('[aria-pressed="true"]') || heading;
        window.scrollTo({top:returnTo.y,behavior:'instant'});
        target.focus({preventScroll:true});
        if (target.getBoundingClientRect().top < 0 || target.getBoundingClientRect().bottom > innerHeight) {
          target.scrollIntoView({block:'center',behavior:'instant'});
        }
      } else {
        window.scrollTo({top:0,behavior:'instant'});
        heading.focus({preventScroll:true});
      }
    }
  }
  function review() {
    if (!selectedSlot()) return;
    returnTo = {y:window.scrollY, element:timeRail.querySelector('[aria-pressed="true"]')};
    showStep('review',{navigate:true,focus:true});
  }
  function addressStep() {
    const name = new URLSearchParams(location.search).get('schritt');
    return name === 'beispiel' ? 'done' : name === 'pruefen' ? 'review' : 'choose';
  }

  picker.addEventListener('change', event => {
    const field = event.target;
    if (field.name === 'leistung') change({service:field.value});
    if (field.name === 'barbier') change({barber:field.value});
  });
  dayRail.addEventListener('click',event => {
    const day = event.target.closest('[data-day]')?.dataset.day;
    if (day && day !== choice.day) change({day});
  });
  prev.addEventListener('click', () => browse(-1));
  next.addEventListener('click', () => browse(1));
  timeRail.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    remember({time:button.dataset.timeSlot});
    for (const item of timeRail.children) item.setAttribute('aria-pressed', String(button === item));
    updateSummary();
    live.textContent = choice.time + ' Uhr bei ' + team[selectedSlot().person].name + ', ' +
      services[choice.service].name + ' für ' + formatPrice(choice.service) + '.';
  });
  action.addEventListener('click', () => {
    if (state === 'choose') return review();
    if (state === 'review') return showStep('done',{navigate:true,focus:true});
    returnTo = null;
    remember({day:days[0],service:'schnitt',barber:'alle',time:''},{write:false});
    repaint();
    showStep('choose',{navigate:true,focus:true});
  });
  mobileAction.addEventListener('click', () => {
    if (selectedSlot()) return review();
    timeRail.firstElementChild?.focus({preventScroll:true});
    $('.times').scrollIntoView({block:'center',behavior:reduce.matches?'instant':'smooth'});
  });
  edit.addEventListener('click',()=>showStep('choose',{navigate:true,focus:true}));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !event.defaultPrevented && state === 'review') {
      showStep('choose',{navigate:true,focus:true});
    }
  });
  window.addEventListener('popstate',() => {
    const params = new URLSearchParams(location.search);
    const target = {service:params.get('leistung'),barber:params.get('barbier'),day:params.get('tag'),time:params.get('zeit') || ''};
    if (addressStep() === state && Object.keys(target).every(key => target[key] === choice[key])) return;
    remember(target);
    repaint();
    showStep(addressStep(),{focus:true});
  });
  $('.book-grid').hidden = false;
  repaint();
  showStep(addressStep());
})();
