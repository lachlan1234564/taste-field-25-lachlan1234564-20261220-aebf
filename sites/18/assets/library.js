/* Bogen's demonstration catalogue. Calendar offsets are whole days relative
   to the same reference day on every device, independent of its time zone. */
'use strict';

const Library = (() => {
  const epoch = Date.UTC(2026, 5, 17);
  const limit = 2;
  const increment = 14;
  const branches = Object.freeze({ mitte: 'Mitte', nordstadt: 'Nordstadt' });
  const periods = Object.freeze({ alle: 'Alle', late: 'Überfällig', soon: 'Bald fällig', later: 'Später' });
  // ID, title, author, branch, original due offset in this snapshot, prior renewals, hold
  const catalogue = [
    ['sommer', 'Der große Sommer', 'Ewald Arenz', 'mitte', -2, 0, false],
    ['mitternacht', 'Die Mitternachtsbibliothek', 'Matt Haig', 'nordstadt', -1, 0, true],
    ['bahnen', '22 Bahnen', 'Caroline Wahl', 'mitte', 0, 1, false],
    ['flusskrebse', 'Der Gesang der Flusskrebse', 'Delia Owens', 'nordstadt', 1, 2, false],
    ['klara', 'Klara und die Sonne', 'Kazuo Ishiguro', 'mitte', 3, 0, false],
    ['verwandlung', 'Die Verwandlung', 'Franz Kafka', 'nordstadt', 6, 0, false],
    ['wand', 'Die Wand', 'Marlen Haushofer', 'mitte', 9, 1, false],
    ['herkunft', 'Herkunft', 'Saša Stanišić', 'mitte', 12, 0, false],
    ['tschick', 'Tschick', 'Wolfgang Herrndorf', 'nordstadt', 14, 0, false],
    ['vermessung', 'Die Vermessung der Welt', 'Daniel Kehlmann', 'mitte', 17, 1, false],
    ['stolz', 'Stolz und Vorurteil', 'Jane Austen', 'nordstadt', 22, 0, true],
    ['prozess', 'Der Prozess', 'Franz Kafka', 'mitte', 26, 0, false]
  ].map(([id, title, author, branch, initial, prior, held]) =>
    Object.freeze({ id, title, author, branch, initial, prior, held, start: initial - prior * increment - 28 })
  );

  const formats = {
    numeric: { day:'2-digit', month:'2-digit' },
    short: { day:'numeric', month:'long', year:undefined },
    long: { day:'numeric', month:'long' },
    full: { day:'numeric', month:'long', weekday:'long' }
  };
  const formatters = Object.fromEntries(Object.entries(formats).map(([k, options]) =>
    [k, new Intl.DateTimeFormat('de-DE', { year:'numeric', ...options, timeZone:'UTC' })]
  ));
  function date(day, type = 'numeric') {
    const d = new Date(epoch + day * 86400000);
    return type === 'iso' ? d.toISOString().slice(0, 10) : formatters[type].format(d);
  }
  function period(day) {
    return day < 0 ? 'late' : day <= 7 ? 'soon' : 'later';
  }
  function status(day) {
    if (day === 0) return 'Heute fällig';
    if (day === 1) return 'Morgen fällig';
    if (day < 0) return day === -1 ? '1 Tag überfällig' : (-day) + ' Tage überfällig';
    return 'In ' + day + ' Tagen';
  }

  // Only local changes are stored. Never take a title, date or total from storage.
  // One digit per record: extra renewals (0–2), plus 3 if marked for return.
  const clean = '0'.repeat(catalogue.length);
  function rows(code = clean) {
    const digits = (typeof code === 'string' && /^[0-5]+$/.test(code) && code.length === clean.length) ? code : clean;
    return catalogue.map((book, i) => {
      const n = Number(digits[i]);
      const extra = book.held ? 0 : Math.min(n % 3, limit - book.prior);
      const count = book.prior + extra;
      const due = book.initial + extra * increment;
      const blocked = book.held ? 'Vorgemerkt' : count >= limit ? 'Limit erreicht' : '';
      const marked = Boolean(blocked && n >= 3);
      return { ...book, due, count, extra, blocked, marked, period:period(due) };
    });
  }
  function encode(items) {
    return items.map(b => b.extra + (b.marked ? 3 : 0)).join('');
  }
  function change(code, selected, action) {
    const items = rows(code);
    const book = items.find(b => b.id === selected.id);
    // A stale dialog or double activation must never apply a second change.
    if (!book || selected.count !== book.count || selected.marked !== book.marked) return null;
    if (action === 'renew' && !book.blocked) book.extra++;
    else if (action === 'undo' && book.extra > 0) {
      book.extra--;
      book.marked = false;
    } else if (action === 'mark' && book.blocked) book.marked = !book.marked;
    else return null;
    return encode(items);
  }
  function summary(items) {
    const totals = { alle:items.length, late:0, soon:0, later:0, available:0, marked:0, extended:0 };
    for (const book of items) {
      totals[book.period]++;
      if (!book.blocked) totals.available++;
      if (book.marked) totals.marked++;
      totals.extended += book.extra;
    }
    return totals;
  }
  // Match both typed umlaut substitutions and the base Latin letters.
  function normalize(s) {
    return s.toLocaleLowerCase('de').replaceAll('ß','ss').normalize('NFD').replace(/\p{M}/gu,'').trim();
  }
  function filter(items, { branch, q, sort, desc }) {
    const words = normalize(q).split(/\s+/);
    const visible = items.filter(b => {
      if (branch !== 'alle' && branch !== b.branch) return false;
      const term = b.title + ' ' + b.author;
      const str = normalize(term);
      const ascii = normalize(term.toLowerCase().replaceAll('ä','ae').replaceAll('ö','oe').replaceAll('ü','ue'));
      return words.every(w => str.includes(w) || ascii.includes(w));
    });
    const order = desc ? -1 : 1;
    return visible.sort((a,b) => {
      const compared = typeof a[sort] === 'string' ? a[sort].localeCompare(b[sort], 'de') : a[sort] - b[sort];
      return compared * order || a.due - b.due;
    });
  }
  return Object.freeze({ limit, increment, branches, periods, date, period, status, clean, rows, encode, change, summary, filter });
})();
