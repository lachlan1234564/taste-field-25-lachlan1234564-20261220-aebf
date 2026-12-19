/* One reading position and a small set of local preferences. Paths are
   relative to this copy of Silt, including on hosts with a path prefix. */
(() => {
  const {samples, studies}=Silt;
  const page=document.body.dataset.page;
  const base=new URL('.',location.href);
  const scope='silt.v1:'+base.pathname+':';
  const validSample = id=>samples.some(s=>s.id===id);
  const routes = new Set(['index.html','specimen.html','compare.html','notebook.html', ...studies.map(s=>s.id+'.html')]);
  const here=()=>route(new URL(location.href));
  function route(url) {
    const name=url.pathname.slice(base.pathname.length) || 'index.html';
    if(url.origin!==base.origin || !url.pathname.startsWith(base.pathname) || !routes.has(name)) return '';
    return name+url.search+url.hash;
  }
  function safe(saved) {
    if(!saved || typeof saved.url!=='string' || saved.url.length>480) return null;
    try { return route(new URL(saved.url,base))===saved.url && saved.url ? saved : null; } catch { return null; }
  }
  function read(key,session=false) {
    try { return JSON.parse((session?sessionStorage:localStorage).getItem(scope+key)); }
    catch { return null; }
  }
  function write(key,value,session=false) {
    try {
      const store=session?sessionStorage:localStorage;
      if (value===null) store.removeItem(scope+key);
      else store.setItem(scope+key,JSON.stringify(value));
      return true;
    } catch { return false; }
  }
  const prefs=read('choice')||{};
  const incoming=read('go',true);
  write('go',null,true);
  const fresh=incoming?.to===here() && Date.now()-incoming.at<60000 ? incoming : null;
  const cached=history.state?.silt;
  const restored=fresh ? safe(fresh.restore) : safe(cached);
  if(restored && 'scrollRestoration' in history) history.scrollRestoration='manual';
  const view={...(restored?.view||{})};
  const parent=safe(restored?.parent) || safe(fresh?.from);
  const backLink=document.querySelector('[data-return]');
  const resume=document.querySelector('#continue');
  let last=safe(read('last'));
  let ready=false;
  let timer=0;
  let navigating=false;

  function label() {
    if(page==='compare') return 'comparison';
    if(page==='specimen') return samples.find(s=>s.id===view.sample)?.name||'specimens';
    if(page==='notebook') return 'field notebook';
    if(page==='study') return studies.find(s=>s.id===document.body.dataset.id).name;
    return 'exhibition';
  }
  function syncLinks() {
    const {sample,pair}=prefs;
    const chosen=validSample(sample)?sample:'gravel';
    document.querySelectorAll('[data-open-collection]').forEach(a=>a.href='specimen.html?sample='+chosen);
    const selected=Array.isArray(pair) && pair.length===2 && pair.every(validSample) && pair[0]!==pair[1];
    let compare=selected?'compare.html?left='+pair[0]+'&right='+pair[1]:'compare.html';
    if(page==='specimen') {
      const fallback=studies.find(s=>s.samples.includes(chosen)).samples.find(id=>id!==chosen);
      const other=selected ? pair.find(id=>id!==chosen) : fallback;
      compare='compare.html?left='+chosen+'&right='+other;
    }
    document.querySelectorAll('[data-open-compare],[data-this-sample]').forEach(a=>a.href=compare);
    if(backLink && parent) {
      backLink.href=parent.url;
      backLink.querySelector('span').textContent='Back to '+parent.label;
    }
    if(resume && last) {
      resume.hidden=false;
      resume.href=last.url;
      resume.querySelector('span').textContent='Resume '+last.label;
      resume.title='Return to your last view';
    }
  }
  const rootForPosition = 'main > header,main > article,main section[id],.book .entry,.ts-mosaic,footer';
  const controls=()=>[...document.querySelectorAll('a[href],select,button,[tabindex="0"]')];
  function returnPath(data,limit=5) {
    return limit && safe(data) ? {...data,parent:returnPath(data.parent,limit-1)} : null;
  }
  function snapshot(focused=document.activeElement) {
    const boxes=[...document.querySelectorAll(rootForPosition)];
    const index=boxes.findLastIndex(el=>el.getBoundingClientRect().top<innerHeight*.4);
    const prev=returnPath(parent);
    return {url:here(),label:label(), y:scrollY, width:innerWidth, index, offset:index<0 ? 0 : boxes[index].getBoundingClientRect().top, focus:controls().indexOf(focused), view:{...view},parent:prev};
  }
  function save(focused) {
    if(!ready || navigating) return;
    const data=snapshot(focused);
    if(page!=='home') write('last',data);
    try { history.replaceState({...history.state,silt:data},''); } catch {}
    return data;
  }
  function schedule() {
    clearTimeout(timer);
    timer=setTimeout(()=>save(),180);
  }
  function update(state={},choice={}) {
    Object.assign(view,state);
    if(Object.keys(choice).length) {
      Object.assign(prefs,choice);
      write('choice',prefs);
      syncLinks();
    }
    save();
  }
  function address(url) {
    if(!route(new URL(url,base))) return;
    try { history.replaceState(history.state,'',url); } catch {}
  }
  function restoreAt(data) {
    if(!data) return;
    const box=document.querySelectorAll(rootForPosition)[data.index];
    const pos=box && data.width!==innerWidth ? box.getBoundingClientRect().top+scrollY-Math.min(innerHeight*.3,data.offset) : data.y;
    window.scrollTo({top:Math.max(0,Number(pos)||0),behavior:'instant'});
    let target=controls()[data.focus];
    if(target?.closest('[popover]') && !target.getClientRects().length) target=document.querySelector('.ts-fold');
    if(target && !target.hidden && !target.disabled) target.focus({preventScroll:true});
  }

  Silt.visit={prefs,view,update,address};
  syncLinks();
  document.addEventListener('click',event=>{
    const link=event.target.closest('a[href]');
    if(!link || event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target || link.hasAttribute('download')) return;
    const url=new URL(link.href);
    const to=route(url);
    if(!to || (url.pathname===location.pathname && url.search===location.search && url.hash)) return;
    if(to===here() && !link.hasAttribute('data-return')) {
      event.preventDefault();
      window.scrollTo({top:0});
      return;
    }
    const from=save(link)||snapshot(link);
    navigating=true;
    const restore=link===resume ? last : link===backLink ? parent : null;
    // During an explicit return, an old fragment must never compete with
    // a more recent reading position (notably after following a notebook link).
    const clean = restore ? to.split('#')[0] : to;
    const stored=write('go',{to:clean,at:Date.now(),from:restore?null:from,restore},true);
    if(stored && clean!==to) {
      event.preventDefault();
      location.assign(clean);
    }
  });
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('pagehide',()=>{
    clearTimeout(timer);
    save();
    ready=false;
  });
  window.addEventListener('pageshow',event=>{
    if(event.persisted) {
      Object.assign(prefs,read('choice')||{});
      last=safe(read('last'));
      syncLinks();
    }
    const target=event.persisted?safe(history.state?.silt):restored;
    navigating=false;
    if(target) {
      // Hash navigation and late font metrics can both move the page on
      // arrival. Settle on the stored position after the initial layout.
      restoreAt(target);
      const initial=document.activeElement;
      document.fonts.ready.then(()=>requestAnimationFrame(()=>{
        if(!navigating && document.activeElement===initial) {
          if(fresh?.restore && target.url.split('#')[0]===here().split('#')[0]) address(target.url);
          restoreAt(target);
        }
        ready=true;
        save();
      }));
    } else {
      ready=true;
      save();
    }
  });
})();
