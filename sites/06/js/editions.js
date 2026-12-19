(() => {
  'use strict';
  const {bag,editions,cost,imageSwap,setEdition,selected,route,save,stepper}=window.Drift;
  const one=selector=>document.querySelector(selector);
  const params=new URLSearchParams(location.search);
  const adding=one('#add-book');
  const image=one('.edition-image');
  const imageError=one('#image-error');
  const quantityError=one('#quantity-error');
  const showPhoto=imageSwap(image,imageError);
  const inputs=document.querySelectorAll('[name=binding]');
  const edit=params.get('edit');
  let editing=Object.hasOwn(editions,edit) && bag[edit]>0;
  let pick=editing?edit:selected();
  let leaving=false;
  const copies=stepper(one('.stepper'),editing?bag[edit]:1,quantityError,refresh);
  function refresh(){
    const n=copies.value();
    const binding=editions[pick];
    const addTo=editing && pick===edit?0:bag[pick];
    const tooMany=n && (addTo+n>99);
    if (n) quantityError.textContent=tooMany?'You already have '+addTo+' in your bag. Choose up to '+(99-addTo)+' more.':'';
    if (addTo===99 && n) quantityError.textContent='Your bag has 99 copies of this edition. Remove a copy to add another.';
    adding.disabled=!n || !!tooMany || leaving;
    one('#format-label').textContent=editing?'Change edition':'Choose an edition';
    one('#add-label').textContent=editing?'Update bag':'Add to bag';
    one('#add-total').textContent=n?cost(binding.price*n):'';
    one('.cancel-edit').hidden=!editing;
    one('#choice-summary').textContent=n?n+' × '+binding.name+', '+cost(binding.price*n)+' USD.':'';
  }
  function select(key){
    pick=key;
    inputs.forEach(input=>{input.checked=input.value===key;});
    setEdition(pick);
    refresh();
    const binding=editions[pick];
    const isHard=pick==='hardback';
    const suffix=window.innerWidth*devicePixelRatio<=840?'-sm':'';
    const alt=isHard?'The signed hardback of Low Sun with its cobalt cloth spine and vermilion page marker.':
      'The paperback of Low Sun with a flexible cream cover and scored spine.';
    showPhoto(binding.image+suffix+'.webp',alt,{direction:isHard?1:-1});
  }
  inputs.forEach(input=>input.addEventListener('change',()=>{if(input.checked)select(input.value);}));
  if(pick!=='paperback')select(pick);
  else {inputs[0].checked=true;refresh();}
  adding.addEventListener('click',()=>{
    const n=copies.value();
    if(adding.disabled || !n || leaving) return;
    leaving=true;
    adding.disabled=true;
    if (editing) bag[edit]=0;
    bag[pick]+=n;
    save();
    location.href=route('order.html');
  });
  addEventListener('pageshow',e=>{
    if (!e.persisted) return;
    leaving=false;
    editing=Object.hasOwn(editions,edit) && bag[edit]>0;
    if (editing) copies.input.value=bag[edit];
    copies.input.dispatchEvent(new Event('input'));
    select(editing?edit:pick);
  });
})();
