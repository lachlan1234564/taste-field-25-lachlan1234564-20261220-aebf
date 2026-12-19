/* An adaptation of the drawer and draw transition. The selected article
   drives the index, excerpt, example reply and original JSON metadata. */
(() => {
  'use strict';
  const ui=RillUI;
  const { $, $$ }=ui;
  const root=$('[data-taste-chapter=drawer]');
  if (!root) return;
  const card=$('.lifted',root), check=$('#attach-source'), destination=$('#reply-source');
  const citation=$('#reply-citation'), stamp=$('#reply-stamp'), date=$('time',stamp);
  const dateFormat=new Intl.DateTimeFormat('en-GB',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'});
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const data={
    exports:{
      subject:'Create an export',
      match:'The download expires',
      fact:'24 hours',
      reply:'Your download link expires after 24 hours. If it has expired, create a new export to get another link.'
    },
    roles:{
      subject:'Who can do what?',
      match:'Members create and edit',
      fact:'individual files',
      reply:'Only owners and admins can export the workspace. As a member, you can download individual files.'
    }
  };
  const svgNS='http://www.w3.org/2000/svg';
  let selected='', inflight;
  function trail(text) {
    const mark=document.createElement('mark');
    mark.append(text);
    const svg=document.createElementNS(svgNS,'svg');
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('viewBox','0 0 120 12');
    svg.setAttribute('preserveAspectRatio','none');
    svg.classList.add('ts-trail');
    const path=document.createElementNS(svgNS,'path');
    path.setAttribute('d','M 2 8 Q 66 1 118 6');
    path.setAttribute('pathLength','1');
    svg.append(path);
    mark.append(svg);
    return mark;
  }
  function animate() {
    if (reduced.matches||!card.animate) return;
    inflight?.cancel();
    inflight=card.animate([
      {transform:'translateY(19%) rotate(-1.5deg)'},
      {transform:'translateY(-2%) rotate(1deg)',offset:.72},
      {transform:'translateY(0)'}
    ],{duration:510,easing:'cubic-bezier(.22,.61,.36,1)'});
    const path=$('.ts-trail path',card);
    path.animate([{strokeDashoffset:'1'},{strokeDashoffset:'0'}],{duration:450,delay:240,fill:'backwards',easing:'ease-out'});
  }
  function update({source,json,name,reason}){
    const row=data[source.id];
    if(reason==='reset'){
      check.checked=true;
      citation.hidden=false;
    }
    const changed=selected!==source.id;
    selected=source.id;
    for(const item of $$('#article-index li')) {
      const on=item.textContent===row.subject;
      item.toggleAttribute('data-current',on);
      if(on)item.setAttribute('aria-current','true');
      else item.removeAttribute('aria-current');
    }
    root.dataset.chosen=source.id;
    const line=json.text.split('\n').find(s=>s.includes(row.match)).replace(/^- /,'');
    const [start,end]=line.split(row.fact);
    $('#passage').replaceChildren(start,trail(row.fact),end);
    $('#sample-reply').textContent=row.reply;
    destination.textContent=source.url;
    stamp.hidden=json.updated_at===null;
    if(stamp.hidden){
      date.removeAttribute('datetime');
      date.textContent='';
    }else{
      date.dateTime=json.updated_at;
      date.textContent=dateFormat.format(new Date(json.updated_at+'T00:00:00Z'));
    }
    for(const [field,target] of [['description','#meta-description'],['updated_at','#meta-updated']]){
      const dd=$(target);
      dd.toggleAttribute('data-null',json[field]===null);
      dd.textContent=json[field]??'null';
    }
    const missing=Object.values(json).filter(value=>value===null).length;
    $('#meta-explanation').hidden=missing>0;
    $('#missing-explanation').hidden=missing===0;
    $('.meta-count').textContent=(missing===0?'All fields present':missing===1?'One missing field':'Two missing fields')+' · 1 credit';
    const copy=$('[data-copy="output"]');
    $('span',copy).textContent='Copy '+name;
    copy.setAttribute('aria-label','Copy '+name+' response for '+source.title);
    copy.title='Copy '+name;
    if(changed&&reason!=='initial') animate();
  }
  check.addEventListener('change',()=>{citation.hidden=!check.checked});
  ui.copyHandlers.reply=()=>{
    const {source}=ui.current;
    const updated=stamp.hidden?'':' · '+stamp.textContent;
    return data[source.id].reply+(check.checked?'\n\n'+source.title+updated+'\n'+source.url:'');
  };
  document.addEventListener('rill:change',e=>update(e.detail));
  update({...ui.current,reason:'initial'});
  if ('IntersectionObserver' in window) {
    const observer=new IntersectionObserver(entries=>{
      if(!entries.some(item=>item.isIntersecting))return;
      animate();
      observer.disconnect();
    },{threshold:.5});
    observer.observe(card);
  }
})();
