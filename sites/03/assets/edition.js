(() => {
  'use strict';
  const { $, all, state, films, shows, reveal } = window.KinoNord;
  const covers = $('.covers');
  const posters = all('[data-poster]');
  const copy = all('[data-feature]');
  const marks = all('.progress i');
  const length = films.length;
  let current=0, request=0, target=0;
  const modulo = n=>(n%length+length)%length;

  const ccIcon = $('.feature-meta .icon-cc').cloneNode(true);
  let displayedDay = 'fr';
  function setDay(day) {
    if (!day || day===displayedDay) return;
    for (const [i, panel] of copy.entries()) {
      const match=shows.find(s=>s.film===films[i] && s.day.id===day);
      if (!match) continue;
      $('[data-feature-day]',panel).textContent=match.day.name+', '+match.day.date;
      const time=$('time',panel);
      time.textContent=match.time+' Uhr';
      time.dateTime=match.day.iso+'T'+match.time;
      const format=$('[data-feature-format]',panel);
      format.replaceChildren();
      if (match.captions) format.append(ccIcon.cloneNode(true));
      format.append(match.captions?'Mit Untertiteln':'Deutsch');
      const button=$('.btn',panel);
      button.href='tickets.html?vorstellung='+match.id;
      button.setAttribute('aria-label','Tickets wählen für '+match.film.title+', '+match.day.name+', '+match.time+' Uhr');
    }
    displayedDay=day;
  }
  $('#programm').addEventListener('programmwechsel',event=>setDay(event.detail));
  setDay(state.get('filter')?.day);

  function show(index, animate = true) {
    current=target=index;
    posters.forEach((poster,i)=>{
      const slot = modulo(i-index);
      poster.dataset.slot = String(slot);
      poster.setAttribute('aria-label',films[i].title+(slot?' anzeigen':', zum Film'));
      copy[i].toggleAttribute('inert',slot!==0);
      if (slot) copy[i].setAttribute('aria-hidden','true');
      else copy[i].removeAttribute('aria-hidden');
      marks[i].classList.toggle('on',slot===0);
    });
    if (animate) reveal(copy[index]);
    state.set('feature',index);
  }

  async function select(index) {
    target=modulo(index);
    const attempt=++request;
    if (current===target) return;
    const image = $('img',posters[target]);
    try {
      if (image.decode) await image.decode();
      if (!image.naturalWidth) throw new Error('Poster unavailable');
    } catch {
      if (request===attempt) {
        target=current;
        const other = posters[modulo(index)];
        other.dataset.direct='true';
        other.setAttribute('aria-label',films[modulo(index)].title+', zum Film');
      }
      return;
    }
    if (request===attempt) show(target);
  }

  posters.forEach((poster,i)=>poster.addEventListener('click',event=>{
    if (i===current || poster.dataset.direct || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    select(i);
  }));
  $('.gallery-controls').hidden=false;
  $('[data-prev]').addEventListener('click',()=>select(target-1));
  $('[data-next]').addEventListener('click',()=>select(target+1));
  $('.edition').addEventListener('keydown',event=>{
    if(!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    select(target+(event.key==='ArrowRight'?1:-1));
  });
  let finger;
  covers.addEventListener('pointerdown',e=>{
    if (e.isPrimary && e.pointerType==='touch') finger={x:e.clientX,y:e.clientY,id:e.pointerId};
  },{passive:true});
  covers.addEventListener('pointercancel',()=>finger=null);
  covers.addEventListener('pointerup',e=>{
    if (!finger || finger.id!==e.pointerId) return;
    const dx=e.clientX-finger.x,dy=e.clientY-finger.y;
    finger=null;
    if (Math.abs(dx)<36 || Math.abs(dx)<Math.abs(dy)*1.4) return;
    const preventClick = ev=>{ev.stopPropagation();ev.preventDefault()};
    covers.addEventListener('click',preventClick,{capture:true,once:true});
    setTimeout(()=>covers.removeEventListener('click',preventClick,true),400);
    select(target+(dx<0?1:-1));
  });
  const saved=state.get('feature');
  if (Number.isInteger(saved) && saved>0 && saved<length) select(saved);
})();

