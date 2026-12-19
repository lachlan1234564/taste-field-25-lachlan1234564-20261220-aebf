import {strict as assert} from 'node:assert';
import {session} from './session.mjs';

await session(async open=>{
  const main=await open({width:1280,height:800});
  const {call,run,tap,key,ready,go,see,text,afterLink,waitFor,shot,settle}=main;
  try {
    await go();
    await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:'dark'},{name:'prefers-reduced-motion',value:'reduce'}]});
    await tap('.layer');await see('.layer','Show stops');
    assert.equal(await run(()=>document.querySelectorAll('.other:not([hidden])').length),0);
    await tap('.layer');
    const pin=await run(()=>document.querySelector('.other:not([hidden])').dataset.delivery);
    await tap('.other[data-delivery="'+pin+'"]');
    await see('#preview-title',pin);
    await run(()=>document.querySelector('#pick-SP-1048').focus());await key('Enter');
    await see('#preview-title','SP-1048');
    assert(await run(()=>document.activeElement.matches('.card-tools [data-action="resolve"]')));
    await key('Escape');
    assert(await run(()=>document.activeElement.id==='pick-SP-1048'));
    await run(()=>document.querySelector('canvas').focus());
    const get=async()=>run(()=>document.querySelector('.bike-point').getBoundingClientRect().left);
    const before=await get();
    await key('ArrowDown');
    await tap('[data-map="in"]');await settle();assert((await get())<before);
    await tap('[data-map="fit"]');await settle();assert.equal(await get(),before);
    await tap('.finish');await see('.map-tip','42 Alder St');
    await key('Escape');assert.equal(await text('.map-tip'),undefined);
    await tap('.layer');await tap('[data-map="in"]');await settle();
    await afterLink('.inspect-head a','routes');
    await see('.route-title','SP-1048');
    await afterLink('.return-line .back','dispatch');
    await see('.layer','Show stops');
    assert((await get())<before);
    await tap('[data-map="fit"]');await tap('.layer');
    console.log('Passed stop selection, toggling, keyboard controls, camera return and dark preference.');
    const peer=await open({context:main.context,width:390,height:844});
    try{
      await peer.go();
      await call("Page.bringToFront");
      await tap('.quick-assign[data-id="SP-1055"]');
      await tap('.rider-option:has(input[value="nina"])');
      await peer.call('Page.bringToFront');
      await peer.tap('.quick-assign[data-id="SP-1055"]');
      await peer.tap('.rider-option:has(input[value="leo"])');await peer.tap('#assign-confirm');
      await call('Page.bringToFront');
      await waitFor(()=>document.querySelector('.dialog-error:not([hidden])'));
      await tap('#assign-confirm');
      await see('.dialog-error','another tab');
      await key('Escape');
      await see('#pick-SP-1055','Leo Park');
    }finally{await peer.finish()}
    await tap('.quick-assign[data-id="SP-1049"]');await tap('.rider-option:has(input[value="nina"])');await tap('#assign-confirm');
    await tap('.undo');await see('#pick-SP-1049','Unassigned');await see('#pick-SP-1055','Leo Park');
    await tap('.toast-x');
    await tap('.quick-assign[data-id="SP-1049"]');await tap('.rider-option:has(input[value="nina"])');await tap('#assign-confirm');await tap('.toast-x');
    await tap('.quick-assign[data-id="SP-1052"]');await tap('.rider-option:has(input[value="jay"])');await tap('#assign-confirm');await tap('.toast-x');
    await see('#tab-unassigned','0');await see('#tab-active','8');
    await tap('#tab-active');await see('.breakdown','21.9 km');
    await tap('#filters');
    await run(()=>{for(const [name,value] of [['rider','jay'],['district','Eastbank']]) {
      const select=document.getElementById(name+'-filter');
      select.value=value;select.dispatchEvent(new Event('change',{bubbles:true}));
    }});
    await tap('#apply-filters');await see('.criteria','Eastbank');await see('.criteria','Jay Singh');
    await see('.breakdown','3.6 km');
    await tap('.breakdown');await see('.totals tfoot','3.6 km');await key('Escape');
    await tap('.criteria [data-value="rider"]');await see('.breakdown','3.6 km');
    await tap('.criteria [data-value="district"]');await see('.breakdown','21.9 km');
    console.log('Passed conflicting edits in two tabs, out-of-order undo, all three assignments, combined filters and totals.');
    await tap('#account');await tap('[data-action="reset"]');await tap('[data-action="reset-confirm"]');await tap('.toast-x');
    await afterLink('[data-page-link="routes"]','routes');
    for(let i=1; i<=12; i++) {
      await see('.position',i+' of 12');
      assert(await run(()=>[...document.querySelectorAll('.point')].every(e=>{
        const r=e.getBoundingClientRect();
        return !e.hidden && e.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
      })),'Unreachable stop on route '+i);
      if(i!==12) await afterLink('.return-line [aria-label="Next route"]','routes');
    }
    await afterLink('.resolved-history','exceptions');
    await see('.history-footer','1 of 4');await see('.event-entry','Address correction');
    await tap('button[data-action="clear-history"]');
    await tap('#history-resolved');await see('.history-footer','3 of 4');
    await tap('#toggle-SP-1051');await see('#record-SP-1051','collected the parcel');
    await tap('#history-all');await key('/');await call('Input.insertText',{text:'Alder St'});
    await see('.history-footer','1 of 4');
    await key('Escape');await see('.history-footer','4 of 4');
    console.log('Passed all 12 route links, markers, exception deep link, filters and search.');
    await go('routes.html?id=SP-9999');await see('h1','Route not found');
    await tap('[data-action="switch"]');await afterLink('.choices li:first-child a','routes');
    await see('.route-title','SP-1048');
    console.log('Passed invalid route recovery.');
  } catch(e) {
    await shot('extra-fail');console.log(main.errors,await run(()=>[location.href,document.activeElement.outerHTML.slice(0,100)]));throw e
  } finally {await main.finish()}
});
