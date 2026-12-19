'use strict';

(() => {
  const $ = selector => document.querySelector(selector);
  const { branches, periods, date, limit, increment } = Library;
  const page = document.body.dataset.page;
  const params = new URLSearchParams(location.search);
  const selectedId = params.get('id') ?? 'sommer';
  const fromReport = params.get('von') === 'bericht';
  const dialog = $('#dialog');
  const notice = $('#feedback');
  const scopeKey = `bogen.v1:${new URL('./', location.href).pathname}`;
  const sortKeys = { due:'Fälligkeit', title:'Titel', branch:'Zweigstelle', count:'Verlängerungen' };
  const periodKeys = { alle:'alle', late:'ueberfaellig', soon:'bald', later:'spaeter' };
  const has = (obj, key) => Object.hasOwn(obj, key);
  const query = {
    q: (params.get('suche') || '').slice(0, 96),
    branch: has(branches, params.get('zweigstelle')) ? params.get('zweigstelle') : 'alle',
    period: Object.keys(periodKeys).find(k => periodKeys[k] === params.get('frist')) || 'alle',
    sort: has(sortKeys, params.get('sort')) ? params.get('sort') : 'due',
    desc: params.get('richtung') === 'ab'
  };
  const paths = {
    open:'<path d="M12 6.7c-3-2-6.2-2.5-10-1.5v13c3.6-1.1 7.1-.5 10 1.5 2.9-2 6.4-2.6 10-1.5v-13c-3.8-1-7-.5-10 1.5Zm0 0v13"/>',
    chart:'<path d="M3 3v17a1 1 0 0 0 1 1h17M8 16v-5m5 5V5m5 11V9"/>',
    help:'<circle cx="12" cy="12" r="9.5"/><path d="M9.3 9a2.8 2.8 0 1 1 4.1 2.5c-1 .5-1.4.9-1.4 2.2m0 3.2h.01" />',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M7.5 3v4m9-4v4M3 10h18M8 14h.05M12 14h.05M16 14h.05M8 17.5h.05M12 17.5h.05"/>',
    building:'<path d="m2 8 10-5.5L22 8v1H2V8ZM5 12v6m4.7-6v6m4.6-6v6m4.7-6v6M2 21h20"/>',
    search:'<circle cx="10.5" cy="10.5" r="7.25"/><path d="m16 16 5 5"/>',
    x:'<path d="m6 6 12 12M18 6 6 18"/>',
    down:'<path d="m6 9 6 6 6-6"/>',
    right:'<path d="m9 6 6 6-6 6"/>',
    left:'<path d="m15 6-6 6 6 6"/>',
    back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
    forward:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
    ascending:'<path d="M12 20V4m-6 6 6-6 6 6"/>',
    descending:'<path d="M12 4v16m-6-6 6 6 6-6"/>',
    sort:'<path d="M7 20V4L3 8m4-4 4 4m6-4v16l-4-4m4 4 4-4"/>',
    refresh:'<path d="M21 4v6h-6M3 20v-6h6M4.3 8a8.6 8.6 0 0 1 14.6-1L21 10M3 14l2.1 3a8.6 8.6 0 0 0 14.6-1"/>',
    lock:'<rect x="4.5" y="10" width="15" height="11" rx="2.3"/><path d="M7.5 10V7a4.5 4.5 0 0 1 9 0v3M12 15v2"/>',
    check:'<path d="m4 12 5.4 5.4L20.5 6.5"/>',
    tick:'<circle cx="12" cy="12" r="9.5"/><path d="m7.8 12 2.9 3 5.7-6"/>',
    reset:'<path d="M3 4v6h6M3.4 9A9 9 0 1 1 4 16M12 7v5l3.2 2"/>',
    undo:'<path d="M9 4 3 10l6 6M4 10h10c5 0 7 3 7 8v1"/>',
    info:'<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5.5m0-9h.01"/>',
    bookmark:'<path d="M5 21V4.5C5 3.7 5.7 3 6.5 3h11c.8 0 1.5.7 1.5 1.5V21l-7-4.7Z"/>',
    saved:'<path fill="currentColor" d="M5 21V4.5C5 3.7 5.7 3 6.5 3h11c.8 0 1.5.7 1.5 1.5V21l-7-4.7Z"/>'
  };
  const icon = (name, size = 20) =>
    `<svg aria-hidden="true" class="icon i-${name}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
  const escape = value => String(value).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const time = (day, type = 'numeric') => `<time datetime="${date(day, 'iso')}">${date(day, type)}</time>`;
  const status = book => `<span class="status ${book.period}"><i></i>${Library.status(book.due)}</span>`;
  const cover = book => `<span class="cover" style="--book:cover-${book.id}"><img src="assets/covers/${book.id}.svg" width="280" height="410" alt=""></span>`;
  const displayTitle = book => book.title.replace('Mitternachtsbibliothek', 'Mitternachts&shy;bibliothek');
  const bookTitle = book => `<span class="book-title">${displayTitle(book)}</span><span class="author">${book.author}</span>`;

  // Storage is scoped to this installation. A file copy or a browser without
  // storage can still carry the small demo state between local pages.
  let storage;
  try {
    const key = scopeKey + '-test';
    localStorage.setItem(key,'1');
    localStorage.removeItem(key);
    storage = localStorage;
  } catch { storage = null; }
  const portable = () => !storage || location.protocol === 'file:';
  const canonical = raw => Library.encode(Library.rows(raw));
  const returning = performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
  const fromLink = portable() && params.has('stand') && !(returning && storage);
  let code = fromLink ? canonical(params.get('stand')) : canonical(storage?.getItem(scopeKey));
  // Some file viewers isolate each document. Import its local link on entry,
  // but a back/forward traversal must not roll a later renewal back.
  if (fromLink && storage) save(code);
  function getSaved() {
    try { return storage ? canonical(storage.getItem(scopeKey)) : code; }
    catch { storage = null; return code; }
  }
  let books = Library.rows(code);
  const find = id => books.find(b => b.id === id);
  let visible = [];
  let returnFocus;
  let pending;
  let undoAction;
  let feedbackSource;

  function filters(options = query) {
    const s = new URLSearchParams();
    if (options.q) s.set('suche', options.q);
    if (options.branch && options.branch !== 'alle') s.set('zweigstelle', options.branch);
    if (options.period && options.period !== 'alle') s.set('frist', periodKeys[options.period]);
    if (options.sort && options.sort !== 'due') s.set('sort', options.sort);
    if (options.desc) s.set('richtung', 'ab');
    return s;
  }
  const href = (file, search) => escape(file + (search.size ? '?' + search : ''));
  const queueUrl = (options) => href('index.html',filters(options));
  function detailUrl(id) {
    const search = page === 'report' || fromReport ? new URLSearchParams('von=bericht') : filters();
    search.set('id',id);
    return href('ausleihe.html',search);
  }
  function syncUrls() {
    const current = new URL(location.href);
    if (page === 'queue') current.search = String(filters());
    if (portable() && code !== Library.clean) current.searchParams.set('stand', code);
    else current.searchParams.delete('stand');
    if (current.href !== location.href) {
      try { history.replaceState(history.state, '', current.href); } catch { /* local files can disallow this */ }
    }
    for (const link of document.querySelectorAll('a[href]:not([href^="#"])')) {
      const url = new URL(link.href);
      if (portable() && code !== Library.clean) url.searchParams.set('stand', code);
      else url.searchParams.delete('stand');
      link.setAttribute('href',url.pathname.split('/').pop() + url.search + url.hash);
    }
  }
  function shell() {
    $('#header').innerHTML = `
      <div class="wrap navbar">
        <a class="brand" href="index.html" aria-label="Bogen, Startseite"><img src="assets/bogen.svg" width="38" height="36" alt="">Bogen</a>
        <nav aria-label="Hauptnavigation">
          <a href="index.html" ${page !== 'report' ? 'aria-current="page"' : ''}>${icon('open')}Ausleihen</a>
          <a href="bericht.html" ${page === 'report' ? 'aria-current="page"' : ''}>${icon('chart')}Zweigstellenbericht</a>
        </nav>
        <div class="account">
          <button type="button" class="icon-button help" data-act="help" aria-label="Hilfe zu Ausleihen" title="Hilfe zu Ausleihen">${icon('help',22)}</button>
          <button type="button" id="profile" aria-label="Konto von Lea Meyer" aria-expanded="false" aria-controls="account-panel">
            <span class="avatar">LM</span><span class="name">Lea Meyer</span>${icon('down',17)}
          </button>
          <div class="account-panel" id="account-panel" hidden>
            <strong>Lea Meyer</strong>
            <p>Bibliothekskonto · Beispieldaten</p>
            <button type="button" data-act="help">${icon('help',18)}Leihfristen und Hilfe</button>
            <button type="button" data-act="reset">${icon('reset',18)}Demo zurücksetzen</button>
          </div>
        </div>
      </div>`;
    $('#footer').innerHTML = `<div class="local-info">${icon('info',17)}<span>Beispieldaten · <span id="local-hint"></span></span></div>
      <button type="button" data-act="reset" class="text-link">${icon('reset',17)}Demo zurücksetzen</button>`;
    document.querySelectorAll('[data-icon]').forEach(el => { el.outerHTML = icon(el.dataset.icon); });
    document.querySelectorAll('[data-today]').forEach(el => {
      el.innerHTML = icon('calendar',18) + time(0, 'full');
    });
    if (page === 'queue') {
      $('#periods').innerHTML = Object.entries(periods).map(([key,label]) =>
        `<button type="button" data-period="${key}">${label}<span></span></button>`
      ).join('');
      $('#search').value = query.q;
      $('#branch').value = query.branch;
    }
  }
  function focusTarget(el, scroll = true) {
    if (!el) return;
    el.focus({preventScroll:true});
    const rect = el.getBoundingClientRect();
    if (scroll && (rect.top < 56 || rect.bottom > innerHeight - 8)) el.scrollIntoView({block:'center'});
  }
  function periodsFor(items) {
    const totals = Library.summary(items);
    for (const btn of document.querySelectorAll('#periods button')) {
      const key = btn.dataset.period;
      btn.setAttribute('aria-pressed', key === query.period);
      btn.querySelector('span').textContent = totals[key];
      const info = key === 'soon' ? ', heute bis in 7 Tagen' : key === 'later' ? ', mehr als 7 Tage' : '';
      btn.setAttribute('aria-label', `${periods[key]}, ${totals[key]}${info}`);
      if (info) btn.title = info.slice(2).replace(/^./,s => s.toUpperCase());
    }
  }
  function sortHeader(key, label) {
    const selected = key === query.sort;
    const direction = query.desc ? 'descending' : 'ascending';
    return `<th scope="col" class="col-${key}" ${selected ? `aria-sort="${direction}"` : ''}>
      <button type="button" data-sort="${key}">${label}${icon(selected ? direction : 'sort', 16)}</button></th>`;
  }
  function row(book) {
    const label = book.marked ? 'Gemerkt' : book.blocked || 'Verlängern';
    const symbol = book.marked ? 'saved' : book.blocked ? 'lock' : 'refresh';
    const action = book.blocked ? 'blocked' : 'renew';
    const description = book.blocked ? (book.marked ? 'Für die Rückgabe gemerkt. ' : '') + book.blocked + '. Grund anzeigen' : 'Verlängern';
    return `<tr data-id="${book.id}">
      <th class="item" scope="row">
        <a class="record" id="buch-${book.id}" href="${detailUrl(book.id)}">${cover(book)}<span>${bookTitle(book)}</span>${icon('right',19)}</a>
      </th>
      <td class="col-branch"><span class="mobile-context visually-hidden">Zweigstelle </span><span class="branch-name">${branches[book.branch]}</span></td>
      <td class="col-due"><span class="mobile-context visually-hidden">Fällig am </span>${time(book.due)}<span class="compact-status">${status(book)}</span></td>
      <td class="col-status">${status(book)}</td>
      <td class="col-count">
        <span class="counter">${book.extra ? icon('tick',17) : ''}${book.count} von ${limit}<span class="extra-label"> Verlängerungen</span></span>
      </td>
      <td class="col-action">
        <button class="row-action ${action} ${book.marked ? 'marked' : ''}" type="button" aria-label="${description} – ${book.title}" ${book.blocked ? 'title="Grund und Rückgabe anzeigen"' : ''} data-act="${action}" data-book="${book.id}" aria-haspopup="dialog">
          ${icon(symbol,17)}${label}
        </button>
      </td>
    </tr>`;
  }
  function renderQueue() {
    const matching = Library.filter(books, query);
    periodsFor(matching);
    visible = matching.filter(b => query.period === 'alle' || b.period === query.period);
    $('#branch').value = query.branch;
    $('#clear-search').hidden = !query.q;
    $('#search').value = query.q;
    const note = $('#scope');
    const filtered = !!query.q || query.branch !== 'alle' || query.period !== 'alle';
    const sorted = query.sort !== 'due' || query.desc;
    const description = {
      alle:'', late:'Fällig vor dem ' + date(0,'short'), soon:'Heute bis einschließlich ' + date(7,'short'), later:'Fällig ab dem ' + date(8,'short')
    }[query.period];
    const scope = [query.branch !== 'alle' ? branches[query.branch] : '', description, query.q.trim() && `„${escape(query.q.trim())}“`].filter(Boolean);
    note.hidden = !(filtered || sorted) || !visible.length;
    note.innerHTML = `<span>${scope.join(' · ')}${sorted ? `<span class="sort-hint">${icon(query.desc ? 'descending' : 'ascending',16)}${sortKeys[query.sort]}</span>` : ''}</span>
      <button type="button" class="text-link" data-act="clear">${icon('x',16)}Zurücksetzen</button>`;
    $('#list').innerHTML = visible.length ? `
      <table class="loans">
        <caption class="visually-hidden">Ausleihen nach ${sortKeys[query.sort]} ${query.desc ? 'absteigend' : 'aufsteigend'}</caption>
        <thead><tr>
          ${sortHeader('title','Titel &amp; Autor')}
          ${sortHeader('branch','Zweigstelle')}
          ${sortHeader('due','Fällig am')}
          <th scope="col" class="col-status">Status</th>
          ${sortHeader('count','Verlängerungen')}
          <th scope="col" class="col-action"><span class="visually-hidden">Aktion</span></th>
        </tr></thead>
        <tbody>${visible.map(row).join('')}</tbody>
      </table>` : `<div class="empty">
        ${icon('search',32)}<h2>Keine passenden Ausleihen</h2>
        <p>${query.q.trim() ? `Für „${escape(query.q.trim())}“ gibt es hier keine Treffer.` : 'Für diese Auswahl ist kein Buch fällig.'}</p>
        <button type="button" class="ts-button light" data-act="clear">Alle Ausleihen anzeigen</button>
      </div>`;
    const n = visible.length;
    $('#result-count').textContent = n === books.length ? `${n} Ausleihen` : `${n} von ${books.length} Ausleihen`;
  }

  function blockInfo(book) {
    const explanation = book.held
      ? 'Ein anderes Bibliotheksmitglied hat dieses Buch vorgemerkt.'
      : 'Sie haben die Leihfrist für dieses Buch schon zweimal verlängert.';
    const when = book.due < 0 ? 'so bald wie möglich' : `bis zum ${time(book.due,'long')}`;
    return `<p>${explanation} Bitte geben Sie das Buch ${when} in der Zweigstelle <strong>${branches[book.branch]}</strong> zurück.</p>`;
  }
  function markButton(book) {
    return `<button type="button" class="ts-button ${book.marked ? 'light' : ''}" data-act="mark" data-book="${book.id}">${icon(book.marked ? 'saved' : 'bookmark',18)}${book.marked ? 'Markierung entfernen' : 'Rückgabe merken'}</button>`;
  }
  function renewButton(book) {
    return `<button type="button" class="ts-button" data-act="renew" data-book="${book.id}" aria-haspopup="dialog">${icon('refresh',19)}Leihfrist verlängern</button>`;
  }
  function loanHistory(book) {
    const events = [];
    for (let n=book.count; n>0; n--) {
      const until = book.start + 28 + increment * n;
      const local = n > book.prior;
      events.push(`<li>
        <span class="history-icon">${icon('refresh',17)}</span>
        <div><strong>${n}. Verlängerung</strong><p>Vom ${time(until-increment)} auf den ${time(until)}</p></div>
        ${local && n === book.count ? `<button type="button" class="text-link" data-act="undo" data-book="${book.id}">${icon('undo',17)}Rückgängig</button>` : ''}
      </li>`);
    }
    events.push(`<li>
      <span class="history-icon">${icon('open',18)}</span>
      <div><strong>Ausgeliehen am ${time(book.start,'long')}</strong><p>Ursprünglich fällig am ${time(book.start + 28)}</p></div>
    </li>`);
    return `<section class="history-block"><h2>Leihverlauf</h2><ol>${events.join('')}</ol></section>`;
  }
  function renderDetail() {
    const book = find(selectedId);
    if (!book) {
      $('#detail').innerHTML = `<section class="empty unknown paper">${icon('open',34)}<h1>Ausleihe nicht gefunden</h1>
        <p>Dieser Link passt zu keiner der zwölf Ausleihen.</p>
        <a href="index.html" class="ts-button">Zu meinen Ausleihen</a></section>`;
      return;
    }
    document.title = `${book.title} · Ausleihe · Bogen`;
    const list = Library.filter(books, query).filter(b => query.period === 'alle' || query.period === b.period);
    const index = list.indexOf(book);
    const siblings = (change) => {
      const next = list[index+change];
      const label = change < 0 ? 'Vorherige Ausleihe' : 'Nächste Ausleihe';
      const arrow = icon(change < 0 ? 'left' : 'right',19);
      return next ? `<a class="icon-button" href="${detailUrl(next.id)}" aria-label="${label}, ${next.title}" title="${next.title}">${arrow}</a>`
        : `<button class="icon-button" type="button" disabled aria-label="${label}">${arrow}</button>`;
    };
    const back = fromReport ? 'bericht.html' : queueUrl();
    const nextDay = book.due + increment;
    $('#detail').innerHTML = `
      <div class="detail-nav">
        <a class="back-link" href="${back}" data-back>${icon('back',20)}${fromReport ? 'Zum Zweigstellenbericht' : 'Meine Ausleihen'}</a>
        ${index >= 0 && list.length > 1 ? `<nav aria-label="Weitere Ausleihen">${siblings(-1)}<span>${index+1} von ${list.length}</span>${siblings(1)}</nav>` : ''}
      </div>
      <article class="paper detail-sheet">
        <div class="book-block">
          <div class="display-cover">${cover(book)}</div>
          <div class="book-facts">
            <h1 class="ts-title">${displayTitle(book)}</h1>
            <p class="byline">${book.author}</p>
            <dl class="facts">
              <div><dt>Zweigstelle</dt><dd><a class="text-link" href="${queueUrl({branch:book.branch})}">${icon('building',18)}${branches[book.branch]}</a></dd></div>
              <div><dt>Verlängerungen</dt><dd>${book.count} von ${limit}</dd></div>
            </dl>
          </div>
          <div class="decision">
            <p class="due-label">Fällig am</p>
            <strong class="due-date">${time(book.due,'long')}</strong>
            ${status(book)}
            <div class="decision-info">
              ${book.blocked ? `<strong class="reason">${icon('lock',17)}${book.blocked}</strong>
                <p class="why">Keine Verlängerung möglich.</p>${blockInfo(book)}
                ${book.marked ? `<p class="marked-note">${icon('check',18)}Für die Rückgabe gemerkt</p>` : ''}
                ${markButton(book)}`
              : `<p>Um ${increment} Tage bis zum <strong>${time(nextDay,'long')}</strong> verlängerbar.</p>${renewButton(book)}`}
            </div>
          </div>
        </div>
        ${loanHistory(book)}
      </article>
      <div class="detail-under">
        <button type="button" data-act="help" class="text-link">${icon('help',18)}Leihfristen und Hilfe</button>
        <a class="text-link" href="bericht.html">${icon('chart',18)}Zweigstellenbericht</a>
      </div>`;
  }

  const statusKeys = ['late','soon','later'];
  function reportRow(key, items) {
    const name = branches[key] || 'Gesamt';
    const totals = Library.summary(items);
    const fullList = queueUrl({branch:key});
    const cells = statusKeys.map(p => {
      const n = totals[p];
      const value = n ? `<a href="${queueUrl({branch:key,period:p})}" aria-label="${name}, ${periods[p]}, ${n}">${n}</a>` : '0';
      return `<td class="report-number ${p}"><span class="cell-label"><i></i>${periods[p]}</span><span>${value}</span></td>`;
    }).join('');
    const plot = statusKeys.map(p => {
      const n = totals[p];
      return `<span class="bar ${p}" style="width:${100*n/books.length}%"></span>`;
    }).join('');
    return `<tr>
      <th scope="row"><a href="${fullList}">${name}${icon('right',16)}</a></th>
      <td class="plot" aria-hidden="true"><div class="bar-track">${plot}</div></td>
      ${cells}
      <td class="report-total"><a href="${fullList}" aria-label="${name}, alle ${items.length} Ausleihen">${items.length}<span> Ausleihen</span></a></td>
    </tr>`;
  }
  function todaysRenewals() {
    const changed = books.filter(book => book.extra > 0);
    if (!changed.length) return '';
    return `<section class="renewals">
      <h3>Heute verlängert</h3>
      <ul>${changed.map(b => `<li><a id="geaendert-${b.id}" class="renewal-line" href="${detailUrl(b.id)}">
        <span class="change-title">${displayTitle(b)}</span>
        <span class="change-where">${branches[b.branch]} · ${b.extra * increment} Tage länger</span>
        <span class="change-dates"><span class="visually-hidden">Bisher fällig am </span>${time(b.initial)}
          ${icon('forward',17)}<span class="visually-hidden">Neu fällig am </span><strong>${time(b.due)}</strong>
        </span>${icon('right',18)}
      </a></li>`).join('')}</ul>
    </section>`;
  }
  function renderReport() {
    const blocked = books.filter(b => b.blocked).sort((a,b) => a.due - b.due);
    const holds = blocked.filter(b => b.held).length;
    const atLimit = blocked.length - holds;
    const reasons = [
      holds === 1 ? 'Ein Buch ist vorgemerkt.' : holds ? `${holds} Bücher sind vorgemerkt.` : '',
      atLimit === 1 ? 'Bei einem Buch ist das Limit von zwei Verlängerungen erreicht.' :
        atLimit ? `Bei ${atLimit} Büchern ist das Limit von zwei Verlängerungen erreicht.` : ''
    ].filter(Boolean).join(' ');
    const byBranch = Object.keys(branches).map(key => reportRow(key, books.filter(b => b.branch === key))).join('');
    $('#report').innerHTML = `
      <section class="paper report-sheet">
        <h2>Fälligkeiten nach Zweigstelle</h2>
        <table class="summary">
          <caption class="visually-hidden">Aktive Ausleihen nach Fälligkeit und Zweigstelle</caption>
          <thead>
            <tr><th scope="col">Zweigstelle</th><th class="plot" aria-hidden="true"></th>
              ${statusKeys.map(p => `<th scope="col"><span class="legend ${p}"><i></i>${periods[p]}</span></th>`).join('')}
              <th scope="col">Gesamt</th>
            </tr>
          </thead>
          <tbody>${byBranch}</tbody>
          <tfoot>${reportRow('alle',books)}</tfoot>
        </table>
        <p class="chart-note">${icon('info',17)}Bald fällig sind alle Bücher mit Rückgabetermin von heute bis einschließlich ${date(7,'long')}.</p>
        ${todaysRenewals()}
      </section>
      <section class="paper exceptions">
        <h2>Nicht verlängerbar</h2>
        <p>${reasons}</p>
        <ul>${blocked.map(book => `<li class="exception">
          <a href="${detailUrl(book.id)}" class="record" id="buch-${book.id}">${cover(book)}<span>${bookTitle(book)}</span>${icon('right',19)}</a>
          <span class="place">${branches[book.branch]}</span>
          <span class="report-date">${time(book.due)}</span>
          <span class="cause">${icon('lock',16)}${book.blocked}</span>
          <span class="report-mark">${book.marked ? icon('saved',16)+'Gemerkt' : ''}</span>
        </li>`).join('')}</ul>
        <a class="text-link" href="index.html">${icon('back',18)}Alle Ausleihen anzeigen</a>
      </section>`;
  }

  function render() {
    books = Library.rows(code);
    if (page === 'queue') renderQueue();
    else if (page === 'detail') renderDetail();
    else renderReport();
    $('#local-hint').textContent = storage ? 'Änderungen bleiben in diesem Browser.' : 'Änderungen bleiben in diesem Link.';
    syncUrls();
  }

  function closeProfile() {
    $('#account-panel').hidden = true;
    $('#profile').setAttribute('aria-expanded','false');
  }
  function openDialog(title, body, actions = '', book = null) {
    pending = book;
    if (!dialog.open) {
      const current = document.activeElement;
      returnFocus = current?.closest('#account-panel') ? $('#profile') : current;
    }
    closeProfile();
    dialog.innerHTML = `<div class="modal-body">
      <header><h2 id="dialog-title" tabindex="-1">${title}</h2>
        <button type="button" data-act="close" class="icon-button" aria-label="Schließen">${icon('x',21)}</button></header>
      ${body}
      ${actions ? `<div class="modal-actions">${actions}</div>` : ''}
    </div>`;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    $('#dialog-title').focus({preventScroll:true});
    syncUrls();
  }
  const cancel = '<button type="button" class="ts-button light" data-act="close">Abbrechen</button>';
  function closeDialog() {
    if (!dialog.open) return;
    pending = null;
    dialog.close();
    dialog.innerHTML = '';
    if (returnFocus?.isConnected) focusTarget(returnFocus, false);
  }
  const miniature = b => `<div class="mini">${cover(b)}<span>${bookTitle(b)}<span class="mini-branch">Zweigstelle ${branches[b.branch]}</span></span></div>`;
  function renewDialog(book) {
    if (book.blocked) return blockedDialog(book);
    const nextDay = book.due + increment;
    openDialog('Leihfrist verlängern', `${miniature(book)}
      <div class="date-preview">
        <div><span>Bisher fällig</span><strong>${time(book.due)}</strong></div>
        ${icon('forward',22)}
        <div><span>Neu fällig</span><strong>${time(nextDay)}</strong></div>
      </div>
      <p>Die Leihfrist verlängert sich um ${increment} Tage. ${book.count === 0 ? 'Danach können Sie noch einmal verlängern.' : 'Das ist die letzte mögliche Verlängerung.'}</p>`,
      `${cancel}<button type="button" class="ts-button" data-act="confirm-renew">${icon('refresh',18)}Jetzt verlängern</button>`, book);
  }
  function blockedDialog(book) {
    openDialog('Verlängerung nicht möglich', `${miniature(book)}
      <div class="blocked-explanation">
        <strong class="reason">${icon('lock',18)}${book.blocked}</strong>
        ${blockInfo(book)}
        <div class="still-due">${time(book.due)}${status(book)}</div>
      </div>
      <p class="hint">${book.marked ? 'Dieses Buch ist für die Rückgabe markiert.' : 'Sie können das Buch in Ihrer Liste für die Rückgabe markieren.'} Die Frist bleibt gleich.</p>`,
      `<a class="text-link" href="${detailUrl(book.id)}">Zur Ausleihe</a>${markButton(book)}`, book);
  }
  function helpDialog() {
    openDialog('Leihfristen und Hilfe', `<div class="help-text">
      <h3>Wann ist ein Buch bald fällig?</h3>
      <p>„Bald fällig“ umfasst heute und die nächsten sieben Tage. Für ein Buch unter „Später“ bleiben mehr als sieben Tage Zeit.</p>
      <h3>Wie oft kann ich verlängern?</h3>
      <p>Sie können jedes Buch zweimal um je 14 Tage verlängern, sofern es niemand vorgemerkt hat. Die 14 Tage zählen ab dem bisherigen Rückgabetermin, auch wenn das Buch schon überfällig ist.</p>
      <h3>Was bedeutet „Rückgabe merken“?</h3>
      <p>Die Markierung hilft Ihnen, ein gesperrtes Buch in der Liste wiederzufinden. Sie ändert keine Frist und löst keine Nachricht aus.</p>
      <h3>Wie funktioniert die Demo?</h3>
      <p>Alle Ausleihen sind Beispiele mit Stand vom ${date(0,'long')}. Änderungen bleiben lokal. Im Leihverlauf können Sie eine Verlängerung rückgängig machen.</p>
    </div>`, '<button type="button" class="ts-button" data-act="close">Schließen</button>');
  }
  function resetDialog() {
    openDialog('Demo zurücksetzen?', `<p>Alle zwölf Ausleihen erhalten wieder ihre ursprünglichen Fristen. Ihre Verlängerungen, Markierungen und Filter werden gelöscht.</p>`,
      cancel + '<button type="button" class="ts-button" data-act="confirm-reset">Zurücksetzen</button>');
  }
  function sortDialog() {
    openDialog('Ausleihen sortieren', `<div class="sort-options">${Object.entries(sortKeys).map(([key,name]) =>
      [false,true].map(desc => {
        const active = query.sort === key && query.desc === desc;
        let direction = desc ? 'Z bis A' : 'A bis Z';
        if (key === 'due') direction = desc ? 'Späteste zuerst' : 'Früheste zuerst';
        if (key === 'count') direction = desc ? 'Meiste zuerst' : 'Wenigste zuerst';
        return `<button type="button" data-sort="${key}" data-desc="${desc}" aria-pressed="${active}">
          ${icon(desc ? 'descending':'ascending',17)}${name}<span>${direction}</span>${active ? icon('check',18) : ''}</button>`;
      }).join('')).join('')}</div>`);
  }

  function hideFeedback() {
    const resume = notice.contains(document.activeElement) && feedbackSource?.isConnected;
    const showFocus = document.activeElement?.matches(':focus-visible');
    notice.hidden = true;
    notice.innerHTML = '';
    $('#announce').textContent = '';
    undoAction = null;
    if (resume) focusTarget(feedbackSource, showFocus);
    feedbackSource = null;
  }
  function feedback(message, undo = null) {
    undoAction = undo;
    feedbackSource = document.activeElement;
    notice.innerHTML = `${icon('tick',21)}<span>${message}</span>${undo ? '<button type="button" data-act="revert">Rückgängig</button>' : ''}
      <button type="button" class="icon-button" aria-label="Meldung schließen" data-act="dismiss">${icon('x',18)}</button>`;
    notice.hidden = false;
    $('#announce').textContent = message;
  }
  function focusPoint() {
    const active = document.activeElement;
    return {
      id: active?.dataset.book || active?.closest('[data-id]')?.dataset.id || active?.closest('.exception')?.querySelector('a').id.slice(5),
      action: active?.dataset.act, el: active, sort: active?.dataset.sort,
      position: visible.findIndex(b => active?.closest('tr')?.dataset.id === b.id)
    };
  }
  function restorePoint(point, book) {
    if (point.el?.isConnected && point.el !== document.body && !point.el.closest('[hidden]')) {
      focusTarget(point.el, false);
      return;
    }
    if (page === 'queue') {
      if (point.sort) return focusTarget($(`thead [data-sort="${point.sort}"]`),false);
      const index = Math.min(Math.max(0,point.position), visible.length-1);
      const id = book?.id || point.id;
      const target = id && $(`[data-id="${id}"]`);
      const inView = target && target.getBoundingClientRect().top >= 0 && target.getBoundingClientRect().bottom <= innerHeight;
      const next = inView || point.position < 0 ? target : null;
      const row = next || (visible[index] && $(`[data-id="${visible[index].id}"]`));
      const control = point.action && row?.querySelector('.row-action');
      focusTarget(control || row?.querySelector('a') || $('.empty button') || $('#search'), false);
    } else if (page === 'detail') {
      focusTarget($('.decision button') || $('.back-link'),false);
    } else if (page === 'report' && point.id) {
      focusTarget($('#buch-'+point.id) || $('.summary a'),false);
    }
  }
  function save(next) {
    code = next;
    if (!storage) return;
    try { storage.setItem(scopeKey, code); }
    catch { storage = null; }
  }
  function change(book, action) {
    if (!book) return;
    const fresh = getSaved();
    const next = Library.change(fresh,book,action);
    closeDialog();
    hideFeedback();
    const point = focusPoint();
    if (next === null) {
      code = fresh;
      render();
      restorePoint(point,book);
      openDialog('Ausleihe schon geändert', '<p>Die aktuellen Daten sind jetzt sichtbar. Bitte prüfen Sie die neue Frist.</p>',
        '<button type="button" class="ts-button" data-act="close">Schließen</button>');
      return;
    }
    save(next);
    render();
    const updated = find(book.id);
    restorePoint(point,updated);
    const title = `„${book.title}“`;
    if (action === 'renew') {
      feedback(`${title} verlängert. Neu fällig am ${date(updated.due)}.`, { book:updated, action:'undo' });
    } else if (action === 'mark') {
      feedback(updated.marked ? `${title} ist für die Rückgabe gemerkt.` : `Markierung für ${title} entfernt.`, { book:updated, action:'mark' });
    } else {
      feedback(`${title} ist wieder am ${date(updated.due)} fällig.${book.marked ? ' Die Rückgabemarkierung wurde entfernt.' : ''}`);
    }
    const changed = $(`[data-id="${book.id}"]`) || $('.decision');
    changed?.classList.add('changed');
  }

  function clearFilters() {
    Object.assign(query,{ q:'', branch:'alle', period:'alle', sort:'due', desc:false });
  }
  function filtered() {
    hideFeedback();
    render();
  }
  function syncSaved() {
    if (!storage) return;
    const fresh = getSaved();
    if (fresh === code) return;
    const point = focusPoint();
    code = fresh;
    hideFeedback();
    render();
    if (!dialog.open) restorePoint(point);
    $('#announce').textContent = 'Ausleihen aktualisiert.';
  }
  // Keep only the most recent list position for returning from a record.
  function keepPosition(link) {
    const pos = { top:window.scrollY, focus:link.id, source:page, view:String(filters()) };
    try {
      history.replaceState({pos},'',location.href);
      sessionStorage.setItem(scopeKey+'.position', JSON.stringify(pos));
    } catch { /* navigation works without session storage */ }
  }
  function returnToList() {
    if (page === 'detail') return;
    let position;
    try {
      if (location.hash === '#zurueck') {
        position = JSON.parse(sessionStorage.getItem(scopeKey+'.position'));
        history.replaceState(null, '',location.pathname + location.search);
      } else if (returning) {
        position = history.state?.pos;
      }
    } catch { return; }
    if (!position || position.source !== page || position.view !== String(filters()) || !Number.isFinite(position.top)) return;
    const target = document.getElementById(position.focus);
    window.scrollTo(0, position.top);
    focusTarget(target || $('.empty button') || $('#search'));
  }
  function bind() {
    $('#profile').addEventListener('click', () => {
      const panel = $('#account-panel');
      panel.hidden = !panel.hidden;
      $('#profile').setAttribute('aria-expanded', !panel.hidden);
    });
    document.addEventListener('focusin', e => {
      if (!e.target.closest('.account')) closeProfile();
    });
    document.addEventListener('keydown', e => {
      if (dialog.open) return;
      if (e.key === 'Escape' && !$('#account-panel').hidden) {
        closeProfile();
        $('#profile').focus();
      } else if (e.key === 'Escape' && !notice.hidden && e.target !== $('#search')) {
        hideFeedback();
      } else if (e.key === '/' && page === 'queue' && e.target !== $('#search') && !e.metaKey && !e.altKey && !e.ctrlKey) {
        e.preventDefault();
        $('#search').focus();
      }
    });
    dialog.addEventListener('cancel', e => { e.preventDefault(); closeDialog(); });
    dialog.addEventListener('click', e => {
      if (e.target === dialog) closeDialog();
    });
    if (page === 'queue') {
      const smallSearch = window.matchMedia('(max-width: 34rem)');
      const fitSearch = () => { $('#search').placeholder = smallSearch.matches ? 'Suche' : 'Titel oder Autor suchen'; };
      fitSearch();
      smallSearch.addEventListener('change', fitSearch);
      $('#search').addEventListener('input', e => {
        query.q = e.target.value;
        filtered();
      });
      $('#clear-search').addEventListener('click', () => {
        query.q = '';
        filtered();
        $('#search').focus();
      });
      $('#branch').addEventListener('change', e => {
        query.branch = e.target.value;
        filtered();
      });
    }
    document.addEventListener('click', e => {
      if (!e.target.closest('.account')) closeProfile();
      const row = e.target.closest('.loans tbody tr, .exception');
      // Let the native link handle keyboard activation. The rest of the row
      // is also tappable, without laying a link over selectable dates.
      if (row && !e.target.closest('button,a') && !window.getSelection()?.toString()) {
        row.querySelector('.record').click();
        return;
      }
      const link = e.target.closest('a');
      if (link && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
        if (link.matches('.record,.renewal-line')) keepPosition(link);
        if (link.hasAttribute('data-back')) link.hash = 'zurueck';
      }
      const button = e.target.closest('button');
      if (!button || button.disabled) return;
      const { period, sort, desc, act, book:id } = button.dataset;
      if (period) {
        query.period = period;
        filtered();
      } else if (sort) {
        closeDialog();
        query.desc = desc !== undefined ? desc === 'true' : sort === query.sort && !query.desc;
        query.sort = sort;
        filtered();
        focusTarget(desc !== undefined ? $('.sort-small') : $(`thead [data-sort="${sort}"]`),false);
      }
      switch (act) {
        case 'help': helpDialog(); break;
        case 'close': closeDialog(); break;
        case 'reset': resetDialog(); break;
        case 'confirm-reset':
          closeDialog();
          clearFilters();
          save(Library.clean);
          render();
          window.scrollTo(0,0);
          focusTarget($('#inhalt'),false);
          feedback('Alle zwölf Ausleihen wurden zurückgesetzt.');
          break;
        case 'clear':
          clearFilters();
          filtered();
          focusTarget($('#periods button'));
          break;
        case 'sort-menu': sortDialog(); break;
        case 'renew': renewDialog(find(id)); break;
        case 'blocked': blockedDialog(find(id)); break;
        case 'confirm-renew': change(pending,'renew'); break;
        case 'mark': change(pending || find(id),'mark'); break;
        case 'undo': change(find(id),'undo'); break;
        case 'revert': if (undoAction) change(undoAction.book,undoAction.action); break;
        case 'dismiss': hideFeedback(); break;
      }
    });
    window.addEventListener('storage', e => {
      if (!e.key || e.key === scopeKey) syncSaved();
    });
    window.addEventListener('pageshow', e => {
      syncSaved();
      if (e.persisted) {
        closeDialog();
        closeProfile();
        if (history.state?.pos) focusTarget(document.getElementById(history.state.pos.focus));
      }
    });
  }

  shell();
  render();
  bind();
  returnToList();
})();
