(() => {
  'use strict';
  const P = window.Passage;
  const {icon, store, clock} = P;
  const $ = (selector, el = document) => el.querySelector(selector);
  const $$ = (selector, el = document) => [...el.querySelectorAll(selector)];
  const page = document.body.dataset.page;
  const h = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
    .replaceAll('"','&quot;').replaceAll("'","&#39;");
  const put = (node, markup) => {node.innerHTML = markup;return node;};
  const drawing = (p, small = true) => p.scene ?
    '<img src="assets/art/'+p.scene+(small?'-small':'')+'.webp" alt="">' :
    '<span class="plain-art">' + icon(p.media?.kind === 'video' ? 'media' : p.media ? 'wave' : 'file', 25) + '</span>';
  const meta = parts => parts.map(s => '<span>'+s+'</span>').join('<span class="sep" aria-hidden="true">·</span>');
  Object.assign(P, { $, $$, h, put, drawing, meta, page });
  $$('[data-icon]').forEach(el => put(el,icon(el.dataset.icon,Number(el.dataset.size) || 19)));
  let toastTimer;
  function toast(message, action, handler, closed) {
    const last = $('.toast');
    if (last) last.dismiss();
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = '<span role="status"></span>' + (handler?'<button type="button" class="toast-action">'+h(action)+'</button>':'');
    ($('dialog[open]') || document.body).append(el);
    $('span',el).textContent = message;
    el.dismiss = (used = false) => {
      clearTimeout(toastTimer);
      el.remove();
      if (!used) closed?.();
    };
    if (handler) $('button',el).onclick = () => {el.dismiss(true); handler();};
    toastTimer = setTimeout(() => el.dismiss(), handler ? 8500 : 3200);
  }
  function status() {
    $$('[data-storage]').forEach(el => {
      el.textContent = store.failed ? 'Changes couldn’t be saved' :
        store.mode !== 'local' || store.fileMode ? 'Saved for this tab' : 'Saved in this browser';
      el.classList.toggle('error-text', store.failed);
    });
  }
  function links() {
    $$('[data-page-link]').forEach(a => a.href = store.url(a.dataset.pageLink));
    $('.brand').href = store.url('index');
    status();
  }
  document.addEventListener('passage-select', links);
  window.addEventListener('passage-storage', status);
  links();
  const isTyping = t => t.matches('textarea,input,select,[contenteditable=true]');
  function modal(title, body, opts = {}) {
    if ($('dialog.pop[open]')) return;
    P.player?.pause();
    const el = document.createElement('dialog');
    el.className='pop ' + (opts.className || '');
    el.setAttribute('aria-labelledby','pop-title');
    put(el,'<div class="pop-inner"><div class="pop-head"><h2 id="pop-title">'+h(title)+'</h2><button class="icon-button close" aria-label="Close dialog">'+icon('close')+'</button></div>'+body+'</div>');
    document.body.append(el);
    $$('.close,[data-close]',el).forEach(button=>button.onclick=()=>el.close());
    el.addEventListener('click',e=>{if(e.target===el && !el.dataset.busy)el.close();});
    el.addEventListener('cancel',e=>{if(el.dataset.busy)e.preventDefault();});
    el.addEventListener('close',()=>{ el.remove();opts.closed?.(); }, {once:true});
    el.showModal();
    const initial = $('[autofocus]',el);
    if (initial) initial.focus({preventScroll:true});
    return el;
  }
  function rename(p, finished) {
    const el=modal('Rename project','<label class="field-label" for="new-name">Project name</label><input class="field" type="text" id="new-name" maxlength="70" value="'+h(p.title)+'" autofocus>'+
      '<p class="error" id="rename-error" role="alert"></p><div class="pop-actions"><button data-close class="btn outline">Cancel</button><button class="btn primary" id="save-name">Save name</button></div>');
    const input=$('#new-name',el);
    input.select();
    const save=()=>{
      if (!input.value.trim()) {$('#rename-error',el).textContent='Enter a project name.';input.focus();return;}
      const title=p.title;
      p.title=input.value.trim();
      if (!store.save(p)) {p.title=title;$('#rename-error',el).textContent='Couldn’t save the name. Check your browser storage.';return;}
      el.close();
      finished?.();
    };
    input.onkeydown=e=>{if(e.key==='Enter')save();};
    $('#save-name',el).onclick=save;
  }
  async function copy(text, button, label) {
    let copied=false;
    try { await navigator.clipboard.writeText(text); copied=true; } catch {
      const box = document.createElement('textarea');
      box.className='sr-only';box.readOnly=true;box.value=text;
      document.body.append(box);
      box.select();
      try {copied=document.execCommand('copy');} catch {}
      box.remove();button.focus({preventScroll:true});
    }
    if (copied) {
      if(!button.dataset.original)button.dataset.original=button.innerHTML;
      put(button,icon('check',17)+'Copied');
      button.classList.add('confirmed');
      clearTimeout(button.timer);
      button.timer=setTimeout(()=>{button.innerHTML=button.dataset.original;button.classList.remove('confirmed');},1900);
      $('.announcer').textContent=label+' copied.';
    } else {
      const el=modal('Copy '+label.toLowerCase(),'<p>Automatic copying is unavailable. Select the text and use your device’s copy command.</p><textarea class="field" rows="8" readonly></textarea>');
      $('textarea',el).value=text;$('textarea',el).select();
    }
  }
  let openMenu;
  function menu(anchor, items) {
    if (openMenu?.anchor === anchor) {openMenu.close();return;}
    openMenu?.close(false);
    const el=document.createElement('div');
    el.className='popover';
    el.setAttribute('role','group');
    el.setAttribute('aria-label',anchor.getAttribute('aria-label')||'Options');
    const ctrl=new AbortController();
    const close=(restore=true)=>{
      ctrl.abort();el.remove();anchor.setAttribute('aria-expanded','false');openMenu=null;
      if(restore && anchor.isConnected)anchor.focus({preventScroll:true});
    };
    openMenu={anchor,close};
    anchor.setAttribute('aria-expanded','true');
    const itemsList=items.filter(Boolean);
    itemsList.forEach(({name,shape,action,danger,disabled,selected})=>{
      const item=document.createElement('button');
      item.type='button';
      put(item,(shape?icon(shape,17):'')+h(name)+(selected?icon('check',16):''));
      item.disabled=!!disabled;
      if(danger)item.className='danger';
      if(selected)item.classList.add('menu-selected');
      item.onclick=()=>{close();action();};
      el.append(item);
    });
    (anchor.closest('dialog[open]') || anchor.closest('.expanded') || document.body).append(el);
    const r=anchor.getBoundingClientRect(),w=el.offsetWidth,H=el.offsetHeight;
    el.style.left=Math.min(innerWidth-w-10,Math.max(10,r.right-w))+'px';
    el.style.top=Math.max(8, Math.min(innerHeight-H-8,r.bottom+H+10>innerHeight?r.top-H-5:r.bottom+5))+'px';
    const available=$$('button:enabled',el);
    (available.find(b=>b.classList.contains('menu-selected'))||available[0])?.focus({preventScroll:true});
    const settings = {signal:ctrl.signal};
    document.addEventListener('pointerdown',e=>{ if(!el.contains(e.target)&&!anchor.contains(e.target))close(false);},settings);
    document.addEventListener('focusin',e=>{ if(!el.contains(e.target)&&!anchor.contains(e.target))close(false);},settings);
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();}
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){
        e.preventDefault();e.stopImmediatePropagation();
        const i=available.indexOf(document.activeElement);
        available[(i+(e.key==='ArrowDown'?1:-1)+available.length)%available.length]?.focus();
      }
      if(e.key==='Tab')close();
    },{...settings,capture:true});
    window.addEventListener('resize',()=>close(),settings);
    document.addEventListener('scroll',e=>{if(!el.contains(e.target))close(false);},{...settings,capture:true});
  }
  function help() {
    modal('Using Passage',
      '<div class="guide"><p>Choose a sample or start a new project with your own transcript. Each sentence or line becomes a timed caption. Long sentences may split into shorter phrases.</p>'+
      '<h3>Check a caption</h3><p>In Projects, select a sentence to jump to it. In the editor, change the text or its start and end times. The preview follows your edits. Sample clips use music and ambient sound.</p>'+
      '<h3>Save a file</h3><p>Open Export to check the timing and download a WebVTT file. '+
      (store.mode==='local'&&!store.fileMode?'Your projects stay in this browser. Clearing its site data removes your edits.':'Download the file before closing this tab. Your browser may discard local edits.')+'</p>'+
      '<h3>Keyboard shortcuts</h3><dl class="shortcuts"><div><dt>Play or pause</dt><dd><kbd>Space</kbd></dd></div><div><dt>Seek five seconds</dt><dd><kbd>←</kbd> <kbd>→</kbd></dd></div>'+
      '<div><dt>Toggle captions</dt><dd><kbd>C</kbd></dd></div><div><dt>Mute or unmute</dt><dd><kbd>M</kbd></dd></div><div><dt>Close a menu or dialog</dt><dd><kbd>Esc</kbd></dd></div><div><dt>Open help</dt><dd><kbd>?</kbd></dd></div></dl>'+
      '<p class="hint">Playback shortcuts work outside text fields.</p></div>',{className:'help-pop'});
  }
  function getMedia(file) {
    return new Promise((resolve,reject)=>{
      const kind=file.type.startsWith('video/')?'video':'audio';
      const tag=document.createElement(kind);
      const url=URL.createObjectURL(file);
      const clear=()=>{clearTimeout(timer);tag.onloadedmetadata=tag.onerror=null;URL.revokeObjectURL(url);tag.removeAttribute('src');tag.load();};
      const bad=()=>{clear();reject(new Error('Choose an audio or video file this browser can play.'));};
      const timer=setTimeout(bad,10000);
      tag.preload='metadata';
      tag.onloadedmetadata=()=>{
        const duration=Math.round(tag.duration*1000);
        if (!Number.isFinite(duration)||!duration) return bad();
        clear();
        if(duration>P.MAX_DURATION)reject(new Error('Choose a file of one hour or less.'));
        else resolve({kind,name:file.name,duration});
      };
      tag.onerror=bad;tag.src=url;
    });
  }
  function newProject() {
    const draft = store.read('draft', {});
    const canAddMedia = !store.fileMode && store.mode === 'local' && 'indexedDB' in window;
    const el=modal('New project',
      '<div class="new-fields"><div><label for="project-name" class="field-label">Project name</label>'+
      '<input id="project-name" class="field" maxlength="70" placeholder="Untitled project" autocomplete="off" autofocus></div>'+
      '<div><div class="field-top"><label for="source" class="field-label">Transcript</label>'+
      '<button type="button" class="text-button" id="load-text">'+icon('file',16)+'Open .txt</button><input hidden type="file" id="text-file" accept=".txt,text/plain"></div>'+
      '<textarea rows="5" spellcheck="true" class="field source-text" id="source" placeholder="Paste your transcript here. Start a new line to start a new caption." aria-describedby="live-count"></textarea>'+
      '<div class="hint counter" id="live-count" aria-live="polite"></div></div>'+
      (canAddMedia?'<div class="choose-media"><input id="media-file" type="file" accept="audio/*,video/*" hidden><button id="load-media" class="text-button">'+icon('media',18)+'Add audio or video</button><span class="hint">Optional, up to 100 MB</span></div>':'')+
      '<div class="duration-field"><div><label class="field-label" for="length">Duration</label><p class="hint" id="length-hint">Leave blank for an estimate.</p></div>'+
      '<input class="field time-field" type="text" id="length" placeholder="00:00" aria-describedby="length-hint" autocomplete="off"></div></div>'+
      '<p role="alert" class="error" id="new-error"></p><div class="pop-actions"><button class="btn outline" id="cancel-project">Cancel</button><button class="btn primary" id="make">Create captions</button></div>',
      {className:'new-pop'});
    const name=$('#project-name',el),source=$('#source',el),length=$('#length',el),message=$('#new-error',el),make=$('#make',el);
    let selectedFile,info,lines=[],estimated=0;
    name.value=draft.name||'';source.value=draft.source||'';length.value=draft.length||'';
    function sync() {
      if(source.value.length>P.LIMIT){
        lines=[];message.textContent='Use up to 5,000 characters.';
        $('#live-count',el).textContent=source.value.length.toLocaleString('en-US')+' / 5,000 characters';
        return;
      }
      lines=P.segments(source.value);
      estimated=P.estimate(lines);
      length.placeholder=clock(estimated);
      $('#live-count',el).textContent=P.countText(lines.length)+' · '+source.value.length.toLocaleString('en-US')+' / 5,000 characters';
      message.textContent=lines.length>P.MAX_CUES?'Use up to 200 captions.':'';
      store.write('draft',{name:name.value,source:source.value,length:info?'':length.value});
    }
    sync();
    [source,name,length].forEach(i=>i.oninput=sync);
    $('#load-text',el).onclick=()=>$('#text-file',el).click();
    $('#text-file',el).onchange=async e=>{
      const file=e.target.files[0]; if(!file)return;
      e.target.value='';
      if(file.size>24000 || !/\.txt$/i.test(file.name)) {message.textContent='Choose a plain .txt file with up to 5,000 characters.';return;}
      try{
        const text=await file.text();
        if(text.length>P.LIMIT){message.textContent='Choose a file with up to 5,000 characters.';return;}
        if(!text.trim()){message.textContent='That file has no text.';return;}
        source.value=text;
        if(!name.value)name.value=file.name.slice(0,-4).slice(0,70);
        sync();source.focus();
      }catch{message.textContent='That file couldn’t be opened. Paste your text instead.';}
    };
    if(canAddMedia) {
      const picker=$('#media-file',el),add=$('#load-media',el);
      let priorLength=length.value;
      add.onclick=()=>{
        if(!info)picker.click();
        else {
          info=selectedFile=null;
          add.innerHTML=icon('media',18)+'Add audio or video';
          $('.choose-media .hint',el).textContent='Optional, up to 100 MB';
          length.disabled=false;length.value=priorLength;
          $('#length-hint',el).textContent='Leave blank for an estimate.';sync();
        }
      };
      picker.onchange=async ()=>{
        const file=picker.files[0];if(!file)return;
        picker.value='';
        if(file.size>100000000){message.textContent='Choose a file under 100 MB.';return;}
        make.disabled=add.disabled=true;message.textContent='';
        try {
          info=await getMedia(file);selectedFile=file;
          add.innerHTML=icon('close',17)+'Remove media';
          $('.choose-media .hint',el).textContent=file.name;
          priorLength=length.value;length.disabled=true;length.value=clock(info.duration,true);
          $('#length-hint',el).textContent='From your local file.';
          if(!name.value)name.value=file.name.replace(/\.[^.]+$/,'').slice(0,70);
          sync();
        } catch(err) {message.textContent=err.message;}
        make.disabled=add.disabled=false;
      };
    }
    $('#cancel-project',el).onclick=()=>{store.write('draft',null);el.close();};
    make.onclick=async ()=>{
      sync();
      if(message.textContent){source.focus();return;}
      if(!lines.length){message.textContent='Paste a transcript or open a text file.';source.focus();return;}
      const duration=info?.duration || (length.value.trim()?P.parseTime(length.value):estimated);
      if (duration==null||duration<=0||duration>P.MAX_DURATION) {message.textContent='Enter a duration up to 60:00, for example 00:30.';length.focus();return;}
      if(duration<lines.length*200){message.textContent='Allow at least 0.2 seconds per caption. Use fewer lines or a longer duration.';return;}
      const id='p-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
      const p={id,title:name.value.trim()||'Untitled project',duration,cues:P.distribute(lines,duration)};
      make.disabled=true;el.dataset.busy='true';
      $$('input,textarea,button',el).forEach(b=>b.disabled=true);
      try {
        if(info){
          try {await store.mediaStorage('put',id,selectedFile);p.media=info;}
          catch{throw new Error('The media couldn’t be saved in this browser. Remove it or try a smaller file.');}
        }
        if(!store.create(p)){
          if(info)store.mediaStorage('delete',id).catch(()=>{});
          throw new Error('This project couldn’t be saved. Check your browser storage and try again.');
        }
        store.write('draft',null);store.select(p.id);location.assign(store.url('editor'));
      } catch(err) {
        message.textContent=err.message;delete el.dataset.busy;
        $$('input,textarea,button',el).forEach(b=>b.disabled=false);
        length.disabled=!!info;
      }
    };
  }
  const announcer=document.createElement('div');
  announcer.className='sr-only announcer';announcer.setAttribute('role','status');document.body.append(announcer);
  $$('#help,[data-help]').forEach(button=>button.onclick=help);
  $('#new-project').onclick=newProject;
  document.addEventListener('keydown',e=>{
    if (e.defaultPrevented || e.metaKey || e.altKey || e.ctrlKey || isTyping(e.target) || $('dialog[open],.popover')) return;
    if(e.key==='?'){e.preventDefault();help();}
  });
  window.addEventListener('pageshow',e=>{
    if(!e.persisted)return;
    store.reload();links();
    document.dispatchEvent(new Event('passage-restore'));
  });
  document.addEventListener('click',e=>{
    if(e.target.closest('a[href]') && store.failed){
      e.preventDefault();toast('Changes couldn’t be saved. Allow browser storage before leaving this page.');
    }
  });
  Object.assign(P,{links,toast,menu,modal,rename,copy,isTyping,help,newProject});
})();
