/* Bellwether's example workshop diary. Dates are Leeds calendar dates and
   times are whole minutes after local midnight. No server clock is needed. */
(() => {
  'use strict';

  const repairs = {
    check: { name: 'Safety check', duration: 30, cost: 25 },
    service: { name: 'Service', duration: 90, cost: 72 }
  };
  const period = 30;
  const weeksToShow = 6;
  const dayMs = 86400000;
  const leeds = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit'
  });

  function localDay(now) {
    const parts = Object.fromEntries(leeds.formatToParts(now).map(({ type, value }) => [type, value]));
    return Date.UTC(+parts.year, +parts.month - 1, +parts.day);
  }
  function dateKey(day) { return new Date(day).toISOString().slice(0, 10); }
  function dateLabel(day, options = { weekday: 'long', day: 'numeric', month: 'long' }) {
    return new Date(day).toLocaleDateString('en-GB', { ...options, timeZone: 'UTC' });
  }
  function time(mins) {
    return String(Math.floor(mins / 60)).padStart(2, '0') + ':' + String(mins % 60).padStart(2, '0');
  }
  function range(start, repair) {
    return time(start) + '–' + time(start + repairs[repair].duration);
  }

  // One stand, open Tuesday to Saturday. Keep breaks and existing jobs in
  // the same list. Touching endpoints are fine, overlapping intervals aren't.
  const examples = [
    [[630, 690], [900, 930]],
    [[540, 600], [690, 720], [840, 870]],
    [[600, 630], [810, 900]],
    [[570, 660], [930, 990]],
    [[660, 720], [870, 930]],
    [[600, 660], [720, 750], [870, 930], [990, 1020]],
    [[540, 630], [810, 840], [930, 960]]
  ];
  function starts(open, close, blocked, duration) {
    const result = [];
    for (let start = open; start + duration <= close; start += period) {
      const end = start + duration;
      if (!blocked.some(([from, to]) => start < to && end > from)) result.push(start);
    }
    return result;
  }
  function getDay(stamp, today) {
    // Anchor jobs to actual dates so a future week's diary stays the
    // same when a rider returns later or another week comes into view.
    const week = Math.floor((stamp - Date.UTC(2026, 11, 22)) / (7 * dayMs));
    const weekday = new Date(stamp).getUTCDay();
    const index = week * 5 + weekday - 2;
    const pattern = ((index % examples.length) + examples.length) % examples.length;
    const key = dateKey(stamp);
    const holiday = ['12-25', '12-26', '01-01'].includes(key.slice(5));
    const open = 9 * 60;
    const close = weekday === 6 ? 15 * 60 : 17 * 60;
    const blocked = [[750, 810], ...examples[pattern]];
    const unavailable = stamp < today ? 'Past' : stamp === today ? 'Today' : holiday ? 'Closed' : '';
    const slots = {};
    for (const [id, repair] of Object.entries(repairs)) {
      slots[id] = unavailable ? [] : starts(open, close, blocked, repair.duration);
    }
    return { stamp, key, open, close, blocked, unavailable, slots };
  }
  function diary(now = new Date()) {
    // Offer whole days from tomorrow. Jump over Sunday and Monday.
    const today = localDay(now);
    let first = today + dayMs;
    while (new Date(first).getUTCDay() < 2) first += dayMs;
    const tuesday = first - (new Date(first).getUTCDay() - 2) * dayMs;
    const all = Array.from({ length: weeksToShow + 1 }, (_, wi) =>
      Array.from({ length: 5 }, (_, di) =>
        getDay(tuesday + (wi * 7 + di) * dayMs, today)));
    return all.filter(week => week.some(day => day.slots.check.length)).slice(0, weeksToShow);
  }
  function available(days, repair) {
    return days.filter(day => day.slots[repair].length > 0);
  }
  function valid(days, repair, key, start) {
    return !!days.find(day => day.key === key)?.slots[repair]?.includes(start);
  }
  function link(repair, day, start) {
    const query = new URLSearchParams({ repair });
    if (day) query.set('day', day.key);
    if (Number.isInteger(start)) query.set('time', time(start));
    return 'book.html?' + query;
  }

  globalThis.Bellwether = Object.freeze({
    repairs, dateLabel, time, range, diary, available, valid, link, starts, localDay
  });
})();
