import {strict as assert} from 'node:assert';
import {session} from './session.mjs';

const scenarios = [
  {width:1440,height:900},
  {width:390,height:844},
  {width:320,height:670},
  {width:1280,height:740,file:true}
];
const requested=process.argv.slice(2).map(Number);
await session(async open=>{
  for(const screen of scenarios) {
    if(requested.length&&!requested.includes(screen.width)) continue;
    const {width}=screen,phone=width<=850;
    const ctx=await open(screen);
    const {run,call,settle,tap,go,afterLink,shot,key,see,waitFor,ready,text,finish}=ctx;
    const label=width+(screen.file?'-file':'');
    const shotIf=async name=>{if(process.env.CAPTURE)await shot(label+'-'+name)};
    const nav=name=>'[data-page-link="'+name+'"]';
    const via=name=>afterLink(nav(name),name);
    const dismiss=async()=>{if(await run(()=>!!document.querySelector('.toast-x')))await tap('.toast-x')};
    const back=async()=>{await tap('[data-action="back-queue"]');await waitFor(()=>!document.querySelector('.preview-open'))};
    const checkTotals=async (count,km,counts)=>{
      await see('.breakdown',count+' of 12 deliveries');
      await see('.breakdown',km+' km');
      const shown=await run(()=>[...document.querySelectorAll('.delivery')].map(el=>Number.parseFloat(el.querySelector('.km').textContent)));
      assert.equal(shown.length,count);
      assert.equal(shown.reduce((a,b)=>a+b,0).toFixed(1),km);
      const tabs=await run(()=>[...document.querySelectorAll('#status-tabs button span')].map(e=>Number(e.textContent)));
      assert.equal(tabs[0],tabs.slice(1).reduce((a,b)=>a+b));
      if(counts)assert.deepEqual(tabs,counts);
    };
    const chooseRider=async id=>{
      await tap('label.rider-option:has(input[value="'+id+'"])');
      await tap('#assign-confirm');
      await waitFor(()=>!document.querySelector('dialog[open]'));
    };
    const reset=async()=>{
      await dismiss();await tap('#account');await tap('[data-action="reset"]');await tap('[data-action="reset-confirm"]');await dismiss();
    };
    try {
      await go();
      await checkTotals(12,'31.9',[12,3,5,1,3]);
      assert.equal(await run(()=>new Set([...document.querySelectorAll('.delivery')].map(el=>el.dataset.item)).size),12);
      await tap('.breakdown');
      await see('.totals tfoot','31.9 km');
      assert.deepEqual(await run(()=>[...document.querySelectorAll('.totals tbody tr')].map(r=>[...r.cells].slice(1).map(cell=>cell.textContent))),[
        ['3','7.0 km'],['5','14.9 km'],['1','3.2 km'],['3','6.8 km']]);
      await shotIf('totals');
      await key('Escape');
      assert(await run(()=>document.activeElement.matches('.breakdown')));
      await tap('#sort');
      await tap('[data-action="sort"][data-value="distance"]');
      await see('.delivery:first-child','SP-1055');
      await tap('#sort');
      await tap('[data-action="sort"][data-value="priority"]');
      await tap('#filters');
      await run(()=>{let el=document.querySelector('#district-filter'); el.value='North End';el.dispatchEvent(new Event('change',{bubbles:true}))});
      await see('#apply-filters','Show 2 deliveries');
      await tap('#apply-filters');
      await checkTotals(2,'5.2',[2,1,1,0,0]);
      await tap('#tab-unassigned');
      await checkTotals(1,'1.8');
      await tap('.quick-assign');
      await shotIf('assign');
      await key('Escape');
      assert(await run(()=>document.activeElement.matches('.quick-assign')));
      await tap('.quick-assign');
      await chooseRider('leo');
      await checkTotals(0,'0.0',[2,0,2,0,0]);
      await see('.empty','No matching');
      await shotIf('empty');
      await tap('.undo');await dismiss();
      await checkTotals(1,'1.8');
      await tap('[data-action="clear-all"]');
      await checkTotals(12,'31.9');
      console.log(label,'OK totals, sort, district, assignment, empty result, cancel, undo');
      await tap('#tab-unassigned');
      await tap('.quick-assign[data-id="SP-1049"]');
      await chooseRider('leo');
      await dismiss();
      await checkTotals(2,'5.2',[12,2,6,1,3]);
      await tap('#tab-all');
      await checkTotals(12,'31.9');
      await see('#pick-SP-1049','Leo Park');
      await key('/');
      assert(await run(()=>document.activeElement.matches('[type="search"]')));
      await call('Input.insertText',{text:'SP-1049'});
      await checkTotals(1,'1.8',[1,0,1,0,0]);
      await tap('#pick-SP-1049');
      await afterLink('.inspector a[href^="routes"]','routes');
      await see('#route-switch','SP-1049');
      await see('.driver','Leo Park');
      await see('.driver','Heading to pickup');
      await shotIf('route');
      await tap('.route-actions button');
      await chooseRider('jay');await dismiss();
      await see('.driver','Jay Singh');
      await afterLink('.return-line .back','dispatch');
      await checkTotals(1,'1.8');
      await see('#pick-SP-1049','Jay Singh');
      await tap('[data-action="clear-all"]');
      await checkTotals(12,'31.9');
      console.log(label,'OK cross-page rider changes and restored search');
      await tap('#tab-late');
      await checkTotals(1,'3.2');
      await tap('#pick-SP-1048');
      await shotIf('late');
      await tap('[data-map="in"]');
      await tap('[data-map="fit"]');
      await tap('.inspector [data-action="resolve"]');
      await shotIf('resolve');
      await tap('textarea');
      await call('Input.insertText',{text:'Handed to reception <sample> & signed.'});
      await tap('#resolve-confirm');
      await checkTotals(0,'0.0',[12,2,6,0,4]);
      await see('.toast','Delay resolved');
      await dismiss();
      await tap('[data-action="clear-all"]');
      await checkTotals(12,'31.9',[12,2,6,0,4]);
      await tap('#tab-delivered');await checkTotals(4,'10.0');
      await tap('#tab-active');await checkTotals(6,'16.7');
      await tap('#tab-all');
      await via('exceptions');
      await see('#history-open','0');await see('#history-resolved','4');
      await see('#record-SP-1048','Delivered at 10:42');
      await see('#record-SP-1048','Handed to reception <sample> & signed.');
      assert(!await run(()=>document.querySelector('sample')));
      await tap('#history-open');await see('.empty','No open exceptions');
      await tap('.empty button');
      await afterLink('[data-record="SP-1048"] .event-route','routes');
      await see('.metrics','Original deadline');
      await see('.route-title','Delivered');
      await see('.resolved-history','resolved at 10:42');
      await via('dispatch');
      await checkTotals(12,'31.9',[12,2,6,0,4]);
      await reset();
      await checkTotals(12,'31.9',[12,3,5,1,3]);
      console.log(label,'OK resolution, note, history, per-status distances and reset');
      await via('exceptions');
      await tap('[data-action="resolve"]');
      await tap('.outcomes label:has(input[value="rescheduled"])');
      await tap('#resolve-confirm');await dismiss();
      await see('#record-SP-1048','deadline moved');
      await via('dispatch');
      await checkTotals(12,'31.9',[12,3,6,0,3]);
      await see('#pick-SP-1048','11:00');
      await see('#pick-SP-1048','In progress');
      if(!screen.file){
        await go();await checkTotals(12,'31.9',[12,3,6,0,3]);
      }
      await via('routes');
      await tap('#route-switch');
      await call('Input.insertText',{text:'1055'});
      await afterLink('.choices a','routes');
      await see('.route-title','SP-1055');
      await tap('.route-actions [data-action="assign"]');
      await chooseRider('nina');await dismiss();
      await see('.driver','Nina Cole');
      await tap('.route-actions [data-action="assign"]');
      await chooseRider('');await dismiss();
      await see('.driver','Unassigned');
      await via('dispatch');await reset();
      await tap('#pick-SP-1048');
      if(phone) {await tap('[data-action="next"]');await see('.inspector','SP-1049');await back()}
      await checkTotals(12,'31.9');
      await finish();
      console.log(label,'OK alternate deadline, route switching, assignment and unassignment');
    } catch(error) {
      await shot('failed-'+label);
      console.error(label,await run(()=>[location.pathname,document.activeElement.outerHTML.slice(0,170)]),ctx.errors);
      throw error;
    }
  }
});
