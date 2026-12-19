(() => {
  'use strict';
  const { shift } = window.Spindle;
  const lines = {
    queue:'<rect x="3" y="3.5" width="18" height="17" rx="3"/><path d="M3 9h18M9 9v11.5"/>',
    routes:'<circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="6" r="2.5"/><path d="M7.5 18H17a3 3 0 0 0 0-6H7a3 3 0 0 1 0-6h9.5"/>',
    history:'<path d="M3.5 5v5h5M3.5 10a8.8 8.8 0 1 1 1.2 7.1M12 7.5V12l3.2 2"/>',
    alert:'<path d="M10.3 4.4a2 2 0 0 1 3.4 0l8 13.6a2 2 0 0 1-1.7 3H4a2 2 0 0 1-1.7-3Z"/><path d="M12 9v4.5m0 3.4v.1"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7.5 3v4m9-4v4M3 10.5h18"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6.8V12l3.5 2.1"/>',
    late:'<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5m0 3.5v.1" stroke-width="2.5"/>',
    down:'<path d="M6 9l6 6 6-6"/>',
    up:'<path d="M6 15l6-6 6 6"/>',
    right:'<path d="M9 6l6 6-6 6"/>',
    left:'<path d="M15 6l-6 6 6 6"/>',
    back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
    search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
    sort:'<path d="M7 4v16m-4-12 4-4 4 4M17 20V4m-4 12 4 4 4-4"/>',
    filter:'<path d="M3 7h3m5.5 0H21M3 17h9m5.5 0H21"/><circle cx="8.8" cy="7" r="2.6"/><circle cx="14.8" cy="17" r="2.6"/>',
    check:'<path d="M4.6 12.1 10 17.3 19.5 7"/>',
    done:'<circle cx="12" cy="12" r="9"/><path d="m8.2 12.3 2.6 2.6 5.2-5.5"/>',
    plus:'<path d="M5 12h14M12 5v14"/>',
    minus:'<path d="M5 12h14"/>',
    close:'<path d="M6 6l12 12M6 18 18 6"/>',
    user:'<circle cx="12" cy="7.5" r="4"/><path d="M4.5 21v-1a6 6 0 0 1 6-6h3a6 6 0 0 1 6 6v1"/>',
    userPlus:'<circle cx="9.5" cy="7.5" r="4"/><path d="M2 20v-.5a6 6 0 0 1 6-6h3a6 6 0 0 1 6 6v.5M19 6v6m-3-3h6"/>',
    map:'<path d="M3 5.5 9 3l6 2.5L21 3v15.5L15 21l-6-2.5L3 21V5.5ZM9 3v15.5M15 5.5V21"/>',
    pin:'<path d="M19.5 10.2c0 5.2-7.5 11.3-7.5 11.3s-7.5-6.1-7.5-11.3a7.5 7.5 0 1 1 15 0Z"/><circle cx="12" cy="10.3" r="2.7"/>',
    package:'<path d="M3.5 7.3 12 2.6l8.5 4.7v9.4L12 21.4l-8.5-4.7V7.3Zm0 0L12 12l8.5-4.7M12 12v9.4M7.6 4.9l8.6 4.7V13"/>',
    layers:'<path d="M2.5 8 12 3l9.5 5-9.5 5Z M2.5 12.3l9.5 5 9.5-5M2.5 16.6l9.5 5 9.5-5"/>',
    fit:'<path d="M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3"/>',
    aim:'<circle cx="12" cy="12" r="7.4"/><circle cx="12" cy="12" r="2.3"/><path d="M12 2v2.6m0 14.8V22M2 12h2.6m14.8 0H22"/>',
    bike:'<circle cx="5.4" cy="16" r="4"/><circle cx="18.6" cy="16" r="4"/><path d="M5.4 16 9 8.8h6.8L12 16H5.4Zm6.6 0L7.5 5.8M5.9 5.8h3.4m9.3 10.2L14.9 5h3.2"/>',
    northeast:'<path d="M5.5 18.5 18 6M6.4 6H18v11.6"/>',
    edit:'<path d="M14.5 5.5 17 3a2.8 2.8 0 0 1 4 4l-2.5 2.5m-4-4-10 10L3 21l5.5-1.5 10-10m-4-4 4 4"/>',
    reset:'<path d="M3.3 4v5h5m-5 0a9 9 0 1 1 .7 8"/>',
    totals:'<path d="M4 19.5h16M6 15.5v-5m6 5V4m6 11.5V8"/>',
    help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 4 2c-1 .7-1.5 1-1.5 2.1m0 3.3v.1"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 11.3v5M12 7.8v.1"/>',
    list:'<path d="M9 6h12M9 12h12M9 18h12M3.5 6h.7m-.7 6h.7m-.7 6h.7"/>',
    swap:'<path d="M3 8h17l-4-4M21 16H4l4 4"/>',
    arrow:'<path d="M4 12h16m-7 7 7-7-7-7"/>'
  };
  const icon = (name, size=20) => '<svg class="icon i-'+name+'" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true">'+lines[name]+'</svg>';
  const avatar = (id, size=26) => '<img class="avatar" alt="" width="'+size+'" height="'+size+'" src="assets/people/'+id+'.svg">';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const badge = row => {
    const tag=row.status;
    const word=tag==='late'? (shift.minutes(shift.now)-shift.minutes(row.due))+' min late':shift.status[tag];
    return '<span class="status '+tag+'">'+(tag==='late'?icon('clock',14):tag==='delivered'?icon('check',14):'<i></i>')+word+'</span>';
  };
  const routeLink = id => 'routes.html?id='+id;
  const marker = (name,id,size=20) => '<span class="stop-symbol '+name+'">'+icon(id,size)+'</span>';
  const stops = row => '<ol class="stops"><li>'+marker('pickup','package')+'<div><span class="muted">Pickup</span><strong>'+row.from.address+', '+row.from.district+'</strong></div></li><li>'+marker('dropoff','pin')+'<div><span class="muted">Drop-off</span><strong>'+row.to.address+', '+row.to.district+'</strong></div></li></ol>';
  const empty = (title,desc,action='clear-all',label='Clear filters') =>
    '<div class="empty"><span class="empty-icon">'+icon('search',26)+'</span><h2>'+title+'</h2><p>'+desc+'</p><button class="button" data-action="'+action+'">'+label+'</button></div>';
  window.Spindle.ui = { icon, avatar, esc, badge, routeLink, stops, marker, empty };
})();
