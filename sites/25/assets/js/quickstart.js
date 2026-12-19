(() => {
  'use strict';
  const ui=RillUI;
  const { $, $$, select, command, copyHandlers, renderFields, highlight } = ui;
  const langs=$$('[data-lang]'), sample=$('#quick-page'), pane=$('#command-panel');
  const fields=$('.guide-fields'), answer=$('#quick-answer'), run=$('#quick-run');
  const commandBlock=$('#guide-command');
  const isLocal = ['127.0.0.1','localhost','[::1]'].includes(location.hostname) && /^https?:$/.test(location.protocol);
  let selected='browser';
  $('#curl-setup').hidden=isLocal;

  function showLanguage(lang,focus=false){
    selected=lang;
    langs.forEach(t=>{
      const on=t.dataset.lang===selected;
      t.setAttribute('aria-selected',String(on));
      t.tabIndex=on?0:-1;
      $('#'+t.dataset.lang+'-instructions').hidden=!on;
      if(on&&focus)t.focus();
    });
    commandBlock.dataset.command=selected;
    pane.setAttribute('aria-labelledby','lang-'+selected);
    highlight(commandBlock,command(selected),'js');
    $('[data-copy="quick"]').removeAttribute('data-done');
    closeAnswer();
  }
  for (const [index,button] of langs.entries()) {
    button.addEventListener('click',()=>showLanguage(button.dataset.lang));
    button.addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
      const next=e.key==='Home'?0:e.key==='End'?langs.length-1:(index+langs.length+(e.key==='ArrowLeft'?-1:1))%langs.length;
      e.preventDefault();
      showLanguage(langs[next].dataset.lang,true);
    });
  }
  function closeAnswer(){
    answer.hidden=true;
    run.setAttribute('aria-expanded','false');
    $('.answer-status').textContent='';
  }
  sample.addEventListener('change',()=>select({page:sample.value},'sample'));
  run.addEventListener('click',()=>{
    const {source,format}=ui.current;
    const response=Rill.convert({url:source.url,format});
    $('#quick-payload').textContent=format==='json'?JSON.stringify(response,null,2):response;
    answer.hidden=false;
    run.setAttribute('aria-expanded','true');
    $('.answer-status').textContent='200 OK · ' + source.title + ' · 1 sample credit';
    if(answer.getBoundingClientRect().top>innerHeight-170)answer.scrollIntoView({block:'nearest'});
    $('pre',answer).focus({preventScroll:true});
  });
  $('#close-answer').addEventListener('click',()=>{closeAnswer(); run.focus()});
  copyHandlers.quick=()=>command(selected);
  copyHandlers.setup=()=>$('.setup:not([hidden]) .shell-line code').textContent;

  function render({source,format,reason}){
    const json=format==='json';
    sample.value=source.id;
    $('#format-note').textContent=json?'A JavaScript object with six fields, including the article text and links.':'One string with headings, lists and links, ready for a Markdown editor.';
    $('#guide-markdown-info').hidden=json;
    renderFields(fields,reason==='inspect'?'description':'');
    if (reason==='inspect') {
      const row=$('details[open] summary',fields);
      row.focus({preventScroll:true});
      if (row.getBoundingClientRect().top<40 || row.getBoundingClientRect().bottom>innerHeight-120) {
        row.scrollIntoView({block:'center'});
      }
    }
    closeAnswer();
  }
  document.addEventListener('rill:change',e=>render(e.detail));
  render({...ui.current,reason:'initial'});
})();
