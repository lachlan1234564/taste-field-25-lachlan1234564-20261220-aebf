(() => {
  'use strict';
  const {loadImage,swipe,motion} = window.Drift;
  const spreads = [
    ['Sea stacks',8,'Lena Krieg','A vermilion sun descends behind blue sea stacks and tidal pools across both pages.'],
    ['The strand',20,'Amy Vann','Walkers cross a beach in a vermilion print on the left. A blue cliff fills the opposite page.'],
    ['Gulls',30,'Tolu Akinyemi and Kateryna Melnyk','Two blue gulls glide past one another. On the right a flock in red wheels over the water.'],
    ['White water',44,'Eric Prouzet','Wind drives spray off a line of breaking waves across a deep cobalt sea.'],
    ['Shingle',54,'Cecile Scaros and Silas Baisch','Red foam on a pebble beach faces a close view of the lip of a blue wave.'],
    ['Chalk cliffs',66,'Bill Eccles','Two views of chalk stacks, one seen across open water, the next close to the cliff face.'],
    ['Sea mist',78,'Yvon Hoogers and Stefano Gabryel','Two figures walk into light at the edge of the sea. Across the fold, mist hangs over a distant red headland.'],
    ['Breakers',92,'Eric Prouzet and Danny Rienecker','A breaking wave in vermilion faces a cobalt print of churning water.'],
    ['The way back',108,'Stephen Goldberg','A solitary surfer carrying a board crosses a stretch of pale wet sand at dusk.'],
    ['Last flight',120,'Dmitry Alekseev','A lone gull flies across a circle of vermilion above a still blue sea.']
  ].map(([name,first,credit,alt],i) => ({
    name, first, last:first+1, alt, credit:(credit.includes(' and ')?'Photographs by ':'Photograph by ')+credit,
    path:'assets/reader/spread-'+String(i+1).padStart(2,'0'),
    range:first+'–'+(first+1)
  }));
  const $=selector=>document.querySelector(selector);
  const $$=selector=>document.querySelectorAll(selector);
  const desk=$('.desk'), block=$('.book-block'), turner=$('.folio'), sheet=$('.sheet');
  const index=$('.index-dialog'), indexGrid=$('.index-grid');
  const viewer=$('.zoom-dialog'), pan=$('.zoom-scroll'), area=$('.zoom-area');
  const params=new URLSearchParams(location.search);
  const first=Number(params.get('spread'))-1;
  const bound=n=>Math.max(0,Math.min(n,spreads.length-1));
  let shown=0, requested=0, ticket=0, animation=null;
  let deckReady=false;

  function writeURL() {
    const url=new URL(location.href);
    url.searchParams.set('spread',shown+1);
    url.searchParams.delete('view');
    try { history.replaceState(null,'',url); } catch { /* File viewers may disable history. */ }
  }
  function label() {
    const spread=spreads[shown];
    turner.setAttribute('aria-label','Enlarge '+spread.name+', pages '+spread.first+' to '+spread.last);
    $('[data-current]').textContent=shown+1;
    $('[data-state]').textContent='Spread '+(shown+1)+' of '+spreads.length;
    $('[data-title]').textContent=spread.name;
    $('[data-credit]').textContent=spread.credit;
    $('#zoom-title').textContent=spread.name;
    $$('[data-range]').forEach(el=>{el.textContent=spread.range;});
    $$('[data-step]').forEach(button=>{
      const dir=Number(button.dataset.step);
      const edge=shown+dir!==bound(shown+dir);
      if (edge && button===document.activeElement) {
        const other=button.parentElement.querySelector('[data-step="'+(-dir)+'"]');
        other.disabled=false;
        other.focus({preventScroll:true});
      }
      button.disabled=edge;
    });
    [...indexGrid.children].forEach((button,i)=>{
      if (i===shown) button.setAttribute('aria-current','true');
      else button.removeAttribute('aria-current');
    });
    document.title=spread.name+' · Low Sun reader | Drift Press';
  }

  // Each leaf has the old facing page on the front, and the new page on
  // its reverse. The whole spread underneath is already decoded.
  function put(img, direction) {
    const previous = sheet.querySelector('img');
    if (animation) animation.cancel();
    block.querySelectorAll('.flip,.stationary').forEach(el=>el.remove());
    sheet.replaceChildren(img);
    if (viewer.open || !direction || motion.matches || !block.animate) return;
    const forward=direction>0;
    function side(photo, right, role) {
      const face=document.createElement('span');
      face.className=role+(right?' right':'');
      face.setAttribute('aria-hidden','true');
      face.append(photo.cloneNode());
      return face;
    }
    const fixed=side(previous,!forward,'stationary');
    const leaf=document.createElement('span');
    leaf.className=forward?'flip':'flip back';
    leaf.append(side(previous,forward,'flip-side'),side(img,!forward,'flip-side'));
    block.append(fixed,leaf);
    animation=leaf.animate([{transform:'rotateY(0deg)'},{transform:'rotateY('+(forward?-180:180)+'deg)'}],
      {duration:480,easing:'cubic-bezier(.36,.04,.23,1)'});
    const clear=()=>{fixed.remove();leaf.remove();};
    animation.onfinish=clear;
    animation.oncancel=clear;
  }
  async function go(n, animate=true) {
    requested=bound(n);
    const seq=++ticket;
    const spread=spreads[requested];
    $('#read-error').textContent=$('#zoom-error').textContent='';
    desk.setAttribute('aria-busy','true');
    try {
      if (requested!==shown) {
        const img=await loadImage(spread.path+'.webp',spread.alt);
        if (seq!==ticket) return;
        put(img,animate?Math.sign(requested-shown):0);
        shown=requested;
        if(viewer.open) setZoomImage();
      }
      label();
      writeURL();
    } catch {
      if (seq!==ticket) return;
      requested=shown;
      (viewer.open?$('#zoom-error'):$('#read-error')).textContent='That spread could not load. The previous spread is still open.';
    } finally {
      if (seq===ticket) desk.removeAttribute('aria-busy');
    }
  }
  function step(dir) { go(requested+dir); }
  $$('[data-step]').forEach(button=>button.addEventListener('click',()=>step(Number(button.dataset.step))));
  swipe(turner,step);

  function showIndex() {
    if (!deckReady) {
      spreads.forEach((spread,i)=>{
        const button=document.createElement('button');
        button.type='button';
        const img=new Image(400,260);
        img.src=spread.path+'-sm.webp'; img.alt='';img.decoding='async';
        const name=document.createElement('strong');
        name.textContent=spread.name;
        const number=document.createElement('small');
        number.textContent='Pages '+spread.range;
        button.append(img,name,number);
        button.addEventListener('click',()=>{
          index.close(); go(i,false);
        });
        indexGrid.append(button);
      });
      deckReady=true;
    }
    label();
    index.showModal();
    indexGrid.children[shown].focus({preventScroll:true});
    indexGrid.children[shown].scrollIntoView({block:'nearest'});
  }
  $('#show-index').addEventListener('click',showIndex);
  index.addEventListener('close',()=>{
    $('#show-index').focus({preventScroll:true});
    writeURL();
  });

  let scale=1, origin=null;
  function center() {
    const photo=area.querySelector('img');
    if (!photo) return [.5,.5];
    const box=photo.getBoundingClientRect(), viewport=pan.getBoundingClientRect();
    return [(viewport.x+viewport.width/2-box.x)/box.width,(viewport.y+viewport.height/2-box.y)/box.height];
  }
  function resizeZoom(next,focus=center()) {
    const photo=area.querySelector('img');
    if (!photo) return;
    const fit=Math.min(pan.clientWidth,pan.clientHeight*20/13);
    const max=Math.max(2.5,2600/Math.max(1,fit));
    scale=Math.max(1,Math.min(max,next));
    const width=fit*scale;
    photo.style.width=width+'px';
    pan.scrollLeft=width*focus[0]-pan.clientWidth/2;
    pan.scrollTop=width*.65*focus[1]-pan.clientHeight/2;
    $('[data-scale="-1"]').disabled=scale<=1;
    $('[data-scale="1"]').disabled=scale>=max;
  }
  function setZoomImage(focus=[.5,.5]) {
    area.replaceChildren(sheet.querySelector('img').cloneNode());
    resizeZoom(scale,focus);
  }
  function zoom(e) {
    origin=e.currentTarget;
    let focus=[.5,.5];
    if (e.currentTarget===turner && e.detail) {
      const box=turner.getBoundingClientRect();
      focus=[(e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height];
    }
    viewer.showModal();
    scale=innerWidth<=750?2.1:1.65;
    setZoomImage(focus);
  }
  [turner,$('#zoom')].forEach(button=>button.addEventListener('click',zoom));
  viewer.addEventListener('close',()=>{
    area.replaceChildren();
    origin?.focus({preventScroll:true});
  });
  $$('[data-scale]').forEach(button=>button.addEventListener('click',()=>{
    const direction=Number(button.dataset.scale);
    resizeZoom(direction===0?1:scale*(direction>0?1.45:1/1.45));
  }));
  addEventListener('resize',()=>{if(viewer.open) resizeZoom(scale);});
  let drag=null;
  pan.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='mouse'||e.button!==0) return;
    pan.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,left:pan.scrollLeft,top:pan.scrollTop};
    pan.classList.add('dragging');
  });
  pan.addEventListener('pointermove',e=>{
    if(!drag) return;
    pan.scrollLeft=drag.left+drag.x-e.clientX;
    pan.scrollTop=drag.top+drag.y-e.clientY;
  });
  pan.addEventListener('lostpointercapture',()=>{drag=null;pan.classList.remove('dragging');});

  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||index.open||$('.masthead').classList.contains('is-open'))return;
    if (viewer.open) {
      if (e.key==='+'||e.key==='=') { e.preventDefault(); resizeZoom(scale*1.45); return; }
      if (e.key==='-') {e.preventDefault();resizeZoom(scale/1.45);return;}
      if(e.key==='0') {e.preventDefault();resizeZoom(1);return;}
      if(e.target===pan) return;
    }
    switch(e.key){
      case 'ArrowLeft': e.preventDefault();step(-1);break;
      case 'ArrowRight': e.preventDefault();step(1);break;
      case 'Home': e.preventDefault();go(0,false);break;
      case 'End': e.preventDefault();go(spreads.length-1,false);break;
    }
  });
  label();
  if (Number.isInteger(first)&&first>0&&first<spreads.length) go(first,false);
  if (params.get('view')==='all') showIndex();
})();
