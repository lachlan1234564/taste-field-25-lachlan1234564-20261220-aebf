(() => {
  'use strict';
  const {store,shift,ui,common,cityMap}=window.Spindle;
  const {records,view,exceptions,filterRows,persist}=store;
  const {start,openDialog,dialog,mainAction,riderBlock,announce}=common;
  const {badge,esc,icon,routeLink}=ui;
  const $=s=>document.querySelector(s);
  const heading=$('.route-heading'), detail=$('.route-detail'), commands=$('.route-actions');
  const requested=new URLSearchParams(location.search).get('id');
  const invalid=!!requested&&!store.sampleIds.includes(requested);
  let current=invalid?null:requested||view.selected;
  const map=cityMap($('.city'),{detail:true,
    restore:view.routeMapId===current?view.routeMap:null,
    save:extent=>{view.routeMapId=current;view.routeMap=extent;persist(false)}
  });
  function switchRoute() {
    const body='<label class="search-field">'+icon('search',19)+'<input type="search" maxlength="120" data-first autocomplete="off" placeholder="Search routes" aria-label="Search routes"></label><ul class="choices"></ul>';
    openDialog('Choose a route',body,common.cancel(),'switch-dialog');
    const choices=dialog.querySelector('.choices'),input=dialog.querySelector('input');
    function options() {
      const found=filterRows(records(),{query:input.value});
      choices.innerHTML=found.map(r=>
        '<li><a '+(r.id===current?'aria-current="page"':'')+' href="'+routeLink(r.id)+'"><div><strong>'+r.id+'</strong><span>'+r.to.address+', '+r.to.district+'</span></div>'+badge(r)+'</a></li>').join('')||
        '<li class="no-choice">No matching routes.</li>';
      persist(false);
      announce(found.length+' routes.');
    }
    options();
    input.oninput=options;
    input.onkeydown=e=>{
      if(e.key==='Enter') {
        const first=choices.querySelector('a');
        if(first) first.click();
      }
    };
  }
  const previousNext=(id,text,dir)=>
    id?'<a aria-label="'+text+' route" title="'+text+' route" class="icon-button" href="'+routeLink(id)+'">'+icon(dir,19)+'</a>':
      '<button class="icon-button" disabled aria-label="'+text+' route">'+icon(dir,19)+'</button>';
  function stop(row,first) {
    const place=first?row.from:row.to;
    const complete=first?row.picked:row.delivered;
    const label=first?'Pickup':'Drop-off';
    const time=complete||(!first?(row.eta?'ETA '+row.eta:'Due '+row.due):'Pending');
    return '<li class="'+(first?'first':'last')+'">'+
      '<span class="milestone '+(complete?'complete':'')+'">'+icon(first?'package':'pin',20)+'</span>'+
      '<div class="stop-info"><div><span>'+label+'</span><span>'+time+'</span></div><strong>'+place.name+'</strong><p>'+place.address+', '+place.district+'</p></div></li>';
  }
  function render(reason) {
    if(!current) {
      heading.innerHTML='<a href="index.html" class="back">'+icon('back',17)+'Dispatch queue</a><h1 class="ts-title">Route not found</h1>';
      detail.innerHTML='<p>This delivery ID is missing from the sample shift. Choose one of the 12 available routes.</p>';
      commands.innerHTML='<button class="button primary" data-action="switch">Choose a route</button>';
      map.update(null);
      return;
    }
    view.selected=current;
    const list=records();
    const index=list.findIndex(r=>r.id===current);
    const row=list[index];
    document.title=row.id+' · Route details · Spindle';
    const resolved=row.originalDue&&row.delivered;
    const issue=exceptions().find(e=>e.id===current);
    heading.innerHTML='<div class="return-line"><a href="index.html" class="back">'+icon('back',17)+'Dispatch queue</a>'+
      '<span class="position">'+(index+1)+' of '+list.length+'</span>'+
      previousNext(list[index-1]?.id,'Previous','left')+previousNext(list[index+1]?.id,'Next','right')+'</div>'+
      '<div class="route-title"><h1 class="ts-title"><button id="route-switch" data-action="switch" aria-label="Route '+row.id+'. Choose another route">Route '+row.id+icon('down',19)+'</button></h1>'+badge(row)+'</div>';
    const timing=row.delivered?['Delivered at',row.delivered]:row.eta?['ETA',row.eta]:['Pickup','Pending'];
    const metrics='<dl class="metrics"><div><dt>Distance</dt><dd>'+row.km.toFixed(1)+' km</dd></div><div><dt>'+(resolved?'Original deadline':'Due by')+'</dt><dd>'+row.due+'</dd></div><div><dt>'+timing[0]+'</dt><dd>'+timing[1]+'</dd></div></dl>';
    const note='<section class="delivery-note"><h2>'+(row.delivered&&!resolved?'Delivery record':'Delivery note')+'</h2><p>'+row.note+'</p></section>';
    const resolution=issue?(issue.closed?
      '<a class="resolved-history" href="exceptions.html?id='+current+'">'+icon('done',19)+'<span>'+issue.title+' resolved at '+issue.closed+'</span>'+icon('right',18)+'</a>':
      '<section class="issue-summary">'+icon('alert',19)+'<div><a class="text-link" href="exceptions.html?id='+current+'">Late delivery'+icon('northeast',16)+'</a><p>'+issue.reason+'</p></div></section>'):'';
    const active=row.status==='active';
    detail.innerHTML=metrics+(issue&&!issue.closed?resolution:'')+'<ol class="stop-list" aria-label="Stops">'+stop(row,true)+stop(row,false)+'</ol>'+
      '<div class="driver">'+riderBlock(row)+
      (row.assignedAt?'<p class="caption">'+(row.picked?'Rider changed at ':'Assigned at ')+row.assignedAt+(row.picked?'':'. Heading to pickup.')+'</p>':'')+'</div>'+
      note+(issue?.closed?resolution:'');
    if(active) detail.querySelector('.rider-block .icon-button')?.remove();
    commands.innerHTML=mainAction(row,true)||
      '<a class="button" href="index.html">'+icon('back',17)+'Back to dispatch</a>';
    map.update(row);
    if(reason==='reset') map.fit();
  }
  start({
    render,currentId:()=>current||view.selected,
    action:name=>{if(name==='switch') switchRoute()},
    actionFocus:()=>$('#route-switch')||$('.route-heading h1'),
    onReset:()=>{current=store.sampleIds[0];history.replaceState(null,'',routeLink(current))}
  });
})();
