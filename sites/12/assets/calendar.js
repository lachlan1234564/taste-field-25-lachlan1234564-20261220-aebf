(() => {
  'use strict';
  const U = window.Ufer;
  // One integer per calendar day. Crossing a change in summer time still counts as one night.
  const DAY = 86_400_000;
  const date = n => new Date(n * DAY);
  const day = (y,m,d) => Date.UTC(y, m - 1, d) / DAY;
  function read(text) {
    const input = String(text || '').trim();
    let y,m,d;
    const standardized = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input);
    const german = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/.exec(input) || /^(\d{2})(\d{2})(\d{4})$/.exec(input);
    if (standardized) [,y,m,d] = standardized;
    else if (german) [,d,m,y] = german;
    else return null;
    const n = day(+y,+m,+d);
    const t = date(n);
    if (+y < 1000 || t.getUTCFullYear() !== +y || t.getUTCMonth() + 1 !== +m || t.getUTCDate() !== +d) return null;
    return n;
  }
  const atHotel = new Intl.DateTimeFormat('de-AT',{year:'numeric',month:'numeric',day:'numeric', timeZone:'Europe/Vienna'});
  function today() {
    const parts = Object.fromEntries(atHotel.formatToParts(new Date()).map(p => [p.type,p.value]));
    return day(+parts.year,+parts.month,+parts.day);
  }
  const formatter = options => new Intl.DateTimeFormat('de-AT',{...options,timeZone:'UTC'});
  const monthLabel = formatter({month:'long',year:'numeric'});
  const weekdayLabel = formatter({weekday:'long',day:'numeric',month:'long',year:'numeric'});
  const dateLabel = formatter({day:'numeric',month:'long',year:'numeric'});
  const iso = n => date(n).toISOString().slice(0,10);
  const format = n => iso(n).split('-').reverse().join('.');
  const formal = n => dateLabel.format(date(n));
  U.date = {read, today, iso, format, formal};

  const calendar = document.getElementById('kalender');
  if (!calendar) return;
  const heading = calendar.querySelector('h2');
  const monthName = calendar.querySelector('#monat');
  const grid = calendar.querySelector('[role=grid]');
  const prev = calendar.querySelector('[data-previous]');
  const next = calendar.querySelector('[data-next]');
  const first = calendar.querySelector('[data-first]');
  const clear = calendar.querySelector('[data-clear]');
  const inputs = {anreise:document.getElementById('anreise'), abreise:document.getElementById('abreise')};
  const yearEnd = day(9999,12,31);
  let trigger, field, cursor, minimum, maximum, from, until;
  const shiftMonth = (n,delta) => {
    const d = date(n);
    const firstOfMonth = day(d.getUTCFullYear(),d.getUTCMonth()+1+delta,1);
    const lastOfMonth = day(d.getUTCFullYear(),d.getUTCMonth()+2+delta,0);
    return Math.min(lastOfMonth, firstOfMonth + d.getUTCDate()-1);
  };
  const constrain = n => Math.min(maximum,Math.max(minimum,n));
  const tabStop = () => grid.querySelector('[tabindex="0"]')?.focus({preventScroll:true});
  function render(focus = false) {
    const month = date(cursor);
    const start = cursor - month.getUTCDate() + 1;
    const end = day(month.getUTCFullYear(),month.getUTCMonth()+2,0);
    const begin = start - (date(start).getUTCDay()+6) % 7;
    const label = monthLabel.format(month);
    if (monthName.textContent !== label) monthName.textContent = label;
    const now = today();
    prev.disabled = start <= minimum;
    next.disabled = end >= maximum;
    let html = '<div role="row">' + ['Mo','Di','Mi','Do','Fr','Sa','So'].map(d => `<span role="columnheader">${d}</span>`).join('') + '</div>';
    for (let week = begin; week <= end; week += 7) {
      html += '<div role="row">';
      for (let n = week; n < week + 7; n++) {
        if (n < start || n > end) { html += '<div role="gridcell"></div>'; continue; }
        const range = (from !== null && until !== null && from < until && n >= from && n <= until)
          ? (n === from ? 'start-day' : n === until ? 'last-day' : 'within') : '';
        const selected = n === from || n === until;
        const disabled = n < minimum || n > maximum;
        const action = n === from ? ', Anreise' : n === until ? ', Abreise' : '';
        html += `<div role="gridcell" aria-selected="${selected}"${range ? ' class="' + range + '"' : ''}>
          <button type="button" data-day="${n}" tabindex="${n === cursor ? '0' : '-1'}" aria-label="${weekdayLabel.format(date(n))}${action}"${disabled ? ' disabled' : ''}${n === now ? ' aria-current="date"' : ''}>${n-start+1}</button>
        </div>`;
      }
      html += '</div>';
    }
    grid.innerHTML = html;
    if (focus) tabStop();
  }

  function begin(which) {
    field = which;
    const leaving = field === 'abreise';
    from = read(inputs.anreise.value);
    until = read(inputs.abreise.value);
    const now = today();
    minimum = leaving ? Math.min(yearEnd, Math.max(now,from ?? now) + 1) : now;
    maximum = leaving ? yearEnd : yearEnd - 1;
    cursor = constrain((leaving ? until : from) ?? minimum);
    heading.textContent = leaving ? 'Abreise wählen' : 'Anreise wählen';
    first.textContent = leaving ? 'Früheste Abreise' : 'Heute';
    clear.hidden = !inputs[field].value;
    render();
    if (!calendar.open) calendar.showModal();
    calendar.scrollTop = 0;
    tabStop();
  }
  function pick(n) {
    if (n != null && (n < minimum || n > maximum)) return;
    inputs[field].value = n == null ? '' : format(n);
    inputs[field].dispatchEvent(new Event('input',{bubbles:true}));
    inputs[field].dispatchEvent(new Event('change',{bubbles:true}));
    if (n !== null && field === 'anreise' && (until === null || until <= n)) {
      begin('abreise');
      return;
    }
    calendar.close();
  }
  for (const btn of document.querySelectorAll('[data-calendar]')) {
    btn.addEventListener('click', () => {
      trigger = btn;
      begin(btn.dataset.calendar);
    });
    inputs[btn.dataset.calendar].addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' && e.altKey) { e.preventDefault(); btn.click(); }
    });
  }
  function move(delta) {
    cursor = constrain(shiftMonth(cursor,delta));
    render();
    if ((delta < 0 ? prev : next).disabled) tabStop();
  }
  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  first.addEventListener('click', () => pick(minimum));
  clear.addEventListener('click', () => pick(null));
  calendar.querySelector('[data-close]').addEventListener('click', () => calendar.close());
  calendar.addEventListener('close', () => trigger?.focus({preventScroll:true}));
  calendar.addEventListener('click', e => {
    if (e.target !== calendar) return;
    const {top,left,bottom,right} = calendar.getBoundingClientRect();
    if (e.clientY < top || e.clientY > bottom || e.clientX < left || e.clientX > right) calendar.close();
  });
  grid.addEventListener('click', e => {
    const button = e.target.closest('button[data-day]');
    if (button && !button.disabled) pick(Number(button.dataset.day));
  });
  grid.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const wd = (date(cursor).getUTCDay()+6) % 7;
    const moves = {ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7,Home:-wd,End:6-wd};
    if (Object.hasOwn(moves,e.key)) cursor += moves[e.key];
    else if (e.key === 'PageUp' || e.key === 'PageDown') cursor = shiftMonth(cursor,(e.key === 'PageUp' ? -1 : 1) * (e.shiftKey ? 12 : 1));
    else return;
    e.preventDefault();
    cursor = constrain(cursor);
    render(true);
  });
})();
