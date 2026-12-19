(() => {
  'use strict';
  const {paintCity, shift, ui:{icon, esc}}=window.Spindle;
  const theta = -Math.PI/10;
  const rotate = ([x,y]) => [x*Math.cos(theta)-y*Math.sin(theta),x*Math.sin(theta)+y*Math.cos(theta)];
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const distance = (a,b) => Math.hypot(b[0]-a[0], b[1]-a[1]);
  const between = (a,b,t) => [a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
  function position(points,fraction) {
    const lengths=points.slice(1).map((p,i)=>distance(points[i],p));
    let toGo=lengths.reduce((a,b)=>a+b)*fraction;
    for(let i=0;i<lengths.length;i++) {
      if(toGo<=lengths[i]) return between(points[i],points[i+1],toGo/lengths[i]);
      toGo-=lengths[i];
    }
    return points.at(-1);
  }
  function drawRoute(ctx,points,mobile,delivered) {
    const line = new Path2D();
    line.moveTo(...points[0]);
    for(let i=1;i<points.length-1;i++) {
      const a=points[i-1], b=points[i], c=points[i+1];
      const r=Math.min(10,distance(a,b)*.25,distance(b,c)*.25);
      line.arcTo(...b,...c,r);
    }
    line.lineTo(...points.at(-1));
    ctx.lineCap='round';
    ctx.lineJoin='round';
    const width=mobile?4.75:6.75;
    const hue=delivered?'#148364':'#6446f3';
    ctx.strokeStyle='rgba(42,31,92,.14)';ctx.lineWidth=width+5;ctx.stroke(line);
    ctx.strokeStyle='#ffffff';ctx.lineWidth=width+3.5;ctx.stroke(line);
    ctx.strokeStyle=hue;ctx.lineWidth=width;ctx.stroke(line);
    for(let i=1;i<points.length;i++) {
      const a=points[i-1], b=points[i], len=distance(a,b);
      if(len<(mobile?78:95)) continue;
      const c=between(a,b,len>145?.58:.49);
      ctx.save();ctx.translate(...c);ctx.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));
      ctx.beginPath();ctx.moveTo(-2,-2.3);ctx.lineTo(1,0);ctx.lineTo(-2,2.3);
      ctx.lineWidth=1.9;ctx.strokeStyle='#fff';ctx.stroke();ctx.restore();
    }
  }

  // The overlay is HTML so stops are reachable by keyboard as well as touch.
  function cityMap(root, {select,restore,save,detail=false}) {
    const ctl = (name,svg,label) => '<button data-map="'+name+'" title="'+label+'" aria-label="'+label+'">'+icon(svg,21)+'</button>';
    root.innerHTML='<canvas tabindex="0" aria-label="Sample street map. Arrow keys pan. Plus and minus zoom. Home fits the route."></canvas>'+
      '<div class="map-points"></div><div class="map-tools">'+ctl('in','plus','Zoom in')+ctl('out','minus','Zoom out')+'</div>'+
      '<div class="recenter">'+ctl('fit','aim','Fit route')+'</div>'+
      (detail?'':'<button class="layer" data-map="layer">'+icon('layers',18)+'<span></span></button>')+
      '<div class="map-attribution">Sample map · 10:42</div><div class="sr-only map-alt" aria-live="polite"></div>';
    const canvas=root.querySelector('canvas'), ctx=canvas.getContext('2d');
    const group=root.querySelector('.map-points');
    const plus=root.querySelector('[data-map="in"]'), minus=root.querySelector('[data-map="out"]');
    const layer=root.querySelector('.layer');
    const box=root.parentElement.querySelector('.inspector');
    const alt=root.querySelector('.map-alt');
    let zoom=restore?.zoom||1, offset=restore?.offset||[0,0], all=restore?.all??true;
    let row, rows=[],w=0,h=0,safeHeight=0,scale=1,base=1,center=[0,0];
    let frame=0, markers=[], tick=0, tip=null;
    const remember=()=>save({zoom,offset,all});
    const project=p=>[(p[0]-center[0]-offset[0])*scale+w/2,(p[1]-center[1]-offset[1])*scale+safeHeight/2];
    const placed=p=>project(rotate(p));

    // Turn a pin around its stop if the rider has only just left it.
    // The rider and the two stop controls must each have their own tap target.
    function positionMarkers(narrow) {
      const obstacles=[];
      const busy=(x,y,hw,hh)=>obstacles.some(b=>Math.abs(x-b[0])<hw+b[2]&&Math.abs(y-b[1])<hh+b[3]);
      const controlArea=(x,y,hw,hh)=>
        (!detail&&x-hw<152&&y-hh<(narrow?55:71))||
        (narrow?x+hw>w-155&&y-hh<55:x+hw>w-69&&y-hh<171);
      const pinRadius=narrow?22:26;
      const selected=markers.filter(m=>m.type!=='other');
      let bike;
      for(const item of selected) {
        item.raw=placed(item.pos);
        if(item.type==='bike-point') {
          bike=item;
          obstacles.push([...item.raw,narrow?24:29,narrow?24:29]);
        }
      }
      for(const m of selected) {
        const [x,y]=m.raw;
        m.xy=m.raw;
        if(m!==bike) {
          let choice=0;
          search: for(const radius of [pinRadius, pinRadius+10, 50, 60]) {
            for(const angle of [0,-90,90,180,-45,45,-135,135]) {
              const a=angle*Math.PI/180, tx=x+radius*Math.sin(a), ty=y-radius*Math.cos(a);
              if(tx<23||tx>w-23||ty<23||ty>safeHeight-24||
                controlArea(tx,ty,22,22)||busy(tx,ty,23,23)) continue;
              m.xy=[tx,ty];
              choice=angle;
              break search;
            }
          }
          if(m.xy===m.raw) m.xy=[x,y-pinRadius];
          m.el.style.setProperty('--turn',choice+'deg');
          if(distance(m.xy,m.raw)>pinRadius+2) {
            ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(...m.xy);
            ctx.lineWidth=6;ctx.strokeStyle='#fff';ctx.stroke();
            ctx.lineWidth=3;ctx.strokeStyle=m.type==='start'?'#20212c':'#6044e8';ctx.stroke();
          }
          obstacles.push([...m.xy,24,24]);
        }
      }
      for(const m of markers) {
        const other=m.type==='other';
        const [x,y]=other?placed(m.pos):m.xy;
        const tag=m.el.querySelector('.eta-tag,.stop-tag');
        m.el.hidden=x<12||x>w-12||y<10||y>safeHeight-17||
          other&&(!all||busy(x,y,20,20)||controlArea(x,y,17,17));
        if(other&&!m.el.hidden) obstacles.push([x,y,20,20]);
        if(tag) {
          const tx=x, ty=y-(narrow?45:54), tw=m===bike?45:67;
          tag.hidden=tx<tw+4||tx>w-tw-4||ty<21||busy(tx,ty,tw,16)||controlArea(tx,ty,tw,16);
          if(!tag.hidden) obstacles.push([tx,ty,tw,16]);
        }
        m.el.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0)';
      }
    }

    function layout() {
      const width=root.clientWidth,height=root.clientHeight;
      if(width===0||height===0) return;
      const mapArea=root.getBoundingClientRect(), inspector=box?.getBoundingClientRect();
      const card=inspector?.height&&inspector.left<mapArea.right-2?Math.max(0,mapArea.bottom-inspector.top):0;
      safeHeight = Math.max(118,height-card);
      w=width; h=height;
      const dpr=Math.min(2.25,window.devicePixelRatio||1);
      if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)) {
        canvas.width=Math.round(w*dpr);
        canvas.height=Math.round(h*dpr);
      }
      const ranges = row?row.path.map(rotate):[[-265,-140],[265,140]];
      const xs=ranges.map(p=>p[0]),ys=ranges.map(p=>p[1]);
      const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
      const compact=w<=560||safeHeight<320;
      const narrow=matchMedia('(max-width:850px), (max-width:1050px) and (max-height:530px)').matches;
      const maxW=narrow?w-(detail?114:90):w-(detail?Math.min(280,w*.36):Math.min(248,Math.max(153,w*.27)));
      const maxH=narrow?safeHeight-(safeHeight<250?126:143):safeHeight-(detail?230:156);
      base=Math.max(.21, Math.min(maxW/Math.max(1,x1-x0),maxH/Math.max(1,y1-y0),
        detail?2.4:1.84,w/(compact?395:623),safeHeight/(compact?271:345)));
      scale=base*zoom;
      center=[(x0+x1)/2+(!narrow&&w<690?17/base:0), (y0+y1)/2-(narrow?34:detail?26:12)/base];
      // Avoid painting the lower corners of the finite illustration at very wide ratios.
      const groundScale=Math.max(scale, w/2350, safeHeight/2350, (h-safeHeight/2)/1260);
      scale=groundScale;
      ctx.setTransform(dpr,0,0,dpr,0,0);
      ctx.fillStyle='#eeedeb';
      ctx.fillRect(0,0,w,h);
      ctx.save();
      ctx.translate(...project([0,0]));
      ctx.scale(scale,scale);ctx.rotate(theta);
      paintCity(ctx,scale);
      ctx.restore();
      if(row) drawRoute(ctx,row.path.map(placed),compact,row.status==='delivered');
      positionMarkers(narrow);
      plus.disabled=zoom>=3.99;
      minus.disabled=zoom<=.5626||scale>base*zoom+.01;
    }
    function paint() {
      if(!frame) frame=requestAnimationFrame(()=>{frame=0;layout()});
    }
    const observer=new ResizeObserver(paint);
    observer.observe(root);
    if(box) observer.observe(box);
    document.fonts.ready.then(paint);
    function closeTip() {
      clearTimeout(tick);
      tip?.remove();
      tip=null;
      group.querySelectorAll('[aria-expanded="true"]').forEach(b=>b.setAttribute('aria-expanded','false'));
    }
    function showTip(btn) {
      const wasOpen=btn.getAttribute('aria-expanded')==='true';
      closeTip();
      if(wasOpen) return;
      tip=document.createElement('span');
      tip.className='map-tip';
      tip.textContent=btn.dataset.label;
      btn.setAttribute('aria-expanded','true');
      btn.append(tip);
      const r=tip.getBoundingClientRect(),area=root.getBoundingClientRect();
      if(r.left<area.left+8) tip.style.marginLeft=(area.left+8-r.left)+'px';
      if(r.right>area.right-8) tip.style.marginLeft=(area.right-8-r.right)+'px';
      if(r.top<area.top+5) tip.classList.add('below');
      tick=setTimeout(closeTip,5000);
    }
    function addPoint(type,row,pos,content,label,more='') {
      const el=document.createElement('button');
      el.className='point '+type+' '+row.status;
      el.dataset.delivery=row.id;
      el.dataset.label=label;
      el.setAttribute('aria-label',more||label);
      if(type==='other') el.title=label;
      else el.setAttribute('aria-expanded','false');
      el.innerHTML=content;
      if(type==='bike-point') el.innerHTML+='<span class="eta-tag" aria-hidden="true">ETA '+row.eta+'</span>';
      if(detail&&(type==='start'||type==='finish')) el.innerHTML+='<span class="stop-tag" aria-hidden="true">'+esc(type==='start'?row.from.name:row.to.name)+'</span>';
      group.append(el);
      markers.push({type,el,pos});
    }
    function build() {
      closeTip();
      group.replaceChildren();markers=[];
      if(layer) {
        layer.setAttribute('aria-pressed',String(all));
        layer.setAttribute('aria-label',all?'Hide stops for other deliveries':'Show stops for other deliveries');
        layer.querySelector('span').textContent=all?'Hide stops':'Show stops';
        layer.hidden=rows.length<2;
      }
      if(row) {
        addPoint('start',row,row.path[0],'<span>'+icon('package',22)+'</span>','Pickup · '+row.from.address);
        addPoint('finish',row,row.path.at(-1),'<span>'+icon(row.status==='delivered'?'check':'pin',23)+'</span>','Drop-off · '+row.to.address);
        if(row.status==='late'||row.status==='active'&&row.progress>0) {
          addPoint('bike-point',row,position(row.path,row.progress),'<span>'+icon('bike',26)+'</span>',shift.person(row.rider).name+' · ETA '+row.eta);
        }
        if(!detail) for(const other of rows) {
          if(other.id===row.id) continue;
          addPoint('other',other,other.path.at(-1),'<span></span>',other.id+' · '+other.to.address+' · '+shift.status[other.status],
            'Select '+other.id+', '+other.to.address+', '+shift.status[other.status]);
        }
      }
      alt.textContent=row?'Route for '+row.id+' from '+row.from.address+' to '+row.to.address+', '+row.km.toFixed(1)+' km.':'No matching deliveries.';
      layout();
    }
    function shiftMap(dx,dy) {
      offset=[clamp(offset[0]+dx/scale,-520,520),clamp(offset[1]+dy/scale,-520,520)];
      closeTip();paint();
    }
    function control(action) {
      closeTip();
      switch(action) {
        case 'in': zoom=clamp(zoom*4/3,.5625,4);break;
        case 'out': zoom=clamp(zoom*3/4,.5625,4);break;
        case 'fit': zoom=1;offset=[0,0];break;
        case 'layer': all=!all;build();break;
      }
      remember();paint();
    }
    root.addEventListener('click',event=>{
      const ctl=event.target.closest('[data-map]'), point=event.target.closest('.point');
      if(ctl) control(ctl.dataset.map);
      else if(point?.classList.contains('other')) select(point.dataset.delivery);
      else if(point) showTip(point);
      else closeTip();
    });
    root.addEventListener('keydown',event=>{
      if(event.key==='Escape') closeTip();
      if(event.target!==canvas) return;
      const pan={ArrowLeft:[-45,0], ArrowRight:[45,0], ArrowDown:[0,45],ArrowUp:[0,-45]};
      const actions={'+':'in','=':'in','-':'out','Home':'fit'};
      if(pan[event.key]) {shiftMap(...pan[event.key]);remember()}
      else if(actions[event.key]) control(actions[event.key]);
      else return;
      event.preventDefault();
    });
    let drag=null;
    canvas.addEventListener('pointerdown',event=>{
      if(!event.isPrimary||event.button!==0) return;
      drag=[event.clientX,event.clientY];
      canvas.setPointerCapture(event.pointerId);
      canvas.classList.add('dragging');
    });
    canvas.addEventListener('pointermove',event=>{
      if(!drag||!event.isPrimary) return;
      shiftMap(drag[0]-event.clientX,drag[1]-event.clientY);
      drag=[event.clientX,event.clientY];
    });
    canvas.addEventListener('lostpointercapture',()=>{
      if(drag) remember();
      drag=null;
      canvas.classList.remove('dragging');
    });
    function update(selected,scope) {
      if(row&&selected&&selected.id!==row.id) {
        offset=[0,0];zoom=1;remember();
      }
      row=selected;rows=scope||[];
      build();
    }
    return {update,paint,fit:()=>control('fit')};
  }
  window.Spindle.cityMap=cityMap;
})();
