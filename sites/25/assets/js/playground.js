(() => {
  'use strict';
  const ui=RillUI, { $, $$, highlight, renderFields, select } = ui;
  const root=$('#playground');
  const input=$('#source-url'), toggle=$('#show-samples'), picker=$('.picker'), menu=$('#sample-menu');
  const options=$$('[role="option"]',menu);
  const editor=$('#result-column'), article=$('#source-pane');
  const screen=matchMedia('(max-width:47.5em)');
  const copyButton=$('[data-copy="panel"]');
  const sourceBody=$('.source-body'), source=$('#source-preview'), markup=$('#source-html');
  const sourceNote=$('.source-note');
  const htmlToggle=$('#html-toggle'), inspect=$('#inspect');
  const status=$('#demo-status'), error=$('.run-error'), run=$('#run');
  const tabs=$$('[data-view]',editor);
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  const output=$('#output');
  let view='response', index=-1, didRun, pendingTimer, pressTimer, runCount=0, traced='';
  const isTouch=e=>e.pointerType==='touch'||(e.detail>0&&matchMedia('(pointer:coarse)').matches);
  const sampleForInput=()=>Rill.pages.find(p=>p.url===input.value.trim().replace(/\/$/,''));
  function revealChoice(i) {
    index=i;
    options.forEach((option,k)=>option.toggleAttribute('data-highlight',k===i));
    if (i>-1) input.setAttribute('aria-activedescendant',options[i].id);
    else input.removeAttribute('aria-activedescendant');
  }
  function showMenu() {
    menu.hidden=false;
    toggle.setAttribute('aria-expanded','true');
    input.setAttribute('aria-expanded','true');
    revealChoice(options.findIndex(option=>option.dataset.value===sampleForInput()?.id));
  }
  function closeMenu() {
    menu.hidden=true;
    input.setAttribute('aria-expanded','false');
    toggle.setAttribute('aria-expanded','false');
    revealChoice(-1);
  }
  function choose(id,touch=false) {
    closeMenu();
    select({page:id},'sample');
    if(touch) toggle.focus({preventScroll:true});
    else {
      input.focus({preventScroll:true});
      input.setSelectionRange(input.value.length,input.value.length);
    }
  }
  toggle.addEventListener('click',event=>{
    const open=menu.hidden;
    (isTouch(event)?toggle:input).focus({preventScroll:true});
    if (open) showMenu(); else closeMenu();
  });
  input.addEventListener('click',()=>{ if (menu.hidden) showMenu() });
  input.addEventListener('keydown',e=>{
    if (e.key==='ArrowDown'||e.key==='ArrowUp') {
      e.preventDefault();
      if(menu.hidden) {showMenu();return}
      const offset=e.key==='ArrowDown'?1:-1;
      revealChoice((index + offset + options.length) % options.length);
    } else if (!menu.hidden && ['Home','End'].includes(e.key)) {
      e.preventDefault(); revealChoice(e.key==='Home'?0:options.length-1);
    } else if (e.key==='Escape') {
      e.preventDefault();
      if(!menu.hidden) closeMenu();
      else {input.value=ui.current.source.url; clearError()}
    } else if (e.key==='Enter' && !e.isComposing) {
      e.preventDefault();
      if(!menu.hidden && index>=0) choose(options[index].dataset.value);
      else perform();
    } else if (e.key==='Tab') closeMenu();
  });
  for(const option of options) {
    option.addEventListener('pointerdown',e=>e.preventDefault());
    option.addEventListener('click',e=>choose(option.dataset.value,isTouch(e)));
  }
  document.addEventListener('pointerdown',e=>{if(!picker.contains(e.target)) closeMenu()});
  picker.addEventListener('focusout',e=>{if(e.relatedTarget&&!picker.contains(e.relatedTarget))closeMenu()});

  function moveSource(){
    if(screen.matches){
      $('#mobile-article').append(article);
      sourceBody.removeAttribute('tabindex');
    } else {
      $('.panes').insertBefore(article,editor);
      sourceBody.tabIndex=0;
      if(view==='source') switchView('response');
    }
  }
  function setCopyLabel(){
    const labels={response:'response',request:'request',fields:'JSON fields',source:markup.hidden?'article text':'source HTML'};
    const title='Copy '+labels[view];
    copyButton.title=title;
    copyButton.setAttribute('aria-label',title);
    $('span',copyButton).textContent=title;
  }
  function switchView(next, focus=false) {
    if(next==='source'&&!screen.matches) next='response';
    const selected=tabs.find(t=>t.dataset.view===next);
    if(!selected)return;
    view=next;
    tabs.forEach(tab=>{
      const on=tab===selected;
      tab.setAttribute('aria-selected',String(on));
      tab.tabIndex=on?0:-1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden=!on;
    });
    copyButton.removeAttribute('data-done');
    setCopyLabel();
    if(focus) selected.focus({preventScroll:true});
  }
  tabs.forEach(tab=>{
    tab.addEventListener('click',()=>switchView(tab.dataset.view));
    tab.addEventListener('keydown',e=>{
      if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;
      const shown=tabs.filter(t=>!t.hidden&&getComputedStyle(t).display!=='none');
      const delta = e.key==='ArrowRight'?1:-1;
      const next=e.key==='Home'?0:e.key==='End'?shown.length-1:(shown.indexOf(tab)+delta+shown.length)%shown.length;
      e.preventDefault();
      switchView(shown[next].dataset.view,true);
    });
  });

  function showField(name, moveFocus=true) {
    switchView('fields');
    const container=$('#fields'), row=$('[data-field="'+name+'"]',container);
    if(row){
      for(const detail of $$('details',container))detail.open=detail===row;
      if (moveFocus) $('summary',row).focus({preventScroll:true});
      // Keep the comparison control in view when the expanded field fits
      // below it. For longer explanations bring the field itself to the top.
      const top=row.getBoundingClientRect().top-container.getBoundingClientRect().top+container.scrollTop;
      container.scrollTop=top+row.offsetHeight<=container.clientHeight ? 0 : top-12;
    } else {
      container.scrollTop=0;
      if(moveFocus)$('#tab-fields').focus({preventScroll:true});
    }
    if (moveFocus && (container.getBoundingClientRect().top<40 || container.getBoundingClientRect().top>innerHeight-140)) {
      editor.scrollIntoView({block:'center'});
    }
  }
  function clearTrace() {
    traced='';
    sourceNote.hidden=true;
    $$('[data-match]',markup).forEach(line=>line.removeAttribute('data-match'));
  }
  function setHTML(state){
    clearTrace();
    htmlToggle.setAttribute('aria-pressed',String(state));
    $('span',htmlToggle).textContent=state?'View page':'View HTML';
    source.hidden=state;
    markup.hidden=!state;
    setCopyLabel();
    sourceBody.scrollTop=0;
    $('#mobile-article').scrollTop=0;
  }
  htmlToggle.addEventListener('click',()=>setHTML(markup.hidden));
  function traceField(key) {
    if(screen.matches)switchView('source');
    setHTML(true);
    const marker={title:'<title>',url:'rel="canonical"',description:'name="description"',updated_at:'<time ',text:'<main>',links:'<a href='};
    const lines=$$('code > .source-line',markup);
    const line=lines.find(el=>el.textContent.includes(marker[key]));
    const start=line||lines.find(el=>el.textContent.includes(key==='description'?'<head>':'<main>'));
    if(line)line.dataset.match='';
    traced=key;
    sourceNote.hidden=false;
    $('span',sourceNote).textContent=line ? 'Source for '+key :
      key==='description'?'No description meta tag appears in the page head.':'The article has no time element for an update date.';
    const scrollArea=screen.matches?$('#mobile-article'):sourceBody;
    const adjust=screen.matches?$('.pane-head',article).offsetHeight:0;
    if(start&&line){
      const y=start.getBoundingClientRect().top-scrollArea.getBoundingClientRect().top;
      scrollArea.scrollTop=Math.max(0,y-sourceNote.offsetHeight-25-adjust);
    }
    $('button',sourceNote).focus({preventScroll:true});
  }
  $('button',sourceNote).addEventListener('click',()=>{
    const key=traced;
    setHTML(false);
    showField(key);
  });

  function renderSource(page) {
    // Only the build's two trusted article bodies can enter the preview.
    const doc=new DOMParser().parseFromString(page.html,'text/html');
    const main=doc.querySelector('main');
    main.querySelectorAll('h1,h2').forEach(heading=>{
      const title=document.createElement(heading.matches('h1')?'h3':'h4');
      title.textContent=heading.textContent;
      heading.replaceWith(title);
    });
    for(const link of main.querySelectorAll('a')){
      const id=link.getAttribute('href').split('.')[0];
      link.setAttribute('href','index.html?page='+id+'&format='+ui.current.format+'#playground');
      link.addEventListener('click',e=>{
        if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
        e.preventDefault();
        select({page:id},'sample');
        input.focus({preventScroll:true});
        root.scrollIntoView({block:'start'});
      });
    }
    source.replaceChildren(...main.childNodes);
    clearTrace();
    const lines=document.createDocumentFragment();
    page.html.split('\n').forEach((line,i)=>{
      if(i)lines.append('\n');
      const span=ui.node('span',undefined,'source-line');
      highlight(span,line,'html');
      lines.append(span);
    });
    $('code',markup).replaceChildren(lines);
    sourceBody.scrollTop=0;
    $('#mobile-article').scrollTop=0;
  }
  function announce(message) {status.textContent=message}
  function clearError() {
    error.hidden=true;
    input.removeAttribute('aria-invalid');
    input.setAttribute('aria-describedby','sample-hint');
    $('[data-copy="request"]').disabled=false;
    $('.run-state').removeAttribute('data-error');
    $('#run-message').textContent='200 OK';
    $('#run-credit').textContent='1 credit';
  }
  function issue(message,failed=false){
    error.hidden=false;
    $('#run-error-text').textContent=message;
    input.setAttribute('aria-invalid',String(failed));
    input.setAttribute('aria-describedby','run-error-text');
    $('[data-copy="request"]').disabled=true;
    $('.run-state').toggleAttribute('data-error',failed);
    $('#run-message').textContent=failed?'No result':'Previous result';
    $('#run-credit').textContent=failed?'0 credits':'1 credit';
  }
  function perform(){
    closeMenu();
    clearTimeout(pendingTimer);
    const sample=sampleForInput();
    if(!sample){
      issue('Choose one of the two sample URLs. The last successful result is still shown.',true);
      input.focus({preventScroll:true});
      return;
    }
    select({page:sample.id},'run');
    runCount++;
    announce('Request '+runCount+' succeeded. '+sample.title+' as '+ui.current.name+'. One sample credit.');
    clearTimeout(pressTimer);
    $('span',run).textContent='Completed';
    run.dataset.success='';
    pressTimer=setTimeout(()=>{ $('span',run).textContent='Run request'; delete run.dataset.success },1350);
    if(!reduce.matches&&output.animate){
      didRun?.cancel();
      didRun=output.parentElement.animate([{opacity:.42,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:260,easing:'ease-out'});
    }
  }
  input.addEventListener('input',()=>{
    closeMenu();
    clearTimeout(pendingTimer);
    clearError();
    const match=sampleForInput();
    if(match&&match.id!==ui.current.source.id) select({page:match.id},'typed');
    else if(!match) pendingTimer=setTimeout(()=>issue('Only the two sample pages are available. The result below is for '+ui.current.source.title+'.'),380);
  });
  run.addEventListener('click',perform);
  inspect.addEventListener('click',()=>showField(ui.current.json.description===null?'description':''));
  $('#reset').addEventListener('click',event=>{
    closeMenu();
    select({page:'exports',format:'json'},'reset');
    setHTML(false);
    runCount=0;
    announce('Demo reset. Export your workspace as JSON.');
    (isTouch(event)?toggle:input).focus({preventScroll:true});
  });

  function render({source:page,json,output:text,format,reason}){
    const previousDraft=input.value;
    const keepDraft=reason==='format'&&!sampleForInput();
    clearTimeout(pendingTimer);
    clearTimeout(pressTimer);
    $('span',run).textContent='Run request';
    run.removeAttribute('data-success');
    clearError();
    if(reason!=='typed')input.value=page.url;
    options.forEach(option=>option.setAttribute('aria-selected',String(page.id===option.dataset.value)));
    if(source.dataset.page!==page.id||reason==='reset'){
      source.dataset.page=page.id;
      renderSource(page);
    } else {
      clearTrace();
      for(const link of $$('a',source)){
        const url=new URL(link.href);
        url.searchParams.set('format',format);
        link.setAttribute('href','index.html'+url.search+url.hash);
      }
    }
    renderFields($('[data-fields]'),json.description===null?'description':'',traceField);
    highlight(output,text,format,name=>showField(name));
    $('#response').scrollTop=0;
    $('#request').scrollTop=0;
    $('#fields').scrollTop=0;
    $('.missing-count').hidden=json.description!==null;
    if(reason==='inspect') showField('description');
    else if(['format','sample','typed'].includes(reason)&&view==='request') switchView('request');
    else if(reason==='sample'&&view==='fields') switchView('fields');
    else if(reason==='format'&&view==='fields'&&format==='json') switchView('fields');
    else switchView('response');
    if (keepDraft){
      input.value=previousDraft;
      issue('Choose a sample URL. The result below is for '+page.title+'.');
    }
    if(!['run','initial','reset'].includes(reason)) announce(page.title+' as '+ui.current.name+(json.description===null?'. Two missing fields.':'.'));
  }
  ui.copyHandlers.panel=()=>({
    request:ui.command(),response:ui.current.output,fields:JSON.stringify(ui.current.json,null,2),
    source:markup.hidden?source.innerText:ui.current.source.html
  })[view];
  document.addEventListener('rill:change',e=>render(e.detail));
  screen.addEventListener('change',moveSource);
  moveSource();
  render({...ui.current,reason:'initial'});
})();
