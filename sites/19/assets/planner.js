(() => {
  'use strict';
  const get = (selector, root=document) => root.querySelector(selector);
  const all = (selector, root=document) => [...root.querySelectorAll(selector)];
  const {shows, conflicts} = JSON.parse(get('#festival-data').textContent);
  const show = id => shows.find(s => s.id === id);
  const order = ids => shows.filter(s => ids.has(s.id)).map(s => s.id);
  const pairs = ids => conflicts.filter(c => ids.has(c.a) && ids.has(c.b));
  const count = (n,noun) => String(n) + ' ' + noun + (n===1?'':noun.endsWith('clash')?'es':'s');
  const summary = ids => count(ids.size,'set') + ' · ' + (pairs(ids).length ? count(pairs(ids).length,'clash') : 'No clashes');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const status = get('[data-status]');
  const dialog = get('.conflict-dialog');
  const toast = get('.toast');
  const editor = get('[data-editor]');
  const field = get('#evening-title');
  const key = 'needlework-2027:' + location.pathname.slice(0,location.pathname.lastIndexOf('/')+1);
  const bookmarks = all('[data-save]');
  let saved = new Set();
  let beforeUndo, returnTo, toastTimer, opener, choice = null;
  const fileMode = location.protocol === 'file:';
  let inStorage = true;
  let editing = false;

  // Use localStorage when possible. On file URLs each HTML document may
  // have its own storage area, so also carry just the six picks in links.
  function readPlan(useLink = false) {
    const bits = new URL(location.href).searchParams.get('sets');
    const hasPlan = bits !== null && /^\d{1,2}$/.test(bits) && Number(bits) < 64;
    if (inStorage && !(useLink && fileMode && hasPlan)) {
      try {
        const data = localStorage.getItem(key);
        if (data !== null) {
          const list = JSON.parse(data);
          if (Array.isArray(list)) return new Set(list.filter(id=>show(id)));
        }
      } catch { inStorage = false; }
    }
    const mask = hasPlan && (fileMode || !inStorage) ? Number(bits) : 0;
    return new Set(shows.filter((_,i) => mask & (1 << i)).map(s=>s.id));
  }
  function carryPlan() {
    const mask = shows.reduce((n,s,i) => saved.has(s.id) ? n+(1<<i) : n,0);
    function setParam(url) {
      if (mask || (fileMode && location.search.includes('sets='))) url.searchParams.set('sets',String(mask));
      else url.searchParams.delete('sets');
      return url;
    }
    for (const link of all('a[href]')) {
      const name = link.getAttribute('href').split(/[?#]/)[0];
      if (!/^[a-z-]+\.html$/.test(name)) continue;
      const u = setParam(new URL(link.href, location.href));
      link.setAttribute('href', name+u.search+u.hash);
    }
    try { history.replaceState(history.state,'',setParam(new URL(location.href)).href); } catch {}
    all('[data-storage-hint]').forEach(p=>p.textContent='Kept in this link while you browse.');
    all('[data-saving-note]').forEach(p=>p.textContent='Your choices travel with the links on this site.');
  }
  function writePlan() {
    if (!inStorage) return;
    try { localStorage.setItem(key,JSON.stringify(order(saved))); }
    catch { inStorage = false; }
  }
  function announce(text) {
    status.textContent = '';
    requestAnimationFrame(() => { status.textContent = text; });
  }
  function hideToast(focus = false) {
    clearTimeout(toastTimer);
    if (focus && toast.contains(document.activeElement)) focusVisible(returnTo);
    toast.hidden = true;
  }
  function countdown() {
    clearTimeout(toastTimer);
    if (!toast.contains(document.activeElement) && !toast.matches(':hover')) {
      toastTimer = setTimeout(hideToast,6500);
    }
  }
  toast.addEventListener('mouseenter',()=>clearTimeout(toastTimer));
  toast.addEventListener('mouseleave',countdown);
  toast.addEventListener('focusin',()=>clearTimeout(toastTimer));
  toast.addEventListener('focusout',()=>requestAnimationFrame(countdown));
  get('[data-dismiss-toast]').addEventListener('click',()=>hideToast(true));
  function notify(text) {
    get('[data-notice]').textContent = text;
    toast.hidden = false;
    announce(text + ' Undo is available.');
    countdown();
  }
  function focusVisible(node) {
    if (node?.getClientRects().length) node.focus({preventScroll:true});
    else (get('[data-edit]:not([hidden])',get('[data-empty]:not([hidden])') || get('[data-has-plan]:not([hidden])') || document)
      || get('[data-my-link]')).focus({preventScroll:true});
  }
  function updateRows(root, ids, mode) {
    if (!root) return;
    for (const row of all('[data-row]',root)) {
      row.hidden = mode === 'mine' && !ids.has(row.dataset.row);
    }
    for (const group of all('[data-group]',root)) {
      const names = group.dataset.group.split(' ');
      group.hidden = mode==='mine' && !names.some(id=>ids.has(id));
      if (names.length === 1) continue;
      const active = names.every(id=>ids.has(id));
      const showPair = mode !== 'mine' || active;
      group.classList.toggle('is-pair',showPair);
      group.classList.toggle('both-picked',active);
      get('.overlap',group).hidden = !showPair;
    }
  }
  function render() {
    const total = saved.size;
    const clashes = pairs(saved).length;
    document.body.classList.toggle('has-saved',total>0);
    document.body.classList.toggle('has-clash',clashes>0);
    const chip = get('[data-count]');
    chip.hidden = !total;
    chip.textContent = total || '';
    get('[data-my-link]').setAttribute('aria-label','My evening, ' + count(total,'saved set'));
    all('[data-small-count]').forEach(el => el.textContent = '('+total+')');
    all('[data-summary]').forEach(p => p.textContent = summary(saved));
    all('[data-empty]').forEach(el=>el.hidden = total>0);
    all('[data-has-plan]').forEach(el=>el.hidden = total===0);
    all('[data-mini]').forEach(el=>el.hidden = !saved.has(el.dataset.mini));
    all('[data-block]').forEach(el=>el.toggleAttribute('data-chosen',saved.has(el.dataset.block)));
    const end = get('[data-home-plan]');
    if (end) {
      end.textContent = total ? (total===1 ? 'You’ve saved one set.' : 'You’ve saved '+total+' sets.')
        + (clashes ? ' Check '+(clashes===1?'one time clash.':'two time clashes.') : ' No time clashes.')
        : 'Save the sets you want to catch and check which times overlap.';
    }
    for (const btn of bookmarks) {
      const id = btn.dataset.save;
      const savedNow = saved.has(id);
      const name = show(id).name;
      const label = savedNow ? 'Remove ' + name + ' from my evening' : 'Save ' + name + ' to my evening';
      btn.title = label;
      const full = btn.dataset.style === 'full';
      const accessible = full
        ? (savedNow ? 'Remove set, ' : 'Add to my evening, ') + name
        : (savedNow && btn.dataset.style==='text' ? 'Saved. ' : '') + label;
      btn.setAttribute('aria-label',accessible);
      btn.setAttribute('aria-pressed',String(savedNow));
      const text = get('span',btn);
      if (text) text.textContent = full ? (savedNow ? 'Remove set' : 'Add to my evening') : (savedNow ? 'Saved' : 'Save');
    }
    updateRows(get('.set-list-all'),saved,'all');
    updateRows(get('.set-list-mine'),saved,'mine');
    if (fileMode || !inStorage) carryPlan();
  }

  function commit(ids, message, source) {
    beforeUndo = new Set(saved);
    returnTo = source;
    saved = new Set(order(ids));
    writePlan();
    render();
    if (!reduce.matches) {
      get('[data-my-link] .icon').animate(
        [{transform:'translateY(0)'},{transform:'translateY(-4px) scale(1.16)'},{transform:'translateY(0)'}],
        {duration:260, easing:'ease-out'});
      if (source?.matches('[data-save]')) get('.icon',source).animate(
        [{transform:'scale(.66)'},{transform:'scale(1.22)'},{transform:'scale(1)'}],
        {duration:260,easing:'ease-out'});
    }
    notify(message);
  }
  get('[data-undo]').addEventListener('click',()=>{
    if (!beforeUndo) return;
    saved = beforeUndo;
    beforeUndo = null;
    writePlan();
    render();
    hideToast(true);
    announce('Change undone. ' + summary(saved));
  });
  document.addEventListener('keydown',event=>{
    if (toast.hidden || dialog.open || event.target.matches('input,textarea,[contenteditable]')) return;
    if (event.key==='Escape') hideToast(true);
    if ((event.ctrlKey || event.metaKey) && !event.shiftKey && event.key.toLowerCase()==='z') {
      event.preventDefault();
      get('[data-undo]').click();
    }
  });
  function remove(id, source) {
    const ids = new Set(saved);
    ids.delete(id);
    const removes = all('[data-remove]').filter(b=>b.getClientRects().length);
    const index = removes.indexOf(source);
    const nextFocus = removes[index+1] || removes[index-1];
    commit(ids, show(id).name + ' removed.', source);
    if (index>=0) {
      if (source.closest('.mini-plan')) focusVisible(nextFocus || get('#list-view:not([hidden]) [data-save="'+id+'"]') || get('#stage-view:not([hidden]) [data-save="'+id+'"]'));
      else focusVisible(nextFocus);
    }
  }
  all('[data-remove]').forEach(btn=>btn.addEventListener('click',()=>remove(btn.dataset.remove,btn)));

  function askAboutOverlap(item) {
    const {kept, added, conflict, origin} = item;
    hideToast();
    choice = item;
    get('#clash-detail').textContent = added.name + ' and ' + kept.name + ' overlap for ' + conflict.duration + ' minutes, from ' + conflict.from + ' to ' + conflict.to + '.';
    const cards = [kept, added].map((s,i)=>{
      const el = document.createElement('div');
      el.className = 'choice';
      const art = new Image();
      art.src = 'assets/images/'+s.id+'.jpg';
      art.alt = '';
      const detail = document.createElement('div');
      const title = document.createElement('strong');
      title.textContent = s.name;
      const meta = document.createElement('p');
      meta.textContent = s.from + '–' + s.to + ' · The ' + s.stage;
      detail.append(title, meta);
      el.append(art, detail);
      if (i===0) {
        const note = document.createElement('span');
        note.textContent = 'Saved';
        el.append(note);
      }
      return el;
    });
    get('[data-choices]').replaceChildren(...cards);
    get('[data-swap]').textContent = 'Swap ' + kept.name + ' for ' + added.name;
    origin.focus({preventScroll:true});
    dialog.showModal();
  }
  function finishChoice(action) {
    if (!choice) return;
    const {added,kept,origin} = choice;
    choice = null;
    dialog.close();
    origin.focus({preventScroll:true});
    if (action === 'cancel') return;
    const ids = new Set(saved);
    ids.add(added.id);
    const swap = action === 'swap';
    if (swap) ids.delete(kept.id);
    commit(ids, swap ? added.name + ' replaced ' + kept.name + '.' : 'Both sets saved. ' + count(pairs(ids).length,'time clash') + '.', origin);
  }
  dialog.addEventListener('cancel', e => { e.preventDefault(); finishChoice('cancel'); });
  dialog.addEventListener('click', e => {
    if (e.target!==dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) finishChoice('cancel');
  });
  all('[data-dismiss]',dialog).forEach(b=>b.addEventListener('click',()=>finishChoice('cancel')));
  get('[data-keep]').addEventListener('click',()=>finishChoice('both'));
  get('[data-swap]').addEventListener('click',()=>finishChoice('swap'));
  for (const button of bookmarks) {
    button.addEventListener('click',()=>{
      const id = button.dataset.save;
      if (saved.has(id)) return remove(id,button);
      const conflict = conflicts.find(c=>c.a===id && saved.has(c.b) || c.b===id && saved.has(c.a));
      if (conflict) return askAboutOverlap({kept:show(conflict.a===id ? conflict.b : conflict.a), added:show(id), conflict, origin:button});
      commit(new Set([...saved,id]), show(id).name + ' added to my evening.',button);
    });
  }

  if (editor) {
    const inputs = all('input[name=pick]',editor);
    const defaultHelp = get('#edit-help').textContent;
    const selection = () => new Set(inputs.filter(b=>b.checked).map(b=>b.value));
    function recount() {
      const draft = selection();
      const note = get('[data-draft-summary]');
      note.textContent = summary(draft);
      note.classList.toggle('warning',pairs(draft).length>0);
      updateRows(editor,draft,'edit');
    }
    function leaveEditor() {
      editing = false;
      editor.hidden = true;
      get('[data-saved]').hidden = false;
      field.textContent = 'My evening';
      window.scrollTo({top:0,behavior:'instant'});
      focusVisible(opener);
    }
    all('[data-edit]').forEach(btn=>btn.addEventListener('click',()=>{
      hideToast();
      opener = btn;
      editing = true;
      get('#edit-help').textContent = defaultHelp;
      field.textContent = 'Edit evening';
      inputs.forEach(b=>b.checked = saved.has(b.value));
      recount();
      get('[data-saved]').hidden = true;
      editor.hidden = false;
      window.scrollTo({top:0,behavior:'instant'});
      field.focus({preventScroll:true});
    }));
    editor.addEventListener('change',recount);
    get('[data-cancel]').addEventListener('click',()=>{
      leaveEditor();
      announce('Edits cancelled. ' + summary(saved));
    });
    get('[data-apply]').addEventListener('click',()=>{
      const draft = selection();
      if (draft.size === saved.size && [...draft].every(id=>saved.has(id))) {
        leaveEditor();
        announce('No changes made.');
        return;
      }
      commit(draft, draft.size===0 ? 'All sets removed.' : 'Evening saved. ' + summary(draft) + '.',opener);
      leaveEditor();
    });
    document.addEventListener('keydown',e=>{
      if (e.key==='Escape' && editing) get('[data-cancel]').click();
    });
  }

  // Refresh after browser history navigation and other tabs. A stale
  // conflict decision must never overwrite a newer plan from elsewhere.
  function sync() {
    const latest = readPlan();
    if (latest.size === saved.size && [...latest].every(id=>saved.has(id))) {
      if (fileMode || !inStorage) carryPlan();
      return;
    }
    if (dialog.open) finishChoice('cancel');
    hideToast();
    saved = latest;
    render();
    if (editing) {
      const help = get('#edit-help');
      help.textContent = 'Your evening changed in another tab. Save to use these selections, or cancel to see the latest plan.';
      announce(help.textContent);
    }
  }
  window.addEventListener('storage',e=>{if (inStorage && (e.key===key || e.key===null)) sync();});
  window.addEventListener('pageshow',e=>{ if (e.persisted) sync(); });
  const returning = performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
  saved = readPlan(!returning);
  render();
})();
