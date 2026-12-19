'use strict';

(() => {
  const find = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const { rooms, photos } = JSON.parse(find('#house-data').textContent);
  const page = document.body.dataset.page;
  const query = new URLSearchParams(location.search);
  const detail = Object.hasOwn(rooms, page);
  const photoIds = Object.keys(photos);
  const dateInputs = [find('#anreise'), find('#abreise')];
  const currency = amount => amount.toLocaleString('de-DE') + '\u00a0€';
  const lengthLabel = n => n === 1 ? '1 Nacht' : `${n} Nächte`;
  const occupancy = room => room.guests === 1 ? '1 Person' : '2 Personen';
  const forWhom = room => room.guests === 1 ? 'für eine Person' : 'für zwei Personen';
  const todayVienna = () => {
    const parts = new Intl.DateTimeFormat('de-AT', {
      day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Europe/Vienna'
    }).formatToParts(new Date());
    return ['year', 'month', 'day'].map(type => parts.find(p => p.type === type).value).join('-');
  };
  // ISO dates are civil days. Counting at UTC midnight avoids 23- and 25-hour nights.
  const dayNumber = iso => Date.parse(iso + 'T00:00:00Z') / 86400000;
  const toISO = day => new Date(day * 86400000).toISOString().slice(0,10);
  const checkedISO = value => /^\d{4}-\d\d-\d\d$/.test(value) && Number.isFinite(dayNumber(value))
    && toISO(dayNumber(value)) === value && value >= '1000-01-01' ? value : '';
  const formatDay = (iso, style = 'numeric') => {
    if (!iso) return 'Datum wählen';
    const [year, month, day] = iso.split('-');
    if (style === 'numeric') return `${day}.${month}.${year}`;
    const options = { day: 'numeric', year: 'numeric', month: 'long', timeZone: 'UTC' };
    if (style === 'full') options.weekday = 'long';
    return new Date(dayNumber(iso) * 86400000).toLocaleDateString('de-AT', options);
  };
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  function pulse(el, cls = 'updated') {
    if (!el || motion.matches) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }

  // Stay details also travel in relative links, including when opened as local files.
  // No contact details are written to the address or session storage.
  const storageKey = 'ufer.stay.' + new URL('.', location.href).pathname;
  function previousStay() {
    try { return JSON.parse(sessionStorage.getItem(storageKey)) || {}; }
    catch { return {}; }
  }
  const previous = previousStay();
  const roomKey = r => Object.hasOwn(rooms,r) ? r : null;
  // A history entry can predate edits made on a later page. Restore the latest
  // stay in that tab, while an explicitly opened URL still sets its own stay.
  const returning = performance.getEntriesByType('navigation')[0]?.type === 'back_forward' && !!roomKey(previous.room);
  const fromURL = !returning && (query.has('anreise') || query.has('abreise'));
  const requestedRoom = returning ? previous.room : roomKey(query.get('zimmer'));
  let room = detail ? page : requestedRoom || roomKey(previous.room) || 'garten';
  let dates = [checkedISO(fromURL ? query.get('anreise') : previous.start), checkedISO(fromURL ? query.get('abreise') : previous.end)];
  let touched = fromURL || query.has('zimmer') || detail || !!previous.room;
  function remember(saveToTab = true) {
    touched = true;
    if (saveToTab) {
      const stay = {room, start: dates[0], end: dates[1]};
      try { sessionStorage.setItem(storageKey, JSON.stringify(stay)); } catch {}
    }
    const params = paramsFor(page);
    const path = location.pathname + (params ? '?' + params : '') + location.hash;
    try { history.replaceState(history.state, '', path); } catch {}
  }
  function paramsFor(target) {
    const params = new URLSearchParams();
    if (!Object.hasOwn(rooms, target) && touched) params.set('zimmer', room);
    if (dates[0]) params.set('anreise', dates[0]);
    if (dates[1]) params.set('abreise', dates[1]);
    return params.toString();
  }
  function updateLinks() {
    for (const link of all('a[href]')) {
      const href = link.getAttribute('href');
      if (!/^[a-z]+\.html([?#]|$)/.test(href)) continue;
      const target = link.hasAttribute('data-room-link') ? room : href.split('.')[0];
      const suffix = href.includes('#') ? '#' + href.split('#')[1] : '';
      const params = paramsFor(target);
      link.setAttribute('href', target + '.html' + (params ? '?' + params : '') + suffix);
    }
  }
  const pending = new WeakMap();
  // Decode the requested asset first. A late response must not undo a newer selection.
  async function showPhoto(img, id) {
    const token = {};
    pending.set(img, token);
    const url = 'assets/img/' + id;
    if (img.getAttribute('src') === url + '-960.jpg') return true;
    const next = new Image();
    next.sizes = img.getAttribute('sizes') || '100vw';
    next.srcset = `${url}-480.jpg 480w, ${url}-960.jpg 960w, ${url}-1440.jpg 1440w, ${url}.jpg 1920w`;
    next.src = url + '-960.jpg';
    try { await next.decode(); }
    catch { return pending.get(img) === token ? false : null; }
    if (pending.get(img) !== token) return null;
    img.alt = photos[id].alt;
    img.sizes = next.sizes;
    img.srcset = next.srcset;
    img.src = next.getAttribute('src');
    pulse(img, 'changed');
    return true;
  }

  function swipe(node, turn) {
    let point;
    let moved = false;
    node.addEventListener('touchstart', e => {
      point = e.touches.length === 1 ? e.touches[0] : null;
      moved = false;
    }, {passive: true});
    node.addEventListener('touchend', e => {
      if (!point || e.touches.length) return;
      const end = e.changedTouches[0];
      const dx = end.clientX - point.clientX;
      const dy = end.clientY - point.clientY;
      point = null;
      if (Math.abs(dx) > Math.max(44, Math.abs(dy)*1.5)) {
        moved = true;
        turn(dx < 0 ? 1 : -1);
      }
    }, {passive: true});
    node.addEventListener('touchcancel', () => { point = null; }, {passive: true});
    node.addEventListener('click', e => {
      if (moved && e.detail) { e.stopPropagation(); e.preventDefault(); moved = false; }
    }, true);
  }

  function carousel(scope, img, stage) {
    let shown = 0;
    let wanted = 0;
    const caption = find('[data-' + scope + '-caption]');
    const number = find('[data-' + scope + '-num]');
    const dialog = scope === 'gallery';
    async function render(n) {
      wanted = (n + photoIds.length) % photoIds.length;
      const id = photoIds[wanted];
      const result = await showPhoto(img,id);
      if (result === null) return;
      if (!result) {
        wanted = shown;
        caption.textContent = 'Bild konnte nicht geladen werden.';
        return;
      }
      shown = wanted;
      number.textContent = String(shown + 1);
      caption.textContent = photos[id].caption;
      if (!dialog) {
        stage.dataset.photo = id;
        stage.setAttribute('aria-label', photos[id].caption + ' vergrößern');
        // Keep a different view in the small frame when the bedroom fills the large one.
        const second = find('.portrait');
        const otherId = id === 'zimmer' ? 'maulbeerzimmer' : 'zimmer';
        const otherImg = find('img',second);
        showPhoto(otherImg, otherId).then(ok => {
          if (!ok) return;
          second.dataset.photo = otherId;
          second.setAttribute('aria-label', photos[otherId].caption + ' vergrößern');
        });
      }
    }
    const turn = step => render(wanted + step);
    find('[data-' + scope + '-prev]').addEventListener('click', () => turn(-1));
    find('[data-' + scope + '-next]').addEventListener('click', () => turn(1));
    const controls = dialog ? find('#bilder') : stage.closest('figure');
    controls.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        turn(event.key === 'ArrowLeft' ? -1 : 1);
      }
    });
    swipe(stage, turn);
    return render;
  }

  const lead = find('[data-lead]');
  if (lead) carousel('lead', lead, lead.parentNode);
  const gallery = find('#bilder');
  const frame = find('[data-gallery-frame]');
  const large = document.createElement('img');
  large.setAttribute('sizes','95vw');
  large.alt = '';
  const renderGallery = carousel('gallery', large, frame);
  let opener;
  document.addEventListener('click', event => {
    const origin = event.target.closest('[data-photo]');
    if (!origin) return;
    opener = origin;
    const index = photoIds.indexOf(origin.dataset.photo);
    if (!large.isConnected) frame.appendChild(large);
    renderGallery(Math.max(0,index));
    gallery.showModal();
  });
  find('[data-close]',gallery).addEventListener('click', () => gallery.close());
  gallery.addEventListener('close', () => opener?.focus({preventScroll: true}));
  const visual = find('[data-room-visual]');
  if (visual) {
    visual.addEventListener('click', () => find('.room-stage [data-photo]').click());
  }

  const selector = find('#zimmerwahl');
  if (selector) {
    // The HTML select has a single line even at high zoom. Keep the room name visible.
    const options = [...selector.options];
    const longLabels = options.map(option => option.text);
    const context = document.createElement('canvas').getContext('2d');
    const fitChoices = () => {
      const style = getComputedStyle(selector);
      context.font = style.fontSize + ' ' + style.fontFamily;
      const width = selector.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - 4;
      const full = longLabels.every(label => context.measureText(label).width <= width);
      options.forEach((option, i) => {
        const item = rooms[option.value];
        const short = item.name + ' · ' + occupancy(item);
        const label = full ? longLabels[i] : context.measureText(short).width <= width ? short : item.name;
        if (option.text !== label) option.text = label;
      });
    };
    if (window.ResizeObserver) new ResizeObserver(fitChoices).observe(selector);
    document.fonts.ready.then(fitChoices);
  }
  const roomRadios = all('input[name="zimmer"]');
  const summaryPhoto = find('[data-summary-photo]');
  const roomPhoto = find('[data-room-photo]');
  function drawRoom(changed = false) {
    const item = rooms[room];
    if (selector) selector.value = room;
    for (const radio of roomRadios) radio.checked = radio.value === room;
    if (roomPhoto) {
      const note = find('[data-room-note]');
      const link = find('.room-difference a');
      const open = find('.room-stage [data-photo]');
      note.textContent = item.note;
      link.textContent = 'Zimmer ' + item.name + ' ansehen';
      showPhoto(roomPhoto, item.photo).then(ok => {
        if (ok === null) return;
        if (!ok) {
          note.textContent += ' Das Bild konnte nicht geladen werden.';
          return;
        }
        open.dataset.photo = item.photo;
        open.setAttribute('aria-label', photos[item.photo].caption + ' vergrößern');
      });
    }
    if (summaryPhoto) {
      find('[data-room-name]').textContent = item.name;
      find('[data-room-capacity]').textContent = occupancy(item) + (item.stepFree ? ' · stufenfrei' : '');
      showPhoto(summaryPhoto, item.photo).then(ok => {
        if (ok !== null) summaryPhoto.parentElement.hidden = !ok;
      });
      if (changed) pulse(find('.selected-details'));
    }
    drawDates(changed);
  }
  function chooseRoom(value) {
    if (!roomKey(value)) return;
    room = value;
    remember();
    drawRoom(true);
  }
  selector?.addEventListener('change', () => chooseRoom(selector.value));
  roomRadios.forEach(radio => radio.addEventListener('change', () => chooseRoom(radio.value)));

  function dateProblem(required) {
    const [start, end] = dates;
    const today = todayVienna();
    if (!start && required) return [0, 'Bitte wählen Sie Ihre Anreise.'];
    if (start && start < today) return [0, 'Die Anreise liegt in der Vergangenheit. Bitte wählen Sie heute oder einen späteren Tag.'];
    if (start > '9999-12-30') return [0, 'Bitte wählen Sie ein früheres Anreisedatum.'];
    if (!end && required) return [1, 'Bitte wählen Sie Ihre Abreise.'];
    if (end && end <= (start || today)) return [1, start ? 'Die Abreise muss nach der Anreise liegen.' : 'Bitte wählen Sie eine Abreise nach dem heutigen Tag.'];
    return null;
  }
  function nights() {
    if (dateProblem(true)) return 0;
    return dayNumber(dates[1]) - dayNumber(dates[0]);
  }
  function compareRates(count) {
    const basis = find('#rate-basis');
    if (basis) {
      basis.textContent = count ? 'Preise für ' + lengthLabel(count) + ' mit Frühstück.' : 'Preise pro Nacht mit Frühstück.';
      for (const label of all('[data-room-rate]')) {
        const item = rooms[label.dataset.roomRate];
        label.textContent = currency(item.rate * (count || 1));
        label.nextElementSibling.hidden = !count;
      }
      find('.rate-action span').textContent = count ? 'Aufenthalt ansehen' : 'Reisedaten wählen';
    }
    for (const label of all('[data-reference-rate]')) {
      label.hidden = !count;
      label.textContent = count ? currency(count * rooms[label.dataset.referenceRate].rate) + ' für ' + lengthLabel(count) : '';
    }
  }
  function showProblem(required = false) {
    const problem = dateProblem(required);
    const error = find('#date-error');
    error.hidden = !problem;
    error.textContent = problem ? problem[1] : '';
    dateInputs.forEach((input, i) => {
      const invalid = problem?.[0] === i;
      input.setAttribute('aria-invalid',String(invalid));
      input.parentNode.classList.toggle('invalid',invalid);
    });
    if (problem && required) {
      const control = find('[data-open-date="' + problem[0] + '"]');
      control.focus({preventScroll: true});
      control.scrollIntoView({block: 'center', behavior: 'instant'});
    }
    return !!problem;
  }
  function drawDates(changed = false) {
    updateLinks();
    if (!dateInputs[0]) return;
    const today = todayVienna();
    const earliestEnd = toISO(dayNumber(dates[0] && dates[0] >= today && dates[0] < '9999-12-31' ? dates[0] : today) + 1);
    // Reassigning min while someone types can reset the native year editor.
    if (dateInputs[0].min !== today) dateInputs[0].min = today;
    if (dateInputs[1].min !== earliestEnd) dateInputs[1].min = earliestEnd;
    dateInputs.forEach((input,i) => {
      const label = find('[data-day-label="' + i + '"]');
      const control = label.nextElementSibling;
      if (document.activeElement !== input) input.value = dates[i];
      label.textContent = dates[i] ? formatDay(dates[i]) : 'TT.MM.JJJJ';
      const name = i === 0 ? 'Anreise' : 'Abreise';
      control.setAttribute('aria-label','Kalender für ' + name + ' öffnen' + (dates[i] ? ', ' + formatDay(dates[i], 'long') : ''));
      label.classList.toggle('chosen',!!dates[i]);
    });
    showProblem();
    const item = rooms[room];
    const nightsCount = nights();
    compareRates(nightsCount);
    const summary = find('[data-breakdown]');
    const price = find('[data-price]');
    summary.textContent = nightsCount ? lengthLabel(nightsCount) + ' × ' + currency(item.rate)
      : currency(item.rate) + ' pro Nacht ' + forWhom(item);
    price.textContent = nightsCount ? currency(item.rate * nightsCount) : '–';
    price.classList.toggle('priced', Boolean(nightsCount));
    const span = find('[data-stay-span]');
    if (span) {
      span.hidden = !nightsCount;
      span.textContent = nightsCount ? dates.map(iso => formatDay(iso)).join(' bis ') : '';
    }
    if (changed && nightsCount) pulse(price);
  }
  function setDates(start, end) {
    dates = [checkedISO(start),checkedISO(end)];
    remember();
    drawDates(true);
  }
  dateInputs.forEach((input, i) => {
    if (!input) return;
    const accept = () => {
      if (input.validity.badInput) return;
      const next = dates.slice();
      next[i] = input.value;
      if (next[i] !== dates[i]) setDates(...next);
    };
    input.addEventListener('input', accept);
    input.addEventListener('change', accept);
    input.addEventListener('blur', () => {
      if (!input.value) {
        const next = dates.slice();
        next[i] = '';
        setDates(...next);
      }
    });
  });
  find('[data-continue]')?.addEventListener('click', event => {
    if (dateProblem(false)) {
      event.preventDefault();
      showProblem(true);
    }
  });

  if (returning || detail || fromURL || roomKey(query.get('zimmer'))) remember(!returning);
  drawRoom();
  // Moving between sections restores an older address without reloading the
  // page. A copied link should describe the stay still shown on screen.
  window.addEventListener('popstate', () => {
    if (touched && location.search.slice(1) !== paramsFor(page)) remember(false);
  });
  window.addEventListener('pageshow', event => {
    if ((!event.persisted && !returning) || find('.draft:not([hidden])')) return;
    const saved = previousStay();
    if (roomKey(saved.room)) {
      if (!detail) room = saved.room;
      dates = [checkedISO(saved.start), checkedISO(saved.end)];
      remember(false);
    }
    requestAnimationFrame(() => drawRoom());
  });

  if (dateInputs[0]) {
    window.HausUfer = {
      dayNumber, toISO, todayVienna, formatDay, lengthLabel, currency, setDates,
      get rate() { return rooms[room].rate; },
      get roomName() { return rooms[room].name; },
      get dates() { return dates.slice(); }
    };
  }

  if (page !== 'anfrage') return;
  const email = find('#email');
  const mailError = find('#mail-error');
  const guest = find('#name');
  const wishes = find('#wuensche');
  const draft = find('.draft');
  const draftText = find('#draft-text');
  const title = find('#inquiry-title');
  const privacy = find('[data-privacy]');
  const copyStatus = find('#copy-status');
  const originalPrivacy = privacy.textContent;
  function fitDraft() {
    if (draft.hidden) return;
    draftText.style.height = 'auto';
    draftText.style.height = (draftText.scrollHeight + 2) + 'px';
  }
  window.addEventListener('resize', fitDraft, {passive:true});
  document.fonts.ready.then(fitDraft);
  email.addEventListener('input', () => {
    mailError.hidden = true;
    email.removeAttribute('aria-invalid');
  });
  function prepare() {
    if (showProblem(true)) return;
    if (!email.validity.valid) {
      mailError.hidden = false;
      email.setAttribute('aria-invalid','true');
      email.focus({preventScroll: true});
      email.scrollIntoView({block: 'center', behavior: 'instant'});
      return;
    }
    const item = rooms[room];
    const count = nights();
    const request = `ist das Zimmer ${item.name} im Haus Ufer in Gmunden vom ${formatDay(dates[0],'long')} bis zum ${formatDay(dates[1],'long')} ${forWhom(item)} frei?`;
    const price = `Können Sie mir den Gesamtpreis von ${currency(count * item.rate)} für ${lengthLabel(count)} inklusive Frühstück bestätigen?`;
    const signature = ['Freundliche Grüße', guest.value.trim(), email.value.trim()].filter(Boolean).join('\n');
    draftText.value = [
      'Guten Tag,', request, price, wishes.value.trim(), signature
    ].filter(Boolean).join('\n\n').replaceAll('\u00a0',' ');
    all('[data-edit]').forEach(section => section.hidden = true);
    title.textContent = 'Anfrage für Zimmer ' + item.name;
    privacy.textContent = 'Ihr Entwurf ist fertig. Es wurde nichts versendet oder reserviert.';
    draft.hidden = false;
    find('.inquiry').classList.add('prepared');
    fitDraft();
    title.tabIndex = -1;
    title.focus({preventScroll: true});
    window.scrollTo({top: 0,behavior: 'instant'});
    pulse(draft);
  }
  find('#prepare').addEventListener('click', prepare);
  find('#revise').addEventListener('click', () => {
    find('.inquiry').classList.remove('prepared');
    draft.hidden = true;
    all('[data-edit]').forEach(section => section.hidden = false);
    title.textContent = 'Ihre Anfrage';
    privacy.textContent = originalPrivacy;
    copyStatus.textContent = '';
    drawRoom();
    selector.focus({preventScroll: true});
    window.scrollTo({top: 0,behavior: 'instant'});
  });
  find('#copy').addEventListener('click', async () => {
    let copied = false;
    try {
      await navigator.clipboard.writeText(draftText.value);
      copied = true;
    } catch {
      draftText.focus();
      draftText.select();
      draftText.setSelectionRange(0,draftText.value.length);
      try { copied = document.execCommand('copy'); } catch {}
    }
    copyStatus.textContent = copied ? 'Der Anfragetext wurde kopiert.' : 'Der Text ist markiert. Bitte kopieren Sie ihn über das Menü Ihres Geräts.';
  });
})();
