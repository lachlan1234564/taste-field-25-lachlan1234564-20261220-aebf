/* Common, local-only request state. Internal links share only whitelisted
   samples, formats and a page count. The editable address is never stored. */
(() => {
  'use strict';
  const $ = (selector, node = document) => node.querySelector(selector);
  const $$ = (selector, node = document) => Array.from(node.querySelectorAll(selector));
  const pages = Rill.pages;
  const findPage = id => pages.find(p => p.id === id);
  const label = format => format === 'json' ? 'JSON' : 'Markdown';
  const params = new URLSearchParams(location.search);
  const defaults = {page: 'exports', format: 'json', volume: '10000'};
  const selection = {
    page: findPage(params.get('page'))?.id || defaults.page,
    format: params.get('format') === 'markdown' ? 'markdown' : defaults.format,
    volume: /^\d{1,15}$/.test(params.get('pages')) ? String(BigInt(params.get('pages'))) : defaults.volume
  };

  function requestState() {
    const source = findPage(selection.page);
    const { format } = selection;
    const json = Rill.convert({url: source.url, format: 'json'});
    const output = format === 'json' ? JSON.stringify(json, null, 2)
      : Rill.convert({url: source.url, format: 'markdown'});
    const filename = source.id + (format === 'json' ? '.json' : '.md');
    return { source, format, json, output, filename, name: label(format) };
  }
  let current = requestState();

  function command(language = 'browser') {
    const {source, format, filename} = current;
    const args = '{\n  url: "' + source.url + '",\n  format: "' + format + '"\n}';
    switch (language) {
      case 'node':
        return 'const Rill = require("./rill.js");\n\nconst page = Rill.convert(' + args +
          ');\n' + (format === 'json' ? 'console.log(JSON.stringify(page, null, 2));' : 'console.log(page);');
      case 'curl': {
        const local = ['localhost','127.0.0.1','[::1]'].includes(location.hostname) && /^https?:$/.test(location.protocol);
        const endpoint = local ? new URL('api/' + filename, location.href).href : 'http://127.0.0.1:8000/api/' + filename;
        return 'curl --fail --silent --show-error \\\n  "' + endpoint + '"';
      }
      default: return 'Rill.convert(' + args + ');';
    }
  }
  function route(target) {
    const [path, anchor] = target.split('#');
    const query = new URLSearchParams();
    if (selection.page !== defaults.page) query.set('page',selection.page);
    if (selection.format !== defaults.format) query.set('format',selection.format);
    if (selection.volume !== defaults.volume) query.set('pages',selection.volume);
    return path + (query.size ? '?' + query : '') + (anchor ? '#' + anchor : '');
  }
  function refreshLinks(changeLocation = false) {
    const pageName = document.body.dataset.page + '.html';
    for (const link of $$('[data-route]')) {
      const [path, anchor] = link.dataset.route.split('#');
      link.setAttribute('href', path === pageName && anchor ? '#' + anchor : route(link.dataset.route));
    }
    if (!changeLocation) return;
    // Some browsers limit history updates on file: URLs. The links still work.
    try {
      const search = route(pageName).slice(pageName.length);
      const newURL = new URL(location.href);
      newURL.search = search;
      if (newURL.href !== location.href) history.replaceState(history.state, '', newURL.href);
    } catch { /* links above preserve selection across local pages */ }
  }
  function sync() {
    for (const radio of $$('[data-format]')) radio.checked = radio.value === current.format;
    for (const element of $$('[data-current-title]')) element.textContent = current.source.title;
    for (const element of $$('[data-current-format]')) element.textContent = current.name;
    for (const element of $$('[data-current-url]')) element.textContent = current.source.url;
    for (const item of $$('[data-sample][aria-pressed]')) item.setAttribute('aria-pressed', String(item.dataset.sample === current.source.id));
    for (const download of $$('[data-file]')) {
      download.href = 'api/' + current.filename;
      download.download = current.filename;
    }
    for (const region of $$('[data-command]')) highlight(region, command(region.dataset.command), 'js');
    for (const item of $$('[data-copy="request"]')) {
      const title = 'Copy request for ' + current.source.title + ' as ' + current.name;
      item.setAttribute('aria-label', title);
      item.title=title;
    }
  }
  function select(options = {}, reason = 'choice') {
    if (options.page && findPage(options.page)) selection.page = options.page;
    if (['json','markdown'].includes(options.format)) selection.format = options.format;
    current = requestState();
    refreshLinks(true);
    sync();
    document.dispatchEvent(new CustomEvent('rill:change',{detail:{...current,reason}}));
  }
  function setVolume(value) {
    if (!/^\d{1,15}$/.test(value)) return;
    selection.volume = value;
    refreshLinks(true);
  }
  function node(tag,text,className) {
    const n=document.createElement(tag);
    if (text !== undefined) n.textContent=text;
    if (className) n.className=className;
    return n;
  }

  // Use text nodes for all source and response content. The colored code's
  // textContent is identical to the payload, including quotes and line breaks.
  function highlight(container, code, kind, inspect) {
    const fragment = document.createDocumentFragment();
    const pattern = kind==='markdown'
      ? /(^#{1,2} [^\n]*|^(?:\d+\.|-)(?= )|\[[^\]]+\]\([^)]+\))/gm
      : /("(?:\\.|[^"\\])*"|<\/?[\w!.-]+|\/?>|\b(?:true|false|null|const|let|if|else|require|console|Rill|curl)\b|\b\d+(?:\.\d+)?\b)/g;
    let from = 0, last = '';
    for (const match of code.matchAll(pattern)) {
      const token=match[0], i=match.index;
      if (i>from) fragment.append(code.slice(from,i));
      let cls;
      if (kind==='markdown') cls = token.startsWith('#') ? 'key' : token.startsWith('[') ? 'string' : 'number';
      else if (token.startsWith('"')) {
        const isKey=code[i+token.length]===':';
        if (isKey) last=token.slice(1,-1);
        cls=isKey?'key':'string';
      } else if (token==='null') cls='nil';
      else if (/^\d/.test(token)) cls='number';
      else if (token.startsWith('<') || token.endsWith('>') || token==='Rill') cls='key';
      else cls='keyword';
      const canOpen = !!inspect && token === 'null';
      const part = node(canOpen?'button':'span',token,cls);
      if (canOpen) {
        const field = last;
        part.type='button';
        part.title='Inspect missing ' + field;
        part.setAttribute('aria-label',field + ' is null. Inspect this field');
        part.addEventListener('click', () => inspect(field));
      }
      fragment.append(part);
      from=i+token.length;
    }
    if (from<code.length) fragment.append(code.slice(from));
    container.replaceChildren(fragment);
  }

  function renderFields(container, expand = '', inspectSource) {
    const {json, source, format} = current;
    const count=Object.values(json).filter(v=>v===null).length;
    const copy = {
      title:'Rill reads the page title from the title element.',
      url:'The canonical link identifies the source page.',
      description: json.description===null
        ? 'Account roles has no description meta tag. Rill returns null. Use the title on its own when you show a search result.'
        : 'This is the description from the page’s meta tag.',
      updated_at: json.updated_at===null
        ? 'Account roles has no time element with a date. Rill returns null. Hide the update date in your reply until the article provides one.'
        : 'Rill takes the date from the time element’s datetime attribute, in year-month-day order.',
      text:'The article body keeps headings, paragraphs and list items as plain text. The title has its own field.',
      links:'Rill matches each article link to the other sample’s canonical URL.'
    };
    const sourceLines = source.html.split('\n');
    const evidence = {
      title:sourceLines.find(s=>s.includes('<title>')),
      url:sourceLines.find(s=>s.includes('rel="canonical"')),
      description:sourceLines.find(s=>s.includes('name="description"')),
      updated_at:sourceLines.find(s=>s.includes('<time')),
      links:sourceLines.find(s=>s.includes('<a href='))
    };
    const fragment = document.createDocumentFragment();
    const hint = node('p',undefined,'fields-intro');
    if (format==='markdown') hint.append('JSON fields for this article. ');
    if (count) hint.append('Two optional fields are missing. The page still costs one credit. ');
    else hint.append('All six fields are present. ');
    const compare = node('button', count ? 'Compare with exports' : 'Inspect missing fields in Account roles');
    compare.type='button';
    compare.dataset.sample=count?'exports':'roles';
    compare.dataset.inspect='true';
    hint.append(compare);
    fragment.append(hint);
    const entries=Object.entries(json);
    if (inspectSource) entries.sort(([,a],[,b])=>Number(b===null)-Number(a===null));
    for (const [key,value] of entries) {
      const row = node('details'), summary=node('summary');
      row.dataset.field=key;
      const missing=value===null;
      if (missing) row.dataset.null='';
      summary.append(node('code',key),node('span',missing?'null · missing':key==='links'?value.length+' link':key==='updated_at'?value:'string'));
      row.append(summary,node('p',copy[key]));
      if (missing) row.append(node('pre','"' + key + '": null'));
      else if (evidence[key]) row.append(node('pre',evidence[key]));
      else row.append(node('pre',value));
      if (inspectSource) {
        const trace=node('button','View source HTML','trace-field');
        trace.type='button';
        trace.setAttribute('aria-label','View source HTML for '+key);
        trace.addEventListener('click',()=>inspectSource(key));
        row.append(trace);
      }
      row.open=expand===key;
      fragment.append(row);
    }
    container.replaceChildren(fragment);
  }

  const dialog=$('#copy-dialog'), live=$('.copy-status');
  const copyHandlers = {
    request: () => command(),
    output: () => current.output
  };
  const indicators=new WeakMap();
  let clearMessage;
  function feedback(button, message) {
    clearTimeout(indicators.get(button));
    clearTimeout(clearMessage);
    live.textContent=message;
    button.dataset.done='';
    indicators.set(button, setTimeout(()=>button.removeAttribute('data-done'),1850));
    clearMessage=setTimeout(()=>live.textContent='',2400);
  }
  async function copyText(button) {
    const text=copyHandlers[button.dataset.copy]?.();
    if (!text) return;
    const written=()=>{
      const what=button.dataset.copy;
      const name=what==='panel' ? button.getAttribute('aria-label').replace(/^Copy /,'') :
        what==='output'?current.name:what==='reply'?'reply':what==='setup'?'setup command':'request';
      const message=what==='request'?'Request copied. Run it in this page’s browser console.':name[0].toUpperCase()+name.slice(1)+' copied';
      feedback(button,message);
    };
    try {
      await navigator.clipboard.writeText(text);
      written();
      return;
    } catch { /* File URLs and denied clipboard permission can need an alternative. */ }
    const field=node('textarea');
    field.readOnly=true;
    field.value=text;
    field.className='sr';
    document.body.append(field);
    field.focus({preventScroll:true});
    field.select();
    let ok=false;
    try {ok=document.execCommand('copy')} catch { /* manual copy below */ }
    field.remove();
    button.focus({preventScroll:true});
    if (ok) { written(); return; }
    const manual=$('textarea',dialog);
    manual.value=text;
    dialog.showModal();
    manual.focus(); manual.select();
  }
  $('button',dialog).addEventListener('click',()=>dialog.close());
  document.addEventListener('change',event=>{
    if (event.target.matches('[data-format]')) select({format:event.target.value},'format');
  });
  document.addEventListener('click',event=>{
    const btn=event.target.closest('[data-copy]');
    if (btn) { copyText(btn); return; }
    const control=event.target.closest('[data-sample]');
    if (!control) return;
    select({page:control.dataset.sample},control.dataset.inspect?'inspect':control.dataset.reason || 'sample');
  });
  window.RillUI = {
    $, $$, node, renderFields, highlight, command, copyHandlers, select, setVolume, route,
    get volume() {return selection.volume},
    get current() {return current}
  };
  refreshLinks();
  sync();
})();
