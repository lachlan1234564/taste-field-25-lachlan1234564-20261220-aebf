(()=>{
'use strict';
function mount(host,arrange){
  if(host.hasAttribute('data-ts-mounted')||!window.ResizeObserver||
    !getComputedStyle(host).getPropertyValue('--ts-still'))return;
  const box=host.querySelector(':scope > .ts-window');
  const img=box?.querySelector(':scope > img, :scope > picture > img');
  if(!img||host.querySelector('a,button,input,[tabindex]'))return;
  const life=new AbortController();
  const on=(el,key,fn,opts)=>el.addEventListener(key,fn,{...opts,signal:life.signal});
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=x=>Math.max(0,Math.min(x,1));
  const xy=(host.dataset.focus||'').trim().split(/\s+/);
  const [x,y]=[0,1].map(i=>xy[i]&&Number.isFinite(+xy[i])?clamp(+xy[i]/100):.5);
  const make=(tag,cls)=>{
    const node=document.createElement(tag);
    node.className='ts-'+cls;
    box.append(node);
    return node;
  };
  const photos=[];
  const layer=()=>{
    const photo=make('img','paint');
    photo.alt='';
    photo.draggable=false;
    photo.setAttribute('aria-hidden','true');
    photos.push(photo);
    return photo;
  };
  host.setAttribute('data-ts-mounted','');
  const api=arrange({box,on,media,make,layer,clamp,x,y});
  let id=0,live=true,ready=false,source='',intersection;
  const update=()=>{
    id=0;
    if(!box.isConnected){dispose();return;}
    const r=box.getBoundingClientRect();
    if(!ready||!r.width||!r.height)return;
    api.draw(r);
  };
  const queue=()=>{if(live&&!id)id=requestAnimationFrame(update);};
  const attach=()=>{
    const src=img.currentSrc||img.src;
    if(!src||!img.complete||!img.naturalWidth||source===src)return;
    source=src;
    ready=false;
    api.reset();
    for(const photo of photos)photo.src=src;
    Promise.all(photos.map(p=>p.decode())).then(()=>{
      if(life.signal.aborted||source!==src)return;
      ready=true;
      queue();
    },()=>{if(source===src)source='';});
  };
  const observer=new ResizeObserver(()=>{attach();queue();});
  function dispose(){
    cancelAnimationFrame(id);
    life.abort();observer.disconnect();intersection?.disconnect();
    api.reset();
    for(const node of photos)node.remove();
    api.remove?.();
    host.removeAttribute('data-ts-mounted');
  }
  on(host,'taste:detach',dispose);
  on(img,'load',attach);
  if(api.scroll){
    on(window,'scroll',queue,{passive:true,capture:true});
    on(window,'resize',queue);
    on(media,'change',queue);
    if(window.IntersectionObserver){
      intersection=new IntersectionObserver(([entry])=>{
        live=entry.isIntersecting;
        queue();
      },{rootMargin:'15% 0px'});
      intersection.observe(box);
    }
  }
  observer.observe(box);attach();
}
function panes({box,layer,clamp,media,x}){
  const parts=[layer(),layer(),layer()];
  const l=12+x*33,r=54+x*33;
  const reset=()=>{
    for(const p of parts)p.hidden=true;
    box.classList.remove('ts-pieces');
  };
  function draw(rct){
    const t=clamp((innerHeight-rct.top)/Math.min(innerHeight*.8,rct.height+innerHeight*.23));
    if(media.matches||t>=1){reset();return;}
    const n=1-t*t*(3-2*t),gap=1.65*n;
    const dy=[19,-8,12];
    for(let i=0;i<3;i++){
      const left=i===0?0:i===1?l+gap:r+gap;
      const right=i===0?100-l+gap:i===1?100-r+gap:0;
      const p=parts[i];p.hidden=false;
      p.style.clipPath='inset(0 '+right+'% 0 '+left+'%)';
      p.style.transform='translateY('+dy[i]*n+'%)';
    }
    box.classList.add('ts-pieces');
  }
  return {draw,reset,scroll:true};
}
for(const el of document.querySelectorAll('figure[data-taste-scene="panes"]'))mount(el,panes);
})();
