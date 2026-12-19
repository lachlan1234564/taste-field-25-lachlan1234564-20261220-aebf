(() => {
  'use strict';
  const ui = window.RillUI;
  const {$,$$,state,sync,notify,motion} = ui;
  const docs = Object.fromEntries(Object.entries(window.RillSources).map(([id,raw])=>{
    const doc = new DOMParser().parseFromString(raw,'text/html');
    const url = $('link[rel="canonical"]',doc).getAttribute('href');
    return [id,{raw,doc,url}];
  }));
  const tabs = $$('[role="tab"]');
  const input = $('#sample-page');
  const isHome = Boolean(input);
  const fold = $('#expand');
  const inspector = $('#inspect');
  const manual = $('#manual-copy');
  const requestText = $('[data-request-code]');
  const output = $('[data-response-code]');
  const body = $('.output-body');
  const nameOf = () => state.format === 'json' ? 'JSON' : 'Markdown';
  const source = () => docs[state.page];
  const options = () => ({url:source().url,format:state.format});
  let data, rawResponse, currentView = 'response', draft = false, failed = false;
  let returnPoint, runningTimer;
  const stamp = (element,content) => { element.textContent = content; };
  function token(parent,text,style) {
    const node = document.createElement('span');
    node.className = style;
    node.textContent = text;
    parent.append(node);
    return node;
  }
  function renderResponse() {
    output.replaceChildren();
    if (state.format === 'markdown') {
      rawResponse.split('\n').forEach((line,i) => {
        if (i) output.append('\n');
        if (line.startsWith('#')) token(output,line,'key');
        else output.append(line);
      });
      return;
    }
    output.append('{\n');
    Object.entries(data).forEach(([key,val],idx,all) => {
      output.append('  ');
      token(output,JSON.stringify(key),'key');
      output.append(': ');
      if (val === null) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = 'null';
        button.className = 'null';
        button.setAttribute('aria-label','Why is '+key+' null? Inspect field');
        button.title = 'Why is '+key+' null?';
        button.dataset.inspect = key;
        output.append(button);
      } else token(output,JSON.stringify(val),'value');
      output.append((idx < all.length - 1 ? ',' : '') + '\n');
    });
    output.append('}');
  }
  function renderSource() {
    const original = $('[data-original]');
    const main = $('main',source().doc).cloneNode(true);
    for (const heading of $$('h1,h2',main)) {
      const h = document.createElement(heading.tagName === 'H1' ? 'h3' : 'h4');
      h.textContent = heading.textContent;
      heading.replaceWith(h);
    }
    for (const link of $$('a',main)) {
      const next = link.getAttribute('href').replace('.html','');
      link.href = '#';
      link.dataset.sourceLink = next;
      link.addEventListener('click',event => {
        event.preventDefault();
        choose(next,{keepView:true});
        if (isHome) selectTab('source');
        const head = $('h3',original);
        head.tabIndex = -1;
        head.focus({preventScroll:true});
        head.scrollIntoView({block:'nearest'});
      });
    }
    original.replaceChildren(...main.childNodes);
    stamp($('[data-original-html]'),source().raw);
  }
  function renderRequest() {
    const curl = state.lang === 'curl';
    for (const btn of $$('[data-language]')) btn.setAttribute('aria-pressed',String(btn.dataset.language === state.lang));
    requestText.replaceChildren();
    if (curl) {
      const suffix = state.format === 'json' ? '.json' : '.md';
      const address = new URL('api/help.example.org/' + state.page + suffix, document.baseURI).href.replaceAll("'",'%27');
      token(requestText,'curl','key');
      requestText.append(' --fail --silent --show-error \\\n  ');
      token(requestText,"'"+address+"'",'value');
    } else {
      token(requestText,'Rill.convert','key');
      requestText.append('({\n  url: ');
      token(requestText,JSON.stringify(source().url),'value');
      requestText.append(',\n  format: ');
      token(requestText,JSON.stringify(state.format),'value');
      requestText.append('\n})');
    }
    stamp($('[data-request-help]'),curl
      ? 'Run this in a terminal to read the saved '+nameOf()+' response for “'+data.title+'”. The path points to this copy of the demo.'
      : 'Run this in the browser console on this page. Rill.convert reads the local HTML and returns '+(state.format === 'json' ? 'a JavaScript object.' : 'a Markdown string.'));
    if (!isHome) {
      const button = $('#test-request');
      button.lastChild.textContent = curl ? 'Preview result' : 'Run example';
    }
  }
  function selectTab(view,focus=false) {
    if (!isHome) return;
    currentView = view;
    for (const tab of tabs) {
      const active = tab.id === view+'-tab';
      tab.setAttribute('aria-selected',String(active));
      tab.tabIndex = active ? 0 : -1;
      $('#'+tab.getAttribute('aria-controls')).hidden = !active;
      if (active && focus) tab.focus();
    }
  }
  for (const [i,tab] of tabs.entries()) {
    tab.addEventListener('click',() => selectTab(tab.id.split('-')[0]));
    tab.addEventListener('keydown',event => {
      const index = {ArrowLeft:(i+tabs.length-1)%tabs.length,ArrowRight:(i+1)%tabs.length,Home:0,End:tabs.length-1}[event.key];
      if (index === undefined || tabs[index].disabled) return;
      event.preventDefault();
      selectTab(tabs[index].id.split('-')[0],true);
    });
  }
  function foldResponse(expanded) {
    body.classList.toggle('full',expanded);
    fold.setAttribute('aria-expanded',String(expanded));
    stamp($('span',fold),expanded ? 'Collapse response' : 'Show full response');
  }
  fold.addEventListener('click',() => {
    const expanded = fold.getAttribute('aria-expanded') !== 'true';
    foldResponse(expanded);
    if (!expanded) fold.scrollIntoView({block:'nearest'});
    else body.scrollIntoView({block:body.offsetHeight > innerHeight ? 'start' : 'nearest'});
  });
  function sourceMode(mode) {
    for (const btn of $$('[data-source-mode]')) btn.setAttribute('aria-pressed',String(mode === btn.dataset.sourceMode));
    $('[data-original]').hidden = mode !== 'page';
    $('.original-code').hidden = mode !== 'html';
  }
  $$('[data-source-mode]').forEach(button => button.addEventListener('click',()=>sourceMode(button.dataset.sourceMode)));

  function refresh({keepView=false,initial=false} = {}) {
    draft = failed = false;
    data = window.Rill.convert({...options(),format:'json'});
    rawResponse = state.format === 'json' ? JSON.stringify(data,null,2) : window.Rill.convert(options());
    const missing = data.description === null || data.updated === null;
    ui.article = data;
    ui.source = source().doc;
    if (input) {
      input.value = data.url;
      input.removeAttribute('aria-invalid');
      input.scrollLeft = 0;
      for (const li of $$('[data-sample]')) li.setAttribute('aria-selected',String(li.dataset.sample === state.page));
      for (const tab of tabs) tab.disabled = false;
      $('#result').hidden = false;
      $('.error-state').hidden = true;
      $('.missing-note').hidden = !missing;
      stamp($('[data-charge]'),'1 credit');
      stamp($('[data-status]'),'200 OK');
      $('[data-status]').classList.remove('bad','waiting');
      if (!keepView) selectTab('response');
    } else {
      $('#quick-page').value = state.page;
      stamp($('#result-title'),'Expected response');
      stamp($('#run-status'),'');
      stamp($('.guide-result-text'),state.format === 'json'
        ? (missing ? 'Account roles has no description or update date. Both fields return null. The conversion still succeeds.' : 'Look for “Export your workspace” and the update date 2026-05-12. The markdown field contains the full article.')
        : 'The response starts with “# ' + data.title + '”. Headings, lists and cross-links are preserved.');
      stamp($('#format-explanation'),state.format === 'json'
        ? 'The JSON response includes these five fields. Choose Inspect fields to compare the description and date with the original HTML.'
        : 'Markdown returns just the article. Choose JSON to get these five fields. You can still inspect the source here.');
    }
    for (const btn of $$('[data-format]')) btn.setAttribute('aria-pressed',String(btn.dataset.format === state.format));
    for (const node of $$('[data-format-text]')) stamp(node,nameOf());
    for (const node of $$('[data-article]')) stamp(node,data.title);
    $('.missing-action').hidden = !missing;
    renderResponse();
    renderRequest();
    renderSource();
    if (!initial) {
      const currentPanel = isHome ? $('#'+currentView+'-panel') : $('.request-code');
      motion(currentPanel);
      stamp($('#run-status'),data.title + ' in ' + nameOf() + '. 200 OK. One credit in normal usage.' + (missing ? ' Two fields are missing.' : ''));
    }
    sync(!initial);
    document.dispatchEvent(new CustomEvent('rill:change',{detail:{page:state.page}}));
  }
  function choose(id,opts) {
    if (!Object.hasOwn(docs,id)) return;
    state.page = id;
    refresh(opts);
  }
  ui.choose = choose;
  function fail(message,waiting=false) {
    if (!isHome) return;
    failed = !waiting;
    selectTab('response');
    tabs.slice(1).forEach(tab => {tab.disabled = true;});
    $('#result').hidden = true;
    $('.error-state').hidden = false;
    $('.missing-note').hidden = true;
    const status = $('[data-status]');
    status.classList.toggle('bad',!waiting);
    status.classList.toggle('waiting',waiting);
    stamp(status,waiting ? 'Ready' : input.value.trim() ? '404' : '400');
    stamp($('[data-charge]'),'0 credits');
    stamp($('#error-name'),waiting ? 'Try a local sample' : 'Choose a sample page');
    stamp($('#error-explanation'),message);
    stamp($('#run-status'),message + ' No credits used.');
    input.setAttribute('aria-invalid',String(!waiting));
  }
  function run() {
    closeOptions();
    const match = Object.keys(docs).find(id => docs[id].url === input.value.trim());
    if (!match) {
      const msg = input.value.trim() ? 'That URL isn’t in the demo. Choose one of these two local pages. No credits were used.' : 'Enter a sample URL or choose a page below. No credits were used.';
      fail(msg);
      motion($('.error-state'));
      return;
    }
    choose(match);
    const button = $('#run');
    button.classList.add('success');
    notify(data.title + ' · ' + nameOf() + ' ready');
    clearTimeout(runningTimer);
    runningTimer = setTimeout(()=>button.classList.remove('success'),1100);
  }
  function closeOptions() {
    if (!input) return;
    $('.option-sheet').hidden = true;
    input.setAttribute('aria-expanded','false');
    $('.combo-toggle').setAttribute('aria-expanded','false');
    input.removeAttribute('aria-activedescendant');
    for (const li of $$('[data-sample]')) li.classList.remove('active');
  }
  if (isHome) {
    const picker = $('.sample-choice');
    const list = $('.option-sheet');
    const toggle = $('.combo-toggle');
    const items = $$('[data-sample]');
    let active = -1;
    const show = (index) => {
      list.hidden = false;
      input.setAttribute('aria-expanded','true');
      toggle.setAttribute('aria-expanded','true');
      active = index;
      items.forEach((li,i) => li.classList.toggle('active',i === active));
      if (active >= 0) input.setAttribute('aria-activedescendant',items[active].id);
      else input.removeAttribute('aria-activedescendant');
    };
    const pick = id => {
      closeOptions();
      choose(id);
      if (!matchMedia('(pointer:coarse)').matches) input.focus({preventScroll:true});
      else input.blur();
      input.setSelectionRange(0,0);
      input.scrollLeft = 0;
    };
    for (const item of items) {
      item.addEventListener('pointerdown',e=>e.preventDefault());
      item.addEventListener('click',()=>pick(item.dataset.sample));
    }
    toggle.addEventListener('mousedown',event=>event.preventDefault());
    toggle.addEventListener('click',() => {
      const opening = list.hidden;
      if (opening) {
        if (!matchMedia('(pointer:coarse)').matches) input.focus({preventScroll:true});
        show(-1);
      }
      else closeOptions();
    });
    input.addEventListener('click',()=>{if (list.hidden) show(-1);});
    toggle.addEventListener('keydown',e=>{
      if (e.key === 'Escape') closeOptions();
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        input.focus({preventScroll:true});
        show(e.key === 'ArrowDown' ? 0 : items.length-1);
      }
    });
    input.addEventListener('input',()=>{
      closeOptions();
      draft = input.value.trim() !== data.url;
      if (draft) fail('Run the request to check this URL, or choose one of the two bundled articles.',true);
      else refresh({keepView:true});
    });
    input.addEventListener('keydown',event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        if (!list.hidden) closeOptions();
        else if (draft || failed) refresh();
      } else if (event.key === 'Enter') {
        event.preventDefault();
        if (!list.hidden && active >= 0) pick(items[active].dataset.sample);
        else run();
      } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const step = event.key === 'ArrowDown' ? 1 : -1;
        show(list.hidden || active === -1 ? (step === 1 ? 0 : items.length-1) : (active + items.length + step)%items.length);
      } else if (event.key === 'Tab') closeOptions();
    });
    document.addEventListener('pointerdown',e=>{ if (!picker.contains(e.target)) closeOptions(); });
    picker.addEventListener('focusout',e=>{ if (e.relatedTarget && !picker.contains(e.relatedTarget)) closeOptions(); });
    $('#run').addEventListener('click',run);
    $$('[data-choose]').forEach(button => button.addEventListener('click',()=>pick(button.dataset.choose)));
  } else {
    $('#quick-page').addEventListener('change',event=>choose(event.target.value));
    $('#test-request').addEventListener('click',()=>{
      refresh();
      const live = state.lang === 'js';
      stamp($('#result-title'),live ? 'Example response' : 'Saved response');
      stamp($('#run-status'),live ? 'Local request complete. No credits spent.' : 'This is the bundled response. Run the copied cURL command in your terminal to read it.');
      motion($('.guide-response'));
      $('#guide-result').scrollIntoView({block:'nearest'});
    });
  }
  $$('[data-format]').forEach(btn => btn.addEventListener('click',() => {
    if (draft || failed) {
      state.format = btn.dataset.format;
      const typed = input.value;
      const showError = failed;
      refresh();
      input.value = typed;
      draft = true;
      if (showError) run();
      else fail('Run the request to check this URL, or choose one of the two bundled articles.',true);
      return;
    }
    state.format = btn.dataset.format;
    refresh({keepView:currentView === 'request'});
  }));
  $$('[data-language]').forEach(btn => btn.addEventListener('click',() => {
    state.lang = btn.dataset.language;
    sync();
    renderRequest();
    motion($('.request-code'));
    if (!isHome) {stamp($('#result-title'),'Expected response');stamp($('#run-status'),'');}
  }));

  function showField(key) {
    const absent = data[key] === null;
    const desc = key === 'description';
    $$('.field-options button').forEach(btn => btn.setAttribute('aria-pressed',String(btn.dataset.field === key)));
    stamp($('#inspect-title'),absent ? (desc ? 'Missing description' : 'Missing update date') : 'Inspect fields');
    stamp($('#field-value'),JSON.stringify(key)+': '+JSON.stringify(data[key]));
    $('.field-output').classList.toggle('absent',absent);
    const cause = desc
      ? (absent ? 'The page has no meta description, so Rill returns null for the description field.' : 'The JSON description comes from the meta description in the page head.')
      : (absent ? 'The article has no time element with an update date, so Rill returns null for the updated field.' : 'The updated field contains the date in the article’s time element.');
    stamp($('#field-cause'),cause);
    stamp($('#source-fragment-title'),desc ? 'Page head' : absent ? 'End of the article' : 'Update date in the article');
    const raw = source().raw;
    const evidence = desc ? raw.match(/<head>[\s\S]*?<\/head>/)[0]
      : absent ? raw.slice(raw.lastIndexOf('<h2>'),raw.indexOf('</main>')+7)
      : raw.split('\n').find(line=>line.includes('<time'));
    stamp($('#field-source'),evidence);
    stamp($('#field-hint'),absent
      ? (desc ? 'For a preview, use the opening paragraph or hide the summary. The complete article is still available.' : 'Hide the date in your app until the source includes one. The page still counts as a successful conversion.')
      : (desc ? 'A missing meta description returns null. You can see this on the Account roles page.' : 'A missing update date returns null. You can see this on the Account roles page.'));
  }
  function openInspector(key,origin) {
    returnPoint = origin || document.activeElement;
    showField(key);
    inspector.showModal();
    inspector.scrollTop = 0;
  }
  ui.inspect = openInspector;
  document.addEventListener('click',e=>{
    const trigger = e.target.closest('[data-inspect]');
    if (trigger) openInspector(trigger.dataset.inspect,trigger);
  });
  $$('[data-field]').forEach(btn => btn.addEventListener('click',()=>showField(btn.dataset.field)));
  for (const dialog of [inspector,manual]) {
    $('button[data-close]',dialog).addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',event => {
      if (event.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
    });
    dialog.addEventListener('close',()=>{
      if (returnPoint?.isConnected) returnPoint.focus({preventScroll:true});
      returnPoint = null;
    });
  }
  $('#inspect-source').addEventListener('click',()=>{
    inspector.close();
    returnPoint = null;
    if (draft || failed) refresh();
    if (isHome) selectTab('source');
    else $('#guide-source').open = true;
    sourceMode('html');
    const target = $('[data-source-mode="html"]');
    target.focus({preventScroll:true});
    $('.source-content').scrollIntoView({block:'start'});
  });
  function valueFor(kind) {
    return kind === 'request' ? requestText.textContent
      : kind === 'reply' ? $('.reply').textContent : rawResponse;
  }
  function legacyCopy(text) {
    const previous = document.activeElement;
    const node = document.createElement('textarea');
    node.readOnly = true;
    node.value = text;
    node.style.cssText = 'position:fixed;top:0;left:-1000px;opacity:0;font-size:16px';
    document.body.append(node);
    node.focus({preventScroll:true});
    node.select();
    let done = false;
    try {done = document.execCommand('copy');} catch {}
    node.remove();
    previous?.focus({preventScroll:true});
    return done;
  }
  const copyTimers = new WeakMap();
  async function copy(button) {
    const kind = button.dataset.copy;
    const value = valueFor(kind);
    let copied = false;
    try {await navigator.clipboard.writeText(value);copied = true;} catch {copied = legacyCopy(value);}
    if (!copied) {
      returnPoint = button;
      stamp($('#manual-title'),button.getAttribute('aria-label'));
      const area = $('textarea',manual);
      area.value = value;
      manual.showModal();
      area.focus();
      area.select();
      return;
    }
    const label = $('span',button);
    button.classList.add('copied');
    stamp(label,'Copied');
    notify(kind === 'request' ? (state.lang === 'js' ? 'JavaScript copied. Run it in this page’s console.' : 'cURL request copied')
      : kind === 'reply' ? 'Reply copied' : nameOf()+' response copied');
    clearTimeout(copyTimers.get(button));
    copyTimers.set(button,setTimeout(()=>{
      button.classList.remove('copied');
      stamp(label,button.getAttribute('aria-label'));
    },1900));
  }
  $$('[data-copy]').forEach(button => button.addEventListener('click',()=>copy(button)));
  refresh({initial:true});
})();
