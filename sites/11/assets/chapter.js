// The three parts of the drawer follow the same source record as the playground.
(() => {
  'use strict';
  const ui = window.RillUI;
  const {$,$$,state,motion} = ui;
  const root = $('[data-taste-chapter="drawer"]');
  const select = $('#question');
  const pieces = $$('[data-step]',root);
  const panels = $$('.tc-art',root);
  const index = panels[0];
  const titles = $$('li',index);
  const fallback = $('#fallback');
  const missing = $('#try-missing');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const answers = {
    exports:[
      ['Who can export data?', 'Export access', 'main > p:first-of-type'],
      ['Which format should I use?', 'File formats','ol li:nth-child(2)'],
      ['Why did my link expire?', 'Download links','main > p:nth-of-type(2)']
    ],
    roles:[
      ['Who can change a role?', 'Role changes', 'main > p:nth-of-type(2)'],
      ['What can admins do?', 'Admin access', 'ul li:nth-child(2)'],
      ['Can members export data?', 'Member access', 'ul li:nth-child(3)']
    ]
  };

  // Build the physical index with three real topic cards, one per passage.
  function make(parent,cls,tag = 'div') {
    const node=document.createElement(tag);
    if (cls) node.className = 'td-'+cls;
    parent.append(node);
    return node;
  }
  const desk = make(index,'desk');
  const space = make(desk,'space');
  const rig = make(space,'rig');
  const tray = make(rig,'tray');
  for (const name of ['dust','shadow','tail','right','floor','left','cap','front']) {
    const wall = make(tray,name);
    if (['tail','right','left','front'].includes(name)) wall.classList.add('td-wall');
    if (name === 'front') make(make(wall,'metal'),'','b').textContent = index.dataset.title;
  }
  const sheets = make(rig,'sheets');
  const cards = titles.map((_,i)=>{
    const card = make(sheets,'card');
    make(card,'tab','span');
    make(card,'cover','span');
    card.style.setProperty('--td-tab',(i*120+12)+'px');
    card.style.setProperty('--z',(153-i*147)+'px');
    card.style.setProperty('--angle',(5-i*5)+'deg');
    return card;
  });
  $('ol',index).hidden = true;
  function resize() {
    if (index.hidden) return;
    const unit=Math.min(index.clientWidth/610,index.clientHeight/620);
    space.style.setProperty('--td-unit',unit);
  }
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(index);
  else addEventListener('resize',resize);
  resize();

  function selectQuestion() {
    const current = select.selectedIndex;
    const [question,,selector] = answers[state.page][current];
    $('.customer-question').textContent = '“'+question+'”';
    $('.reply').textContent = $(selector,ui.source).textContent;
    for (const [i,li] of titles.entries()) {
      li.toggleAttribute('data-current',i === current);
      cards[i].toggleAttribute('data-hit',i === current);
      cards[i].lastChild.textContent = li.textContent;
    }
  }
  function stage(name) {
    const current = pieces.findIndex(button=>button.dataset.step === name);
    root.dataset.stage = name;
    for (const [i,button] of pieces.entries()) {
      const open = i === current;
      button.setAttribute('aria-expanded',String(open));
      button.setAttribute('aria-disabled',String(open));
      $('#'+button.getAttribute('aria-controls')).hidden = !open;
      panels[i].hidden = !open;
    }
    resize();
    if (!reduce.matches && panels[current].animate) {
      const from = current === 0 ? 'scale(.93) translateY(6px)' : 'translateY(22px) rotate(-4deg) scale(.9)';
      panels[current].animate([{opacity:.23,transform:from},{opacity:1,transform:'none'}],
        {duration:430,easing:'cubic-bezier(.2,.77,.12,1)'});
    }
    const bounds = root.getBoundingClientRect();
    if (bounds.top < -12 && matchMedia('(max-width:700px)').matches) root.scrollIntoView({block:'start'});
  }
  for (const button of pieces) {
    button.addEventListener('click',()=>{
      if (button.dataset.step !== root.dataset.stage) stage(button.dataset.step);
    });
  }
  $('[data-next]').addEventListener('click',e=>{
    stage(e.currentTarget.dataset.next);
    $('[data-step="reply"]').focus({preventScroll:true});
  });
  function fieldPreview() {
    const hasDescription = ui.article.description !== null;
    const intro = $('main > p:first-of-type',ui.source).textContent;
    $('.fallback-text').textContent = hasDescription ? ui.article.description
      : fallback.checked ? intro : 'No description available.';
    $('.field-raw').textContent = 'description: ' + JSON.stringify(ui.article.description);
    $('.fallback-choice').hidden = hasDescription;
    $('#field-story').textContent = hasDescription
      ? 'The exports page includes a description. Account roles leaves it out. Switch to that page to see what Rill returns.'
      : 'Account roles has no meta description. Your app can show the first paragraph instead. The original JSON stays the same.';
    missing.textContent = hasDescription ? 'Inspect Account roles' : 'Inspect the missing description';
  }
  let page;
  function updateChapter() {
    if (page !== state.page) {
      page = state.page;
      fallback.checked = false;
      select.replaceChildren();
      answers[page].forEach(([question,title],i) => {
        select.add(new Option(question,String(i)));
        titles[i].textContent = title;
      });
      select.selectedIndex = 2;
    }
    selectQuestion();
    fieldPreview();
    $('.output-sheet').toggleAttribute('data-long',state.format === 'markdown');
  }
  missing.addEventListener('click',()=>{
    const previous = root.getBoundingClientRect().top;
    if (state.page !== 'roles' || state.format !== 'json') {
      state.format = 'json';
      ui.choose('roles');
      scrollBy(0,root.getBoundingClientRect().top-previous);
    }
    ui.inspect('description',missing);
  });
  fallback.addEventListener('change',()=>{fieldPreview();motion($('.fallback-text'));});
  select.addEventListener('change',selectQuestion);
  document.addEventListener('rill:change',updateChapter);
  updateChapter();

  // Trace the actual source-to-result route once on entry, or leave a still.
  const route = $('[data-taste-shift="draw"]');
  if ('IntersectionObserver' in window && !reduce.matches) {
    const watch = new IntersectionObserver(entries=>{
      if (!entries.some(entry=>entry.isIntersecting)) return;
      route.toggleAttribute('data-running',true);
      watch.disconnect();
    },{threshold:.42});
    watch.observe(route);
  }
})();
