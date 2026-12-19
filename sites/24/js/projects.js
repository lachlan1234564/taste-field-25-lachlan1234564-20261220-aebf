(() => {
  'use strict';
  const P=window.Passage;
  const { $, $$, store, h, put, icon, clock, meta, countText, toast }=P;
  const list=$('#project-list'),filter=$('#filter'),shelf=$('#shelf'),content=$('#shelf-content');
  const sheet=$('#shelf-dialog'),tab=$('nav [aria-current]'),mq=matchMedia('(max-width: 880px)');
  const toggle=$('#search-toggle'),search=$('#filter-wrap'),title=$('#project-title'),text=$('#transcript-text');
  const player=P.player=new P.Player($('#player'),highlight);
  const bootFilter=store.read('filter','');
  let spans=[],initial=true,request=0;
  function highlight(i) {
    spans.forEach((item,index)=>{
      if(i===index) item.setAttribute('aria-current','true');
      else item.removeAttribute('aria-current');
    });
  }
  function describe(p) {
    title.textContent=p.title;
    title.title=p.title;
    document.title=p.title+' · Passage';
    const sample=!p.id.startsWith('p-');
    const kind=sample?'Sample project':p.scene?'Sample copy':p.media?h(p.media.name):'Text project';
    put($('#project-meta'),meta([kind,'English',countText(p.cues.length)]));
    const options=$('#project-options');
    options.onclick=()=>projectMenu(options,p);
    $('#copy-text').onclick=e=>P.copy(p.cues.map(c=>P.normalize(c.text)).join('\n'),e.currentTarget,'Transcript');
    text.replaceChildren();
    spans=p.cues.map((cue,i)=>{
      const b=document.createElement('button');
      b.type='button';b.className='sentence';
      b.textContent=P.normalize(cue.text).replaceAll('\n',' ')||'[Empty caption]';
      b.title='Jump to '+clock(cue.start,true);
      b.onclick=()=>player.seek(cue.start);
      if(i)text.append(' ');
      text.append(b);
      return b;
    });
    highlight(player.project?.id===p.id?player.active:P.cueAt(p,store.position(p)));
    const issues=$('#issues');
    issues.hidden=!P.check(p).length;
    if(!issues.hidden)put(issues,icon('alert',18)+'<span>Some captions need attention. <a href="'+store.url('editor')+'">Review in editor</a></span>');
  }
  function drawList() {
    const before=list.scrollTop;
    const needle=filter.value.trim().toLowerCase();
    const found=store.projects.filter(p=>p.title.toLowerCase().includes(needle));
    list.replaceChildren();
    for(const p of found){
      const row=document.createElement('div');
      row.className='project-item';
      row.dataset.id=p.id;
      const active=store.current.id===p.id;
      if(active)row.classList.add('is-selected');
      const choose=document.createElement('button');
      choose.className='project-choice';
      choose.title=p.title;
      if(active)choose.setAttribute('aria-current','true');
      put(choose,'<span class="thumb">'+P.drawing(p)+'</span><span class="item-label"><strong>'+h(p.title)+'</strong><span class="item-info">'+meta([clock(p.duration),countText(p.cues.length)])+'</span></span>');
      choose.onclick=()=>select(p,!!sheet.open,true);
      const options=document.createElement('button');
      options.className='project-more icon-button';
      options.setAttribute('aria-label','Options for '+p.title);
      options.setAttribute('aria-expanded','false');
      put(options,icon('more',18));
      options.onclick=()=>projectMenu(options,p);
      row.append(choose,options);list.append(row);
    }
    if(!found.length){
      put(list,'<div class="empty"><p>No matching projects</p><button class="text-button">Clear search</button></div>');
      $('button',list).onclick=()=>{filter.value='';filter.focus();filter.oninput();};
    }
    list.scrollTop=before;
  }
  const itemFor=id=>$('[data-id="'+id+'"] .project-choice',list);
  function updateSelection(p) {
    $$('.project-item',list).forEach(item=>{
      const current=item.dataset.id===p.id;
      item.classList.toggle('is-selected',current);
      if(current)$('button',item).setAttribute('aria-current','true');
      else $('button',item).removeAttribute('aria-current');
    });
  }
  async function select(p,mobile=false,route=false) {
    const token=++request;
    const load=player.project!==p || initial;
    if (load) {
      if(initial){describe(p);initial=false;}
      const success=await player.load(p);
      if(!success || token!==request)return;
    } else player.cancelLoad();
    // Undo can restore the still-visible project while its replacement loads.
    if (load || store.current!==p) {
      store.select(p.id);describe(p);updateSelection(p);
    }
    if(route)history.replaceState(null,'',store.url('index',p.id));
    if(mobile && sheet.open)sheet.close();
    if(route){
      if(mobile)$('#main').focus({preventScroll:true});
      if(window.scrollY>0)window.scrollTo({top:0,behavior:'instant'});
    }
  }
  function projectMenu(anchor,p) {
    const sample=!p.id.startsWith('p-');
    const inList=list.contains(anchor);
    function refresh() {
      const active=store.current.id===p.id;
      if(active)describe(p);
      drawList();
      if(inList)(itemFor(p.id)||toggle).focus({preventScroll:true});
      else $('#project-options').focus({preventScroll:true});
    }
    P.menu(anchor,[
      {name:'Rename',shape:'pencil',action:()=>P.rename(p,refresh)},
      {name:'Duplicate',shape:'copy',action:async ()=>{
        const duplicate={...P.clone(p),id:'p-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7),title:p.title.slice(0,63)+' copy'};
        if(p.media){
          try{
            const blob=await store.mediaStorage('get',p.id);
            if(blob)await store.mediaStorage('put',duplicate.id,blob);
          }catch{toast('There isn’t enough space to copy that file.');return;}
        }
        if(!store.create(duplicate)){toast('Couldn’t save the copy. Check your browser storage.');return;}
        filter.value='';store.write('filter','');drawList();list.scrollTop=0;
        await select(duplicate,!!sheet.open,true);itemFor(duplicate.id)?.focus({preventScroll:true});toast('Project duplicated.');
      }},
      sample ? {name:'Restore sample',shape:'reset',action:()=>{
        const old=P.clone(p),t=store.position(p);
        const reset=P.clone(P.samples.find(s=>s.id===p.id));
        if(!store.save(reset)){toast('Couldn’t restore the sample.');return;}
        store.write('pos:'+p.id,0);
        const showing=store.current.id===reset.id;
        refresh();if(showing)select(reset);
        toast('Original sample restored.','Undo',()=>{store.save(old);store.write('pos:'+p.id,t);refresh();if(store.current.id===p.id)select(old);});
      }} : {name:'Delete project',shape:'trash',danger:true,action:()=>{
        const pos=store.position(p),where=store.projects.indexOf(p),chosen=store.current.id===p.id;
        const settings=store.read('export:'+p.id,null);
        if(!store.remove(p)){toast('Couldn’t remove this project.');return;}
        drawList();
        if(chosen)select(store.current,false,true);
        (itemFor(store.current.id)||toggle).focus({preventScroll:true});
        toast('Project deleted.','Undo',()=>{
          if(!store.create(p,where)) {toast('Couldn’t restore this project.');return;}
          store.write('pos:'+p.id,pos);store.write('export:'+p.id,settings);
          drawList();
          if(chosen)select(p,false,true);
          itemFor(p.id)?.focus({preventScroll:true});
        },()=>{if(p.media)store.mediaStorage('delete',p.id).catch(()=>{});});
      }}
    ]);
  }
  function searching(visible,focus=true) {
    search.hidden=!visible;toggle.setAttribute('aria-expanded',visible);
    put(toggle,icon(visible?'close':'search',19));toggle.title=visible?'Close search':'Search projects';
    toggle.setAttribute('aria-label',toggle.title);
    if(!visible){filter.value='';store.write('filter','');drawList();}
    if(focus)(visible?filter:toggle).focus({preventScroll:true});
  }
  toggle.onclick=()=>searching(search.hidden);
  filter.oninput=()=>{store.write('filter',filter.value);drawList();};
  filter.onkeydown=e=>{
    if(e.key==='Escape'){e.preventDefault();searching(false);}
    if(e.key==='Enter')$('.project-choice',list)?.click();
    if(e.key==='ArrowDown')$('.project-choice',list)?.focus();
  };
  list.addEventListener('keydown',e=>{
    if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
    const all=$$('.project-choice',list);
    if(!all.length)return;
    e.preventDefault();
    const index=all.indexOf(e.target.closest('.project-item')?.querySelector('.project-choice'));
    const next=e.key==='Home'?0:e.key==='End'?all.length-1:Math.max(0,Math.min(all.length-1,index+(e.key==='ArrowDown'?1:-1)));
    all[next].focus();
  });
  list.onscroll=()=>store.write('library-scroll',list.scrollTop);
  function mobileTools(){
    if(mq.matches) {
      tab.setAttribute('aria-haspopup','dialog');tab.setAttribute('aria-expanded',sheet.open);
      tab.setAttribute('aria-label','Projects, choose a project');
    } else {
      tab.removeAttribute('aria-haspopup');tab.removeAttribute('aria-expanded');tab.removeAttribute('aria-label');
      if(sheet.open)sheet.close();
      shelf.append(content);
    }
  }
  mq.addEventListener('change',mobileTools);
  mobileTools();
  tab.addEventListener('click',e=>{
    if(e.metaKey || e.ctrlKey || e.shiftKey)return;
    e.preventDefault();
    if(mq.matches){
      player.pause();
      sheet.append(content);sheet.showModal();tab.setAttribute('aria-expanded','true');
      list.scrollTop=store.read('library-scroll',0);
      (itemFor(store.current.id)||toggle).focus({preventScroll:true});
    } else { (itemFor(store.current.id)||toggle).focus(); }
  });
  $('#close-shelf').onclick=()=>sheet.close();
  sheet.addEventListener('click',e=>{if(e.target===sheet)sheet.close();});
  sheet.addEventListener('close',()=>{
    const note=$('.toast',sheet);
    if(note)document.body.append(note);
    shelf.append(content);mobileTools();
  });
  filter.value=bootFilter;
  if(bootFilter)searching(true,false);
  drawList();list.scrollTop=store.read('library-scroll',0);
  select(store.current);
  document.addEventListener('passage-restore',()=>{drawList();select(store.current);});
})();
