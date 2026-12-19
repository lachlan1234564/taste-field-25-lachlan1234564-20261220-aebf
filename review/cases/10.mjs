export const fixedShell=true
export const selectable='#pick-SP-1048'
export async function test({p,phone,expect,log,mark,press,record,burst,back,settle,text,check,path}) {
 const el=s=>p.locator(s).first(),click=async s=>{await el(s).click();await settle(350)}
 const clearNotice=async()=>{if(await el('.toast-x').isVisible())await click('.toast-x')}
 const queue=async()=>{if(await el('[data-action="back-queue"]').isVisible())await click('[data-action="back-queue"]')}
 const totals=async(label,count,distance)=>{
   const rows=await p.locator('.delivery').evaluateAll(a=>a.map(e=>[e.dataset.item,parseFloat(e.querySelector('.km').textContent)]))
   const sum=rows.reduce((acc,r)=>acc+r[1],0).toFixed(1),summary=(await text('.breakdown')).replace(/\s+/g,' ')
   const tabs=await p.locator('#status-tabs button span').evaluateAll(a=>a.map(e=>Number(e.textContent)))
   expect(tabs[0]===tabs.slice(1).reduce((a,b)=>a+b,0)&&rows.length===count&&new Set(rows.map(x=>x[0])).size===count&&sum===distance&&summary.includes(count+' of 12 deliveries')&&summary.includes(distance+' km'),label,{count:rows.length,sum,summary,tabs})
 }
 await totals('All initial deliveries and distinct IDs',12,'31.9')
 await press(el('#tab-unassigned'),'Enter')
 await totals('Unassigned only',3,'7.0')
 await click('#filters');await el('#district-filter').selectOption('North End');await click('#apply-filters')
 await totals('Intersect North End and unassigned',1,'1.8')
 await click('.quick-assign[data-id="SP-1049"]')
 await click('label.rider-option:has(input[value="leo"])')
 if(check.noVerticalScroll||check.fixedWorkflow)await record('middle')
 await burst('Assign SP-1049 to Leo Park in a filtered queue',()=>el('#assign-confirm').click(),600)
 await totals('No unassigned deliveries left in North End',0,'0.0')
 await click('.undo');await clearNotice();await totals('Undo restores the filtered delivery',1,'1.8')
 await click('.quick-assign[data-id="SP-1049"]');await click('label.rider-option:has(input[value="leo"])');await click('#assign-confirm')
 await clearNotice();await click('[data-action="clear-all"]')
 await totals('Cleared filter after assignment',12,'31.9')
 await click('#pick-SP-1049')
 await click('.inspector a[href^="routes"]');await record('inside')
 const driver=await text('.driver')
 expect(path().includes('routes.html')&&driver.includes('Leo Park'),'Rider appears on the separate route',driver)
 await back(/index\.html/);await queue()
 expect((await text('#pick-SP-1049')).includes('Leo Park'),'Browser Back retains the assignment',await text('#pick-SP-1049'))
 await click('#tab-late');await totals('Open late delivery',1,'3.2')
 await click('#pick-SP-1048');await click('.inspector [data-action="resolve"]')
 await el('dialog[open] textarea').fill('Delivered to the sample reception desk.')
 await click('#resolve-confirm');await clearNotice();await queue()
 await totals('Resolved delivery drops out of Late',0,'0.0')
 await click('[data-action="clear-all"]')
 for(const [key,count,distance] of [['unassigned',2,'5.2'],['active',6,'16.7'],['delivered',4,'10.0'],['all',12,'31.9']]){
   await click('#tab-'+key);await totals('Final '+key,count,distance)
 }
 await click('[data-page-link="exceptions"]:visible');await mark('Exception history')
 const history=await text('#record-SP-1048')
 expect(history.includes('10:42')&&history.includes('sample reception')&&(await text('#history-open')).includes('0')&&(await text('#history-resolved')).includes('4'),'History shows the resolution, time and note',history.slice(0,350))
 check.changedChoice={assignment:'Leo Park',undoCount:1,lateBefore:1,lateAfter:0,resolved:4}
 await click('[data-page-link="dispatch"]:visible');await queue()
 await click('.breakdown')
 const result=await p.locator('table.totals tbody tr').evaluateAll(a=>a.map(r=>[...r.cells].slice(1).map(c=>c.textContent)))
 expect(JSON.stringify(result)===JSON.stringify([['2','5.2 km'],['6','16.7 km'],['0','0.0 km'],['4','10.0 km']]),'Summary table agrees with four independent row sums',result)
 if(check.noVerticalScroll||check.fixedWorkflow)await record('end')
}
