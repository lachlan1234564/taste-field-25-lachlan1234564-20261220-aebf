(() => {
  'use strict';
  const { repairs, diary, available, valid, time, range, dateLabel } = Bellwether;
  const find = selector => document.querySelector(selector);
  const set = (selector, text) => { find(selector).textContent = text; };
  const editor = find('#editor');
  const result = find('#result');
  const jobs = [...editor.querySelectorAll('[name="repair"]')];
  const notes = find('#bike-notes');
  const weekBack = find('#prev-week');
  const weekNext = find('#next-week');
  const review = find('#review');
  const initialHeading = find('#booking-title').cloneNode(true);
  const demoCopy = find('#demo').textContent;
  const weeks = diary();
  const days = weeks.flat();
  const query = new URLSearchParams(location.search);
  let repair, day, start, week;
  let stage = 'edit';
  let useHistory = true;

  function firstDay(id) { return available(days, id)[0]; }
  const formatDay = (day, options) => dateLabel(day.stamp, options);
  const shortDay = day => formatDay(day, { weekday: 'short', day: 'numeric', month: 'short' });
  function weekText(entries) {
    const first = entries[0], last = entries[entries.length - 1];
    const newYear = first.key.slice(0, 4) !== last.key.slice(0, 4);
    const newMonth = first.key.slice(5, 7) !== last.key.slice(5, 7);
    const month = newYear ? 'short' : 'long';
    const from = formatDay(first, {
      day: 'numeric', month: newMonth ? month : undefined, year: newYear ? 'numeric' : undefined
    });
    return from + '–' + formatDay(last, { day: 'numeric', month, year: 'numeric' });
  }

  // The address never contains notes. Session-history entries let browser
  // Back and Forward return to the same job, slot and review on this page.
  function remember(next = stage, push = false) {
    const data = { repair, key: day.key, start, note: notes.value, stage: next };
    const fragment = next === 'edit' ? '' : next === 'review' ? '#summary' : '#finished';
    const address = location.href.split('#')[0] + fragment;
    if (!useHistory) return;
    try {
      history[push ? 'pushState' : 'replaceState'](data, '', address);
    } catch (error) {
      // Some embedded file viewers do not allow session history changes.
      // Keep the appointment editable in memory in those viewers.
      if (error.name !== 'SecurityError') throw error;
      useHistory = false;
    }
  }
  function announce(text = '') {
    set('#change-note', text);
  }

  function option(group, value, labelText, selected, disabled = false) {
    const label = document.createElement('label');
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.className = 'visually-hidden';
    radio.name = group;
    radio.value = value;
    radio.setAttribute('aria-label', labelText);
    radio.checked = selected;
    radio.disabled = disabled;
    label.append(radio);
    return label;
  }
  function part(text, className) {
    const span = document.createElement('span');
    span.className = className;
    span.textContent = text;
    return span;
  }
  function refreshDays() {
    const entries = weeks[week];
    set('#week-title', weekText(entries));
    weekBack.disabled = week === 0;
    weekNext.disabled = week === weeks.length - 1;
    const labels = entries.map(item => {
      const disabled = !item.slots[repair].length;
      const reason = item.unavailable || (disabled ? 'No times' : '');
      const descriptor = formatDay(item) + (reason ? ', ' + reason : '');
      const label = option('day', item.key, descriptor, !disabled && item.key === day.key, disabled);
      label.append(
        part(formatDay(item, { weekday: 'short' }), 'weekday'),
        part(formatDay(item, { day: 'numeric' }), 'day-number')
      );
      if (reason) label.append(part(reason, 'reason'));
      return label;
    });
    const list = find('#day-list');
    list.replaceChildren(list.querySelector('legend'), ...labels);
  }

  function refreshSlots() {
    const { duration } = repairs[repair];
    const buttons = day.slots[repair].map(minute => {
      const label = option('start', time(minute), time(minute) + ' to ' + time(minute + duration), minute === start);
      label.append(part(time(minute), 'start-time'));
      return label;
    });
    const list = find('#slots');
    list.replaceChildren(...buttons);
    if (!buttons.length) {
      const jump = document.createElement('button');
      jump.type = 'button';
      jump.className = 'text-link';
      jump.textContent = 'Find the next available day';
      jump.addEventListener('click', () => {
        day = available(days, repair).find(d => d.stamp > day.stamp) || firstDay(repair);
        week = weeks.findIndex(entries => entries.includes(day));
        refreshDays();
        refreshSlots();
        refreshChoice();
        remember();
        find('[name="day"]:checked').focus();
      });
      list.append(jump);
    }
  }
  function refreshChoice() {
    const job = repairs[repair];
    const complete = valid(days, repair, day.key, start);
    let slotInfo = 'Showing ' + job.duration + '-minute slots in Leeds time.';
    if (complete) slotInfo = range(start, repair) + ' · ' + job.duration + ' minutes, Leeds time.';
    if (!day.slots[repair].length) slotInfo = 'No ' + job.duration + '-minute slots are left this week.';
    set('#slot-info', slotInfo);
    set('#chosen-item', job.name + ' · £' + job.cost);
    set('#chosen-time', complete
      ? shortDay(day) + ' · ' + range(start, repair)
      : 'Select a start time to continue.');
    review.disabled = !complete;
  }
  function refresh() {
    jobs.forEach(radio => { radio.checked = radio.value === repair; });
    refreshDays();
    refreshSlots();
    refreshChoice();
  }

  function selectRepair(value) {
    const oldDay = day;
    const oldStart = start;
    repair = value;
    if (!day.slots[repair].length) {
      day = available(days, repair).find(d => d.stamp > day.stamp) || firstDay(repair);
      week = weeks.findIndex(entries => entries.includes(day));
      start = null;
      announce('No ' + repairs[repair].duration + '-minute slots on ' + shortDay(oldDay) +
        '. Showing ' + shortDay(day) + ' instead.');
    } else if (oldStart !== null && !valid(days, repair, day.key, oldStart)) {
      start = null;
      announce('There isn’t room for ' + repairs[repair].duration + ' minutes at ' + time(oldStart) +
        '. Choose another start time.');
    } else {
      announce('');
    }
    refresh();
  }

  function stepWeek(direction) {
    const next = week + direction;
    if (!weeks[next]) return;
    week = next;
    day = available(weeks[week], repair)[0] || available(weeks[week], 'check')[0];
    start = null;
    announce('');
    refresh();
    remember();
    if (weekNext.disabled) weekBack.focus({ preventScroll: true });
    if (weekBack.disabled) weekNext.focus({ preventScroll: true });
  }
  function fillSummary() {
    const job = repairs[repair];
    set('#review-repair', job.name);
    set('#review-duration', job.duration + ' minutes');
    set('#review-price', '£' + job.cost);
    set('#review-date', formatDay(day, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
    set('#review-time', range(start, repair) + ' (Leeds time)');
    set('#review-notes', notes.value.trim());
    find('#note-row').hidden = !notes.value.trim();
    // Reuse the image that has already loaded beside the selected repair.
    const original = jobs.find(radio => radio.checked).parentNode.querySelector('img');
    find('.job-art').replaceChildren(original.cloneNode(true));
  }
  function show(next, moveFocus = true) {
    stage = next;
    const editing = stage === 'edit';
    const complete = stage === 'complete';
    editor.hidden = !editing;
    result.hidden = editing;
    find('.finish').hidden = !complete;
    const heading = find('#booking-title');
    if (editing) {
      heading.replaceChildren(...initialHeading.cloneNode(true).childNodes);
      set('#demo', demoCopy);
    } else {
      fillSummary();
      heading.textContent = complete ? 'Demo booking complete' : 'Review your booking';
      set('#demo', complete
        ? 'No appointment has been made. Nothing was sent to the workshop.'
        : 'Check the repair, date and time before confirming this demo booking.');
      find('#confirm-actions').hidden = complete;
      find('#complete-actions').hidden = !complete;
    }
    document.title = heading.textContent + ' | Bellwether, Leeds';
    if (moveFocus) {
      heading.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }

  function restore(saved, moveFocus = false) {
    const requested = saved?.repair ?? query.get('repair');
    const recognised = Object.hasOwn(repairs, requested);
    repair = recognised ? requested : 'check';
    const key = saved ? saved.key : query.get('day');
    const requestedDay = days.find(d => d.key === key);
    day = requestedDay?.slots[repair].length ? requestedDay : firstDay(repair);
    week = weeks.findIndex(entries => entries.includes(day));
    const stamp = saved ? saved.start : query.get('time');
    start = recognised && requestedDay === day
      ? day.slots[repair].find(value => saved ? value === stamp : time(value) === stamp) ?? null
      : null;
    notes.value = saved?.note ?? '';
    if (requested && !recognised) {
      announce('That repair isn’t listed. Choose a repair and a start time.');
    } else if (key && requestedDay !== day) {
      announce('That day isn’t available for this repair. Showing ' + shortDay(day) + ' instead.');
    } else if (stamp !== null && start === null) {
      announce('That time isn’t available. Choose another start time.');
    } else {
      announce('');
    }
    const next = start !== null && ['review','complete'].includes(saved?.stage) ? saved.stage : 'edit';
    refresh();
    show(next, moveFocus);
    remember();
  }
  function checkTime() {
    // A calendar day can roll over while this tab is open.
    const timeline = diary();
    if (valid(timeline.flat(), repair, day.key, start)) return true;
    weeks.splice(0, weeks.length, ...timeline);
    days.splice(0, days.length, ...timeline.flat());
    day = firstDay(repair);
    start = null;
    week = weeks.findIndex(entries => entries.includes(day));
    refresh();
    show('edit');
    announce('The diary has changed. Please choose a new start time.');
    remember();
    return false;
  }
  editor.addEventListener('change', event => {
    const input = event.target;
    if (input.name === 'repair') {
      selectRepair(input.value);
    } else if (input.name === 'day') {
      day = days.find(d => d.key === input.value);
      start = null;
      announce('');
      refreshSlots();
      refreshChoice();
    } else if (input.name === 'start') {
      start = day.slots[repair].find(value => time(value) === input.value) ?? null;
      announce('');
      refreshChoice();
    }
    remember();
  });
  weekBack.addEventListener('click', () => stepWeek(-1));
  weekNext.addEventListener('click', () => stepWeek(1));

  review.addEventListener('click', () => {
    if (!checkTime()) return;
    remember('edit');
    remember('review', true);
    show('review');
  });
  find('#edit').addEventListener('click', () => {
    if (useHistory && history.state?.stage === 'review') {
      history.back();
    } else {
      show('edit', false);
      review.focus();
    }
  });
  find('#confirm').addEventListener('click', () => {
    if (!checkTime()) return;
    remember('complete');
    show('complete');
  });
  find('#again').addEventListener('click', () => {
    restore({ repair: 'check', key: null, start: null, note: '', stage: 'edit' }, true);
  });
  // On this page, jumping to the top must not add an extra history entry
  // between review and Edit or discard the selected time.
  for (const jump of document.querySelectorAll('.top-link, .skip, .menu [aria-current="page"]')) {
    jump.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (jump.closest('.menu') && stage !== 'edit') {
        find(stage === 'complete' ? '#again' : '#edit').click();
        return;
      }
      const target = jump.classList.contains('top-link') ? find('.menu .brand') : find('#booking-title');
      target.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: 'instant' });
    });
  }
  window.addEventListener('popstate', event => {
    if (!event.state?.stage) return;
    const backToEditor = event.state.stage === 'edit' && stage !== 'edit';
    restore(event.state, !backToEditor);
    if (backToEditor) {
      requestAnimationFrame(() => {
        if (!review.disabled) review.focus({ preventScroll: true });
        else find('[name="repair"]:checked').focus();
      });
    }
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) restore(history.state);
  });
  restore(history.state);
})();
