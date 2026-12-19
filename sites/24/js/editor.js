(() => {
  'use strict';
  const P=window.Passage;
  const {$,$$,store,icon,h,put,clock,countText,toast,check,parseTime,clone}=P;
  const list=$('#cues'), undo=$('#undo'), redo=$('#redo'), add=$('#add');
  const history=$('.history'), compact=matchMedia('(max-width: 820px)');
  const player=P.player=new P.Player($('#player'), follow);
  let project=store.current, active=0, nodes=[], problems=[], group=null;
  const past=[],future=[];
  function syncLayout(){
    if(compact.matches)$('.mobile-history').append(history);
    else $('.editor-head .actions').prepend(history);
    resize();
  }
  function resize(){
    fit(nodes.map(li=>$('textarea',li)));
  }
  function fit(fields){
    // Measure every line in one layout pass, including on phone rotation.
    for(const t of fields)t.style.height='auto';
    const heights=fields.map(t=>t.scrollHeight+2);
    fields.forEach((t,i)=>t.style.height=heights[i]+'px');
  }
  function smallViewport() {
    const port=window.visualViewport;
    const compactInput=!!(port && port.height<Math.min(innerHeight-120,525) && document.activeElement?.closest('#cues'));
    document.body.classList.toggle('input-open',compactInput);
  }
  window.visualViewport?.addEventListener('resize',smallViewport);
  window.addEventListener('resize',resize);
  compact.addEventListener('change',syncLayout);
  syncLayout();
  const title=()=>{
    $('#project-title').textContent=project.title;
    $('#project-title').title=project.title;
    document.title=project.title+' · Caption editor · Passage';
    $('#caption-count').textContent=countText(project.cues.length);
    const backdrop=$('.plain-screen span');
    if(backdrop)backdrop.textContent=project.title;
  };
  $('#rename').onclick=()=>P.rename(project,title);
  function historyState(){
    undo.disabled=!past.length;
    redo.disabled=!future.length;
  }
  function snapshot(){
    return {active,cues:clone(project.cues)};
  }
  function before(field) {
    $('.toast')?.dismiss();
    if(!field || group!==field) {
      past.push(snapshot());
      if(past.length>75)past.shift();
      future.length=0;
      historyState();
    }
    group=field||null;
  }
  function travel(from,to){
    if(!from.length)return;
    $('.toast')?.dismiss();
    const target=from.pop(), field=document.activeElement?.dataset?.field;
    to.push(snapshot());
    project.cues=target.cues;
    active=target.active;
    group=null;
    player.pause();
    draw();save();
    jump(active,true);
    if(field)$(field==='text'?'textarea':'[data-field="'+field+'"]',nodes[active])?.focus({preventScroll:true});
    historyState();
  }
  undo.onclick=()=>travel(past,future);
  redo.onclick=()=>travel(future,past);
  document.addEventListener('keydown',e=>{
    if($('dialog[open],.popover'))return;
    if((e.ctrlKey||e.metaKey) && !e.altKey && (e.key.toLowerCase()==='z'||e.key.toLowerCase()==='y')){
      e.preventDefault();
      if(e.key.toLowerCase()==='y'||e.shiftKey)travel(future,past);else travel(past,future);
    }
  });
  function save(){
    store.save(project);
    review();
  }
  function review() {
    problems=check(project);
    const map=new Map();
    for(const error of problems){
      if(!map.has(error.index))map.set(error.index, []);
      map.get(error.index).push(error);
    }
    for(const [i,node] of nodes.entries()){
      const errors=map.get(i)||[];
      const label=$('.cue-error',node);
      const text=errors.map(e=>e.message).join(' ');
      if(label.textContent!==text)label.textContent=text;
      node.classList.toggle('invalid',!!errors.length);
      for(const field of $$('[data-field]',node)) {
        if(errors.some(e=>field.dataset.field===e.field))field.setAttribute('aria-invalid','true');
        else field.removeAttribute('aria-invalid');
      }
    }
    const issues=$('#issues');
    issues.hidden=!map.size;
    if(map.size){
      const msg=map.size===1?'1 caption needs attention':map.size+' captions need attention';
      if($('button',issues)?.textContent!==msg) {
        put(issues,icon('alert',18)+'<button type="button">'+msg+'</button>');
        $('button',issues).onclick=showProblem;
      }
    } else issues.replaceChildren();
    add.disabled=project.cues.length>=P.MAX_CUES;
    $('#play-cue').disabled=problems.some(p=>p.index===active);
  }
  function showProblem(){
    if(!problems.length)return;
    const {index,field}=problems[0];
    jump(index,true);
    const input=$('[data-field="'+field+'"]',nodes[index]);
    input.focus({preventScroll:true});
    reveal(index);
  }
  $$('[data-page-link="export"]').forEach(link=>link.addEventListener('click',e=>{
    if(problems.length) {e.preventDefault();showProblem();}
  }));
  function reveal(index) {
    const el=nodes[index];
    if(!el)return;
    const rect=el.getBoundingClientRect(),bounds=list.getBoundingClientRect();
    if(!compact.matches && list.clientHeight<list.scrollHeight-1){
      const low=bounds.bottom-8,high=bounds.top+8;
      if(rect.top<high)list.scrollTop+=rect.top-high;
      else if(rect.bottom>low)list.scrollTop+=rect.bottom-low;
    } else {
      const preview=$('.edit-preview').getBoundingClientRect();
      const port=window.visualViewport;
      const top=(port?.offsetTop||0)+(compact.matches&&getComputedStyle($('.edit-preview')).position==='sticky'?preview.height:0)+12;
      const bottom=(port?.offsetTop||0)+(port?.height||innerHeight)-14;
      if(rect.top<top)window.scrollBy({top:rect.top-top,behavior:'instant'});
      else if(rect.bottom>bottom)window.scrollBy({top:Math.min(rect.bottom-bottom,rect.top-top),behavior:'instant'});
    }
  }
  function select(index) {
    if(!nodes[index])return;
    active=index;
    for(const [i,node] of nodes.entries()){
      if(i===index)node.setAttribute('aria-current','true');
      else node.removeAttribute('aria-current');
    }
    $('#previous').disabled=active===0;
    $('#next').disabled=active>=project.cues.length-1;
    $('#play-cue').disabled=problems.some(e=>e.index===active);
  }
  function follow(i,ms,playing){
    if(i<0 || !nodes[i])return;
    if(i!==active) {
      select(i);
      if(playing || !compact.matches)reveal(i);
    }
  }
  function jump(i,scroll=false){
    if(!project.cues[i])return;
    player.pause();
    if(player.project)player.seek(project.cues[i].start);
    select(i);
    if(scroll)reveal(i);
  }
  function playOne(index) {
    const wasPlaying=active===index&&player.playing&&player.limit!=null;
    if(wasPlaying){player.pause();return;}
    jump(index,true);
    if(!problems.some(p=>p.index===index)){
      player.play(project.cues[index].end);
    }
  }
  $('#player').addEventListener('transportchange',()=>{
    const playing=player.playing && player.limit!=null;
    const control=$('#play-cue');
    const label=playing?'Pause caption':'Play caption';
    if(control.textContent!==label)put(control,icon(playing?'pause':'play',15)+label);
    for(const [i,node] of nodes.entries()){
      const button=$('.cue-play',node),pause=playing && i===active;
      const name=(pause?'Pause':'Play')+' caption '+(i+1);
      if(button.getAttribute('aria-label')===name)continue;
      button.setAttribute('aria-label',name);
      button.title=pause?'Pause this caption':'Play this caption';
      put(button,icon(pause?'pause':'play',15));
    }
  });
  $('#previous').onclick=()=>jump(active-1,true);
  $('#next').onclick=()=>jump(active+1,true);
  $('#play-cue').onclick=()=>playOne(active);
  function edit(index,field){
    const cue=project.cues[index],key=field.dataset.field;
    if(player.playing)player.pause();
    if(index!==active)jump(index);
    before(field);
    if(key==='text'){
      cue.text=field.value;
      fit([field]);
    } else {
      const ms=parseTime(field.value);
      if(ms==null)cue[key+'Draft']=field.value;
      else {cue[key]=ms;delete cue[key+'Draft'];}
    }
    save();
    if(player.project){
      if(key!=='text') {
        player.seek(cue.start);
        select(index);
      }
      if(!player.captions)player.toggleCC(true);
      player.showCaption(P.normalize(cue.text));
    }
  }
  function focusText(i,caret=null){
    const fld=$('textarea',nodes[i]);
    fld.focus({preventScroll:true});
    if(caret!=null)fld.setSelectionRange(caret,caret);
    reveal(i);
  }
  function finishChange(index,focus=false,caret=null){
    active=index;group=null;
    draw();save();jump(index,true);
    if(focus)focusText(index,caret);
    else $('.row-options',nodes[index]).focus({preventScroll:true});
  }
  function addAfter(i) {
    if(project.cues.length>=P.MAX_CUES)return;
    const cue=project.cues[i],max=project.cues[i+1]?.start ?? project.duration;
    if(cue.end<=cue.start || cue.end>max || cue.startDraft!=null || cue.endDraft!=null){
      toast('Correct the timing of this caption first.');return;
    }
    let start=cue.end,end=Math.min(start+3000,max);
    if(end-start<200) {
      if(cue.end-cue.start<400){toast('This caption is too short to divide. Lengthen it or choose another.');return;}
      end=cue.end;start=Math.round((cue.start+end)/2);
    }
    before();
    if(cue.end>start)cue.end=start;
    project.cues.splice(i+1,0,{start,end,text:''});
    finishChange(i+1,true);
  }
  add.onclick=()=>addAfter(active);
  function split(i,at) {
    const c=project.cues[i];
    let left=c.text.slice(0,at).trim(),right=c.text.slice(at).trim();
    if(!left||!right){toast('Put the cursor between two words to split this caption.');return;}
    const point=Math.round(c.start+(c.end-c.start)*left.length/(left.length+right.length));
    if(point<=c.start||point>=c.end){toast('Lengthen this caption before splitting.');return;}
    before();project.cues.splice(i,1,{text:left,start:c.start,end:point},{text:right,start:point,end:c.end});
    finishChange(i+1,true,0);
  }
  function actions(i,anchor){
    const cue=project.cues[i],next=project.cues[i+1],t=$('textarea',nodes[i]);
    let at=t.selectionStart;
    if(!at || at>=cue.text.trim().length) {
      const mid=Math.floor(cue.text.length/2);
      const options=[...cue.text.matchAll(/\s+/g)].map(match=>match.index);
      at=options.sort((a,b)=>Math.abs(a-mid)-Math.abs(b-mid))[0] || 0;
    }
    const cap=project.cues.length>=P.MAX_CUES;
    P.menu(anchor,[
      {name:'Edit text',shape:'pencil',action:()=>focusText(i)},
      {name:'Add caption below',shape:'plus',disabled:cap,action:()=>addAfter(i)},
      {name:'Split caption',shape:'split',disabled:cap||!at||cue.end<=cue.start,action:()=>split(i,at)},
      {name:'Merge with next',shape:'text',disabled:!next || (cue.text.length+next.text.length>=280),action:()=>{
        before();cue.text=(cue.text.trim()+' '+next.text.trim()).trim();cue.end=next.end;
        delete cue.endDraft;project.cues.splice(i+1,1);finishChange(i,true);
      }},
      {name:'Delete caption',shape:'trash',danger:true,disabled:project.cues.length<2,action:()=>{
        before();project.cues.splice(i,1);finishChange(Math.min(i,project.cues.length-1));
        toast('Caption removed.','Undo',()=>travel(past,future));
      }}
    ]);
  }
  function cueNode(c,i){
    const no=i+1,li=document.createElement('li');
    const timeField=key=>'<input type="text" class="cue-time" value="'+h(c[key+'Draft'] ?? clock(c[key],true))+'" data-field="'+key+'" aria-label="Caption '+no+' '+key+' time" aria-describedby="err-'+no+'" spellcheck="false" autocomplete="off" autocapitalize="off" maxlength="12">';
    li.className='cue';
    put(li,'<div class="cue-line"><button class="cue-play icon-button" aria-label="Play caption '+no+'" title="Play this caption">'+icon('play',15)+'</button>'+
      '<div class="timing">'+timeField('start')+icon('right',16)+timeField('end')+'</div>'+
      '<button type="button" class="row-options icon-button" title="Caption options" aria-label="Caption '+no+' options" aria-expanded="false">'+icon('more',19)+'</button></div>'+
      '<textarea data-field="text" class="cue-text" rows="1" maxlength="280" aria-label="Caption '+no+' text" spellcheck="true" placeholder="Enter caption text" aria-describedby="err-'+no+'"></textarea>'+
      '<p id="err-'+no+'" class="cue-error error"></p>');
    $('textarea',li).value=c.text;
    $('.cue-play',li).onclick=()=>playOne(i);
    $('.row-options',li).onclick=e=>{jump(i);actions(i,e.currentTarget);};
    li.onclick=e=>{
      // Playback can replace its icon during the click. Inspect the original
      // event path so that a tap on that icon cannot refocus the text field.
      if(e.composedPath().some(target=>target.matches?.('button,input,textarea')))return;
      jump(i);focusText(i);
    };
    $$('[data-field]',li).forEach(field=>{
      field.onfocus=()=>{
        group=null;
        jump(i);player.showCaption(P.normalize(c.text));
        if(field.dataset.field!=='text')field.select();
      };
      field.oninput=()=>edit(i,field);
      field.onblur=()=>{
        group=null;
        const key=field.dataset.field;
        if(key!=='text'&&c[key+'Draft']==null)field.value=clock(c[key],true);
      };
      field.onkeydown=e=>{
        if(e.key==='Escape'){e.preventDefault();field.blur();$('.cue-play',li).focus({preventScroll:true});}
        if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){
          e.preventDefault();field.blur();playOne(i);
        } else if(e.key==='Enter'&&field.dataset.field!=='text'){
          e.preventDefault();field.blur();
        }
      };
    });
    return li;
  }
  function draw(){
    title();
    nodes=project.cues.map(cueNode);
    list.replaceChildren(...nodes);
    resize();select(active);review();historyState();
  }
  async function open(){
    project=store.current;past.length=future.length=0;group=null;
    active=Math.max(0,P.cueAt(project,store.position(project)));
    draw();
    document.fonts.ready.then(resize);
    await player.load(project);
    if(problems.length)reveal(problems[0].index);
    else if(active>0)reveal(active);
  }
  document.addEventListener('passage-restore',open);
  open();
})();
