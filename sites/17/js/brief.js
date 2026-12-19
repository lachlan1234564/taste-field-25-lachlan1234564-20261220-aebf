(() => {
  const id = name => document.getElementById(name);
  const editor = id('editor');
  const all = selector => [...editor.querySelectorAll(selector)];
  const steps = all('[data-step]');
  const panes = all('[data-pane]');
  const columns = editor.querySelector('.edit-column');
  const paper = editor.querySelector('.paper');
  const serviceNames = { review:'Route review', signs:'Signage design', maps:'Visitor maps' };
  const referenceNames = { eastbank:'Eastbank Station', quay:'North Quay Museum' };
  const fields = ['name','type','location','team','from','to','people','problem','timing','budget'];
  const scopedName = 'brief-v1';
  const newBrief = () => ({
    ...Object.fromEntries(fields.map(key => [key, ''])),
    services: [], references: [], unsure:false, sample:false, step:0
  });
  const sample = {
    ...newBrief(), sample:true,
    name:'Hill Street Library', type:'Library', location:'Eastbank',
    team:'Library services team', from:'Main entrance', to:'Children’s room',
    people:'Families with prams and first-time visitors',
    problem:'The first sign for the children’s room is beside the stairs. Show the way to the lift before the corridor divides, then confirm the room at the lift doors.',
    services:['review','signs'], references:['eastbank'],
    timing:'Before the September 2027 reopening', budget:'A$12,000–15,000'
  };
  const draft = newBrief();
  function readDraft() {
    Object.assign(draft, newBrief());
    const saved = Pilot.read(scopedName);
    if (!saved || typeof saved !== 'object') return;
    fields.forEach(key => {
      if (typeof saved[key] === 'string') draft[key] = saved[key].slice(0, id(key).maxLength > 0 ? id(key).maxLength : 100);
    });
    for (const [key,names] of [['references',referenceNames], ['services',serviceNames]]) {
      if (Array.isArray(saved[key])) draft[key] = Object.keys(names).filter(x => saved[key].includes(x));
    }
    draft.sample = saved.sample === true;
    draft.unsure = saved.unsure === true;
    if ([0,1,2,3].includes(saved.step)) draft.step = saved.step;
  }
  readDraft();

  // Accept only public, known example identifiers. User text never enters the URL.
  const query = new URLSearchParams(location.search);
  if (!history.state?.applied) {
    const ref = query.get('reference');
    const service = query.get('service');
    if (Object.hasOwn(referenceNames, ref) && !draft.references.includes(ref)) draft.references.push(ref);
    if (Object.hasOwn(serviceNames, service) && !draft.services.includes(service)) draft.services.push(service);
    if (ref || service) Pilot.remember('applied', true);
  }

  let fileURL;
  let stored = false;
  const clean = key => draft[key].trim();
  function text(key, value) {
    const node = id(key);
    if (node.textContent !== value) node.textContent = value;
  }
  const populated = () => fields.some(key => clean(key)) || draft.unsure || draft.references.length || draft.services.length;
  const names = (list, dict) => list.map(key => dict[key]).join(', ');
  const join = values => values.filter(Boolean).join(' · ');
  const typeAndLocation = () => join([clean('type'),clean('location')]);
  const scope = () => names(draft.services,serviceNames) || 'To be decided';
  const needHelp = 'Help needed to choose a route.';

  function save() {
    stored = Pilot.write(scopedName, populated() ? draft : null);
    text('storage', stored ? 'Draft kept in this tab.' : 'Storage is off. Keep this page open.');
  }

  function fill() {
    for (const key of fields) id(key).value = draft[key];
    id('unsure').checked = draft.unsure;
    all('[data-reference]').forEach(box => box.checked = draft.references.includes(box.value));
    all('[data-service]').forEach(box => box.checked = draft.services.includes(box.value));
    refresh();
  }

  function input() {
    for (const key of fields) draft[key] = id(key).value;
    draft.unsure = id('unsure').checked;
    draft.services = all('[data-service]:checked').map(el => el.value);
    draft.references = all('[data-reference]:checked').map(el => el.value);
    for (const key of ['name','from','to']) {
      if (clean(key) || (key !== 'name' && draft.unsure)) clearError(key);
    }
    refresh();
    save();
  }

  function refresh() {
    id('endpoints').hidden = draft.unsure;
    id('from').required = id('to').required = !draft.unsure;
    id('reset').hidden = !populated();
    id('sample').hidden = draft.step !== 0 || fields.some(key => clean(key)) || draft.unsure;
    id('sample-label').hidden = !draft.sample;
    const items = {name:'Your project', from:'Starting point', to:'Destination'};
    for (const [key,fallback] of Object.entries(items)) {
      text('out-' + key, clean(key) || fallback);
      id('out-' + key).classList.toggle('empty', !clean(key));
    }
    text('out-type', typeAndLocation());
    text('out-team', clean('team') ? 'For ' + clean('team') : '');
    paper.querySelector('.preview-path').hidden = draft.unsure;
    id('out-unsure').hidden = !draft.unsure;
    for (const [block,key] of [['visitor','people'],['issue','problem'],['time','timing'],['budget','budget']]) {
      id(block + '-data').hidden = !clean(key);
      text('out-' + key, clean(key));
    }
    text('out-services', scope());
    if (draft.step === 0) {
      const included = names(draft.references, referenceNames);
      const service = draft.services.length === 1 ? serviceNames[draft.services[0]] : '';
      let start = 'Start with a place and one visitor route.';
      if (draft.sample) start = 'This sample is ready to edit or review.';
      else if (included) start = draft.references.length === 1 ? included + ' is included as a reference.' : 'Both case studies are included as references.';
      else if (service) start = service + ' is included in the scope.';
      text('intro-note', start + ' You can copy or download the finished brief. Nothing is sent.');
    }
    id('reference-data').hidden = !draft.references.length;
    all('[data-ref]').forEach(row => row.hidden = !draft.references.includes(row.dataset.ref));
    editor.querySelector('[data-edit-scope]').hidden = draft.step === 2;
  }

  function clearError(key) {
    id(key).removeAttribute('aria-invalid');
    id(key + '-error').hidden = true;
  }

  function missing(step) {
    if (step === 0) return clean('name') ? [] : ['name'];
    if (step === 1 && !draft.unsure) return ['from','to'].filter(key => !clean(key));
    return [];
  }

  function validate(step) {
    const errors = missing(step);
    errors.forEach(key => {
      id(key).setAttribute('aria-invalid','true');
      id(key + '-error').hidden = false;
    });
    if (errors.length) id(errors[0]).focus();
    return !errors.length;
  }

  function briefText() {
    const lines = [
      draft.sample ? 'Sample wayfinding brief' : 'Wayfinding brief',
      clean('name'), typeAndLocation(), clean('team') && 'For ' + clean('team')
    ].filter(Boolean);
    const block = (label, value) => { if (value) lines.push('', label, value); };
    block('Visitor route', draft.unsure ? needHelp : 'From ' + clean('from') + '\nTo ' + clean('to'));
    block('Visitors', clean('people'));
    block('What needs to change', clean('problem'));
    block('Design work', scope());
    block('Timing', clean('timing'));
    block('Budget', clean('budget'));
    block('Reference projects by Pilot House', names(draft.references,referenceNames));
    return lines.join('\n') + '\n';
  }

  function forgetDownload() {
    if (fileURL) URL.revokeObjectURL(fileURL);
    fileURL = undefined;
    id('download').removeAttribute('href');
    id('copy-text').value = '';
  }

  function prepareDownload() {
    fileURL = URL.createObjectURL(new Blob([briefText()], {type:'text/plain;charset=utf-8'}));
    id('download').href = fileURL;
    const base = clean('name').toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,60).replace(/^-+|-+$/g,'');
    id('download').download = (base || 'wayfinding') + '-brief.txt';
  }

  function show(step, focus = true) {
    draft.step = step;
    const final = step === 3;
    text('brief-title', final ? 'Review your brief' : 'Prepare a brief');
    text('intro-note', final ? 'Copy the text, download a file or print your brief. Nothing has been sent.' :
      'Start with a place and one visitor route. You can copy or download the finished brief. Nothing is sent.');
    editor.classList.toggle('review-mode', final);
    editor.querySelector('.editor-form').hidden = final;
    editor.querySelector('.review-actions').hidden = !final;
    paper.querySelector('.preview-label').textContent = final ? 'Wayfinding brief' : 'Brief preview';
    panes.forEach((pane,i) => pane.hidden = i !== step);
    steps.forEach((button,i) => {
      if (i === step) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    id('back').hidden = !step;
    id('continue').querySelector('span').textContent = ['Continue to route','Continue to scope','Review brief'][step] || '';
    id('manual').hidden = true;
    text('output-notice','');
    refresh();
    save();
    forgetDownload();
    if (final) prepareDownload();
    if (focus) {
      const heading = final ? id('brief-title') : panes[step].querySelector('h2');
      heading.focus({preventScroll:true});
      const top = final ? id('brief-title') : columns;
      if (top.getBoundingClientRect().top < 0 || top.getBoundingClientRect().top > innerHeight * .43)
        top.scrollIntoView({ block:'start' });
    }
  }

  function navigate(to) {
    if (to === 3) {
      for (const step of [0,1]) {
        if (missing(step).length) {
          if (step !== draft.step) show(step);
          validate(step);
          return;
        }
      }
    }
    show(to);
  }

  function advance() {
    if (draft.step < 3 && validate(draft.step)) navigate(draft.step + 1);
  }

  function loadSample() {
    const savedServices = [...draft.services];
    const savedRefs = [...draft.references];
    Object.assign(draft, sample);
    if (savedServices.length) draft.services = savedServices;
    if (savedRefs.length) draft.references = savedRefs;
    ['name', 'from', 'to'].forEach(clearError);
    fill();
    show(0);
    text('editor-status','Sample brief loaded. You can edit the details or go straight to Review.');
  }

  function clear() {
    id('confirm-reset').close();
    Object.assign(draft, newBrief());
    ['name', 'from', 'to'].forEach(clearError);
    fill();
    show(0);
    id('name').focus({preventScroll:true});
    text('editor-status','The draft has been cleared.');
  }

  id('copy').addEventListener('click', async () => {
    const value = briefText();
    id('manual').hidden = true;
    try {
      await navigator.clipboard.writeText(value);
      text('output-notice', 'Brief copied to clipboard.');
    } catch {
      id('manual').hidden = false;
      id('copy-text').value = value;
      text('output-notice', 'Automatic copying is unavailable. Copy the text below or download the file.');
      id('copy-text').focus();
      id('copy-text').select();
    }
  });
  id('print').addEventListener('click', () => window.print());
  id('download').addEventListener('click', () => text('output-notice', 'Check your downloads for ' + id('download').download + '.'));
  steps.forEach((button, i) => button.addEventListener('click', () => navigate(i)));
  id('continue').addEventListener('click', advance);
  id('back').addEventListener('click', () => navigate(draft.step - 1));
  id('edit').addEventListener('click', () => show(0));
  editor.querySelector('[data-edit-scope]').addEventListener('click', () => show(2));
  id('sample').addEventListener('click', loadSample);
  id('reset').addEventListener('click', () => id('confirm-reset').showModal());
  id('cancel-reset').addEventListener('click', () => id('confirm-reset').close());
  id('confirm-clear').addEventListener('click', clear);
  editor.querySelector('.editor-form').addEventListener('input', input);
  editor.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.isComposing && event.target.matches('input[type=text]')) {
      event.preventDefault();
      advance();
    }
  });

  function restore() {
    fill();
    if (draft.step === 3 && (missing(0).length || missing(1).length)) draft.step = 0;
    show(draft.step, false);
  }

  editor.hidden = false;
  restore();
  window.addEventListener('pageshow', event => {
    // History can restore older form controls after the script runs. A cached
    // document can also predate edits (or a clear) on another brief page.
    if (event.persisted && stored) {
      readDraft();
      ['name', 'from', 'to'].forEach(clearError);
      restore();
    } else {
      fill();
    }
  });
})();
