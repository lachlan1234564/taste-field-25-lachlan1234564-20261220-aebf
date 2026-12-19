(() => {
  const root = document.querySelector('[data-guide]');
  const choices = [...root.querySelectorAll('[data-room]')];
  const caption = root.querySelector('[data-instruction]');
  const description = document.querySelector('#map-desc');
  const directions = {
    painting: 'From the welcome desk, turn left. Follow the courtyard round to the right. Painting is the first gallery on your left, marked 1.',
    sculpture: caption.textContent,
    prints: 'From the welcome desk, turn right, then left at the courtyard. Walk to the end and look for the red 3 at the entrance to Prints.'
  };
  let drawing;
  function choose(room, animate = true) {
    if (!Object.hasOwn(directions, room)) return;
    if (drawing) drawing.cancel();
    for (const button of choices) button.setAttribute('aria-pressed', String(room === button.dataset.room));
    for (const path of root.querySelectorAll('[data-line], [data-area]')) {
      path.classList.toggle('selected', (path.dataset.line || path.dataset.area) === room);
    }
    const line = root.querySelector('.map-lines .selected');
    caption.textContent = description.textContent = directions[room];
    if (animate && !Pilot.reduced.matches && line.animate) {
      const distance = line.getTotalLength();
      drawing = line.animate(
        [{strokeDashoffset: distance, strokeDasharray: distance},
          {strokeDashoffset: 0, strokeDasharray: distance}],
        {duration: 610, easing: 'cubic-bezier(.35,.1,.05,1)'}
      );
    }
    Pilot.remember('room', room);
  }

  root.querySelector('[data-prompt]').hidden = false;
  root.querySelector('.choices').hidden = false;
  choices.forEach((button, index) => {
    button.addEventListener('click', () => choose(button.dataset.room));
    button.addEventListener('keydown', event => {
      if (event.altKey || event.metaKey || event.ctrlKey) return;
      const steps = {ArrowRight:1, ArrowDown:1, ArrowLeft:-1, ArrowUp:-1};
      if (!Object.hasOwn(steps, event.key)) return;
      event.preventDefault();
      const next = choices[(index + choices.length + steps[event.key]) % choices.length];
      next.focus({preventScroll:true});
      next.click();
    });
  });
  if (history.state?.room) choose(history.state.room, false);
})();
