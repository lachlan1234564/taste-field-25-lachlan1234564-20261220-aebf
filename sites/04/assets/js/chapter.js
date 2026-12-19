/* Show the next three times from the same local calendar as the booking page. */
(() => {
  const ui = document.querySelector('.next-times');
  if (!ui || !globalThis.Bellwether) return;
  const { repairs, diary, dateLabel, range, link } = Bellwether;
  const list = ui.querySelector('.suggestions');
  const fullList = ui.querySelector('.see-all');
  const arrow = fullList.querySelector('svg');
  function showTimes(event) {
    const repair = ui.querySelector('[name="preview"]:checked').value;
    const options = diary().flat().flatMap(day =>
      day.slots[repair].map(start => ({ day, start }))
    ).slice(0, 3);
    const rows = options.map(({ day, start }) => {
      const a = document.createElement('a');
      const span = document.createElement('span');
      const label = dateLabel(day.stamp, {weekday:'short',day:'numeric',month:'short'});
      const hours = range(start, repair);
      a.href = link(repair, day, start);
      const name = document.createElement('span');
      name.className = 'visually-hidden';
      name.textContent = ', ' + repairs[repair].name;
      span.className = 'range';
      span.append(hours, arrow.cloneNode(true));
      a.append(label + ' ', span, name);
      return a;
    });
    list.classList.toggle('updated', event?.type === 'change');
    list.replaceChildren(...rows);
    fullList.href = link(repair);
  }
  ui.hidden = false;
  ui.addEventListener('change', showTimes);
  window.addEventListener('pageshow', showTimes);
  showTimes();
})();
