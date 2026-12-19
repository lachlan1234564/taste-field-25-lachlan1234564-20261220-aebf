'use strict';
(function mount(mode,paint){
  const clamp=x=>x>0?Math.min(1,x):0;
  const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
  for(const root of document.querySelectorAll('[data-taste-chapter="'+mode+'"]')){
    const parts=Array.from(root.children),n=parts.length;
    const art=parts.map(p=>p.querySelector(':scope > .tc-art'));
    const copy=parts.map(p=>p.querySelector(':scope > .tc-copy'));
    if(root.hasAttribute('data-tc-mounted')||n<2||n>5||
      parts.some((p,i)=>p.tagName!=='SECTION'||!copy[i]||!art[i]||
        art[i].querySelector('a,button,input,select,textarea,video[controls],audio[controls],iframe,[tabindex],[contenteditable]')))continue;
    if(!('IntersectionObserver' in window&&'ResizeObserver' in window&&CSS.supports('overflow','clip')))continue;
    const query=matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), print');
    const wide=matchMedia('(min-width: 801px) and (min-height: 520px)');
    const go=matchMedia('(min-height: 420px)');
    let frame=0,near=true,pinned=false,live=false;
    const saved=art.map(a=>[a.style.clipPath,a.style.zIndex]);
    const reset=()=>{
      root.removeAttribute('data-tc-run');
      root.style.removeProperty('--tc-count');
      art.forEach((a,i)=>{
        for(const key of ['x','y','size','tilt','scale','live','hit','lift','fill'])a.style.removeProperty('--tc-'+key);
        [a.style.clipPath,a.style.zIndex]=saved[i];
        parts[i].style.removeProperty('--tc-row');
      });
    };
    function draw(){
      frame=0;
      if(!near||!live)return;
      const boxes=art.map(a=>a.getBoundingClientRect());
      const rows=copy.map(c=>c.getBoundingClientRect());
      if(boxes.some(a=>a.height<1)||rows.some(c=>c.height<1))return;
      const h=boxes[0].height;
      const mid=boxes[0].top+h/2;
      const offset=rows.map(c=>c.top+c.height/2-mid);
      const left=offset.map((v,i)=>i===n-1?0:ease(-v/(offset[i+1]-v)*1.55-.25));
      for(let i=0;i<n;i++)paint(art[i],i,n,rows[i],boxes[i],left,pinned,clamp);
    }
    const request=()=>{if(live&&near&&!frame)frame=requestAnimationFrame(draw)};
    function layout(){
      reset();
      live=!query.matches&&go.matches;
      if(!live)return;
      pinned=mode!=='drift'&&(mode==='reel'||wide.matches);
      if(pinned){
        root.style.setProperty('--tc-count',String(n));
        parts.forEach((p,i)=>p.style.setProperty('--tc-row',String(i+1)));
        root.setAttribute('data-tc-run','');
        if(mode==='track'&&art.some(a=>a.scrollHeight>a.clientHeight+1||a.scrollWidth>a.clientWidth+1)){
          reset();live=false;return;
        }
      }
      request();
    }
    root.setAttribute('data-tc-mounted','');
    const onView=new IntersectionObserver(entries=>{
      near=entries[entries.length-1].isIntersecting;
      request();
    },{rootMargin:'100% 0px'});
    onView.observe(root);
    const resize=new ResizeObserver(request);
    resize.observe(root);
    for(const c of copy)resize.observe(c);
    const fit=mode==='track'?new ResizeObserver(layout):null;
    if(fit)for(const a of art)for(const el of a.children)fit.observe(el);
    const events=new AbortController();
    const opts={passive:true,signal:events.signal};
    document.addEventListener('scroll',request,{...opts,capture:true});
    window.addEventListener('resize',layout,opts);
    query.addEventListener('change',layout,opts);
    root.addEventListener('taste:detach',e=>{
      if(e.target!==root)return;
      live=false;
      events.abort();
      onView.disconnect();resize.disconnect();fit?.disconnect();
      cancelAnimationFrame(frame);
      reset();
      root.removeAttribute('data-tc-mounted');
    },opts);
    layout();
  }
})('track', function track(a,i,n,row,box,left,pinned,clamp){


  const before=i?1-left[i-1]:0,after=left[i];
  const live=!pinned||before<=.5&&after<.5;
  const phase=pinned?before-after:clamp((box.top-innerHeight*.39)/(innerHeight*.58))*.5;
  const close=clamp(Math.abs(phase)*2);
  const set=(k,v)=>a.style.setProperty('--tc-'+k,v);
  set('live',live?1:0);
  set('hit',live?'auto':'none');
  set('lift',Math.round(phase*28)+'px');
  set('size',1-close*close*.04);
  set('fill',100*(1-clamp(phase*2))+'%');
});
