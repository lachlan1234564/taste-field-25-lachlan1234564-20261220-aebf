(() => {
  'use strict';
  const {shift}=window.Spindle;
  const page=document.body.dataset.page;
  const here=new URL('.',location.href);
  const key='spindle.v1.'+here.pathname;
  const ids=new Set(shift.samples.map(s=>s.id));
  const defaultView=()=>({selected:shift.samples[0].id,filter:'all',query:'',rider:'',district:'',sort:'priority',
    historyFilter:'all',historySearch:'',scroll:0,queueMap:null,queueMapId:null,routeMap:null,routeMapId:null});
  const base=()=>({changes:{},resolution:null,view:defaultView()});
  const fileMode=location.protocol==='file:';
  let durable=true;
  const riderId=id=>shift.people.some(p=>p.id===id);
  const shortText=(value,max=120)=>typeof value==='string'?value.slice(0,max):'';
  function readJSON(s) {
    try{return JSON.parse(s)} catch {return null}
  }
  function extent(value) {
    if(!value||!Number.isFinite(value.zoom)||value.zoom<.56||value.zoom>4||
      !Array.isArray(value.offset)||value.offset.length!==2||
      value.offset.some(n=>!Number.isFinite(n)||Math.abs(n)>520)) return null;
    return {zoom:value.zoom,offset:value.offset,all:value.all!==false};
  }
  // Accept only fixed sample IDs, display fields and bounded camera positions.
  function restored(saved) {
    const result=base(), v=result.view, source=saved?.view||{};
    if(ids.has(source.selected)) v.selected=source.selected;
    if(Object.keys(shift.status).includes(source.filter)) v.filter=source.filter;
    if(['priority','due','distance','number'].includes(source.sort)) v.sort=source.sort;
    if(['all','open','resolved'].includes(source.historyFilter)) v.historyFilter=source.historyFilter;
    if(riderId(source.rider)) v.rider=source.rider;
    if(shift.samples.some(r=>r.to.district===source.district)) v.district=source.district;
    v.query=shortText(source.query);
    v.historySearch=shortText(source.historySearch);
    v.scroll=Number.isFinite(source.scroll)?Math.max(0,source.scroll):0;
    v.queueMap=extent(source.queueMap);v.routeMap=extent(source.routeMap);
    if(ids.has(source.queueMapId)) v.queueMapId=source.queueMapId;
    if(ids.has(source.routeMapId)) v.routeMapId=source.routeMapId;
    for(const id of ids) {
      const rider=saved?.changes?.[id]?.rider;
      if(riderId(rider)) result.changes[id]={rider};
    }
    if(['delivered','rescheduled'].includes(saved?.resolution?.kind)) {
      result.resolution={kind:saved.resolution.kind,note:shortText(saved.resolution.note,240)};
    }
    return result;
  }
  function readData(incoming=false) {
    let saved={};
    try {
      saved={...readJSON(localStorage.getItem(key)),view:readJSON(sessionStorage.getItem(key))};
    } catch {durable=false}
    // File origins can differ between pages. Consume an incoming snapshot
    // once so a later reload never reapplies it over more recent edits.
    if(incoming&&(fileMode||!durable)) {
      const passed=readJSON(new URLSearchParams(location.hash.slice(1)).get('shift'));
      if(passed?.view&&passed?.changes) saved=passed;
      else if(!durable&&history.state?.spindle) saved=history.state.spindle;
    }
    return restored(saved);
  }
  const data=readData(true);
  const view=data.view;
  const validResolution=()=>['delivered','rescheduled'].includes(data.resolution?.kind);
  function records() {
    return shift.samples.map(seed=>{
      const row={...seed};
      const change=data.changes[seed.id];
      if(change && seed.status!=='delivered' && riderId(change.rider)) {
        row.rider=change.rider;
        row.assignedAt=shift.now;
        if(seed.status==='unassigned') {
          row.status='active';
          row.eta=seed.due;
        }
      }
      if(seed.status==='late'&&validResolution()) {
        if(data.resolution.kind==='delivered') {
          row.status='delivered';
          row.delivered=shift.now;
          row.progress=1;
          delete row.eta;
        } else {
          row.due='11:00';
          row.status='active';
        }
        row.originalDue=seed.due;
      }
      return row;
    });
  }
  function exceptions() {
    return shift.exceptions.map(item=>{
      if(item.closed||!validResolution()) return {...item};
      const delivered=data.resolution.kind==='delivered';
      return {...item,closed:shift.now,
        outcome:delivered?'Delivered at 10:42, 12 minutes after the original deadline.':
          'The deadline moved from 10:30 to 11:00. The delivery is still in progress.',
        note:typeof data.resolution.note==='string'?data.resolution.note.slice(0,240):''};
    });
  }
  const match=(s,t)=>s.toLowerCase().includes(t.trim().toLowerCase().replace(/^#/,''));
  function filterRows(rows,scope=view) {
    return rows.filter(r=>
      (!scope.rider||r.rider===scope.rider)&&(!scope.district||r.to.district===scope.district)&&
      (!scope.query.trim()||match([r.id,shift.person(r.rider)?.name||'Unassigned', ...Object.values(r.to),...Object.values(r.from)].join(' '),scope.query)));
  }
  function visible(rows,scope=view) {
    const level = r=>r.status==='late'?0:r.status==='delivered'?2:1;
    const sorters={
      priority:(a,b)=>level(a)-level(b)||(a.status==='delivered'?b.delivered.localeCompare(a.delivered):a.due.localeCompare(b.due)),
      due:(a,b)=>a.due.localeCompare(b.due),
      distance:(a,b)=>a.km-b.km,
      number:(a,b)=>a.id.localeCompare(b.id)
    };
    return rows.filter(r=>scope.filter==='all'||scope.filter===r.status).sort(sorters[scope.sort]||sorters.priority);
  }
  function navigateOffline() {
    if(durable&&!fileMode) return;
    const incoming=location.hash.startsWith('#shift=');
    if(incoming||!durable) {
      const entry=durable?history.state:{...history.state,spindle:data};
      const target=incoming?location.href.split('#')[0]:location.href;
      try {history.replaceState(entry,'',target)} catch { /* use the page links */ }
    }
    const hash='shift='+encodeURIComponent(JSON.stringify(data));
    document.querySelectorAll('a[href]').forEach(a=>{
      const dest=a.getAttribute('href');
      if(!dest.startsWith('#')&&a.href.startsWith(here.href)) {
        a.setAttribute('href',dest.split('#')[0]+'#'+hash);
      }
    });
  }
  // Serialize changes in delivery order, independent of the order of edits.
  function snapshot() {
    const {changes,resolution}=restored(data);
    return JSON.stringify({changes,resolution});
  }
  function persist(saveShift=true) {
    try {
      if(saveShift) localStorage.setItem(key,snapshot());
      sessionStorage.setItem(key,JSON.stringify(view));
    } catch {durable=false}
    navigateOffline();
  }
  function reset() {
    Object.assign(view,defaultView());
    data.changes={};
    data.resolution=null;
    persist();
  }
  function refresh() {
    if(!durable) return false;
    const latest=readData();
    const before=snapshot();
    data.changes=latest.changes;data.resolution=latest.resolution;
    return before!==snapshot();
  }
  const sampleIds=[...ids];
  const trips = () => records().filter(r=>r.rider&&r.status!=='delivered');
  const personLoad = id => trips().filter(r=>r.rider===id).length;
  window.Spindle.store = {page,key,data,view,records,exceptions,filterRows,visible,match,
    persist,reset,refresh,snapshot,personLoad,defaultView,sampleIds,offline:()=>fileMode||!durable};
})();
