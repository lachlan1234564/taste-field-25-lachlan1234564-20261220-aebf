(() => {
  const {services, team, slots, choice, days, dayButton, remember, formatPrice} = Salon;
  const preview = document.querySelector('.day-preview');
  const options = preview.querySelectorAll('[data-quick]');
  const rail = preview.querySelector('.quick-days');
  const result = preview.querySelector('.quick-result');
  function update() {
    const {service, barber, day} = choice;
    const first = slots(day,service,barber)[0];
    for (const option of options) option.setAttribute('aria-pressed', String(option.dataset.quick === service));
    for (const item of rail.children) item.setAttribute('aria-pressed', String(item.dataset.day === day));
    preview.querySelector('[data-with]').textContent = barber === 'alle' ? '' : 'bei ' + team[barber].name;
    result.textContent = services[service].name + ' für ' + formatPrice(service) + ' · ab ' + first.time + ' Uhr';
  }
  function init() {
    const start = Math.floor(days.indexOf(choice.day)/5)*5;
    rail.replaceChildren(...days.slice(start,start+5).map(day => dayButton(day,day === choice.day)));
    update();
    preview.hidden = false;
  }
  preview.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.matches('[aria-pressed=true]')) return;
    const {day,quick} = button.dataset;
    remember(day ? {day,time:''} : {service:quick,time:''});
    update();
  });
  window.addEventListener('shop:restore',init);
  init();
})();
