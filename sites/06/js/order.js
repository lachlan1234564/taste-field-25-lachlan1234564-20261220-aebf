(() => {
  'use strict';
  const {bag,editions,cost,total,route,count,save,stepper}=window.Drift;
  const $=selector=>document.querySelector(selector);
  const tray=$('.bag-review');
  const empty=$('.empty-state');
  const done=$('.done-state');
  const lines=$('#lines');
  const finish=$('#finish');
  const status=$('#order-status');
  const ids=Object.keys(editions);
  let removal=null;
  let fields={};
  let complete=false;

  function valid() {
    return Object.values(fields).every(control=>control.value()!==null);
  }
  function recalculate() {
    const breakdown=$('#breakdown');
    breakdown.replaceChildren();
    const canFinish=valid();
    for(const id of ids){
      if(!bag[id]) continue;
      const unit=editions[id];
      const subtotal=cost(bag[id]*unit.price);
      const line=lines.querySelector('[data-item="'+id+'"]');
      const amount=fields[id].value()===null?'—':subtotal;
      line.querySelector('.line-price').textContent=amount;
      const label=document.createElement('dt');
      const price=document.createElement('dd');
      label.textContent=unit.name+(fields[id].value()?' × '+bag[id]:'');
      price.textContent=amount;
      breakdown.append(label,price);
    }
    $('#total').textContent=canFinish?cost(total()):'—';
    finish.disabled=!canFinish;
    save();
  }
  function lineFor(id){
    const edition=editions[id];
    const element=$('#line-template').content.firstElementChild.cloneNode(true);
    const find=selector=>element.querySelector(selector);
    element.dataset.item=id;
    const edit=route('editions.html?edit='+id);
    find('.line-image').href=find('.change-link').href=edit;
    find('img').src=edition.image+'-sm.webp';
    find('.line-edition').textContent=edition.name;
    find('.unit-price').textContent=cost(edition.price)+' each';
    find('.change-link').setAttribute('aria-label','Change edition for '+edition.name.toLowerCase());
    const remove=find('.remove');
    remove.setAttribute('aria-label','Remove '+edition.name.toLowerCase());
    remove.addEventListener('click',()=>{
      removal={id,qty:bag[id]};
      bag[id]=0;
      populate();
      status.textContent=edition.name+' removed.';
      document.querySelector(count()?'.bag-review [data-undo]':'.empty-state [data-undo]').focus({preventScroll:true});
    });
    find('input').setAttribute('aria-label',edition.name+' quantity');
    find('[data-change="-1"]').setAttribute('aria-label','Decrease '+edition.name.toLowerCase()+' quantity');
    find('[data-change="1"]').setAttribute('aria-label','Increase '+edition.name.toLowerCase()+' quantity');
    const error=find('.announce-error');
    error.id=id+'-quantity-error';
    find('input').setAttribute('aria-describedby',error.id);
    fields[id]=stepper(find('.stepper'),bag[id],error,n=>{
      if(n) bag[id]=n;
      recalculate();
    });
    return element;
  }
  function populate(){
    done.hidden=!complete;
    tray.hidden=!count() || complete;
    empty.hidden=!!count() || complete;
    lines.replaceChildren();
    fields={};
    for(const id of ids) if (bag[id]) lines.append(lineFor(id));
    document.querySelectorAll('.undo').forEach(el=>{el.hidden=!removal;});
    $('#removed').textContent=removal?editions[removal.id].name+' removed.':'';
    const second=bag.paperback&&!bag.hardback?'hardback':bag.hardback&&!bag.paperback?'paperback':null;
    $('#add-more').href=route('editions.html'+(second?'?edition='+second:''));
    $('#add-more span').textContent=second?'Add the '+editions[second].name.toLowerCase():'View editions';
    recalculate();
  }
  document.querySelectorAll('[data-undo]').forEach(button=>button.addEventListener('click',()=>{
    if(!removal) return;
    const {id,qty}=removal;
    removal=null;
    bag[id]=qty;
    populate();
    fields[id].input.focus({preventScroll:true});
    status.textContent=editions[id].name+' restored.';
  }));
  finish.addEventListener('click',()=>{
    if (!count() || !valid()) return;
    const list=ids.filter(id=>bag[id]).map(id=>bag[id]+' × '+editions[id].name.toLowerCase());
    $('.recap').textContent=list.join(' and ')+' · '+cost(total())+' USD';
    complete=true;
    removal=null;
    for(const id of ids) bag[id]=0;
    populate();
    $('#done-title').focus({preventScroll:true});
    window.scrollTo(0,0);
  });
  addEventListener('pageshow',event=>{
    if (!event.persisted) return;
    removal=null;
    if(count())complete=false;
    populate();
  });
  populate();
})();
