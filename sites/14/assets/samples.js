(() => {
  const {samples, studies,visit}=Silt;
  const params=new URLSearchParams(location.search);
  const find=id=>samples.find(item=>item.id===id);
  const here=id=>studies.find(study=>study.id===id);
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  function showDish(dish,sample,animate) {
    const changed=dish.dataset.dish!==sample.id;
    dish.dataset.dish=sample.id;
    dish.setAttribute('aria-label',sample.alt);
    if(!changed || !animate || reduce.matches || !dish.animate) return;
    dish.getAnimations().forEach(a=>a.cancel());
    dish.animate([
      {transform:'translateY(.45rem) rotate(-4deg) scale(.955)',opacity:.48},
      {transform:'translateY(0) rotate(0) scale(1)',opacity:1}
    ],{duration:385,easing:'cubic-bezier(.2,.74,.24,1)'});
  }

  if(document.body.dataset.page==='specimen') {
    const choices=[...document.querySelectorAll('.sample-choice')];
    function pick(item,animate=true) {
      choices.forEach(a=>{
        a.setAttribute('aria-pressed',a.dataset.select===item.id);
      });
      showDish(document.querySelector('#sample-view .dish'),item,animate);
      document.title=item.name+' · Specimens · Silt';
      document.querySelectorAll('[data-field]').forEach(el=>{
        const key=el.dataset.field;
        el.textContent=item[key]+(key==='size'?' mm':'');
      });
      document.querySelectorAll('[data-related]').forEach(el=>el.hidden=el.dataset.related!==item.study);
      visit.address('specimen.html?sample='+item.id);
      visit.update({sample:item.id},{sample:item.id});
    }
    choices.forEach((a,i)=>{
      a.addEventListener('click',()=>{
        pick(find(a.dataset.select));
      });
      a.addEventListener('keydown',e=>{
        const index={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:choices.length-1}[e.key];
        if(index==null || e.altKey || e.metaKey || e.ctrlKey) return;
        e.preventDefault();
        const next=choices[(index+choices.length)%choices.length];
        next.focus({preventScroll:true});
        pick(find(next.dataset.select));
      });
    });
    pick(find(params.get('sample'))||find(visit.prefs.sample)||samples[0],false);
    return;
  }

  const selectors=[document.querySelector('#choose-left'),document.querySelector('#choose-right')];
  const num=new Intl.NumberFormat('en',{maximumFractionDigits:1});
  const statement=document.querySelector('#difference');
  function result(a,b) {
    const [big,small]=a.size>b.size?[a,b]:[b,a];
    const r=big.size/small.size;
    const amount=Math.round(r*10)/10;
    const multiple=document.createElement('strong');
    multiple.textContent=(Math.abs(r-amount)>.00001?'about ':'')+num.format(amount)+' times';
    statement.replaceChildren('The median grain in '+big.name.toLowerCase()+' is ',multiple,' as wide as one in '+small.name.toLowerCase()+'.');
  }
  function display(id,side,animate) {
    const item=find(id);
    const art=document.querySelector('[data-image="'+side+'"]');
    art.href='specimen.html?sample='+id;
    art.setAttribute('aria-label','Open '+item.name+' specimen, '+item.code);
    art.lastElementChild.firstChild.nodeValue=item.code+' ';
    showDish(art.querySelector('.dish'),item,animate);
    for(const field of ['name','size','place','texture','shade']) {
      const el=document.querySelector('[data-value="'+side+'-'+field+'"]');
      el.textContent=item[field]+(field==='size'?' mm':'');
    }
    const work=document.querySelector('[data-study-link="'+side+'"]');
    work.textContent=here(item.study).name;
    work.href=item.study+'.html';
  }
  let pair=[];
  function select(left,right,animate=true) {
    if(left===right) return;
    pair=[left,right];
    selectors.forEach((select,i)=>{
      select.value=pair[i];
      select.querySelectorAll('option').forEach(option=>option.disabled=option.value===pair[1-i]);
      display(pair[i],select.name,animate);
    });
    result(find(left),find(right));
    visit.address('compare.html?left='+left+'&right='+right);
    visit.update({pair},{pair});
  }
  const left=find(params.get('left'))||find(visit.prefs.pair?.[0])||samples[0];
  let right=find(params.get('right'))||find(visit.prefs.pair?.[1])||samples[1];
  if(left.id===right.id) right=samples.find(s=>s.id!==left.id && s.study===left.study);
  select(left.id,right.id,false);
  selectors.forEach(el=>el.addEventListener('change',()=>select(selectors[0].value,selectors[1].value)));
  document.querySelector('#swap').addEventListener('click',()=>select(pair[1],pair[0]));
  window.addEventListener('pageshow',event=>{if(event.persisted) select(...pair,false)});
})();
