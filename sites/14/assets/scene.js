/* A two-way reveal in the collection. The two samples are parts of the
   same plate, so all six are ready once it has decoded. */
(() => {
  const root=document.querySelector('.shelf');
  const stage=root.querySelector('.ts-stage');
  const dish=stage.querySelector('.dish');
  const links=[...root.querySelectorAll('[data-pick]')];
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  let chosen=-1;
  let serial=0;
  let down;
  let moved=false;
  let pending;
  const itemIndex=id=>Silt.samples.findIndex(s=>s.id===id);

  function activate(i,animate=true) {
    const token=++serial;
    if(i===chosen) return;
    const item=Silt.samples[i];
    const previous=chosen;
    const apply=()=>{
      if(serial!==token) return;
      stage.querySelector('.leaving')?.remove();
      if(previous!==-1 && animate && !reduce.matches && dish.animate) {
        const old=dish.cloneNode(true);
        old.classList.add('leaving');
        old.setAttribute('aria-hidden','true');
        stage.append(old);
        const clip=previous<i ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)';
        old.animate([{clipPath:'inset(0)'},{clipPath:clip}],{duration:390,easing:'cubic-bezier(.35,.68,.23,1)',fill:'both'}).onfinish=()=>old.remove();
      }
      chosen=i;
      dish.dataset.dish=item.id;
      dish.setAttribute('aria-label',item.alt);
      stage.setAttribute('aria-label','View '+item.name);
      stage.href=links[i].href;
      links.forEach((a,k)=>a.toggleAttribute('data-active',k===i));
      Silt.visit.update({shelf:item.id});
    };
    if(animate && !dish.firstElementChild.naturalWidth) dish.firstElementChild.decode().then(apply,()=>{});
    else apply();
  }
  links.forEach((a,i)=>{
    a.addEventListener('focus',()=>activate(i));
    a.addEventListener('pointerenter',event=>{
      if(event.pointerType==='mouse') pending=setTimeout(()=>activate(i),65);
    });
    a.addEventListener('pointerleave',()=>clearTimeout(pending));
    a.addEventListener('keydown',ev=>{
      const idx={ArrowUp:i-1,ArrowDown:i+1,Home:0,End:links.length-1}[ev.key];
      if(idx==null || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      ev.preventDefault();
      links[(idx+links.length)%links.length].focus();
    });
  });
  stage.addEventListener('pointerdown',ev=>{
    if(!ev.isPrimary || ev.button!==0) return;
    down=[ev.pointerId,ev.clientX,ev.clientY]; moved=false;
  });
  stage.addEventListener('pointerup',ev=>{
    if(down?.[0]!==ev.pointerId) return;
    const dx=ev.clientX-down[1],dy=ev.clientY-down[2];
    if(Math.abs(dx)>30 && Math.abs(dx)>Math.abs(dy)) {
      moved=true; activate((chosen+links.length+(dx<0?1:-1))%links.length);
    }
    down=null;
  });
  stage.addEventListener('pointercancel',()=>{down=null;});
  stage.addEventListener('click',ev=>{if(moved && ev.detail) ev.preventDefault();moved=false;});
  activate(Math.max(0,itemIndex(Silt.visit.view.shelf||Silt.visit.prefs.sample)),false);
})();
