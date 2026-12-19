'use strict';
(() => {
  const stay = window.HausUfer;
  const dialog = document.querySelector('#kalender');
  if (!stay || !dialog) return;

  const {dayNumber, toISO, formatDay, todayVienna} = stay;
  const find = selector => dialog.querySelector(selector);
  const months = find('.months');
  const summary = Array.from(dialog.querySelectorAll('[data-mode]'));
  const status = find('.calendar-status');
  const apply = find('[data-apply]');
  const small = matchMedia('(max-width: 760px)');
  const monthFormat = new Intl.DateTimeFormat('de-AT', {year:'numeric',month:'long',timeZone:'UTC'});
  const week = ['Mo','Di','Mi','Do','Fr','Sa','So'];
  const monthOf = day => {
    const d = new Date(day * 86400000);
    return d.getUTCFullYear() * 12 + d.getUTCMonth();
  };
  const first = month => Date.UTC(Math.floor(month/12), month%12, 1) / 86400000;
  const weekDay = day => new Date(day * 86400000 + 6 * 86400000).getUTCDay();
  const limit = dayNumber('9999-12-31');
  const lastMonth = monthOf(limit);
  let opener, today, leftMonth, cursor, mode, start, end, cleared;

  function minimum() { return mode === 1 ? start + 1 : today; }
  function maximum() { return limit - (mode === 0 ? 1 : 0); }
  function count() { return small.matches ? 1 : 2; }
  function inBounds(day) { return Math.min(maximum(),Math.max(minimum(),day)); }
  function seeDay(day) {
    const target = monthOf(day);
    if (target < leftMonth) leftMonth = target;
    else if (target >= leftMonth + count()) leftMonth = target - count() + 1;
    leftMonth = Math.min(leftMonth,lastMonth-count()+1);
  }
  function label(month) {
    return monthFormat.format(new Date(first(month)*86400000));
  }
  function focusCursor() {
    const el = find('[data-day="' + cursor + '"]');
    el?.focus({preventScroll:true});
    if (el && (el.getBoundingClientRect().bottom > dialog.getBoundingClientRect().bottom || el.getBoundingClientRect().top < dialog.getBoundingClientRect().top)) {
      el.scrollIntoView({block:'nearest',behavior:'instant'});
    }
  }
  function monthHTML(month) {
    const begin = first(month);
    const finish = first(month + 1);
    const gridStart = begin - weekDay(begin);
    const head = `<h3 id="month-${month}">${label(month)}</h3>`;
    let html = '<section class="month">' + head +
      `<table role="grid" aria-labelledby="month-${month}" aria-describedby="calendar-help"><thead><tr>` +
      week.map(name=>'<th scope="col">'+name+'</th>').join('') + '</tr></thead><tbody>';
    for (let i=0;i<6;i++) {
      html += '<tr>';
      for (let j=0;j<7;j++) {
        const day = gridStart + 7*i + j;
        if (day < begin || day >= finish) { html += '<td></td>'; continue; }
        const iso = toISO(day);
        const selected = day === start || day === end;
        const between = start !== null && end !== null && day > start && day < end;
        const disabled = day < minimum() || day > maximum();
        const remark = day === start ? ', Anreise' : day === end ? ', Abreise' : '';
        const className = [selected ? 'selected-day' : '', between ? 'between' : '', today === day ? 'today' : ''].join(' ').trim();
        html += `<td class="${className}" aria-selected="${selected || between}"><button type="button" data-day="${day}" data-date="${iso}" tabindex="${day === cursor ? '0' : '-1'}" aria-label="${formatDay(iso,'full') + remark}"${disabled ? ' disabled' : ''}${today === day ? ' aria-current="date"' : ''}>${day - begin + 1}</button></td>`;
      }
      html += '</tr>';
    }
    return html + '</tbody></table></section>';
  }

  function paint(focus = false) {
    summary.forEach((button,i) => {
      button.setAttribute('aria-pressed', String(mode === i));
      const value = i === 0 ? start : end;
      button.querySelector('strong').textContent = value === null ? 'Datum wählen' : formatDay(toISO(value));
      button.disabled = i === 1 && start === null;
    });
    const before = find('[data-month="-1"]');
    const after = find('[data-month="1"]');
    before.disabled = leftMonth <= monthOf(minimum());
    after.disabled = leftMonth + count() - 1 >= monthOf(maximum());
    const complete = start !== null && end !== null;
    const remove = cleared && stay.dates.some(Boolean);
    apply.disabled = !complete && !remove;
    apply.textContent = remove ? 'Daten entfernen' : 'Daten übernehmen';
    const period = label(leftMonth) + (count() === 1 ? '' : ' und ' + label(leftMonth+1));
    const message = complete ?
      'Zimmer ' + stay.roomName + ' · ' + stay.lengthLabel(end-start) + ' · ' + stay.currency((end-start) * stay.rate) :
      mode === 0 ? 'Bitte wählen Sie Ihre Anreise.' : 'Bitte wählen Sie Ihre Abreise.';
    status.innerHTML = '<span class="sr-only">' + period + '. </span>' + message;
    months.innerHTML = monthHTML(leftMonth) + (count() === 2 ? monthHTML(leftMonth + 1) : '');
    if (focus) focusCursor();
  }

  function select(day) {
    if (day < minimum() || day > maximum()) return;
    cleared = false;
    if (mode === 0) {
      start = day;
      end = null;
      mode = 1;
      cursor = day+1;
    } else {
      end = day;
      mode = 0;
      cursor = inBounds(day);
    }
    seeDay(cursor);
    paint(true);
  }
  function open(button) {
    opener = button;
    today = dayNumber(todayVienna());
    const [arrival,departure] = stay.dates;
    start = arrival && dayNumber(arrival) >= today && dayNumber(arrival) < limit ? dayNumber(arrival) : null;
    end = start !== null && dayNumber(departure) > start ? dayNumber(departure) : null;
    cleared = false;
    mode = start !== null ? Number(button.dataset.openDate) : 0;
    cursor = inBounds(mode === 0 ? (start ?? today) : (end ?? start + 1));
    leftMonth = monthOf(cursor);
    seeDay(cursor);
    paint();
    dialog.showModal();
    dialog.scrollTop = 0;
    focusCursor();
  }

  for (const button of document.querySelectorAll('[data-open-date]')) {
    button.addEventListener('click', () => open(button));
  }
  for (const button of summary) {
    button.addEventListener('click', () => {
      mode = Number(button.dataset.mode);
      cursor = inBounds((mode ? end : start) ?? minimum());
      seeDay(cursor);
      paint(true);
    });
  }

  dialog.addEventListener('click', event => {
    if (event.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
    }
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    if (button.hasAttribute('data-day')) select(Number(button.dataset.day));
    if (button.hasAttribute('data-month')) {
      leftMonth += Number(button.dataset.month);
      const activeMonth = Math.min(leftMonth + count()-1,Math.max(monthOf(cursor),leftMonth));
      cursor = inBounds(first(activeMonth));
      paint();
      if (button.disabled) focusCursor();
    }
    if (button.hasAttribute('data-close')) dialog.close();
    if (button.hasAttribute('data-clear')) {
      start = end = null;
      mode = 0;
      cleared = true;
      leftMonth = monthOf(today);
      cursor = today;
      paint(true);
    }
    if (button.hasAttribute('data-apply')) {
      stay.setDates(start === null ? '' : toISO(start), end === null ? '' : toISO(end));
      dialog.close();
    }
  });
  dialog.addEventListener('close', () => opener?.focus({preventScroll:true}));
  months.addEventListener('keydown', event => {
    if (!event.target.hasAttribute('data-day')) return;
    const day = Number(event.target.dataset.day);
    const delta = {ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -weekDay(day), End: 6-weekDay(day)};
    let next;
    if (Object.hasOwn(delta,event.key)) next = day + delta[event.key];
    else if (event.key === 'PageUp' || event.key === 'PageDown') {
      const target = monthOf(day) + (event.key === 'PageUp' ? -1 : 1) * (event.shiftKey ? 12 : 1);
      next = Math.min(first(target) + day - first(monthOf(day)), first(target+1)-1);
    } else return;
    event.preventDefault();
    cursor = inBounds(next);
    seeDay(cursor);
    paint(true);
  });
  small.addEventListener('change', () => {
    if (!dialog.open) return;
    const refocus = months.contains(document.activeElement);
    seeDay(cursor);
    paint(refocus);
  });
})();
