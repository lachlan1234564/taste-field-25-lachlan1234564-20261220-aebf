/* Normalised coordinates keep the same part of the artwork in view across
   window changes, touch gestures and the expanded view. */
(() => {
  const root = document.querySelector('.viewer');
  const lens = root.querySelector('.lens');
  const panel = root.querySelector('.observation');
  const holder = document.querySelector('.viewer-wrap');
  const expanded = holder.querySelector('dialog');
  const tools = Object.fromEntries([...holder.querySelectorAll('[data-tool]')].map(el => [el.dataset.tool, el]));
  const pins = [...root.querySelectorAll('.pin')];
  const study = Silt.studies.find(item => item.id === document.body.dataset.id);
  const levels = [1, 1.5, 2, 3, 4];
  const min = levels[0];
  const max = levels.at(-1);
  const saved = Silt.visit?.view.art || {};
  const clamp = (x, a, b) => Math.min(Math.max(x,a),b);
  let zoom = levels.includes(saved.zoom) ? saved.zoom : 1;
  let x = Number(saved.x) || 0;
  let y = Number(saved.y) || 0;
  let show = saved.show !== false;
  let current = Number.isInteger(saved.current) && study.notes[saved.current] ? saved.current : -1;
  let dragging;

  function save() {
    Silt.visit?.update({art:{x,y,zoom,show,current}});
  }
  function paint(animate=true) {
    // Paint a restored crop immediately. A moving layer during first layout
    // can make the browser anchor the page to a marker mid-transition.
    lens.toggleAttribute('data-animated',animate);
    x = clamp(x,1-zoom,0);
    y = clamp(y,1-zoom,0);
    root.style.setProperty('--x', x*100+'%');
    root.style.setProperty('--y', y*100+'%');
    root.style.setProperty('--zoom', zoom);
    lens.toggleAttribute('data-zoom', zoom>1);
    const divisor = zoom>=3 ? 4 : zoom>=2 ? 2 : 1;
    root.style.setProperty('--step', study.fraction*zoom/divisor*100+'%');
    const [n,unit] = study.measure.split(' ');
    root.querySelector('.photo-label').lastChild.nodeValue = (Number(n)/divisor)+' '+unit;
    root.querySelector('.zoom-level').textContent = zoom+'×';
    tools.out.disabled = zoom===min;
    tools.in.disabled = zoom===max;
    tools.reset.disabled = zoom===1 && current<0 && show;
    tools.pins.setAttribute('aria-pressed', show);
    document.querySelector('.pin-instruction').hidden = !show || current!==-1;
    const positions=[];
    pins.forEach((pin,i) => {
      const n=study.notes[i];
      const cx = (x + n.x/100*zoom)*100;
      const cy = (y + n.y/100*zoom)*100;
      pin.style.setProperty('--x',cx+'%');
      pin.style.setProperty('--y',cy+'%');
      pin.hidden = !show || cx<2 || cx>98 || cy<3 || cy>97;
      pin.setAttribute('aria-pressed',i===current);
      if (!pin.hidden) positions.push([cx,cy]);
    });
    // Keep the ruler and its label clear of markers as the artwork moves.
    const corners = ['bottom-left','bottom-right','top-left','top-right'];
    lens.dataset.ruler = corners.find(corner => positions.every(([cx,cy]) =>
      (corner.startsWith('bottom') ? 100-cy : cy)>28 ||
      (corner.endsWith('left') ? cx : 100-cx)>60
    )) || corners[0];
    panel.hidden=current<0;
    if (current>=0 && panel.dataset.active!==String(current)) {
      panel.querySelector('h3').textContent=study.notes[current].name;
      panel.querySelector('p').textContent=study.notes[current].text;
      panel.dataset.active = current;
    }
  }
  function changeScale(next, cx=.5, cy=.5, lock=false) {
    const scale = next/zoom;
    x = (lock ? .5 : cx) - scale*(cx-x);
    y = (lock ? .5 : cy) - scale*(cy-y);
    zoom = next;
    paint();
    save();
  }
  function step(direction) {
    const i = levels.indexOf(zoom);
    const button = document.activeElement;
    changeScale(levels[clamp(i+direction,0,levels.length-1)]);
    if (button?.disabled) lens.focus({preventScroll:true});
  }
  function reset() {
    const focused = document.activeElement;
    zoom=1; x=0; y=0; current=-1; show=true;
    paint(); save();
    if(focused===tools.reset) lens.focus({preventScroll:true});
  }
  function dismiss(restore=true) {
    const last=pins[current];
    current=-1; paint(); save();
    if (restore) (last && !last.hidden ? last : lens).focus({preventScroll:true});
  }
  pins.forEach((pin,i)=>pin.addEventListener('click',()=>{
    if (i===current) { dismiss(); return; }
    current=i;
    const n=study.notes[i];
    changeScale(Math.max(2, zoom), x+n.x/100*zoom, y+n.y/100*zoom,true);
  }));

  tools.in.addEventListener('click',()=>step(1));
  tools.out.addEventListener('click',()=>step(-1));
  tools.reset.addEventListener('click',reset);
  tools.dismiss.addEventListener('click',()=>dismiss());
  tools.pins.addEventListener('click',()=>{
    show=!show;
    if(!show) current=-1;
    paint(); save();
  });
  tools.expand.addEventListener('click',()=>{
    tools.expand.hidden=true;
    expanded.append(root);
    expanded.showModal();
    expanded.scrollTop=0;
    tools.close.focus({preventScroll:true});
  });
  tools.close.addEventListener('click',()=>expanded.close());
  expanded.addEventListener('close',()=>{
    holder.prepend(root);
    tools.expand.hidden=false;
    tools.expand.focus({preventScroll:true});
  });
  expanded.addEventListener('click',e=>{ if(e.target===expanded) expanded.close(); });

  lens.addEventListener('dblclick',e=>{
    if(e.target.closest('button')) return;
    const bounds=lens.getBoundingClientRect();
    if(zoom>1) reset();
    else changeScale(2,(e.clientX-bounds.left)/bounds.width,(e.clientY-bounds.top)/bounds.height,true);
  });
  lens.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0 || zoom===1 || e.target.closest('button')) return;
    lens.setPointerCapture(e.pointerId);
    dragging={id:e.pointerId, x,y, clientX:e.clientX,clientY:e.clientY};
    lens.setAttribute('data-move','');
  });
  lens.addEventListener('pointermove',e=>{
    if(e.pointerId!==dragging?.id) return;
    x=dragging.x+(e.clientX-dragging.clientX)/lens.clientWidth;
    y=dragging.y+(e.clientY-dragging.clientY)/lens.clientHeight;
    paint();
  });
  function release(e) {
    if(e.pointerId!==dragging?.id) return;
    dragging=null; lens.removeAttribute('data-move'); save();
  }
  for(const key of ['pointerup','pointercancel','lostpointercapture']) lens.addEventListener(key,release);
  root.addEventListener('keydown',e=>{
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    if(e.key==='Escape' && current>=0 && !expanded.open) { dismiss(); return; }
    if(e.target!==lens) return;
    if(e.key==='+' || e.key==='=') step(1);
    else if(e.key==='-') step(-1);
    else if(e.key==='0') reset();
    else if(zoom>1 && ['ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(e.key)) {
      x += e.key==='ArrowRight' ? -.12 : e.key==='ArrowLeft' ? .12 : 0;
      y += e.key==='ArrowDown' ? -.12 : e.key==='ArrowUp' ? .12 : 0;
      paint(); save();
    } else return;
    e.preventDefault();
  });
  paint(false);
})();
