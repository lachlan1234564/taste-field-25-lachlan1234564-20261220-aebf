'use strict';
(function drawer(){
  if(!('IntersectionObserver' in window&&'ResizeObserver' in window&&'AbortController' in window&&
    CSS.supports('height:1svh')&&CSS.supports('transform-style:preserve-3d')&&
    CSS.supports('color:color-mix(in srgb, red, blue)')))return;
  const q=(root,sel)=>[...root.querySelectorAll(sel)];
  for(const root of document.querySelectorAll('[data-taste-chapter=drawer]')){
    if(root.hasAttribute('data-tc-mounted'))continue;
    const parts=[...root.children];
    if(parts.length<2||parts.length>3||parts.some(s=>s.tagName!=='SECTION'||s.children.length!==2))continue;
    const words=parts.map(s=>s.querySelector(':scope > .tc-copy'));
    const art=parts.map(s=>s.querySelector(':scope > .tc-art'));
    if(words.some(w=>!w)||art.some(a=>!a||a.children.length!==1||
        a.querySelector('a,button,input,select,iframe,canvas,textarea,video,audio,summary,[tabindex],[contenteditable]')))continue;
    if(!art[0].firstElementChild.matches('ol')||
       art.slice(1).some(a=>!a.firstElementChild.matches('article,pre')))continue;
    const arr=q(art[0],':scope > ol > li');
    if(arr.length<3||arr.length>32||arr.some(a=>a.children.length))continue;
    const reduce=matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), print, (max-height: 530px)');
    const narrow=matchMedia('(max-width: 800px)');
    const actions=new AbortController(),opts={passive:true,signal:actions.signal};
    const set=(el,key,v)=>{
      const s=String(v);
      if(el.style.getPropertyValue('--td-'+key)!==s)el.style.setProperty('--td-'+key,s);
    };
    const unset=(el,key)=>el.style.removeProperty('--td-'+key);
    const limits=(n,lo=0,hi=1)=>Math.min(hi,Math.max(lo,n));
    const ease=x=>{x=limits(x);return x*x*(3-2*x)};
    let active=0,frame=0,near=false,live=false,ended=false,levels=[],failed=false;
    const draw=()=>{if(!frame&&!ended&&!failed&&near)frame=requestAnimationFrame(render)};
    function off(){
      if(!live)return;
      live=false;
      desk.remove();
      root.removeAttribute('data-td-run');
      root.style.removeProperty('--shift-offset');
      for(const k of ['x','offset','unit','stage','cover','w','h','n'])unset(root,k);
      for(const w of words){unset(w,'row');unset(w,'clip')}
      for(const a of art.slice(1)){
        a.removeAttribute('data-td-focus');
        for(const k of ['move','index','appear'])unset(a,k);
      }
    }
    function make(parent,cls,tag='div'){
      const d=document.createElement(tag);
      d.className=cls?'td-'+cls:'';
      parent.append(d);
      return d;
    }
    const desk=document.createElement('div');
    desk.className='td-desk';
    desk.setAttribute('aria-hidden','true');
    const space=make(desk,'space');
    const rig=make(space,'rig');
    const rest=make(rig,'tray');
    make(rest,'dust');
    make(rest,'shadow');
    const tray=make(rest,'tray');
    for(const k of ['tail','right','floor','left','cap','front']){
      const wall=make(tray,k);
      if(!['cap','floor'].includes(k))wall.classList.add('td-wall');
      if(k==='front'){
        make(make(wall,'metal'),'','b');
      }
    }
    const sheets=make(rig,'sheets');
    const cards=arr.map((_,i)=>{
      const paper=make(sheets,'card');
      make(paper,'tab','span');
      make(paper,'cover','span');
      paper.style.setProperty('--td-tab',(i%3)*120+12+'px');
      return paper;
    });
    function select(){
      if(arr.length!==art[0].firstElementChild?.children.length||
        arr.some((el,i)=>el!==art[0].firstElementChild.children[i]||el.children.length)||
        arr.filter(a=>a.hasAttribute('data-current')).length!==1)return false;
      const title=art[0].dataset.title?.trim();
      const names=arr.map(item=>item.textContent.trim());
      if(!title||title.length>18||names.some(s=>!s||s.length>42)||
         art.slice(1).some(a=>!a.textContent.trim()||a.children.length!==1||
           !a.firstElementChild.matches('article, pre')||
           a.querySelector(':not(article,pre,p,code,mark,strong,b,em,i,span,br,h3)')||
           a.querySelector('[tabindex],[contenteditable]')))return false;
      active=arr.findIndex(el=>el.hasAttribute('data-current'));
      const label=tray.querySelector('.td-metal b');
      label.textContent=title;
      label.style.fontSize=Math.min(35,230/title.length)+'px';
      for(const [i,c] of cards.entries()){
        const cover=c.lastChild;
        c.toggleAttribute('data-hit',i===active);
        cover.textContent=names[i];
        cover.style.fontSize=Math.min(39,340/Math.min(16,names[i].length))+'px';
      }
      return true;
    }
    let dirty=true;
    function render(){
      frame=0;
      if(ended||failed)return;
      if(reduce.matches){off();return}
      if(!near)return;
      if(dirty||!live){
        if(!select()){off();return}
        dirty=false;
      }
      if(!live){
        levels=[];live=true;
        words.forEach((s,i)=>set(s,'row',i+1));
        set(root,'n',parts.length);
        root.setAttribute('data-td-run','');
        root.append(desk);
      }
      const W=desk.clientWidth,H=desk.clientHeight;
      if(W<280||H<202){failed=true;off();return}
      const phone=narrow.matches;
      const rect=desk.getBoundingClientRect();
      const bounds=words.map(w=>w.getBoundingClientRect());
      const inset=parseFloat(getComputedStyle(desk).top)||0;
      const center=(innerHeight+inset+(phone?H:0))/2;
      const vals=bounds.map(r=>r.top+r.height/2-center);
      const t=limits(-vals[0]/(vals[1]-vals[0])),u=art.length===3?limits(-vals[1]/(vals[2]-vals[1])):0;

      const f=ease((t-.1)/.7),g=ease((t-.095)/.165),j=ease((u-.278)/.444);
      // Draw the same fact under the reply as the referenced excerpt settles.
      const offset=String(1-ease((t-.69)/.3));
      if(root.style.getPropertyValue('--shift-offset')!==offset)root.style.setProperty('--shift-offset',offset);
      const right=ease((t-.355)/.315),back=ease((u-.336)/.328);
      const pos=phone ? .5 : .725-.45*right+.45*back;
      const size=Math.min((phone?W*.97:W*.55)/720,H*.912/660);
      const width=Math.min(W*(phone ? .9 : .429),H*(phone?1.02:.715));
      const height=width*274/364;
      const close=ease((t-.61)/.19);
      const show=ease((t-.672)/.10);
      for(const [k,v] of Object.entries({x:(pos*100)+'%',offset:(pos-.5)*W+'px',w:width+'px',h:height+'px',stage:H+'px',
        cover:1-ease((t-.535)/.14)}))set(root,k,v);

      const arc=Math.sin(Math.PI*j);
      const shift=phone ? 0 : width*.327*arc;
      const rise=phone ? height*.317*arc : height*.034*arc;
      const scale=1-(phone ? .47 : .418)*arc;
      for(let i=1;i<art.length;i++){
        const s=i===1 ? -1 : 1;
        const top=j<.5 ? i===1 : i===2;
        const plate=art[i];
        set(plate,'index',top?2:1);
        const k=scale*(top?1:1-.08*(1-arc))*(364*size/width*(1-close)+close);
        set(plate,'move','translate3d('+s*shift+'px,'+s*rise+'px,0) rotate('+(s*arc*(phone?2.3:4))+'deg) scale('+k+')');
        set(plate,'appear',show*(top?1:ease((arc-.1)/.4)));
        plate.toggleAttribute('data-td-focus',show>.999&&top&&arc<.04);
      }
      set(desk,'unit',size);
      if(phone)words.forEach((w,i)=>set(w,'clip',Math.max(0,rect.bottom-bounds[i].top)+'px'));
      const turn=ease((t-.26)/.435);
      rig.style.transform='translate3d('+((1-turn)*4)+'px,'+(-24*(1-turn))+'px,0) rotateX('+(-25*(1-turn))+'deg) rotateY('+(-29*(1-turn))+'deg)';
      const withdraw='translate3d('+(-65*g)+'px,'+890*g+'px,'+(-450*g)+'px) rotateX('+(-12*g)+'deg)';
      rest.style.transform=withdraw;
      rest.style.display=g>.999?'none':'';
      const n=arr.length;
      const zoom=1+(width/(364*size)-1)*close;
      let moving=false;
      for(const [i,d] of cards.entries()){
        const a=i===active?1:0;
        const level=levels[i]??a;
        const next=a*.14+level*.86;
        const w=levels[i]=Math.abs(next-a)<.001||t>.25?a:next;
        if(w!==a)moving=true;
        const z=161-i*314/(n-1);
        const angle=(5.4-12.4*i/(n-1))*(1-w);
        d.style.display=a&&show<1||g<.999?'':'none';
        const delta=(-4-i%4*2)*(1-w)+w*(-124-50*Math.sin(f*Math.PI)+102*turn);
        d.style.transform=(a?'':withdraw+' ')+'translate3d(0,'+delta+'px,'+(z*(1-turn*w))+'px) rotateX('+angle+'deg) scale('+(1+(zoom-1)*w)+')';
      }
      if(moving)draw();
    }


    const reset=()=>{
      failed=false;dirty=true;
      if(reduce.matches)off();
      else draw();
    };
    const watch=new IntersectionObserver(list=>{
      near=list.at(-1).isIntersecting;
      draw();
    },{rootMargin:'110% 0px'});
    const size=new ResizeObserver(()=>{
      if(!live)return;
      const label=tray.querySelector('.td-metal b');
      const tooTall=label.scrollWidth>label.clientWidth||cards[active].lastChild.scrollHeight>235||art.slice(1).some(p=>{
        const body=p.firstElementChild;
        return !body||body.offsetHeight+12>p.clientHeight||body.scrollWidth>body.clientWidth;
      });
      if(tooTall){failed=true;off()}
      else draw();
    });
    watch.observe(root);
    for(const row of words)size.observe(row);
    for(const p of art.slice(1)){size.observe(p);size.observe(p.firstElementChild)}
    const edit=new MutationObserver(reset);
    for(const p of art)edit.observe(p,{subtree:true,attributes:true,attributeFilter:['data-current','data-title','tabindex','contenteditable'],childList:true,characterData:true});
    document.addEventListener('scroll',draw,{...opts,capture:true});
    window.addEventListener('resize',reset,opts);
    window.addEventListener('beforeprint',off,opts);
    window.addEventListener('afterprint',reset,opts);
    reduce.addEventListener('change',reset,opts);
    root.setAttribute('data-tc-mounted','');
    root.addEventListener('taste:change',reset,opts);
    root.addEventListener('taste:detach',e=>{
      if(e.target!==root)return;
      ended=true;
      actions.abort();watch.disconnect();size.disconnect();edit.disconnect();
      cancelAnimationFrame(frame);off();
      root.removeAttribute('data-tc-mounted');
    },opts);
  }
})();
