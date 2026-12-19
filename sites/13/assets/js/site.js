(() => {
  const { services, team, daysAfter, slots, formatDay } = Salon;
  const days = daysAfter();
  const storageKey = 'seitensprung:auswahl:' + new URL('.', location.href).pathname;
  const getMemory = () => {
    try { return JSON.parse(sessionStorage.getItem(storageKey) || '{}') || {}; }
    catch { return {}; }
  };
  const inList = (collection, value) => Object.hasOwn(collection, value);
  const userKeys = {service:'leistung', barber:'barbier', day:'tag', time:'zeit'};
  function clean(input) {
    const service = inList(services, input.service) ? input.service : 'schnitt';
    const barber = inList(team, input.barber) ? input.barber : 'alle';
    const day = days.includes(input.day) ? input.day : days[0];
    const time = day === input.day && slots(day,service,barber).some(x => x.time === input.time) ? input.time : '';
    return {service, barber, day, time};
  }
  const fromAddress = () => {
    const query = new URLSearchParams(location.search);
    const preset = getMemory();
    if (['leistung','barbier','tag'].some(key => query.has(key))) preset.time = '';
    for (const [key,param] of Object.entries(userKeys)) {
      if (query.has(param)) preset[key] = query.get(param);
    }
    return clean(preset);
  };
  const queryFor = choice => {
    const params = new URLSearchParams();
    for (const [key,param] of Object.entries(userKeys)) {
      if (choice[key]) params.set(param, choice[key]);
    }
    return params.toString();
  };
  const choice = fromAddress();
  const onBookingPage = document.body.classList.contains('page-termin');
  function linkChoices() {
    for (const link of document.querySelectorAll('a[data-book]')) {
      const target = { ...choice };
      if (link.dataset.service) target.service = link.dataset.service;
      if (link.dataset.person) target.barber = link.dataset.person;
      if (target.service !== choice.service || target.barber !== choice.barber) target.time = '';
      link.href = 'termin.html?' + queryFor(target);
    }
  }
  // Booking steps belong to the query. Fragments stay available to the
  // "Nach oben" link and other navigation inside the current page.
  function saveAddress(view, push = false) {
    if (!onBookingPage) return;
    const query = new URLSearchParams(queryFor(choice));
    const current = view ?? new URLSearchParams(location.search).get('schritt');
    if (choice.time && ['pruefen','beispiel'].includes(current)) query.set('schritt',current);
    const url = '?' + query + (push ? '' : location.hash);
    try { history[push ? 'pushState' : 'replaceState'](null,'',url); }
    catch { /* Some file viewers only support in-memory selection. */ }
  }
  function remember(update = {}, {write = true} = {}) {
    Object.assign(choice,clean({ ...choice, ...update }));
    try { sessionStorage.setItem(storageKey,JSON.stringify(choice)); } catch { /* Links also carry the selection. */ }
    if (write) saveAddress();
    linkChoices();
  }
  function dayButton(day, selected) {
    const button = document.createElement('button');
    const weekday = document.createElement('span');
    const number = document.createElement('strong');
    button.type = 'button';
    button.className = 'day';
    button.dataset.day = day;
    button.setAttribute('aria-label', formatDay(day, {weekday:'long', year:'numeric', day:'numeric', month:'long'}));
    button.setAttribute('aria-pressed', String(selected));
    weekday.textContent = formatDay(day,{weekday:'short'}).replace('.','');
    number.textContent = formatDay(day,{day:'2-digit',month:'2-digit'});
    button.append(weekday,number);
    return button;
  }
  Object.assign(Salon, {days, choice, remember, saveAddress, dayButton});
  if (onBookingPage) remember();
  else linkChoices();
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    if (onBookingPage) remember();
    else {
      Object.assign(choice,clean(getMemory()));
      linkChoices();
      window.dispatchEvent(new Event('shop:restore'));
    }
  });
})();
