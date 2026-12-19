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
function loupe({box,on,media,make,layer,clamp,x,y}){
  const photo=layer();
  const button=make('button','glass');
  const label=box.parentElement.dataset.label||'Magnify';
  button.type='button';
  button.setAttribute('aria-label',label);
  button.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight ArrowUp ArrowDown Escape');
  const ring=make('span','rim');
  ring.setAttribute('aria-hidden','true');
  let active=false,loaded=false,width=0,height=0,px=x,py=y,hover=false;
  const place=()=>{
    if(!loaded)return;
    const radius=Math.min(.25*width,.32*height,160);
    const dx=Math.max(radius,Math.min(width-radius,px*width));
    const dy=Math.max(radius,Math.min(height-radius,py*height));


    const cx=px*width,cy=py*height;
    photo.style.transformOrigin=cx+'px '+cy+'px';
    photo.style.clipPath='circle('+radius/2+'px at '+(dx+cx)/2+'px '+(dy+cy)/2+'px)';
    ring.style.width=ring.style.height=radius*2+'px';
    ring.style.left=(dx-radius)+'px';ring.style.top=(dy-radius)+'px';
  };
  const show=()=>{
    place();
    button.setAttribute('aria-pressed',String(active));
    photo.hidden=ring.hidden=!loaded||!(active||hover);
  };
  const aim=e=>{
    const r=box.getBoundingClientRect();
    px=clamp((e.clientX-r.left)/r.width);py=clamp((e.clientY-r.top)/r.height);
  };
  on(button,'pointermove',e=>{
    if(e.pointerType!=='mouse'||!loaded||media.matches&&!active)return;
    aim(e);hover=!media.matches;show();
  });
  on(button,'pointerleave',()=>{hover=false;show();});
  on(button,'click',e=>{
    if(e.detail){
      const r=box.getBoundingClientRect();
      if(e.clientX<r.right-60||e.clientY<r.bottom-60)aim(e);
      else {px=x;py=y;}
    }
    hover=false;active=!active;show();
  });
  on(button,'keydown',e=>{
    if(e.key==='Escape'){active=hover=false;show();return;}
    if(!['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    active=true;
    px=clamp(px+(e.key==='ArrowRight' ? .075 : e.key==='ArrowLeft' ? -.075 : 0));
    py=clamp(py+(e.key==='ArrowDown' ? .075 : e.key==='ArrowUp' ? -.075 : 0));
    show();
  });
  on(button,'blur',()=>{active=hover=false;show();});
  on(media,'change',()=>{hover=false;show();});
  function reset(){
    loaded=false;
    button.hidden=photo.hidden=ring.hidden=true;
  }
  reset();
  return {draw(r){
    loaded=true;button.hidden=false;
    width=r.width;height=r.height;show();
  },reset,remove(){button.remove();ring.remove();}};
}
for(const el of document.querySelectorAll('figure[data-taste-scene="loupe"]'))mount(el,loupe);
})();
