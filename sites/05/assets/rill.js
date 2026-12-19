/* State is limited to the current URL. Nothing is posted, fetched or tracked. */
(() => {
  'use strict';
  const $ = (selector, root=document) => root.querySelector(selector);
  const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
  const {pages, convert} = window.RillDemo;
  const byId = key => pages.find(p => p.id === key);
  const params = new URLSearchParams(location.search);
  const defaultCount = 10000n;
  const state = {
    page: byId(params.get('page')) ?? pages[0],
    format: params.get('format') === 'markdown' ? 'markdown' : 'json',
    count: /^\d{1,15}$/.test(params.get('pages')) ? BigInt(params.get('pages')) : defaultCount,
    view: 'response',
    language: 'curl',
  };
  const formatName = () => state.format === 'json' ? 'JSON' : 'Markdown';
  const endpoint = 'http://127.0.0.1:8787/v1/convert';
  const payload = () => ({url:state.page.url, format:state.format});
  const result = () => convert(payload());
  const command = () => [
    "curl -sS -X POST " + endpoint + " \\",
    "  -H 'Content-Type: application/json' \\",
    "  -d '" + JSON.stringify(payload()) + "'"
  ].join('\n');
  const jsCommand = () => [
    "const response = await fetch('" + endpoint + "', {",
    "  method: 'POST',",
    "  headers: { 'Content-Type': 'application/json' },",
    "  body: JSON.stringify({",
    "    url: '" + state.page.url + "',",
    "    format: '" + state.format + "'",
    "  })",
    "});",
    "if (!response.ok) throw new Error(await response.text());",
    "console.log(await response." + (state.format==='json' ? 'json' : 'text') + "());"
  ].join('\n');
  const preferStill = matchMedia('(prefers-reduced-motion: reduce)');
  const write = (selector, value) => $$(selector).forEach(n => n.textContent = value);
  const routeLinks = $$('a[data-route]').map(link=>[link,link.getAttribute('href')]);
  function updateLinks(save=false) {
    const values = new URLSearchParams();
    if(state.page !== pages[0]) values.set('page', state.page.id);
    if(state.format !== 'json') values.set('format', state.format);
    if(state.count !== defaultCount) values.set('pages', state.count.toString());
    const query = values.toString() ? '?' + values : '';
    for(const [link,base] of routeLinks){
      const [path,hash] = base.split('#');
      link.setAttribute('href', path + query + (hash ? '#' + hash : ''));
    }
    if(save && location.search !== query){
      try { history.replaceState(null, '', location.pathname + query + location.hash); }
      catch { /* file URL restrictions vary. The links still carry the choice. */ }
    }
  }
  let notification;
  function notify(message) {
    const note = $('#notice');
    clearTimeout(notification);
    note.textContent=message;
    note.classList.add('on');
    notification = setTimeout(() => {
      note.classList.remove('on');
      note.textContent='';
    }, message.length>32 ? 4800 : 2450);
  }
  function pulse(node) {
    if (!node || preferStill.matches || !node.animate) return;
    node.animate([{opacity:.42, transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:240,easing:'ease-out'});
  }
  function modal(dialog) {
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  $$('dialog').forEach(dialog=>{
    $('[data-close]',dialog).addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',e=>{
      if(e.target!==dialog) return;
      const bounds=dialog.getBoundingClientRect();
      if(e.clientX<bounds.left || e.clientX>bounds.right || e.clientY<bounds.top || e.clientY>bounds.bottom) dialog.close();
    });
  });

  // Highlight with text nodes. Raw source is never inserted as HTML.
  function colored(text, kind, parent) {
    const span=document.createElement('span');
    span.className=kind;
    span.textContent=text;
    parent.append(span);
  }
  function highlight(target, text, type, inspect=false) {
    const frag=document.createDocumentFragment();
    if(type==='markdown'){
      for(const [i,line] of text.split('\n').entries()){
        if(i)frag.append('\n');
        if(line.startsWith('#'))colored(line,'code-key',frag);
        else if(line.startsWith('Updated '))colored(line,'code-string',frag);
        else frag.append(line);
      }
    } else {
      const pattern = type==='html'
        ? /<\/?[\w-]+|[\w-]+(?==)|"[^"]*"|>/g
        : /"(?:\\.|[^"\\])*"|'[^'\n]*'|\b(?:const|throw|await|if|new|curl|null)\b|-X|-H|-d|-sS/g;
      let last = 0;
      for(const part of text.matchAll(pattern)){
        const word = part[0], i = part.index;
        frag.append(text.slice(last, i));
        if(word==='null' && inspect){
          const key = text.slice(0,i).match(/"(\w+)":\s*$/)?.[1];
          const btn = document.createElement('button');
          btn.type='button';
          btn.className='inspect-value';
          btn.textContent=word;
          btn.title='Inspect missing ' + key;
          btn.setAttribute('aria-label','Inspect missing ' + key + ' field, null');
          btn.addEventListener('click',()=>openFields('roles',key));
          frag.append(btn);
        } else {
          const quote=word.startsWith('"')||word.startsWith("'");
          const kind=type==='html' ? (word.startsWith('<')||word==='>'?'code-key':quote?'code-string':'code-name') :
            quote && text[i+word.length]!==':'?'code-string':quote || word==='curl'?'code-key':'code-name';
          colored(word,kind,frag);
        }
        last=i+word.length;
      }
      frag.append(text.slice(last));
    }
    target.replaceChildren(frag);
  }
  function chooseTab(buttons, index) {
    buttons.forEach((btn,i)=>{
      btn.tabIndex=i===index?0:-1;
      btn.setAttribute('aria-selected', String(i===index));
    });
  }
  function bindTabs(buttons,handler){
    buttons.forEach(btn=>{
      btn.addEventListener('click',()=>handler(btn));
      btn.addEventListener('keydown',e=>{
        const available=buttons.filter(tab=>!tab.disabled);
        const i=available.indexOf(btn);
        if(i<0 || available.length<2)return;
        const next={ArrowLeft:(i+available.length-1)%available.length, ArrowRight:(i+1)%available.length, Home:0, End:available.length-1}[e.key];
        if(next===undefined)return;
        e.preventDefault();
        available[next].focus();
        handler(available[next]);
      });
    });
  }
  const editor=$('#editor'), input=$('#sample');
  const viewTabs=$$('[data-view]');
  const expand=$('#expand');
  let response=result(), expanded=false, phase='sample', inFlight, clearRun;
  const visibleCode=()=>state.view==='request'?command():state.view==='source'?state.page.html:response.body;
  function resizeCode(){
    if(!editor)return;
    const pre=$('#code-scroll');
    const full=pre.scrollHeight;
    const limit=parseFloat(getComputedStyle(pre).getPropertyValue('--fold')) || 230;
    expand.hidden = full <= limit + 2 || response.status!==200;
    pre.classList.toggle('clipped', !expand.hidden && !expanded);
    expand.setAttribute('aria-expanded',String(expanded));
    $('span',expand).textContent=(expanded?'Collapse ':'Show full ') + (state.view==='source'?'source':state.view);
    editor.classList.toggle('expanded',expanded);
  }
  function showView(name=state.view,animate=true) {
    if(!editor)return;
    if(name!==state.view) expanded=false;
    state.view=name;
    const ok=response.status===200;
    const isResponse=name==='response';
    const type= name==='request'?'curl': name==='source'?'html':ok?state.format:'json';
    const tabIndex=viewTabs.findIndex(btn=>btn.dataset.view===name);
    chooseTab(viewTabs,tabIndex);
    $('#code-panel').setAttribute('aria-labelledby',viewTabs[tabIndex].id);
    $('.editor-copy').setAttribute('aria-label','Copy '+name);
    $('.editor-copy').title='Copy '+name;
    $('#command-help').hidden=name!=='request';
    $('#restore').hidden=ok;
    $('.trial-info [data-inspect]').classList.toggle('has-missing',ok && isResponse && type==='json' && state.page.id==='roles');
    const status=$('#http-status');
    const draft=phase==='draft';
    const code= draft?'Last result':!ok ? (response.status===400?'400 Bad request':'404 Not found') : phase==='preview'?'Preview':'200 OK';
    status.classList.toggle('failed',!ok);
    status.classList.toggle('preview',draft || (phase==='preview'&&ok));
    $('.status-code',status).textContent=code;
    $('.status-credit',status).textContent=ok?'1 credit':'0 credits';
    const target=$('#code');
    highlight(target,visibleCode(),type,isResponse && ok && type==='json');
    $('#code-scroll').scrollTop=0;
    $('#code-scroll').scrollLeft=0;
    for(const button of viewTabs) button.disabled=(!ok || draft) && button.dataset.view!=='response';
    $('#editor [data-copy="request"]').disabled=!ok||draft;
    resizeCode();
    if(animate)pulse(target);
  }
  if(editor){
    bindTabs(viewTabs,btn=>showView(btn.dataset.view));
    expand.addEventListener('click',()=>{
      const top=editor.getBoundingClientRect().top;
      expanded=!expanded;
      resizeCode();
      if(!expanded && top<0) editor.scrollIntoView({block:'start'});
    });
    if('ResizeObserver' in window) new ResizeObserver(resizeCode).observe($('#code'));
    document.fonts.ready.then(resizeCode);
    window.addEventListener('resize',resizeCode);
  }

  // Selected values are shared by the trial, the support example and the docs.
  const docsCode=$('#request-example');
  function updateDocs(){
    if(!docsCode) return;
    const isJson=state.format==='json';
    const {title,id}=state.page;
    const conclusion = id==='exports' ? 'The updated field reads 2026-05-12.' : 'The description and updated fields are null because the article supplies neither.';
    $('#expected').textContent=isJson ? 'Look for “'+title+'” in the title field. '+conclusion :
      'The first line should read “# '+title+'”. The article follows, with its list and a link to the other help page.';
    $('#check-play').textContent='View the '+formatName()+' response';
    const isCurl=state.language==='curl';
    $('#curl-instructions').hidden=!isCurl;
    $('#js-instructions').hidden=isCurl;
    $('#curl-headers').hidden=!isCurl;
    chooseTab($$('[data-language]'), isCurl ? 0 : 1);
    $('#request-panel').setAttribute('aria-labelledby', isCurl?'curl-tab':'js-tab');
    highlight(docsCode,isCurl ? command() : jsCommand(),state.language);
    pulse(docsCode);
  }
  bindTabs($$('[data-language]'),btn=>{state.language=btn.dataset.language;updateDocs()});
  const example=$('.example');
  function updateExample(){
    if(!example) return;
    const {json,id}=state.page;
    const roles=id==='roles';
    const section=json.sections[1];
    write('[data-question]',roles?'Can members export a whole workspace?':'When does my export link expire?');
    const reply=roles?'Members can download individual files. To export the whole workspace, ask an owner or admin.':'Your download link expires after 24 hours. If it’s expired, create a new export.';
    const fact=roles?'individual files':'24 hours';
    const words=reply.split(fact);
    const detail=document.createElement('span');
    detail.className='fact';
    detail.setAttribute('data-taste-shift','draw');
    detail.textContent=fact;
    const stroke=document.createElementNS('http://www.w3.org/2000/svg','svg');
    stroke.setAttribute('viewBox','0 0 120 10');
    stroke.setAttribute('aria-hidden','true');
    stroke.setAttribute('preserveAspectRatio','none');
    const line=document.createElementNS(stroke.namespaceURI,'path');
    line.setAttribute('pathLength','1');
    line.setAttribute('d','M2 7 C35 1 44 4 69 5 S94 1 118 3');
    stroke.append(line);detail.append(stroke);
    $('[data-reply]').replaceChildren(words[0],detail,words[1]);
    write('[data-excerpt-title]',section.heading);
    const excerpt=roles?section.items[2]:section.paragraphs[0];
    const emphasis=roles?'only download individual files':'24 hours';
    const [before, after]=excerpt.split(emphasis);
    const mark=document.createElement('mark');
    mark.textContent=emphasis;
    $('[data-excerpt]').replaceChildren(before,mark,after);
    $$('.tc-art li').forEach(item=>item.toggleAttribute('data-current',item.textContent===section.heading));
    const note=$('[data-exception]');
    note.replaceChildren(roles?'Account roles has no update date. Its JSON shows ':'The export page includes an update date. Account roles has none, so its JSON shows ');
    const literal=document.createElement('code');
    literal.textContent='null';
    note.append(literal,'. Your team can still cite the page and leave the date out.');
    [state.page, pages.find(page=>page!==state.page)].forEach((page,index)=>{
      write('[data-date-title="'+index+'"]',page.title);
      const value=$('[data-date-result="'+index+'"]');
      const token=document.createElement(page.json.updated===null?'mark':'span');
      token.textContent=JSON.stringify(page.json.updated);
      value.replaceChildren('"updated": ',token);
    });
    example.dispatchEvent(new Event('taste:change'));
  }
  function sync(save=true,animate=true,view='response'){
    updateLinks(save);
    write('[data-format-label]',formatName());
    write('[data-page-title]',state.page.title);
    write('[data-short-url]',state.page.url.replace('https://',''));
    write('.piece-8 .copy span','Copy '+formatName()+' request');
    $$('[name=format]').forEach(r=>r.checked=r.value===state.format);
    $$('[data-page-select]').forEach(s=>s.value=state.page.id);
    if(input){
      input.value=state.page.url;
      input.closest('.url-combo').classList.add('known');
      input.removeAttribute('aria-invalid');
      input.scrollLeft=0;
      $('.demo-label').firstChild.textContent=phase==='ran'?'Converted locally':'Local demo';
      $$('[data-sample]').forEach(option=>option.setAttribute('aria-selected',String(option.dataset.sample===state.page.id)));
      response=result();
      showView(view,animate);
    }
    updateExample();
    updateDocs();
  }
  function clearPending(){
    if(!input)return;
    clearTimeout(inFlight);clearTimeout(clearRun);
    $('#run').classList.remove('running','success');
    $('#run').removeAttribute('aria-busy');
    $('#run span').textContent='Run request';
  }
  function setSelection(page,format=state.format,view=state.view){
    clearPending();
    state.page=page;
    state.format=format;
    phase='preview';
    expanded=false;
    sync(true,true,view);
  }
  $$('[name=format]').forEach(radio=>radio.addEventListener('change',()=>{
    const draft=input?.value.trim();
    setSelection(state.page,radio.value);
    if(input && draft!==state.page.url){input.value=draft;markDraft();}
  }));
  $$('[data-page-select]').forEach(select=>select.addEventListener('change',()=>setSelection(byId(select.value))));

  function markDraft(){
    if(!input)return;
    clearPending();
    input.removeAttribute('aria-invalid');
    const match=pages.find(page=>page.url===input.value.trim());
    if(match) {
      setSelection(match);
      return;
    }
    phase='draft';
    input.closest('.url-combo').classList.remove('known');
    if(state.view!=='response' || !$('#editor [data-copy="request"]').disabled) showView('response',false);
  }
  if(input){
    const list=$('#page-options'), trigger=$('#choose-url');
    const options=$$('[data-sample]');
    let active=-1;
    function showOptions(show=true, index=-1){
      list.hidden=!show;
      trigger.setAttribute('aria-expanded',String(show));
      input.setAttribute('aria-expanded',String(show));
      active=show?index:-1;
      options.forEach((option,i)=>option.classList.toggle('highlighted',i===active));
      if(active>=0)input.setAttribute('aria-activedescendant',options[active].id);
      else input.removeAttribute('aria-activedescendant');
    }
    const touchUI=matchMedia('(pointer: coarse)');
    function selectSample(item, keyboard=false){
      showOptions(false);
      setSelection(byId(item));
      if(touchUI.matches && !keyboard)input.blur();
      else { input.focus({preventScroll:true}); input.setSelectionRange(0,0); }
    }
    function run(){
      clearPending();
      showOptions(false);
      const draft=input.value.trim();
      const responseForDraft=convert({url:draft,format:state.format});
      const button=$('#run');
      button.classList.add('running');
      button.setAttribute('aria-busy','true');
      $('#run span').textContent='Running…';
      $('#run-result').textContent='';
      inFlight=setTimeout(()=>{
        expanded=false;
        phase='ran';
        if(responseForDraft.status===200){
          state.page=pages.find(p=>p.url===draft);
          sync();
          button.classList.add('success');
          $('#run span').textContent='Complete';
          $('#run-result').textContent='200 OK. '+state.page.title+' converted to '+formatName()+'. One credit per successful page. No real credits used.';
        } else {
          response=responseForDraft;
          $('.demo-label').firstChild.textContent='Local demo';
          input.setAttribute('aria-invalid','true');
          showView('response');
          $('#run span').textContent='Try again';
          $('#run-result').textContent='No credits used. '+JSON.parse(response.body).error;
        }
        button.classList.remove('running');
        button.removeAttribute('aria-busy');
        clearRun=setTimeout(clearPending,1750);
      },preferStill.matches?0:280);
    }
    trigger.addEventListener('click',event=>{
      const open=list.hidden;
      if(!touchUI.matches || event.detail===0) input.focus({preventScroll:true});
      showOptions(open,options.findIndex(n=>n.dataset.sample===state.page.id));
    });
    input.addEventListener('click',()=>{if(list.hidden)showOptions()});
    input.addEventListener('input',()=>{showOptions(false);markDraft()});
    input.addEventListener('keydown',e=>{
      if(e.isComposing) return;
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){
        e.preventDefault();
        const move = e.key==='ArrowDown'?1:-1;
        const i=active<0?(move===1?0:options.length-1):(active+move+options.length)%options.length;
        showOptions(true,i);
      }else if(e.key==='Escape'){
        e.preventDefault();
        if(!list.hidden)showOptions(false);
        else if(phase==='draft'||response.status!==200) setSelection(state.page);
      }else if(e.key==='Enter'){
        e.preventDefault();
        if(!list.hidden && active>=0)selectSample(options[active].dataset.sample,true);
        else run();
      }else if(e.key==='Tab'){showOptions(false)}
    });
    for(const opt of options) {
      opt.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')e.preventDefault()});
      opt.addEventListener('click',()=>selectSample(opt.dataset.sample));
    }
    document.addEventListener('pointerdown',e=>{if(!e.target.closest('.url-combo'))showOptions(false)});
    document.addEventListener('focusin',e=>{if(!e.target.closest('.url-combo'))showOptions(false)});
    $$('#restore [data-pick]').forEach(button=>button.addEventListener('click',()=>{
      selectSample(button.dataset.pick);
      run();
    }));
    $('#run').addEventListener('click',run);
  }

  // Comparison stays independent until the visitor elects to load that sample.
  const inspector=$('#inspector');
  let inspecting=pages[1];
  function evidence(page,focusField){
    inspecting=page;
    $$('[name=compare]').forEach(radio=>radio.checked=radio.value===page.id);
    for(const field of ['description','updated']){
      const value=page.json[field];
      const item=$('[data-field='+field+']');
      item.classList.toggle('absent',value===null);
      item.textContent=value??'null';
      item.parentElement.classList.toggle('picked',field===focusField);
      const detail = field==='description'
        ? (value?'From the meta description in the page head.':'The page has no meta description.')
        : (value?'From the datetime attribute on the time element.':'The article has no time element.');
      $('[data-origin='+field+']').textContent=detail;
    }
    write('[data-source-heading]', 'View source HTML');
    highlight($('#source-evidence'),page.html,'html');
    $('#inspect-open').textContent='Show '+page.title+' as JSON';
  }
  function openFields(id='roles',field){
    if(!inspector)return;
    $('.source-disclosure').open=false;
    evidence(byId(id),field);
    modal(inspector);
  }
  $$('[data-inspect]').forEach(button=>button.addEventListener('click',()=>openFields()));
  $$('[name=compare]').forEach(radio=>radio.addEventListener('change',()=>evidence(byId(radio.value))));
  $('#inspect-open')?.addEventListener('click',()=>{
    inspector.close();
    setSelection(inspecting,'json','response');
    if(editor){
      $('#playground').scrollIntoView({block:'start',behavior:preferStill.matches?'instant':'smooth'});
      $('#response-tab').focus({preventScroll:true});
    }else {
      location.href=$('a[data-route][href*="#playground"]').href;
    }
  });
  function showArticle(page){
    const dialog=$('#article-dialog');
    const doc=new DOMParser().parseFromString(page.html,'text/html');
    const article=$('main',doc);
    $('h1',article)?.remove();
    write('#article-heading',page.title);
    for(const a of $$('a',article)){
      const target=byId(a.getAttribute('href').replace('.html',''));
      a.setAttribute('href','samples/'+target.id+'.html');
      a.addEventListener('click',e=>{
        e.preventDefault();
        showArticle(target);
      });
    }
    $('.article-body',dialog).replaceChildren(...article.childNodes);
    if(!dialog.open)modal(dialog);
    else {
      dialog.scrollTop=0;
      $('[data-close]',dialog).focus({preventScroll:true});
    }
  }
  $('[data-article]')?.addEventListener('click',()=>showArticle(state.page));

  function textToCopy(type){
    switch(type){
      case 'request':return [command(),'cURL request copied'];
      case 'view':return [visibleCode(),state.view==='source'?'Source HTML copied':state.view==='request'?'cURL request copied':'Response copied'];
      case 'reply':return [$('[data-reply]').textContent+'\n\n'+state.page.title+'\n'+state.page.url,'Reply and source copied'];
      case 'setup':return ['node rill-demo.js','Setup command copied'];
      case 'example':return state.language==='curl'?[command(),'cURL request copied']:[jsCommand(),'JavaScript request copied'];
    }
  }
  $$('.copy').forEach(button=>button.addEventListener('click',async()=>{
    const [text,message]=textToCopy(button.dataset.copy);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area=$('#manual-text');
      area.value=text;
      const dialog=$('#manual-copy');
      modal(dialog);
      area.focus();
      area.select();
      area.setSelectionRange(0,text.length);
      let success=false;
      try { success=document.execCommand('copy') }catch{}
      if(!success)return;
      dialog.close();
    }
    notify(message==='cURL request copied' && !docsCode ? 'cURL copied. Start the local API in Quickstart to run it.' : message);
    button.classList.add('copied');
    setTimeout(()=>button.classList.remove('copied'),1750);
  }));

  // All prices are calculated in thousandths of a US dollar. A single paid
  // page is $0.002 and should never be presented as $0.00.
  const countInput=$('#pages');
  if(countInput){
    const range=$('#range'), cap=BigInt(range.max), upperLimit=999999999999999n;
    const number=n=>n.toLocaleString('en-US');
    const money=paid=>{
      const mills=paid*2n;
      const fraction=(mills%1000n).toString().padStart(3,'0').replace(/0$/,'');
      return '$'+number(mills/1000n)+'.'+fraction;
    };
    const message=$('#cost-error');
    function setCount(count,{format=true,save=true}={}){
      const valid=count!==null;
      message.hidden=valid;
      if(!valid){
        countInput.setAttribute('aria-invalid','true');
        message.textContent=/^\d{16,}$/.test(countInput.value.replaceAll(',','')) ? 'This calculator supports up to 15 digits.' : 'Enter zero or a positive whole number of pages.';
        write('#total','—');
        write('#paid-count','—');
        write('#free-count','—');
        $$('.volume-table tr').forEach(tr=>tr.classList.remove('active'));
        return;
      }
      message.textContent='';
      countInput.removeAttribute('aria-invalid');
      state.count=count;
      if(format)countInput.value=number(count);
      // Only rescale for typed or preset amounts, never mid-drag.
      let maximum=BigInt(range.max);
      if(count>maximum)maximum=((count+cap-1n)/cap)*cap;
      else if(document.activeElement!==range && count<=cap)maximum=cap;
      if(maximum>upperLimit)maximum=upperLimit;
      range.max=maximum.toString();
      write('#range-max',number(maximum));
      range.value=count.toString();
      range.setAttribute('aria-valuetext',number(count)+' pages');
      range.style.setProperty('--level',(Number(range.value)*100/Number(range.max))+'%');
      const free=count<500n?count:500n;
      const paid=count-free;
      const total=money(paid), digits=number(count).length;
      write('#total',total);
      $('.receipt').classList.toggle('long-total',total.length>9);
      countInput.closest('.number-field').classList.toggle('long-count',digits>9);
      $('#total').style.setProperty('--chars',String(total.length));
      countInput.style.setProperty('--digits',String(digits));
      write('#paid-count',number(paid));
      write('#free-count',number(free));
      $$('[data-preset]').forEach(row=>row.classList.toggle('active',row.dataset.preset===count.toString()));
      updateLinks(save);
    }
    const parseInput=()=>{
      const typed=countInput.value.trim();
      if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(typed))return null;
      const digits=typed.replaceAll(',','').replace(/^0+(?=\d)/,'');
      return digits.length>15?null:BigInt(digits);
    };
    countInput.addEventListener('input',()=>setCount(parseInput(),{format:false}));
    countInput.addEventListener('blur',()=>setCount(parseInput()));
    countInput.addEventListener('focus',()=>{countInput.value=countInput.value.replaceAll(',','');countInput.select()});
    countInput.addEventListener('keydown',e=>{
      if(e.key==='Enter'){e.preventDefault();setCount(parseInput())}
      if(e.key==='Escape')setCount(state.count);
    });
    range.addEventListener('input',()=>setCount(BigInt(range.value)));
    $$('[data-preset]').forEach(row=>$('button',row).addEventListener('click',()=>{
      setCount(BigInt(row.dataset.preset));
      $('#estimate').scrollIntoView({behavior:preferStill.matches?'instant':'smooth',block:'center'});
      countInput.focus({preventScroll:true});
      pulse($('.receipt'));
    }));
    setCount(state.count,{save:false});
  }
  const contents=$$('.contents a');
  if(contents.length){
    const sections=contents.map(link=>$(link.hash));
    let pending=false;
    function updatePosition(){
      const atBottom=innerHeight+scrollY>=document.documentElement.scrollHeight-4;
      const current=atBottom ? sections.length-1 : Math.max(0,sections.findLastIndex(section=>section.getBoundingClientRect().top < innerHeight*.32));
      contents.forEach((link,i)=>{
        if(i===current)link.setAttribute('aria-current','location');
        else link.removeAttribute('aria-current');
      });
      pending=false;
    }
    function queue(){ if(!pending){pending=true;requestAnimationFrame(updatePosition)} }
    addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);updatePosition();
  }
  sync(false,false);
})();
