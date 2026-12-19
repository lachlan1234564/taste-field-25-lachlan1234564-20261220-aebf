/* The catalog is embedded in each document so the shop works over file:// too. */
(() => {
  'use strict';

  const one = (selector, scope = document) => scope.querySelector(selector);
  const all = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const write = (selector, text, scope) => {
    for (const item of all(selector, scope)) {
      if (item.textContent !== String(text)) item.textContent = text;
    }
  };
  const html = document.documentElement;
  const page = document.body.dataset.page;
  const product = JSON.parse(one('#product').textContent);
  const { finishes, arms, mounts, initial } = product;
  const params = new URLSearchParams(location.search);
  const keys = Object.keys(initial);
  const fields = { finish: finishes, arm: arms, mount: mounts };
  const idFor = item => keys.map(key => item[key]).join('.');
  const valid = item => item && keys.every(k => Object.hasOwn(fields[k], item[k]));
  const fromId = id => {
    if (typeof id !== 'string') return null;
    const values = id.split('.');
    const choice = Object.fromEntries(keys.map((key, i) => [key, values[i]]));
    return values.length === keys.length && valid(choice) ? choice : null;
  };
  const price = item => product.price + arms[item.arm].extra;
  const money = value => '$' + value.toLocaleString('en-US');
  const summary = item => [finishes[item.finish], arms[item.arm].cm + ' cm arm', mounts[item.mount]].join(' · ');
  const root = 'assets/images/';
  const full = item => `lamp-${item.finish}-${item.arm}-${item.mount}`;
  const makeAlt = item => `${finishes[item.finish]} Contour with a ${arms[item.arm].cm} cm arm and ${mounts[item.mount].toLowerCase()}.`;
  const media = matchMedia(one('.studio-view source')?.media || 'not all');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  // One shopping session per tab and site directory. On file URLs or when
  // storage is disabled, carry the bag on relative links instead.
  const storageKey = 'contour.1.' + new URL('.', location.href).pathname;
  let linkBag = location.protocol === 'file:';
  function restore() {
    try {
      return JSON.parse(sessionStorage.getItem(storageKey) || '{}') || {};
    } catch {
      linkBag = true;
      return {};
    }
  }
  const unpack = value => {
    const items = new Map();
    if (typeof value !== 'string') return items;
    for (const part of value.split('~')) {
      const [id, amount] = part.split(':');
      const n = Number(amount);
      if (fromId(id) && Number.isSafeInteger(n) && n > 0 && n < 1000000000) items.set(id,n);
    }
    return items;
  };
  function pack() {
    return [...bag].map(([id,n]) => id + ':' + n).join('~');
  }
  const saved = restore();
  let bag = unpack(linkBag && params.has('bag') ? params.get('bag') : saved.bag);
  let selected = fromId(saved.choice) || {...initial};
  for (const key of keys) {
    if (Object.hasOwn(fields[key],params.get(key))) selected[key] = params.get(key);
  }
  let editing = bag.has(params.get('edit')) ? params.get('edit') : null;
  let lit = false;
  let view = 'lamp';
  const viewNames = {lamp:'Full lamp', head:'Shade', hinge:'Hinge', mount:'Mount'};
  const views = Object.keys(viewNames);
  const bagDialog = one('#bag');
  const viewer = one('#viewer');

  function query(choice, editId = editing) {
    const q = new URLSearchParams();
    if (idFor(choice) !== idFor(initial) || editId || linkBag) {
      for (const key of keys) q.set(key,choice[key]);
    }
    if (editId) q.set('edit',editId);
    if (linkBag) q.set('bag',pack());
    return q.size ? '?' + q.toString() : '';
  }
  function updateLinks() {
    for (const link of all('a[href]')) {
      const href = link.getAttribute('href');
      if (href.startsWith('#') || link.hasAttribute('data-edit')) continue;
      const [path, fragment] = href.split('#');
      const file = path.split('?')[0];
      let choice = selected;
      if (Object.hasOwn(mounts,link.dataset.chooseMount)) {
        choice = {...selected,mount:link.dataset.chooseMount};
      }
      const cancel = link.hasAttribute('data-cancel-edit');
      link.setAttribute('href',file + query(cancel ? fromId(editing) || choice : choice, cancel ? null : editing) + (fragment ? '#'+fragment : ''));
    }
  }
  function save(changed=false) {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify({choice:idFor(selected), bag:pack()}));
    } catch { linkBag=true; }
    if (changed || (editing && !bag.has(editing))) {
      try {
        const url = new URL(location.href);
        url.search = query(selected);
        history.replaceState(history.state,'',url.href);
      } catch { /* Some browsers prohibit changing a file URL's query. */ }
    }
    updateLinks();
  }

  // Load before replacing. A slower, earlier request must never win a reversal.
  const requests = new WeakMap();
  let messageTimer, failedPhoto;
  function clearImageFailure(img) {
    if (failedPhoto !== img) return;
    clearTimeout(messageTimer);
    const notice = one('[data-photo-message]');
    notice.classList.remove('photo-error');
    notice.textContent = '';
    failedPhoto = null;
  }
  function reportImageFailure(img) {
    const notice = one('[data-photo-message]');
    failedPhoto = img;
    notice.textContent = 'The new preview could not load. The previous view is still shown.';
    notice.classList.add('photo-error');
    clearTimeout(messageTimer);
    messageTimer = setTimeout(() => clearImageFailure(img), 5500);
  }
  function photoFor(kind, item) {
    const {finish,mount} = item;
    switch (kind) {
      case 'hero':
        return {
          file: `${lit?'lit':'hero'}-${finish}`, mobile: `${lit?'evening':'mobile'}-${finish}`,
          alt: `${finishes[finish]} Contour desk lamp with a 35 cm arm and desk base ${lit?'lighting an A5 notebook':'beside an A5 notebook'} and pencil.`
        };
      case 'mount': return photoFor(mount,item);
      case 'base': return {file: `mount-${finish}-short-base`, alt:`The round ${finishes[finish].toLowerCase()} base sits on the desk.`};
      case 'clamp': return {file:`mount-${finish}-short-clamp`, alt:`The ${finishes[finish].toLowerCase()} clamp grips a flat desk edge with a screw below.`};
      case 'hinge': return {file:`hinge-${finish}`,alt:`Hinge on the ${finishes[finish].toLowerCase()} arm with a loop of cable around it.`};
      case 'head': return {file:`head-${finish}`,alt:`The frosted lens and the switch on the ${finishes[finish].toLowerCase()} shade.`};
      case 'room': return {file:`room-${finish}`,alt:`${finishes[finish]} Contour lamp on a wooden writing desk.`};
      case 'gallery': return photoFor(view,item);
      default: return {file:full(item),alt:makeAlt(item)};
    }
  }
  function fadeFrom(img) {
    if (!img.naturalWidth || !img.complete || reduced.matches || img.closest('.thumbnail')) return;
    const parent = img.closest('picture')?.parentElement || img.parentElement;
    const {top,bottom} = img.getBoundingClientRect();
    if (bottom <= 0 || top >= innerHeight) return;
    const previous = img.cloneNode(false);
    previous.src = img.currentSrc;
    previous.removeAttribute('data-photo');
    previous.removeAttribute('fetchpriority');
    previous.alt = '';
    previous.setAttribute('aria-hidden','true');
    previous.classList.add('image-wash');
    one('.image-wash',parent)?.remove();
    parent.append(previous);
    previous.addEventListener('animationend',() => previous.remove(),{once:true});
    setTimeout(() => previous.remove(),450);
  }
  function setLight(on) {
    html.dataset.lit = String(on);
    one('[data-light-switch]')?.setAttribute('aria-checked',String(on));
    write('[data-light-state]',on?'on':'off');
  }
  async function showImage(img) {
    const kind = img.dataset.photo;
    const {file,mobile,alt} = photoFor(kind,selected);
    const src = root + file + '.webp';
    const small = mobile && root + mobile + '.webp';
    const desired = media.matches && small ? small : src;
    const source = img.closest('picture')?.querySelector('source');
    const active = requests.get(img);
    if (active?.desired === desired) return;
    const request = {desired};
    requests.set(img,request);
    const thumbnail = img.closest('.thumbnail');
    const update = () => {
      clearImageFailure(img);
      if (source) source.srcset = small;
      img.setAttribute('src',src);
      img.alt = thumbnail ? '' : alt;
      if (kind==='hero') setLight(lit);
    };
    if (img.getAttribute('src') === src && (!source || source.getAttribute('srcset')===small)) {
      clearImageFailure(img);
      if (kind === 'hero') setLight(lit);
      return;
    }
    if (img.loading === 'lazy' && !img.currentSrc && !img.naturalWidth) {
      update();
      return;
    }
    const next = new Image();
    next.src = desired;
    try {
      await next.decode();
      if (requests.get(img) !== request || !img.isConnected) return;
      // Swap lighting and text together. A crossfade between day and night
      // passes through a frame where the lettering and desk have the same tone.
      if (kind === 'hero' && (html.dataset.lit === 'true') !== lit) {
        one('.studio-view .image-wash')?.remove();
      } else {
        fadeFrom(img);
      }
      update();
    } catch {
      if (requests.get(img) !== request) return;
      requests.delete(img);
      if (kind==='hero') {
        lit = html.dataset.lit==='true';
        setLight(lit);
      }
      if (!thumbnail) reportImageFailure(img);
    }
  }
  function photos() {
    for (const img of all('img[data-photo]')) showImage(img);
  }

  function showChoices(changed=false) {
    html.dataset.finishId = selected.finish;
    html.dataset.arm = selected.arm;
    html.dataset.mount = selected.mount;
    for (const input of all('[data-option]')) input.checked=selected[input.dataset.option] === input.value;
    write('[data-finish]',finishes[selected.finish]);
    write('[data-arm-measure]',arms[selected.arm].cm + ' cm');
    write('[data-arm-note]',selected.arm==='long' ? 'The 50 cm arm adds $30.' : 'The 35 cm arm is included.');
    write('[data-summary]',summary(selected));
    write('[data-total]',money(price(selected))+' USD');
    write('[data-add-label]',editing?'Update bag':'Add to bag');
    write('#config-title',editing?'Edit your lamp':'Configure your lamp');
    const cancel = one('[data-cancel-edit]');
    if (cancel) cancel.hidden = !editing;
    save(changed);
    photos();
  }
  for (const input of all('[data-option]')) {
    input.addEventListener('change', () => {
      const key = input.dataset.option;
      if (!input.checked || !Object.hasOwn(fields[key],input.value)) return;
      selected = {...selected,[key]:input.value};
      if (page==='configure' && (key==='arm' || (key==='mount' && view!=='mount'))) setView('lamp');
      showChoices(true);
    });
  }
  one('[data-light-switch]')?.addEventListener('click',() => {
    lit=!lit;
    one('[data-light-switch]').setAttribute('aria-checked',String(lit));
    write('[data-light-state]',lit?'on':'off');
    showImage(one('[data-photo="hero"]'));
  });
  media.addEventListener('change',photos);


  // Dialogs and gallery. Native dialogs handle focus containment and Escape.
  const openers = new WeakMap();
  function openDialog(dialog, trigger) {
    if (dialog.open) return;
    openers.set(dialog,trigger || document.activeElement);
    if (dialog===bagDialog) {
      drawBag();
      one('.bag-main').scrollTop=0;
    }
    if (dialog===viewer) {
      const img=one('.photo-stage [data-photo]').cloneNode(false);
      one('.viewer-image',viewer).replaceChildren(img);
      showImage(img);
    }
    dialog.showModal();
  }
  for (const button of all('[data-open]')) button.addEventListener('click',() => {
    openDialog(document.getElementById(button.dataset.open),button);
  });
  for (const dialog of all('dialog')) {
    dialog.addEventListener('click',event => {
      if (event.target.closest('[data-close]')) dialog.close();
      if (event.target!==dialog) return;
      const rect=dialog.getBoundingClientRect();
      if (event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom) dialog.close();
    });
    dialog.addEventListener('close',() => {
      if (dialog===viewer) {
        magnify(false);
        one('.viewer-image',dialog).replaceChildren();
      }
      const opener = openers.get(dialog);
      if (opener?.isConnected) opener.focus({preventScroll:true});
    });
  }
  one('#menu nav').addEventListener('click',event => {
    if (event.target.closest('a')) one('#menu').close();
  });
  matchMedia('(min-width: 761px) and (min-width: 36.01em)').addEventListener('change',e => {
    if (e.matches && one('#menu').open) one('#menu').close();
  });

  // Keep the inspected point in view. Native scrolling handles touch and
  // keyboard panning. Swap back to a full view before changing angles.
  function magnify(zoom, point) {
    const frame=one('.viewer-image',viewer);
    const photo=one('[data-photo]',frame);
    const bounds=photo?.getBoundingClientRect();
    const box=frame.getBoundingClientRect();
    const button=one('.zoom',viewer);
    viewer.classList.toggle('zoomed',zoom);
    const verb=zoom?'Zoom out':'Zoom in';
    button.setAttribute('aria-label',verb);
    write('span',verb,button);
    if (!zoom || !bounds?.width) {
      frame.scrollTo(0,0);
      return;
    }
    const x=point?(point.clientX-bounds.left)/bounds.width:.5;
    const y=point?(point.clientY-bounds.top)/bounds.height:.5;
    const width=photo.offsetWidth, height=photo.offsetHeight;
    frame.scrollTo({left:x*width-box.width/2,top:y*height-box.height/2,behavior:'instant'});
  }
  if (viewer) {
    const frame=one('.viewer-image',viewer);
    let drag=null, moved=false;
    one('.zoom',viewer).addEventListener('click',()=>magnify(!viewer.classList.contains('zoomed')));
    frame.addEventListener('pointerdown',event=>{
      moved=false;
      if (event.pointerType!=='mouse' || !viewer.classList.contains('zoomed')) return;
      frame.setPointerCapture(event.pointerId);
      drag={clientX:event.clientX,clientY:event.clientY,x:frame.scrollLeft,y:frame.scrollTop};
    });
    frame.addEventListener('pointermove',event=>{
      if (!drag) return;
      const dx=drag.clientX-event.clientX, dy=drag.clientY-event.clientY;
      if (Math.abs(dx)+Math.abs(dy)>3) moved=true;
      frame.scrollTo(drag.x+dx,drag.y+dy);
    });
    frame.addEventListener('lostpointercapture',()=>{drag=null});
    frame.addEventListener('click',event=>{
      if (moved || (!event.target.matches('img') && !viewer.classList.contains('zoomed'))) return;
      magnify(!viewer.classList.contains('zoomed'),event);
    });
    frame.addEventListener('keydown',event=>{
      if (event.key==='Enter' || event.key===' ') {
        event.preventDefault();
        magnify(!viewer.classList.contains('zoomed'));
      }
    });
  }
  function setView(id) {
    if (!views.includes(id)) return;
    if (viewer?.classList.contains('zoomed')) magnify(false);
    view=id;
    for (const button of all('[data-view]')) button.setAttribute('aria-pressed',String(id===button.dataset.view));
    write('[data-view-name]',viewNames[id]);
    write('[data-gallery-status]',`${viewNames[id]}, view ${views.indexOf(id)+1} of ${views.length}`);
    for (const img of all('[data-photo="gallery"]')) showImage(img);
  }
  function shiftView(delta) {
    setView(views[(views.indexOf(view)+delta+views.length)%views.length]);
  }
  for (const button of all('[data-shift]')) button.addEventListener('click',() => shiftView(Number(button.dataset.shift)));
  for (const button of all('[data-view]')) button.addEventListener('click',() => setView(button.dataset.view));
  for (const scope of all('.gallery, #viewer')) {
    scope.addEventListener('keydown',event => {
      if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
      if (scope===viewer && viewer.classList.contains('zoomed') && event.target.matches('.viewer-image')) return;
      event.preventDefault();
      shiftView(event.key==='ArrowLeft'?-1:1);
      if (event.target.hasAttribute('data-view')) one(`[data-view="${view}"]`).focus({preventScroll:true});
    });
  }
  for (const area of all('[data-swipe]')) {
    let start;
    area.addEventListener('touchstart',event => {
      start = event.touches.length === 1 ? event.touches[0] : null;
    },{passive:true});
    area.addEventListener('touchend',event => {
      if (!start || event.touches.length || viewer.classList.contains('zoomed')) return;
      const dx = event.changedTouches[0].clientX - start.clientX;
      const dy = event.changedTouches[0].clientY - start.clientY;
      start=null;
      if (Math.abs(dx) > 45 && Math.abs(dx)>Math.abs(dy)*1.5) {
        if (event.cancelable) event.preventDefault();
        shiftView(dx<0?1:-1);
      }
    },{passive:false});
    area.addEventListener('touchcancel',()=>{start=null;},{passive:true});
  }

  function drawBag() {
    const list = one('.bag-lines');
    const fragment = document.createDocumentFragment();
    let count=0, total=0;
    for (const [id,quantity] of bag) {
      const item = fromId(id);
      const row=one('#bag-line').content.firstElementChild.cloneNode(true);
      row.dataset.line=id;
      one('img',row).src=root+full(item)+'.webp';
      write('[data-line-options]',summary(item),row);
      write('[data-line-price]',money(price(item)*quantity),row);
      write('[data-quantity]',quantity,row);
      one('[data-edit]',row).setAttribute('href','configure.html'+query(item,id));
      one('[data-delta="-1"]',row).disabled=quantity===1;
      one('.quantity',row).setAttribute('aria-label','Quantity for '+summary(item));
      one('.quantity',row).setAttribute('role','group');
      fragment.append(row);
      count+=quantity;
      total+=price(item)*quantity;
    }
    list.replaceChildren(fragment);
    write('[data-count]',count);
    write('[data-bag-total]',money(total)+' USD');
    one('[data-empty]').hidden=bag.size!==0;
    list.hidden=bag.size===0;
  }
  function setQuantity(row,next,control) {
    const id=row.dataset.line;
    const index=all('.bag-item').indexOf(row);
    if (next > 0) bag.set(id,next);
    else {
      bag.delete(id);
      if (editing===id) editing=null;
    }
    showChoices(true);
    drawBag();
    let focus=next ? one(`[data-line="${id}"] ${control}`) : null;
    if (focus?.disabled) focus=one(`[data-line="${id}"] [data-delta="1"]`);
    const lines = all('.bag-item');
    if (!focus && lines.length) focus=one('[data-remove]',lines[Math.min(index,lines.length-1)]);
    (focus || one('[data-empty] a')).focus({preventScroll:true});
    write('[data-bag-status]',next ? 'Quantity '+next+'.' : 'Lamp removed.');
  }
  one('.bag-lines').addEventListener('click',event => {
    const button=event.target.closest('button');
    if (!button) return;
    const row=button.closest('[data-line]');
    if (button.hasAttribute('data-remove')) setQuantity(row,0);
    if (button.dataset.delta) {
      const next=bag.get(row.dataset.line)+Number(button.dataset.delta);
      if (next>0) setQuantity(row,next,`[data-delta="${button.dataset.delta}"]`);
    }
  });
  one('[data-add]')?.addEventListener('click',event => {
    const id=idFor(selected);
    const updating=!!editing;
    const quantity=bag.get(editing)||1;
    if (editing) bag.delete(editing);
    bag.set(id,(bag.get(id)||0)+quantity);
    editing=null;
    showChoices(true);
    openDialog(bagDialog,event.currentTarget);
    write('[data-bag-status]',updating?'Bag updated.':'Lamp added to your bag.');
  });
  one('[data-cancel-edit]')?.addEventListener('click',event => {
    event.preventDefault();
    if (!editing) return;
    selected=fromId(editing);
    editing=null;
    setView('lamp');
    showChoices(true);
    openDialog(bagDialog,one('[data-add]'));
  });


  // Thickness and unobstructed depth are evaluated in mm. Preserve exact
  // measurements when changing units, even if the displayed value is rounded.
  if (page==='guide') {
    const { minThickness, maxThickness, depth }=product.fit;
    const inputs=[one('#thickness'),one('#clearance')];
    const exact=new Map();
    let unit='mm';
    const answer=one('.fit-answer');
    function value(input) {
      if (exact.has(input)) return exact.get(input);
      const raw=input.value.trim().replace(',','.');
      if (!/^(?:\d+\.?\d*|\.\d+)$/.test(raw)) return NaN;
      return Number(raw)*(unit==='in'?25.4:1);
    }
    function invalidate(input,message) {
      const error=one('#'+input.id+'-error');
      error.hidden=!message;
      error.textContent=message;
      input.setAttribute('aria-invalid',String(!!message));
    }
    function check() {
      const [thickness,clearance]=inputs.map(value);
      invalidate(inputs[0],Number.isFinite(thickness) && thickness>0 ? '' : 'Enter a thickness greater than zero.');
      invalidate(inputs[1],Number.isFinite(clearance) && clearance>=0 ? '' : 'Enter the clear depth. Use 0 if there is no space.');
      const issue=inputs.find(input=>input.getAttribute('aria-invalid')==='true');
      if (issue) {
        answer.hidden=true;
        issue.focus();
        return;
      }
      const reasons=[];
      if (thickness<minThickness) reasons.push('The desk edge is thinner than 15 mm.');
      if (thickness>maxThickness) reasons.push('The desk edge is thicker than 50 mm.');
      if (clearance<depth) reasons.push('The clamp needs 60 mm of clear depth underneath.');
      const fits=reasons.length===0;
      write('[data-verdict]',fits?'The clamp fits these measurements.':'The clamp won’t fit here.');
      write('[data-reason]',fits?'Choose a flat edge so both pads sit flush.':reasons.join(' ')+' Try the base if you have an 18 cm circle free.');
      const use=one('[data-fit-result]');
      use.dataset.chooseMount=fits?'clamp':'base';
      use.textContent=fits?'Use the desk clamp':'Use the desk base';
      updateLinks();
      answer.hidden=false;
      if (answer.getBoundingClientRect().bottom > innerHeight-8) {
        answer.scrollIntoView({block:'nearest',behavior:reduced.matches?'instant':'smooth'});
      }
    }
    for (const input of inputs) {
      input.addEventListener('input',() => {
        exact.delete(input);
        invalidate(input,'');
        answer.hidden=true;
      });
      input.addEventListener('keydown',e => {
        if (e.key==='Enter') {
          e.preventDefault();
          if (input===inputs[0] && !inputs[1].value) inputs[1].focus();
          else check();
        }
      });
    }
    for (const radio of all('[name="unit"]')) radio.addEventListener('change',() => {
      if (!radio.checked || radio.value===unit) return;
      for (const input of inputs) {
        const n=value(input);
        if (Number.isFinite(n)) {
          exact.set(input,n);
          input.value=String(Number((radio.value==='in'?n/25.4:n).toFixed(4)));
        }
      }
      unit=radio.value;
      write('[data-unit]',unit);
    });
    one('[data-check]').addEventListener('click',check);
  }

  showChoices();
  drawBag();
  // Refresh a page restored from the back-forward cache without moving focus or scrolling.
  window.addEventListener('pageshow',event => {
    if (!event.persisted) return;
    const current=restore();
    if (current.bag!=null) bag=unpack(current.bag);
    if (fromId(current.choice)) selected=fromId(current.choice);
    if (!bag.has(editing)) editing=null;
    for (const dialog of all('dialog[open]')) dialog.close();
    drawBag();
    showChoices(true);
  });
})();

