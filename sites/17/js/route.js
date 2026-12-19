(() => {
  const root = document.querySelector('[data-route]');
  const scenes = new Map([...root.querySelectorAll('[data-scene]')].map(el => [el.dataset.scene, el]));
  const stops = [...root.querySelectorAll('[data-stop]')];
  const versions = [...root.querySelectorAll('[data-view]')];
  const names = stops.map(el => el.dataset.stop);
  const previous = root.querySelector('[data-previous]');
  const next = root.querySelector('[data-next]');
  const message = root.querySelector('.load-error');
  const live = root.querySelector('[data-announce]');
  const first = 'hall-after';
  let shown = first;
  let target = first;
  let revision = 0;
  const animation = { duration: 330, easing: 'cubic-bezier(.16,.76,.3,1)' };
  const captions = ['Go to the lift', 'Go to Platform 4', 'Back to the ticket hall'];

  function update(index, version, announce) {
    const active = scenes.get(shown);
    stops.forEach((stop, i) => {
      if (i === index) stop.setAttribute('aria-current', 'step');
      else stop.removeAttribute('aria-current');
      stop.classList.toggle('passed', i < index);
    });
    root.style.setProperty('--progress', index / (stops.length - 1));
    for (const button of versions) button.setAttribute('aria-pressed', String(button.dataset.view === version));
    if (!index && document.activeElement === previous) next.focus({preventScroll: true});
    previous.disabled = !index;
    next.querySelector('span').textContent = captions[index];
    if (announce) {
      const copy = active.querySelector('.route-text');
      live.textContent = [stops[index].textContent, version, copy.querySelector('h2').textContent,
        copy.querySelector('p').textContent].join('. ');
    }
    // Load the paired view, and the next approach, without delaying the first paint.
    const other = names[index] + '-' + (version === 'after' ? 'before' : 'after');
    const neighbour = names[(index + 1) % names.length] + '-' + version;
    for (const name of [other, neighbour]) scenes.get(name).querySelector('img').loading = 'eager';
  }

  async function select(index, version, remember = true) {
    if (!names[index] || !['before','after'].includes(version)) return;
    const intent = ++revision;
    const key = names[index] + '-' + version;
    const scene = scenes.get(key);
    target = key;
    message.textContent = '';
    root.removeAttribute('aria-busy');
    if (shown === key) return;
    const image = scene.querySelector('img');
    image.loading = 'eager';
    root.setAttribute('aria-busy', 'true');
    try {
      await Pilot.ready(image);
    } catch {
      if (intent === revision) {
        target = shown;
        root.removeAttribute('aria-busy');
        message.textContent = 'That view could not load. The previous view is still here. Please try again.';
      }
      return;
    }
    if (intent !== revision) return;
    const old = scenes.get(shown);
    const sameStop = shown.split('-')[0] === names[index];
    old.hidden = true;
    scene.hidden = false;
    shown = key;
    if (!Pilot.reduced.matches && image.animate && remember) {
      image.animate(sameStop ? [{ opacity: .64 }, { opacity: 1 }] :
        [{ clipPath: 'inset(0 0 0 10%)', opacity: .55 }, { clipPath: 'inset(0)', opacity: 1 }], animation);
      scene.querySelector('.route-text').animate([{opacity: .45, transform:'translateY(6px)'}, {opacity:1, transform:'translateY(0)'}], animation);
    }
    update(index, version, remember);
    root.removeAttribute('aria-busy');
    if (remember) {
      Pilot.remember('route', key);
      const view = image.getBoundingClientRect();
      // On a phone the next control can be a screen below the changed sign.
      if (view.top < -6 || (view.bottom > innerHeight && root.getBoundingClientRect().top > 36)) {
        root.scrollIntoView({block:'start', behavior: Pilot.reduced.matches ? 'instant' : 'smooth'});
      }
    }
  }

  function go(index) { select(index, target.split('-')[1]); }
  function changeView(version) { select(names.indexOf(target.split('-')[0]), version); }
  function keys(group) {
    group.forEach((button, i) => button.addEventListener('keydown', event => {
      if (event.ctrlKey || event.altKey || event.metaKey) return;
      const choices = { ArrowLeft: (i - 1 + group.length) % group.length, ArrowRight: (i + 1) % group.length, Home: 0, End: group.length - 1 };
      if (!Object.hasOwn(choices, event.key)) return;
      event.preventDefault();
      const choice = group[choices[event.key]];
      choice.focus({preventScroll:true});
      choice.click();
    }));
  }
  for (const [name, el] of scenes) el.hidden = name !== first;
  root.classList.add('ready');
  root.querySelectorAll('.stops,.versions,.route-actions').forEach(group => group.hidden = false);
  stops.forEach((button,i) => button.addEventListener('click', () => go(i)));
  versions.forEach(button => button.addEventListener('click', () => changeView(button.dataset.view)));
  previous.addEventListener('click', () => go(names.indexOf(target.split('-')[0]) - 1));
  next.addEventListener('click', () => go((names.indexOf(target.split('-')[0]) + 1) % names.length));
  keys(stops);
  keys(versions);
  update(0, 'after', false);
  const query = new URLSearchParams(location.search);
  const preset = query.get('stop') + '-' + (query.get('view') || 'after');
  const saved = history.state?.route;
  const restore = scenes.has(saved) ? saved : preset;
  if (scenes.has(restore)) {
    const [stop, version] = restore.split('-');
    select(names.indexOf(stop), version, false);
  }
})();
