(() => {
  'use strict';
  const {shift,store,ui}=window.Spindle;
  const {page,view,data,records,exceptions,persist}=store;
  const {icon,avatar,esc,routeLink}=ui;
  const $=s=>document.querySelector(s);
  const dialog=$('.dialog');
  const header=$('.topbar');
  const host=$('.toast-host');
  const live=$('.announcements');
  let app, lastFocus, toastTimer, stale=false;
  const nav=[
    ['dispatch','index.html','Dispatch','queue'],
    ['routes','routes.html','Routes','routes'],
    ['exceptions','exceptions.html','Exceptions','history']
  ];
  const rowFor=id=>records().find(r=>r.id===id);
  const actionButton=(name,label,svg,cls='') =>
    '<button data-action="'+name+'" class="'+cls+'">'+(svg?icon(svg,18):'')+label+'</button>';
  function headerHTML() {
    header.innerHTML='<a class="brand" href="index.html" aria-label="Spindle dispatch"><img width="38" height="38" src="assets/spindle.svg" alt="">Spindle</a>'+
      '<nav class="main-nav" aria-label="Main">'+nav.map(([id,href,title,svg])=>
        '<a data-page-link="'+id+'" href="'+href+'" '+(page===id?'aria-current="page"':'')+'>'+icon(svg,19)+title+(id==='exceptions'?'<span class="nav-count"></span>':'')+'</a>').join('')+'</nav>'+
      '<div class="header-tools"><div class="shift-clock"><span class="date">'+icon('calendar',17)+'Tue, 16 Jun</span><span class="clock">'+icon('clock',17)+'10:42</span></div>'+
      '<div class="account-wrap"><button id="account" class="account" aria-expanded="false" aria-controls="profile" data-action="menu" aria-label="Sample shift settings">'+avatar('alex',36)+icon('down',16)+'</button>'+
      '<div hidden id="profile" class="popover"><div class="profile-info">'+avatar('alex',42)+'<div><strong>Alex Morgan</strong><span>Dispatcher · Sample shift</span></div></div>'+
      actionButton('help','About this shift','info')+actionButton('reset','Reset sample data','reset')+'</div></div></div>';
  }
  function updateNav() {
    const count=exceptions().filter(e=>!e.closed).length;
    const mark=$('.nav-count');
    mark.hidden=count===0;
    mark.textContent=count||'';
    mark.setAttribute('aria-label',count+' open');
    const routes=$('[data-page-link="routes"]');
    routes.setAttribute('href',routeLink(view.selected));
    // Keep a shared route in scope even when visiting a different exception.
    if(page==='routes') routes.setAttribute('href',routeLink(app.currentId()));
  }
  function announce(text) {
    live.textContent='';
    requestAnimationFrame(()=>{live.textContent=text});
  }
  function closeMenus(except) {
    for(const el of document.querySelectorAll('[data-action="menu"][aria-expanded="true"]')) {
      if(el===except) continue;
      document.getElementById(el.getAttribute('aria-controls')).hidden=true;
      el.setAttribute('aria-expanded','false');
    }
  }
  function menu(trigger) {
    const pop=document.getElementById(trigger.getAttribute('aria-controls'));
    closeMenus(trigger);
    pop.hidden=!pop.hidden;
    trigger.setAttribute('aria-expanded',String(!pop.hidden));
  }
  function openDialog(title,body,foot,kind='') {
    closeMenus();
    lastFocus=document.activeElement.closest('.popover')?.parentElement.querySelector('[data-action="menu"]')||document.activeElement;
    stale=false;
    dialog.className='dialog '+kind;
    dialog.innerHTML='<div class="dialog-top"><h2 id="dialog-title">'+title+'</h2><button aria-label="Close" class="icon-button" data-action="cancel">'+icon('close',22)+'</button></div>'+
      '<div class="dialog-body">'+body+'</div><div class="dialog-error" role="alert" hidden></div>'+
      '<div class="dialog-footer">'+foot+'</div>';
    if(!dialog.open) dialog.showModal();
    dialog.querySelector('.dialog-body').scrollTop=0;
    const auto=dialog.querySelector('[data-first]');
    if(auto) auto.focus({preventScroll:true});
  }
  function closeDialog() {
    if(dialog.open) dialog.close();
    if(lastFocus?.isConnected) lastFocus.focus({preventScroll:true});
    lastFocus=null;
    if(stale) {
      stale=false;
      refreshUI('sync');
    }
  }
  function dialogError(message) {
    const panel=dialog.querySelector('.dialog-error');
    panel.textContent=message;panel.hidden=false;
  }
  function cancel() {return actionButton('cancel','Cancel','','button')}
  function dismissToast() {
    clearTimeout(toastTimer);
    host.replaceChildren();
  }
  function toast(message,undo) {
    dismissToast();
    host.innerHTML='<div class="toast">'+icon('done',21)+'<span>'+esc(message)+'</span>'+
      (undo?'<button class="undo">Undo</button>':'')+
      '<button class="toast-x" aria-label="Dismiss message">'+icon('close',17)+'</button></div>';
    host.querySelector('.toast-x').onclick=dismissToast;
    if(undo) host.querySelector('.undo').onclick=()=>{dismissToast();undo()};
    announce(message+(undo?' Undo is available.':''));
    const startClock=()=>{clearTimeout(toastTimer);toastTimer=setTimeout(dismissToast,9000)};
    host.onfocusin=host.onpointerenter=()=>clearTimeout(toastTimer);
    host.onfocusout=host.onpointerleave=startClock;
    startClock();
  }
  function refreshUI(reason='initial',id) {
    app.render(reason,id);
    updateNav();
    persist(false);
  }
  function returnToWork(id) {
    const next=app.actionFocus?.(id)||document.querySelector('main h1');
    if(!next) return;
    if(next.matches('h1,h2')) next.tabIndex=-1;
    next.focus({preventScroll:true});
  }
  function commit(change,message,id) {
    if(!dialog.open) return;
    if(stale||store.refresh()) {
      stale=true;
      dialogError('This shift changed in another tab. Close this window and check the updated delivery before trying again.');
      return;
    }
    const before=store.snapshot();
    change();
    const after=store.snapshot();
    persist();
    closeDialog();
    refreshUI('change',id);
    returnToWork(id);
    toast(message,()=>{
      if(store.refresh()||store.snapshot()!==after) {
        refreshUI('sync');
        toast('The shift changed. Check the current delivery before editing.');
        return;
      }
      Object.assign(data,JSON.parse(before));
      persist();
      refreshUI('undo',id);
      returnToWork(id);
      toast('Change undone for '+id+'.');
    });
  }

  function assign(row) {
    if(!row||row.status==='delivered') return;
    const rider=row.rider?shift.person(row.rider):null;
    const choices=shift.people.map(p=>({...p,load:store.personLoad(p.id)})).sort((a,b)=>a.load-b.load);
    const body='<p class="dialog-context"><strong>'+row.id+'</strong> to '+row.to.address+', '+row.to.district+'</p>'+
      (rider?'<p class="caption">Current rider · '+rider.name+'</p>':'<p class="caption">The rider will head to '+row.from.name+' for pickup.</p>')+
      '<fieldset class="rider-list"><legend class="sr-only">Choose a rider</legend>'+choices.map(p=>
        '<label class="rider-option">'+avatar(p.id,34)+'<span>'+p.name+'</span><small>'+
        (row.rider===p.id?'Current rider':p.load===0?'Available':p.load+' active')+'</small>'+
        '<input type="radio" name="rider" value="'+p.id+'" '+(p.id===row.rider?'disabled checked':'')+'></label>'
      ).join('')+
      (row.assignedAt&&!row.picked?'<label class="rider-option"><span class="round-icon">'+icon('user',19)+'</span><span>Unassign rider</span><input type="radio" name="rider" value=""></label>':'')+
      '</fieldset>';
    openDialog(rider?'Change rider':'Assign rider',body,
      cancel()+'<button class="button primary" id="assign-confirm" disabled>'+(rider?'Change rider':'Assign rider')+'</button>','assign-dialog');
    const confirm=$('#assign-confirm');
    const picked=()=>dialog.querySelector('input[name="rider"]:checked')?.value;
    dialog.querySelector('fieldset').onchange=()=>{
      const person=shift.person(picked());
      confirm.disabled=picked()===row.rider;
      confirm.textContent=person?'Assign '+person.name.split(' ')[0]:'Unassign rider';
    };
    confirm.onclick=()=>{
      const id=picked(), next=shift.person(id);
      if(id===undefined||row.rider===id||id&&!next) return;
      commit(()=>{
        if(id) data.changes[row.id]={rider:id};
        else delete data.changes[row.id];
      },next?row.id+' assigned to '+next.name+'.':row.id+' is now unassigned.',row.id);
    };
  }

  function resolve(row) {
    if(!row||row.status!=='late') return;
    const issue=exceptions().find(e=>e.id===row.id&&!e.closed);
    if(!issue) return;
    const body='<p class="dialog-context"><strong>'+row.id+'</strong> to '+row.to.address+', '+row.to.district+'</p>'+
      '<div class="issue-summary">'+icon('clock',19)+'<div><strong>12 minutes late · Due 10:30</strong><p>'+issue.reason+'</p></div></div>'+
      '<fieldset class="outcomes"><legend>What happened?</legend>'+
      '<label><input name="outcome" type="radio" value="delivered" checked><span><strong>Delivered at 10:42</strong><small>Mark the delivery as complete.</small></span></label>'+
      '<label><input name="outcome" type="radio" value="rescheduled"><span><strong>New deadline agreed for 11:00</strong><small>Keep the delivery in progress.</small></span></label></fieldset>'+
      '<label class="note">Resolution note <span>(optional)</span><textarea rows="2" maxlength="240" placeholder="Add details for the next dispatcher"></textarea></label>';
    openDialog('Resolve delay',body,cancel()+'<button class="button primary" id="resolve-confirm">Resolve delay</button>','resolve-dialog');
    $('#resolve-confirm').onclick=()=>{
      const kind=dialog.querySelector('input[name="outcome"]:checked').value;
      const note=dialog.querySelector('textarea').value.trim();
      commit(()=>{data.resolution={kind,note}},
        row.id+(kind==='delivered'?' delivered. Delay resolved.':' is due at 11:00. Delay resolved.'),row.id);
    };
  }

  function about() {
    openDialog('About this shift','<p>These 12 bike deliveries are sample records for Tuesday, 16 June 2026. The clock stays at 10:42.</p>'+
      '<p>The map shows a fictional city. Rider positions and journey times are examples. No one receives messages or location updates.</p>'+
      '<p>'+(store.offline()?'Use the links in this tab to carry changes between pages.':'Changes stay in this browser. Reset the sample data to start again.')+'</p>'+
      '<p>Press <kbd>/</kbd> to search the queue and <kbd>Esc</kbd> to close a window. Use the arrow keys on the map to pan and <kbd>+</kbd> or <kbd>−</kbd> to zoom.</p>',
      actionButton('cancel','Done','','button primary'),'about-dialog');
  }
  function reset() {
    openDialog('Reset sample data?','<p>Restore the original 12 deliveries, rider assignments and exception history. This clears your changes and filters.</p>',
      cancel()+actionButton('reset-confirm','Reset data','','button primary'));
  }
  function riderBlock(row) {
    const who=shift.person(row.rider);
    return '<div class="rider-block">'+(who?avatar(who.id,40):'<span class="blank-avatar">'+icon('user',21)+'</span>')+
      '<div><span class="muted">Rider</span><strong>'+(who?who.name:'Unassigned')+'</strong></div>'+
      (who&&row.status!=='delivered'?'<button class="icon-button" data-action="assign" data-id="'+row.id+'" title="Change rider" aria-label="Change rider for '+row.id+'">'+icon('edit',18)+'</button>':'')+'</div>';
  }
  function mainAction(row,detail=false) {
    if(row.status==='late') return '<button class="button primary" data-action="resolve" data-id="'+row.id+'">'+icon('done',18)+'Resolve delay</button>';
    if(row.status==='unassigned') return '<button class="button primary" data-action="assign" data-id="'+row.id+'">'+icon('userPlus',19)+'Assign rider</button>';
    if(row.status==='active'&&detail) return '<button class="button" data-action="assign" data-id="'+row.id+'">'+icon('swap',18)+'Change rider</button>';
    if(!detail) return '<a class="button primary" href="'+routeLink(row.id)+'">View route'+icon('northeast',17)+'</a>';
    return '';
  }
  function start(controller) {
    app=controller;
    headerHTML();
    refreshUI();
    if(store.offline()) persist();
    document.addEventListener('click',event=>{
      const el=event.target.closest('[data-action]');
      if(!event.target.closest('.popover')&&el?.dataset.action!=='menu') closeMenus();
      if(!el||el.disabled) return;
      const id=el.dataset.id;
      switch(el.dataset.action) {
        case 'menu': menu(el);break;
        case 'cancel': closeDialog();break;
        case 'assign': assign(rowFor(id));break;
        case 'resolve': resolve(rowFor(id));break;
        case 'help': about();break;
        case 'reset': reset();break;
        case 'reset-confirm':
          closeDialog();store.reset();dismissToast();
          app.onReset?.();refreshUI('reset');returnToWork();toast('Sample shift reset.');break;
        default: app.action?.(el.dataset.action,el,event);
      }
    });
    dialog.addEventListener('cancel',event=>{event.preventDefault();closeDialog()});
    dialog.addEventListener('click',event=>{
      if(event.target!==dialog) return;
      const box=dialog.getBoundingClientRect();
      if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom) closeDialog();
    });
    document.addEventListener('keydown',event=>{
      if(dialog.open||event.defaultPrevented) return;
      const current=$('[data-action="menu"][aria-expanded="true"]');
      if(event.key==='Escape'&&current) {closeMenus();current.focus();return}
      if(current&&['ArrowDown','ArrowUp','Home','End'].includes(event.key)) {
        const buttons=[...document.getElementById(current.getAttribute('aria-controls')).querySelectorAll('button,a')];
        const now=buttons.indexOf(document.activeElement);
        if(!buttons.length) return;
        const next=event.key==='End'?buttons.length-1:event.key==='Home'?0:
          event.key==='ArrowDown'?(now+1)%buttons.length:(now<=0?buttons.length-1:now-1);
        event.preventDefault();buttons[next].focus();return;
      }
      if(event.key==='/'&&!event.metaKey&&!event.ctrlKey&&!event.altKey&&!event.target.matches('input,textarea,select')) {
        const search=$('input[type="search"]');
        if(search&&search.getClientRects().length) {event.preventDefault();search.focus();return}
      }
      app.key?.(event);
    });
    document.addEventListener('focusin',event=>{
      const menu=$('[data-action="menu"][aria-expanded="true"]');
      if(menu&&!menu.parentElement.contains(event.target)) closeMenus();
    });
    window.addEventListener('storage',event=>{
      if(event.key!==store.key||!store.refresh()) return;
      if(dialog.open) {stale=true;dialogError('This shift changed in another tab. Close this window to see the latest deliveries.')}
      else refreshUI('sync');
    });
    window.addEventListener('pageshow',event=>{
      if(event.persisted) {
        store.refresh();closeMenus();dismissToast();refreshUI('back');
      }
    });
    document.addEventListener('click',event=>{
      const link=event.target.closest('a');
      if(!link||link.getAttribute('href')?.startsWith('#')) return;
      app.beforeLeave?.(link);
      persist(false);
    },true);
  }
  window.Spindle.common={start,refreshUI,toast,announce,openDialog,closeDialog,cancel,
    closeMenus,riderBlock,mainAction,actionButton,rowFor,dialog,updateNav};
})();
