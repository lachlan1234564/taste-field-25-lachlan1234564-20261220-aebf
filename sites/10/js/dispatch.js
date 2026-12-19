(() => {
  'use strict';
  const {shift,store,ui,common,cityMap}=window.Spindle;
  const {view,records,visible,filterRows,persist,defaultView}=store;
  const {icon,avatar,esc,badge,routeLink,stops,empty}=ui;
  const {start,refreshUI,announce,openDialog,closeDialog,closeMenus,riderBlock,mainAction,dialog}=common;
  const $=selector=>document.querySelector(selector);
  const list=$('.queue-list'), pane=$('.map-pane'), workspace=$('.workspace');
  const inspector=$('.inspector'), summary=$('.queue-summary'), sort=$('.sort-wrap');
  const tabs=$('#status-tabs'), fields=$('.search-line');
  const phone=matchMedia('(max-width:850px), (max-width:1050px) and (max-height:530px)');
  const sorts={priority:'Priority',due:'Due time',distance:'Distance',number:'Delivery ID'};
  const categories={all:'All',...shift.status};
  const districts=[...new Set(shift.samples.map(d=>d.to.district))].sort();
  let scope=[], rows=[], selected, scrolled=0;
  const map=cityMap($('.city'),{
    select:id=>choose(id,'map'),restore:view.queueMapId===view.selected?view.queueMap:null,
    save:extent=>{view.queueMap=extent;view.queueMapId=view.selected;persist(false)}
  });
  fields.innerHTML='<label class="search-field">'+icon('search',20)+'<input type="search" maxlength="120" aria-label="Search deliveries" autocomplete="off" placeholder="Search deliveries"><kbd>/</kbd></label>'+
    '<button id="filters" data-action="filters" class="button">'+icon('filter',18)+'Filters<span class="filter-count" hidden></span></button>';
  const input=fields.querySelector('input');
  input.value=view.query;
  input.addEventListener('input',()=>{
    view.query=input.value;
    refreshUI('filter');
  });
  input.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&input.value) {
      event.preventDefault();
      view.query=input.value='';
      refreshUI('filter');
    }
  });
  list.addEventListener('scroll',()=>{
    if(workspace.classList.contains('preview-open')&&phone.matches) return;
    scrolled=list.scrollTop;
    view.scroll=scrolled;
  },{passive:true});

  const tabCount=(key,source)=>key==='all'?source.length:shift.count(source,key);
  function toolbar() {
    if(input.value!==view.query) input.value=view.query;
    fields.querySelector('kbd').hidden=!!input.value;
    const n=Number(!!view.rider)+Number(!!view.district);
    $('#filters').classList.toggle('chosen',!!n);
    $('.filter-count').hidden=!n;
    $('.filter-count').textContent=n||'';
    const criteria=$('.criteria');
    criteria.hidden=n===0;
    const applied=(key,title,label,svg)=>'<button data-action="remove-filter" data-value="'+key+'" aria-label="Remove '+title+' filter, '+esc(label)+'">'+icon(svg,15)+esc(label)+icon('close',15)+'</button>';
    criteria.innerHTML=(view.rider?applied('rider','rider',shift.person(view.rider).name,'user'):'')+
      (view.district?applied('district','drop-off area',view.district,'pin'):'');
    $('#scope-count').textContent=rows.length;
    sort.innerHTML='<button class="sort-button" data-action="menu" aria-expanded="false" aria-label="Sort deliveries by '+sorts[view.sort]+'" aria-controls="sort-menu" id="sort">'+icon('sort',17)+sorts[view.sort]+icon('down',15)+'</button>'+
      '<div class="popover" id="sort-menu" hidden><strong>Sort by</strong>'+
        Object.entries(sorts).map(([key,name])=>'<button data-action="sort" data-value="'+key+'" aria-pressed="'+(view.sort===key)+'">'+name+(key===view.sort?icon('check',17):'')+'</button>').join('')+'</div>'+
        '<button class="phone-map" data-action="preview" '+(!rows.length?'disabled':'')+'>'+icon('map',17)+'Map</button>';
    tabs.innerHTML=Object.entries(categories).map(([key,name])=>'<button data-action="status" id="tab-'+key+'" data-value="'+key+'" aria-pressed="'+(view.filter===key)+'">'+name+' <span>'+tabCount(key,scope)+'</span></button>').join('');
  }
  function queueRow(row) {
    const rider=shift.person(row.rider), done=row.status==='delivered';
    return '<li class="delivery'+(view.selected===row.id?' selected':'')+'" data-item="'+row.id+'">'+
      '<button class="delivery-select" data-action="select" aria-pressed="'+(view.selected===row.id)+'" id="pick-'+row.id+'" data-id="'+row.id+'">'+
        '<span class="row-number">'+row.id+'</span>'+badge(row)+
        '<span class="row-time">'+icon(done?'done':'clock',15)+'<span class="sr-only">'+(done?'Delivered at ':'Due ')+'</span>'+(done?row.delivered:row.due)+'</span>'+
        '<strong class="row-address">'+row.to.address+', '+row.to.district+'</strong>'+
        '<span class="row-meta">'+(rider?avatar(rider.id,23)+'<span>'+rider.name+'</span>':'<span class="assign-space" aria-hidden="true"></span>')+
        '<span class="km">'+row.km.toFixed(1)+' km</span></span>'+
        '<span class="row-chevron">'+icon('right',19)+'</span></button>'+
      (!rider?'<button class="quick-assign" data-action="assign" data-id="'+row.id+'" aria-label="Assign rider to '+row.id+'">'+icon('userPlus',16)+'Assign rider</button>':'')+'</li>';
  }
  function card(row) {
    if(!row) {
      inspector.innerHTML='';
      $('.phone-navigator').innerHTML='';
      return;
    }
    const command=row.status==='unassigned'||row.status==='late';
    inspector.classList.toggle('new-selection',inspector.querySelector('h2')?.textContent!==row.id);
    inspector.innerHTML='<div class="inspect-head"><h2 id="preview-title">'+row.id+'</h2>'+badge(row)+
      (command?'<a href="'+routeLink(row.id)+'" class="text-link">View route '+icon('northeast',16)+'</a>':
        '<span class="card-distance">'+icon('routes',17)+row.km.toFixed(1)+' km</span>')+'</div>'+
      '<div class="inspect-body">'+stops(row)+'<div class="card-tools">'+riderBlock(row)+mainAction(row)+'</div></div>';
    const idx=rows.indexOf(row);
    $('.phone-navigator').innerHTML='<button class="text-link" data-action="back-queue">'+icon('left',19)+'Queue</button>'+
      '<span>'+(idx+1)+' of '+rows.length+'</span><button class="icon-button" aria-label="Previous delivery" data-action="previous" '+(idx===0?'disabled':'')+'>'+icon('left')+'</button>'+
      '<button class="icon-button" aria-label="Next delivery" data-action="next" '+(idx===rows.length-1?'disabled':'')+'>'+icon('right')+'</button>';
  }
  function bottom() {
    const filtered=view.query.trim()||view.rider||view.district||view.filter!=='all';
    summary.innerHTML='<button class="breakdown" data-action="breakdown" aria-label="View totals for '+rows.length+' of 12 deliveries, '+shift.total(rows)+' km">'+
      '<span>'+rows.length+' of '+shift.samples.length+' deliveries</span><i></i><span>'+shift.total(rows)+' km</span>'+icon('up',15)+'</button>'+
      (filtered?'<button data-action="clear-all" class="text-link">Clear filters</button>':'<span class="sample">Sample shift</span>');
  }
  function render(reason,id) {
    const wasFocused=document.activeElement.id;
    const wasOpen=workspace.classList.contains('preview-open');
    scope=filterRows(records());
    rows=visible(scope);
    if((reason==='undo'||reason==='change')&&id&&rows.some(r=>r.id===id)) view.selected=id;
    selected=rows.find(r=>r.id===view.selected)||rows[0];
    if(selected) view.selected=selected.id;
    if(wasOpen&&(!selected||reason==='change'&&id!==selected.id)) showList(false);
    toolbar();
    list.innerHTML=rows.length?rows.map(queueRow).join(''):
      '<li>'+empty('No matching deliveries',view.filter==='late'&&!scope.some(r=>r.status==='late')&&scope.length?
        'No late deliveries in this selection.':'Try a different address, rider or status.')+'</li>';
    bottom();
    card(selected);
    map.update(selected,rows);
    if(reason==='initial'||reason==='back') scrolled=Number(view.scroll)||0;
    if(['filter','sort','reset'].includes(reason)) scrolled=0;
    if(!phone.matches||!workspace.classList.contains('preview-open')) list.scrollTop=scrolled;
    if(reason==='filter'||reason==='sort') announce(rows.length+' of 12 deliveries, '+shift.total(rows)+' km.');
    if(wasFocused&&document.getElementById(wasFocused)) document.getElementById(wasFocused).focus({preventScroll:true});
    if(!workspace.classList.contains('preview-open')&&
      (reason==='undo'||reason==='change'||reason==='initial'&&!view.scroll||reason==='filter'&&!phone.matches)) reveal();
    if(reason==='reset') map.fit();
  }
  function reveal() {
    if(!selected) return;
    const node=document.getElementById('pick-'+selected.id);
    if(!node) return;
    const box=list.getBoundingClientRect(), item=node.getBoundingClientRect();
    if(item.top<box.top||item.bottom>box.bottom+1) {
      list.scrollTop+=item.top-box.top-Math.max(0,(list.clientHeight-item.height)/2);
    }
  }
  function choose(id,source) {
    const row=rows.find(r=>r.id===id);
    if(!row) return;
    const old=list.querySelector('.selected');
    old?.classList.remove('selected');
    old?.querySelector('.delivery-select').setAttribute('aria-pressed','false');
    selected=row;
    view.selected=id;
    const item=document.getElementById('pick-'+id);
    item.setAttribute('aria-pressed','true');
    item.parentElement.classList.add('selected');
    card(row);
    if(source==='list'&&phone.matches) showPreview();
    map.update(row,rows);
    common.updateNav();
    if(source==='map'&&!phone.matches) {
      reveal();
      item.focus({preventScroll:true});
    }
    persist(false);
    announce(row.id+', '+row.to.address+', '+shift.status[row.status]+'.');
  }
  function showPreview() {
    if(!selected) return;
    if(!workspace.classList.contains('preview-open')) {
      scrolled=list.scrollTop;
      workspace.classList.add('preview-open');
      if(!history.state?.preview) history.pushState({preview:true},'',location.href);
    }
    pane.scrollTop=0;
    map.paint();
    $('.phone-navigator button')?.focus({preventScroll:true});
  }
  function showList(focus=true) {
    workspace.classList.remove('preview-open');
    if(history.state?.preview) history.replaceState(null,'',location.href);
    list.scrollTop=scrolled;
    if(focus) {
      reveal();
      (document.getElementById('pick-'+view.selected)||input).focus({preventScroll:true});
    }
  }
  function backToQueue() {
    if(history.state?.preview) history.back();
    else showList();
  }
  window.addEventListener('popstate',event=>{
    if(event.state?.preview&&selected&&phone.matches) showPreview();
    else showList();
  });
  phone.addEventListener('change',()=>{if(!phone.matches) showList(false);map.paint()});
  function resetFilters() {
    const defaults=defaultView();
    for(const key of ['query','filter','rider','district']) view[key]=defaults[key];
  }
  function filterDialog() {
    const options=(entries,key)=>entries.map(([val,label])=>'<option value="'+val+'" '+(view[key]===val?'selected':'')+'>'+label+'</option>').join('');
    const body='<div class="filter-fields"><label>Rider<select id="rider-filter"><option value="">All riders</option>'+
      options(shift.people.map(p=>[p.id,p.name]),'rider')+'</select></label>'+
      '<label>Drop-off area<select id="district-filter"><option value="">All areas</option>'+
      options(districts.map(d=>[d,d]),'district')+'</select></label></div>'+
      '<p class="caption" id="filter-scope"></p>';
    openDialog('Filter deliveries',body,'<button class="text-link push" data-action="reset-options">Reset</button>'+common.cancel()+'<button class="button primary" id="apply-filters"></button>');
    const rider=$('#rider-filter'),area=$('#district-filter'),apply=$('#apply-filters');
    const values=()=>({rider:rider.value,district:area.value});
    const preview=()=>{
      const state={...view,...values()};
      const result=visible(filterRows(records(),state),state);
      apply.textContent='Show '+result.length+(result.length===1?' delivery':' deliveries');
      $('#filter-scope').textContent=categories[view.filter]+' · '+shift.total(result)+' km'+(view.query.trim()?' · Search “'+view.query.trim()+'”':'');
    };
    $('.filter-fields').onchange=preview;
    $('[data-action="reset-options"]').onclick=()=>{area.value='';rider.value='';preview()};
    preview();
    apply.onclick=()=>{
      Object.assign(view,values());closeDialog();refreshUI('filter');$('#filters').focus();
    };
  }
  function totals() {
    const context=[view.filter==='all'?'':categories[view.filter],shift.person(view.rider)?.name,view.district,view.query.trim()?'“'+esc(view.query.trim())+'”':''].filter(Boolean);
    const body=(context.length?'<p class="dialog-context">'+context.join(' · ')+'</p>':'')+
      '<p class="caption">Showing '+rows.length+' of '+shift.samples.length+' deliveries. Distances cover each full route.</p>'+
      '<table class="totals"><thead><tr><th>Status</th><th>Deliveries</th><th>Distance</th></tr></thead><tbody>'+
      Object.entries(shift.status).map(([key,name])=>{
        const group=rows.filter(r=>r.status===key);
        return '<tr><th><span class="status-dot '+key+'"></span>'+name+'</th><td>'+group.length+'</td><td>'+shift.total(group)+' km</td></tr>';
      }).join('')+'</tbody><tfoot><tr><th>Total</th><td>'+rows.length+'</td><td>'+shift.total(rows)+' km</td></tr></tfoot></table>';
    openDialog('Queue totals',body,'<button class="button primary" data-action="cancel">Done</button>');
  }
  function action(name,el,event) {
    switch(name) {
      case 'select':
        choose(el.dataset.id,'list');
        if(event.detail===0&&!phone.matches) inspector.querySelector('.card-tools .button')?.focus({preventScroll:true});
        break;
      case 'status':
        view.filter=el.dataset.value;refreshUI('filter');
        document.getElementById('tab-'+view.filter).focus({preventScroll:true});break;
      case 'sort':
        closeMenus();view.sort=el.dataset.value;refreshUI('sort');$('#sort').focus();break;
      case 'filters': filterDialog();break;
      case 'remove-filter':
        view[el.dataset.value]='';refreshUI('filter');
        ($('.criteria button')||$('#filters')).focus({preventScroll:true});break;
      case 'breakdown': totals();break;
      case 'clear-all':
        resetFilters();refreshUI('filter');input.focus({preventScroll:true});break;
      case 'preview': showPreview();break;
      case 'back-queue': backToQueue();break;
      case 'next':case 'previous':
        choose(rows[rows.indexOf(selected)+(name==='next'?1:-1)]?.id,'step');
        ($('.phone-navigator [data-action="'+name+'"]:enabled')||$('.phone-navigator button')).focus({preventScroll:true});
        pane.scrollTop=0;break;
    }
  }
  function key(event) {
    if(event.key==='Escape'&&workspace.classList.contains('preview-open')) {backToQueue();return}
    if(event.key==='Escape'&&inspector.contains(event.target)) {
      reveal();
      document.getElementById('pick-'+view.selected)?.focus({preventScroll:true});
      return;
    }
    if(!event.target.matches('.delivery-select')||!['ArrowUp','ArrowDown'].includes(event.key)) return;
    const i=rows.findIndex(r=>r.id===event.target.dataset.id);
    const row=rows[i+(event.key==='ArrowDown'?1:-1)];
    if(row) {
      event.preventDefault();
      const item=document.getElementById('pick-'+row.id);
      item.focus();
      choose(row.id,'key');
    }
  }
  start({render,action,key,
    actionFocus:()=>phone.matches&&workspace.classList.contains('preview-open')?
      $('.phone-navigator button'):$('.selected .delivery-select')||$('.empty button')||input,
    beforeLeave:()=>{view.scroll=scrolled},
    onReset:()=>{showList(false);resetFilters()}
  });
  if(phone.matches&&history.state?.preview&&selected) {
    workspace.classList.add('preview-open');
    map.paint();
  }
})();
