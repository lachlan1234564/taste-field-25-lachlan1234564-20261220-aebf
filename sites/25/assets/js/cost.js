/* Prices are integer thousandths of a dollar. Display the third digit
   when needed so a single paid conversion always reads $0.002. */
(() => {
  'use strict';
  const { $, $$, setVolume } = RillUI;
  const form=$('[data-calculator]');
  if(!form)return;
  const input=$('#monthly-count'), slider=$('#page-range'), error=$('#count-error');
  const down=$('.subtract',form), up=$('.add',form);
  const total=$('#total-cost'), explanation=$('#subtotal');
  const presets=$$('[data-volume]');
  const number=n=>n.toLocaleString('en-US');
  const limit=999999999999999n;
  const dollars=mills=>{
    const fraction=(mills%1000n).toString().padStart(3,'0').replace(/0$/,'');
    return '$'+number(mills/1000n)+'.'+fraction;
  };
  function parse(value) {
    const text = value.trim();
    if (!text) return 'Enter the number of successful pages in a month.';
    if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(text)) return 'Enter zero or a positive whole number, such as 1,500.';
    const digits=text.replaceAll(',','').replace(/^0+(?=\d)/,'');
    if (digits.length>15) return 'Use up to 15 digits for this estimate.';
    return BigInt(digits);
  }
  function show(n, options={}) {
    const valid=typeof n==='bigint';
    form.toggleAttribute('data-invalid',!valid);
    error.hidden=valid;
    error.textContent=valid?'':n;
    input.setAttribute('aria-invalid',String(!valid));
    down.disabled=!valid||n===0n;
    up.disabled=!valid||n>=limit;
    for (const item of presets){
      if(item.hasAttribute('aria-pressed')) item.setAttribute('aria-pressed', String(valid&&item.dataset.volume===n.toString()));
    }
    if(!valid){
      total.textContent='—';
      for (const field of $$('dd',form))field.textContent='—';
      explanation.textContent='Enter a valid page count to see the estimate.';
      return;
    }
    const free=n<500n?n:500n, paid=n-free, cost=dollars(paid*2n);
    if(!options.typed) input.value=number(n);
    input.style.setProperty('--digits',input.value.length);
    if(slider){
      // Grow the range for typed volumes and presets. Keep the scale fixed
      // throughout a drag so the thumb follows the pointer predictably.
      if(!options.drag){
        const newMax = n<=20000n ? 20000 : Math.min(Number(limit),Math.ceil(Number(n)/10000)*10000);
        slider.max=String(newMax);
        $('#max-label').textContent=number(newMax);
      }
      slider.value=String(n);
      slider.setAttribute('aria-valuetext',number(n)+(n===1n?' successful page':' successful pages')+' per month');
      slider.style.setProperty('--progress',(Number(n)/Number(slider.max)*100)+'%');
    }
    $('#total-credits').textContent=number(n);
    $('#free-pages').textContent=number(free);
    $('#paid-pages').textContent=number(paid);
    total.textContent=cost;
    total.dataset.length=cost.length>14?'long':cost.length>9?'medium':'short';
    explanation.textContent=paid===0n ? number(500n-free)+' free '+(free===499n?'page':'pages')+' left this month'
      : number(paid)+' × $0.002 = '+cost;
    if(!options.initial) setVolume(n.toString());
  }
  function bump(delta) {
    const n=parse(input.value);
    if(typeof n!=='bigint')return;
    const next=n+delta;
    show(next<0n?0n:next>limit?limit:next);
  }
  down.addEventListener('click',()=>bump(-1n));
  up.addEventListener('click',()=>bump(1n));
  input.addEventListener('focus',()=>input.select());
  input.addEventListener('input',()=>show(parse(input.value),{typed:true}));
  input.addEventListener('blur',()=>show(parse(input.value)));
  input.addEventListener('keydown',e=>{
    if(e.key==='Enter'){e.preventDefault(); input.blur()}
    else if(e.key==='Escape'){e.preventDefault();show(BigInt(RillUI.volume));input.select()}
    else if(e.key==='ArrowUp'||e.key==='ArrowDown'){
      e.preventDefault(); bump(e.key==='ArrowUp'?1n:-1n);
    }
  });
  slider?.addEventListener('input',()=>show(BigInt(slider.value),{drag:true}));
  for (const item of presets) item.addEventListener('click',()=>{
    show(BigInt(item.dataset.volume));
    if(!form.contains(item)){
      form.scrollIntoView({block:'center'});
      input.focus({preventScroll:true});
    }
  });
  show(BigInt(RillUI.volume),{initial:true});
})();
