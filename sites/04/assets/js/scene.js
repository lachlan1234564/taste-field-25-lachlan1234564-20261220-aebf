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
function expand({box,media,x,y,clamp}){
  const reset=()=>{box.style.removeProperty('clip-path');};
  function draw(r){
    const t=clamp((innerHeight-r.top)/Math.min(innerHeight*.79,r.height*.85+innerHeight*.21));
    if(media.matches||t>=1){reset();return;}
    const u=t*t*(3-2*t);
    const gap=Math.min(.76,Math.max(.34,1-r.height*.55/r.width))*100;
    const left=gap*x*(1-u),right=gap*(1-x)*(1-u*u);
    const top=18*y*(1-u),bottom=18*(1-y)*(1-u);
    box.style.clipPath='inset('+[top,right,bottom,left].map(k=>k.toFixed(3)+'%').join(' ')+')';
  }
  return {draw,reset,scroll:true};
}
for(const el of document.querySelectorAll('figure[data-taste-scene="expand"]'))mount(el,expand);
})();
