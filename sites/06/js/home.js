(() => {
  'use strict';

  const {motion, imageSwap, loadImage, swipe} = window.Drift;
  const views = [
    ['paperback','Front cover','Low Sun by Mara Ellis. A vermilion sun sets behind a cobalt wave on the cream paperback cover.'],
    ['arch','Sea stacks, pages 8–9','An open copy of Low Sun shows a vermilion sun behind sea stacks, across two pages.'],
    ['shore','The strand, pages 20–21','A vermilion print of walkers on sand faces a cobalt print of a steep cliff.'],
    ['back','Back cover','The back cover of Low Sun, with the Drift Press mark, a short passage and breaking waves in vermilion.']
  ];
  const frame = document.querySelector('.gallery-view');
  const panel = document.querySelector('.book-lightbox');
  const big = panel.querySelector('.large-view');
  const galleryError = document.querySelector('#gallery-error');
  const viewError = document.querySelector('#view-error');
  let shown=0, wanted=0, ticket=0;

  function replace(target, img, direction) {
    target.replaceChildren(img);
    if (direction && img.animate && !motion.matches) {
      img.animate([
        {opacity:.53,transform:'translateX('+(direction*2)+'%) rotate('+(direction*.75)+'deg)'},
        {opacity:1,transform:'none'}
      ],{duration:340,easing:'cubic-bezier(.22,.76,.24,1)'});
    }
  }
  async function turn(step = 0) {
    const request = ++ticket;
    wanted=(wanted+step+views.length)%views.length;
    const [file,label,alt] = views[wanted];
    const size = !panel.open && innerWidth * devicePixelRatio <= 840 ? '-sm':'';
    galleryError.textContent=viewError.textContent='';
    frame.setAttribute('aria-busy','true');
    try {
      const img=await loadImage('assets/books/'+file+size+'.webp', alt);
      if (request!==ticket) return;
      shown=wanted;
      replace(frame,img,step);
      if (panel.open) replace(big,img.cloneNode(),step);
      document.querySelectorAll('[data-current]').forEach(el=>{el.textContent=String(shown+1).padStart(2,'0');});
      document.querySelectorAll('[data-view-name]').forEach(el=>{el.textContent=', '+label;});
      frame.setAttribute('aria-label','Enlarge '+label.toLowerCase());
      panel.querySelector('#view-heading').textContent=label;
    } catch {
      if (request!==ticket) return;
      wanted=shown;
      (panel.open?viewError:galleryError).textContent='That view could not load. Try another view.';
    } finally {
      if (request===ticket) frame.removeAttribute('aria-busy');
    }
  }

  frame.addEventListener('click',() => {
    big.replaceChildren(frame.querySelector('img').cloneNode());
    panel.showModal();
    turn();
  });
  panel.addEventListener('close',() => {
    big.replaceChildren();
    frame.focus({preventScroll:true});
  });
  document.querySelectorAll('[data-turn]').forEach(button => button.addEventListener('click',()=> turn(Number(button.dataset.turn))));
  [frame,big].forEach(el=>swipe(el,turn));
  document.addEventListener('keydown',e => {
    if (e.altKey||e.ctrlKey||e.metaKey || !['ArrowLeft','ArrowRight'].includes(e.key)) return;
    if (panel.open || e.target.closest('.gallery') ||
        (e.target===document.body && window.scrollY < innerHeight/3)) {
      e.preventDefault();
      turn(e.key==='ArrowLeft'?-1:1);
    }
  });

  const plates = {
    both:'The two inks together. A vermilion sun slips behind a cobalt wave.',
    red:'Vermilion only. The edge of the breaking wave cuts into the sun.',
    blue:'Cobalt only. The wave against an empty sky.'
  };
  const plate = imageSwap(document.querySelector('.proof-print'),document.querySelector('#ink-error'));
  const buttons = document.querySelectorAll('[data-plate]');
  for (const button of buttons) button.addEventListener('click',async () => {
    const color = button.dataset.plate;
    if (await plate('assets/photos/proof-'+color+'.webp',plates[color])) {
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    }
  });

  // The opening and the imprint share one navigation on this page.
  const about = document.querySelector('#about');
  const mainLink = document.querySelector('#primary a');
  const aboutLink = document.querySelector('#primary a[href="#about"]');
  if ('IntersectionObserver' in window) {
    const highlight = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        mainLink.removeAttribute('aria-current');
        aboutLink.setAttribute('aria-current','location');
      } else {
        mainLink.setAttribute('aria-current','page');
        aboutLink.removeAttribute('aria-current');
      }
    },{rootMargin:'0px 0px -12% 0px'});
    highlight.observe(about);
  }

  // Adapted panes and drift scenes. Neither effect owns scrolling. The
  // original photograph stays in place before decoding and with less motion.
  const scene = document.querySelector('.ts-window');
  const art = [...document.querySelectorAll('.tc-art')];
  if (!('IntersectionObserver' in window)) return;
  const cut = scene.querySelector('img');
  const panels = [];
  let active = new Set();
  let raf = 0;
  const clamp = v => Math.min(1,Math.max(0,v));
  function rest() {
    scene.classList.remove('ts-pieces');
    panels.forEach(p=>{p.hidden=true;});
    art.forEach(el=>el.style.removeProperty('--tc-y'));
  }
  function draw() {
    raf=0;
    if (motion.matches) {rest();return;}
    for (const el of active) {
      const r=el.getBoundingClientRect();
      if (el===scene) {
        if (!panels.length) continue;
        const time=clamp((innerHeight-r.top)/Math.min(innerHeight*.78,r.height+innerHeight*.18));
        const delta=1-time*time*(3-2*time);
        const edges=[0,30,68,100];
        panels.forEach((p,i)=>{
          p.hidden=time>=1;
          p.style.clipPath='inset(0 '+(100-edges[i+1]+(i<2?delta:0))+'% 0 '+(edges[i]+(i>0?delta:0))+'%)';
          p.style.transform='translateY('+([9,-6,7][i]*delta)+'%)';
        });
        scene.classList.toggle('ts-pieces',time<1);
      } else {
        const amount=clamp((innerHeight-r.top)/(innerHeight+r.height));
        el.style.setProperty('--tc-y', (el===art[0]?1:-1)*(4-amount*8)+'%');
      }
    }
  }
  function queue() {
    if (!motion.matches && active.size && !raf) raf=requestAnimationFrame(draw);
  }
  const watch = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) active.add(entry.target);
      else active.delete(entry.target);
    }
    queue();
  },{rootMargin:'18% 0px'});
  [scene,...art].forEach(el=>watch.observe(el));
  addEventListener('scroll',queue,{passive:true});
  addEventListener('resize',queue,{passive:true});
  motion.addEventListener('change',()=>motion.matches?rest():queue());
  async function makePanels() {
    try {
      const images=await Promise.all([0,1,2].map(()=>loadImage(cut.currentSrc||cut.src)));
      images.forEach(img=>{
        img.className='ts-paint';
        img.hidden=true;
        img.setAttribute('aria-hidden','true');
        panels.push(img);
        scene.append(img);
      });
      queue();
    } catch {rest();}
  }
  if (cut.complete && cut.naturalWidth) makePanels();
  else cut.addEventListener('load',makePanels,{once:true});
})();
