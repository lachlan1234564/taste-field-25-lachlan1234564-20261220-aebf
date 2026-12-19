(() => {
  'use strict';
  const {rooms,questions,date,paintRoom} = window.Ufer;
  const one = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const get = id => document.getElementById(id);
  const after = get('abreise');
  const before = get('anreise');
  const selection = get('zimmerwahl');
  const draft = get('entwurf');
  const fixed = document.body.dataset.fixedRoom;
  const key = 'haus-ufer:v1:' + location.pathname.replace(/[^/]*$/,'');
  const prices = new Intl.NumberFormat('de-AT', {maximumFractionDigits:0});
  const euros = value => prices.format(value) + ' €';
  const persons = room => room.guests === 1 ? '1 Person' : '2 Personen';
  const nights = n => n === 1 ? '1 Nacht' : n + ' Nächte';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const read = text => date?.read(text) ?? null;
  const radios = all('[name="zimmer-option"]');
  const want = all('input[name="frage"]');
  const extras = all('[data-add-question]');
  const routeLinks = all('a[href]').map(link => [link,link.getAttribute('href')]).filter(([,href]) => !href.startsWith('#'));
  const touched = new Set();
  const access = get('planung');
  const visited = new URLSearchParams(location.search);
  const listHeading = one('[data-rates-intro]');
  const priceRows = all('[data-rate]');
  let stay, lastRoom, range, storedState;

  function storage() {
    try { return JSON.parse(sessionStorage.getItem(key)) || {}; } catch { return {}; }
  }
  function store() {
    // Store only stay details for this tab. No names, messages or analytics.
    const snapshot = JSON.stringify(stay);
    if (storedState === snapshot) return;
    storedState = snapshot;
    try { sessionStorage.setItem(key,snapshot); } catch { /* relative links also carry the plan */ }
    // Reloading an edited page keeps the current choice, even with older incoming parameters.
    try {
      const page = new URL(location.href);
      if (page.protocol !== 'file:' && ['zimmer','anreise','abreise','fragen'].some(k => page.searchParams.has(k))) {
        for (const [k,value] of Object.entries(stay)) {
          if (value && !(fixed && k === 'zimmer')) page.searchParams.set(k,value);
          else page.searchParams.delete(k);
        }
      }
      history.replaceState({ufer:stay},'',page.href);
    } catch { /* Some file viewers do not support history updates. */ }
  }
  function restore(fromHistory = false) {
    touched.clear();
    const type = performance.getEntriesByType('navigation')[0]?.type;
    const reload = type === 'reload' && !fromHistory;
    const back = fromHistory || type === 'back_forward';
    const saved = storage();
    const stored = (reload ? history.state?.ufer : null) || (back && !saved.zimmer ? history.state?.ufer : null) || saved;
    const explicit = !(back && stored.zimmer) && !(reload && history.state?.ufer) && ['zimmer','anreise','abreise','fragen'].some(k=>visited.has(k));
    const load = name => explicit ? visited.get(name) : stored[name];
    const selected = load('zimmer');
    const presets = String(load('fragen') || '').split(',');
    stay = {
      zimmer: fixed || (Object.hasOwn(rooms,selected) ? selected : 'garten'),
      anreise: load('anreise') || '',
      abreise: load('abreise') || '',
      fragen: Object.keys(questions).filter(name => presets.includes(name)).join(','),
    };
    for (const input of [before,after]) {
      if (!input) continue;
      const value = read(stay[input.id]);
      stay[input.id] = value === null ? '' : date.iso(value);
      input.value = value === null ? '' : date.format(value);
      if (input.value) touched.add(input.id);
    }
    refresh();
  }

  function keepLinks() {
    const params = new URLSearchParams();
    if (stay.zimmer !== 'garten' || stay.anreise || stay.abreise || stay.fragen || fixed) params.set('zimmer',stay.zimmer);
    for (const field of ['anreise','abreise','fragen']) if (stay[field]) params.set(field,stay[field]);
    for (const [link,href] of routeLinks) {
      if (!/^[a-z]+\.html(?:#.*)?$/.test(href)) continue;
      let [file,hash] = href.split('#');
      const details = link.hasAttribute('data-detail');
      const to = details ? stay.zimmer : link.dataset.roomLink;
      const q = new URLSearchParams(params);
      if (to || rooms[file.slice(0,-5)]) {
        file = to ? to + '.html' : file;
        q.delete('zimmer');
      }
      if (link.hasAttribute('data-stay-link')) q.set('zimmer',stay.zimmer);
      if (access && file === 'anfrage.html') {
        link.setAttribute('href',draft.hidden ? '#planung' : '#entwurf');
      } else {
        link.setAttribute('href',file + (q.size ? '?' + q : '') + (hash ? '#' + hash : ''));
      }
    }
  }

  function changeRoom() {
    const id = stay.zimmer;
    const room = rooms[id];
    if (selection) selection.value = id;
    for (const radio of radios) radio.checked = radio.value === id;
    if (lastRoom === id) return;
    lastRoom = id;
    paintRoom(id);
    const detailLabel = one('[data-detail-label]');
    if (detailLabel) detailLabel.textContent = room.name + ' ansehen';
    for (const name of all('[data-room-name]')) name.textContent = 'Zimmer ' + room.name;
    for (const note of all('[data-stay-facts]')) note.textContent = persons(room);
    for (const info of all('[data-step-free]')) info.hidden = id !== 'garten';
  }
  function changeQuestions() {
    const list = stay.fragen.split(',');
    for (const checkbox of want) checkbox.checked = list.includes(checkbox.value);
    for (const button of extras) {
      button.dataset.title ||= button.textContent;
      const included = list.includes(button.dataset.addQuestion);
      button.setAttribute('aria-pressed', String(included));
      button.textContent = included ? 'Frage aus dem Entwurf entfernen' : button.dataset.title;
      button.setAttribute('aria-label', included
        ? button.textContent + ' (' + questions[button.dataset.addQuestion][0] + ')'
        : button.dataset.title + ' im Anfrageentwurf');
    }
  }
  function toggleQuestion(id,on) {
    const list = new Set(stay.fragen.split(','));
    if (on) list.add(id);
    else list.delete(id);
    stay.fragen = Object.keys(questions).filter(name => list.has(name)).join(',');
    changeQuestions();
    keepLinks();
    store();
  }

  function errorFor(input,error) {
    const msg = get(input.id + '-fehler');
    if (!error || !touched.has(input.id)) {
      msg.hidden = true;
      msg.textContent = '';
      input.removeAttribute('aria-invalid');
    } else {
      msg.textContent = error;
      msg.hidden = false;
      input.setAttribute('aria-invalid','true');
    }
  }
  function parseRange() {
    const from = read(before.value);
    const until = read(after.value);
    const now = date.today();
    const errors = {};
    const invalid = 'Bitte geben Sie ein gültiges Datum im Format TT.MM.JJJJ ein.';
    if (from === null) errors.anreise = before.value.trim() ? invalid : 'Bitte wählen Sie die Anreise.';
    else if (from < now) errors.anreise = 'Die Anreise darf nicht in der Vergangenheit liegen.';
    else if (date.iso(from) === '9999-12-31') errors.anreise = 'Bitte wählen Sie eine frühere Anreise.';
    if (until === null) errors.abreise = after.value.trim() ? invalid : 'Bitte wählen Sie die Abreise.';
    else if (from !== null && until <= from) errors.abreise = 'Die Abreise muss nach der Anreise liegen.';
    else if (until <= now) errors.abreise = 'Bitte wählen Sie eine Abreise nach dem heutigen Tag.';
    errorFor(before,errors.anreise);
    errorFor(after,errors.abreise);
    stay.anreise = from !== null ? date.iso(from) : '';
    stay.abreise = until !== null ? date.iso(until) : '';
    const valid = Object.keys(errors).length === 0;
    return {from,until,errors,valid,count:valid ? until - from : 0};
  }

  function calculate() {
    if (!before) return;
    range = parseRange();
    const {count,valid,from,until} = range;
    const room = rooms[stay.zimmer];
    const result = one('.cost');
    const price = one('[data-price]');
    const label = one('[data-price-label]');
    const calc = one('[data-calculation]');
    const total = euros(room.price * (valid ? count : 1));
    const old = price.textContent;
    result.toggleAttribute('data-total',valid);
    const title = valid ? 'Gesamtpreis für ' + nights(count) : 'Preis pro Nacht';
    const line = valid
      ? `${nights(count)} × ${euros(room.price)} · ${persons(room)} · Frühstück inklusive`
      : `${room.name} für ${persons(room)}, Frühstück inklusive.`;
    if (label.textContent !== title) label.textContent = title;
    if (price.textContent !== total) price.textContent = total;
    if (calc.textContent !== line) calc.textContent = line;
    if (old !== total && !reduced.matches) {
      price.getAnimations().forEach(a => a.cancel());
      price.animate([{opacity:.4,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:240,easing:'ease-out'});
    }
    if (listHeading) {
      const intro = valid
        ? `${date.format(from)} bis ${date.format(until)} · ${nights(count)} mit Frühstück`
        : 'Pro Zimmer und Nacht, inklusive Frühstück.';
      if (listHeading.textContent !== intro) listHeading.textContent = intro;
      one('.room-rates').classList.toggle('has-dates',valid);
      for (const row of priceRows) {
        const amount = euros(rooms[row.dataset.rate].price * (valid ? count : 1));
        if (row.textContent !== amount) row.textContent = amount;
        row.nextElementSibling.hidden = !valid;
      }
    }
    if (one('[data-when]')) {
      one('[data-when]').textContent = valid ? date.format(from) + ' bis ' + date.format(until) : 'Reisezeit offen';
      one('[data-final-price]').textContent = valid ? `${nights(count)} für insgesamt ${total}` : total + ' pro Nacht';
      for (const link of all('[data-change-dates]')) link.textContent = valid ? 'Reisezeit ändern' : 'Reisezeit wählen';
    }
  }
  function refresh() {
    changeRoom();
    changeQuestions();
    calculate();
    keepLinks();
    store();
  }

  for (const input of [...radios, selection].filter(Boolean)) {
    input.addEventListener('change', e => {
      if (!Object.hasOwn(rooms,e.target.value)) return;
      stay.zimmer = e.target.value;
      refresh();
    });
  }
  for (const box of want) box.addEventListener('change', () => toggleQuestion(box.value, box.checked));
  for (const button of extras) button.addEventListener('click', () => {
    toggleQuestion(button.dataset.addQuestion, button.getAttribute('aria-pressed') !== 'true');
  });
  for (const input of [before,after].filter(Boolean)) {
    input.addEventListener('input', () => {
      if (input.value.length < 10) touched.delete(input.id);
      else touched.add(input.id);
      calculate();
      keepLinks();
      store();
    });
    const finish = () => {
      const n = read(input.value);
      if (n !== null) input.value = date.format(n);
      if (input.value || touched.has(input.id)) touched.add(input.id);
      calculate();
      keepLinks();
      store();
    };
    input.addEventListener('change',finish);
    input.addEventListener('blur', finish);
    input.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      touched.add(input.id);
      finish();
      if (range.errors[input.id]) return;
      if (input === before) after.focus();
      else if (access) get('nachricht').focus();
      else one('.detail-task [data-stay-link],.records [data-stay-link]')?.focus();
    });
  }

  function confirmDates() {
    touched.add('anreise');
    touched.add('abreise');
    calculate();
    if (range.valid) return true;
    const field = range.errors.anreise ? before : after;
    field.focus({preventScroll:true});
    field.scrollIntoView({block:'center'});
    return false;
  }
  // A fresh visitor can plan on the enquiry page. When editing dates here, fix
  // an incomplete or invalid pair in place before leaving the current page.
  for (const link of all('.records [data-stay-link],.detail-task [data-stay-link],.piece-8 [data-stay-link]')) {
    link.addEventListener('click', event => {
      if ((before.value || after.value) && !confirmDates()) event.preventDefault();
    });
  }

  function textForStay() {
    const room = rooms[stay.zimmer];
    const singular = room.guests === 1;
    const guests = singular ? 'eine Person' : 'zwei Personen';
    const asking = singular ? 'mir' : 'uns';
    const stepFree = stay.zimmer === 'garten' ? 'stufenlos erreichbare ' : '';
    const query = stay.fragen.split(',').filter(Boolean).map(id => {
      const [,one,two] = questions[id];
      return singular ? one : two || one;
    });
    const roomRequest = `ist das ${stepFree}Zimmer ${room.name} vom ${date.formal(range.from)} bis zum ${date.formal(range.until)} für ${guests} frei?`;
    const check = `Könnten Sie ${asking} den Gesamtpreis von ${euros(range.count * room.price)} für ${nights(range.count)} inklusive Frühstück bestätigen?`;
    const name = get('name').value.trim();
    return [
      'Liebes Team vom Haus Ufer in Gmunden,',
      roomRequest + ' ' + check,
      query.join('\n'),
      get('nachricht').value.trim(),
      'Freundliche Grüße' + (name ? '\n' + name : ''),
    ].filter(Boolean).join('\n\n');
  }

  if (access) {
    const text = get('anfragetext');
    const status = one('.copy-status');
    const build = get('erstellen');
    const heading = get('draft-heading');
    build.addEventListener('click', () => {
      if (!confirmDates()) return;
      text.value = textForStay();
      status.textContent = '';
      access.hidden = true;
      draft.hidden = false;
      keepLinks();
      heading.focus({preventScroll:true});
      one('.request-grid').scrollIntoView({block:'start'});
      text.style.height = 'auto';
      text.style.height = text.scrollHeight + 3 + 'px';
    });
    get('bearbeiten').addEventListener('click', () => {
      draft.hidden = true;
      access.hidden = false;
      keepLinks();
      selection.focus({preventScroll:true});
      one('.request-grid').scrollIntoView({block:'start'});
    });
    get('kopieren').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(text.value);
        status.textContent = 'Der Text wurde kopiert.';
      } catch {
        text.focus();
        text.select();
        text.setSelectionRange(0,text.value.length);
        status.textContent = 'Der Text ist markiert. Wählen Sie „Kopieren“ auf Ihrem Gerät.';
      }
    });
  }
  restore();
  window.addEventListener('pageshow', e => {
    if (e.persisted) {
      if (draft && !draft.hidden) {
        draft.hidden = true;
        access.hidden = false;
      }
      restore(true);
    }
  });
})();
