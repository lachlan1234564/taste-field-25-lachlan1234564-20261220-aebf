(() => {
  'use strict';
  const {store,ui,common}=window.Spindle;
  const {view,exceptions,match}=store;
  const {esc,icon,routeLink,empty}=ui;
  const {start,refreshUI,rowFor,announce}=common;
  const $=s=>document.querySelector(s);
  const list=$('.events'),footer=$('.history-footer'),tabs=$('.tabs');
  const scope={all:'All',open:'Open',resolved:'Resolved'};
  const only=new URLSearchParams(location.search).get('id');
  const expanded=new Set();
  if(only&&exceptions().some(e=>e.id===only)) {
    expanded.add(only);
    view.historyFilter='all';
    view.historySearch=only;
  } else {
    expanded.add('SP-1048');
  }
  $('.search-line').innerHTML='<label class="search-field">'+icon('search',20)+'<input aria-label="Search exceptions" type="search" maxlength="120" autocomplete="off" placeholder="Search exceptions"><kbd>/</kbd></label>';
  const input=$('input[type="search"]');
  input.value=view.historySearch;
  function detachId() {
    if(location.search) history.replaceState(null,'','exceptions.html'+location.hash);
  }
  input.addEventListener('input',()=>{
    detachId();
    view.historySearch=input.value;
    refreshUI('filter');
  });
  input.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&input.value) {
      event.preventDefault();
      view.historySearch=input.value='';
      detachId();
      refreshUI('filter');
    }
  });
  function historyRow(event) {
    const {id,closed,title,opened}=event;
    const row=rowFor(id);
    const state=closed?'resolved':'open';
    const isExpanded=expanded.has(id);
    const label=closed?'Resolved':'Open';
    const detail='<div class="event-detail" id="record-'+id+'" '+(isExpanded?'':'hidden')+'>'+
      '<p>'+event.reason+'</p>'+
      (closed?'<div class="outcome"><div>'+icon('done',16)+'Resolved at '+closed+'</div><p>'+event.outcome+'</p>'+
        (event.note?'<p class="saved-note"><strong>Dispatch note</strong> '+esc(event.note)+'</p>':'')+'</div>':'')+'</div>';
    return '<li class="event '+state+'" data-record="'+id+'">'+
      '<div class="event-track"><time>'+opened+'</time><span class="event-icon">'+icon(closed?'check':'clock',19)+'</span></div>'+
      '<div class="event-entry">'+
        '<h2><button id="toggle-'+id+'" class="history-toggle" data-action="toggle" data-id="'+id+'" aria-expanded="'+isExpanded+'" aria-controls="record-'+id+'">'+
        '<span class="event-title">'+title+'</span><span class="status"><i></i>'+label+'</span>'+icon('down',17)+'</button></h2>'+
        '<div class="event-destination"><a class="event-route" href="'+routeLink(id)+'">'+id+icon('northeast',15)+'</a>'+
        '<span class="address">'+row.to.address+', '+row.to.district+'</span></div>'+
        detail+
      '</div><div class="event-buttons">'+(closed?
      '<a class="text-link" href="'+routeLink(id)+'">View route'+icon('northeast',16)+'</a>':
      '<button class="button primary" data-action="resolve" data-id="'+id+'">'+icon('done',18)+'Resolve delay</button>')+
      '</div></li>';
  }
  function render(reason,changed) {
    if(changed) expanded.add(changed);
    if(view.historySearch!==input.value) input.value=view.historySearch;
    $('.search-line kbd').hidden=!!input.value;
    const all=exceptions();
    const matches=all.filter(e=>{
      const row=rowFor(e.id);
      return match([e.id,e.title,e.reason,e.outcome,e.note,row.to.address,row.to.district,row.to.name,row.from.name,
        window.Spindle.shift.person(e.rider).name,e.opened,e.closed].join(' '),input.value);
    });
    const grouped={all:matches,open:matches.filter(e=>!e.closed),resolved:matches.filter(e=>e.closed)};
    const selected=grouped[view.historyFilter];
    const number=selected.length;
    $('.scope-count').textContent=number;
    tabs.innerHTML=Object.entries(scope).map(([key,name])=>'<button id="history-'+key+'" data-action="history-filter" data-key="'+key+'" aria-pressed="'+(view.historyFilter===key)+'">'+name+' <span>'+grouped[key].length+'</span></button>').join('');
    const emptyOpen=view.historyFilter==='open'&&!grouped.open.length&&!input.value.trim();
    list.innerHTML=number?selected.map(historyRow).join(''):
      '<li>'+empty(emptyOpen?'No open exceptions':'No matching exceptions',emptyOpen?
        'Every issue on this shift has a resolution.':'Try a different address or delivery ID.',
        'clear-history',emptyOpen?'View history':'Clear filters')+'</li>';
    footer.innerHTML='<span>'+number+' of '+all.length+' exceptions</span>'+
      (view.historyFilter!=='all'||input.value?'<button class="text-link" data-action="clear-history">Clear filters</button>':'')+
      '<a class="text-link" href="index.html">'+icon('back',16)+'Dispatch queue</a>';
    if(reason==='filter') announce(number+' of '+all.length+' exceptions.');
  }
  function action(name,el) {
    if(name==='history-filter') {
      view.historyFilter=el.dataset.key;
      refreshUI('filter');
      $('#history-'+view.historyFilter).focus({preventScroll:true});
    } else if(name==='clear-history') {
      view.historyFilter='all';
      view.historySearch='';
      detachId();
      refreshUI('filter');
      $('#history-all').focus();
    } else if(name==='toggle') {
      const id=el.dataset.id;
      const show=!expanded.has(id);
      if(show) expanded.add(id);else expanded.delete(id);
      el.setAttribute('aria-expanded',String(show));
      $('#record-'+id).hidden=!show;
    }
  }
  start({render,action,
    actionFocus:id=>document.getElementById('toggle-'+id)||$('.empty button')||$('#history-all'),
    onReset:()=>{detachId();expanded.clear();expanded.add('SP-1048')}});
})();
