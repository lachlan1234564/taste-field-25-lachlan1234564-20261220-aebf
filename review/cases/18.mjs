export const selectable='#buch-sommer'
export const fixedShell=true
export async function test({p,expect,mark,press,record,burst,back,settle,text,check,path}){
 const el=s=>p.locator(s).first(),click=async s=>{await el(s).click();await settle(360)}
 const dismiss=async()=>{if(await el('#feedback [data-act=dismiss]').isVisible())await click('#feedback [data-act=dismiss]')}
 const overview=()=>click('#header nav a[href*="bericht.html"]')
 const queue=()=>click('#header nav a[href*="index.html"]')
 const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y)
 const count=async()=>{
  const items=await p.locator('tr[data-id]').evaluateAll(rows=>rows.map(r=>[r.dataset.id,r.querySelector('.branch-name').textContent,r.querySelector('.col-due time').dateTime]))
  expect(items.length===12&&new Set(items.map(v=>v[0])).size===12,'The queue has twelve unique loans',items.map(v=>v[0]))
  const totals=['Mitte','Nordstadt','Both'].map(branch=>{
   const rows=items.filter(v=>v[1]===branch||branch==='Both')
   return [rows.filter(v=>v[2]<'2026-06-17').length,rows.filter(v=>v[2]>='2026-06-17'&&v[2]<='2026-06-24').length,rows.filter(v=>v[2]>'2026-06-24').length,rows.length]
  })
  return totals
 }
 const reconcile=async(expected,label)=>{
   const matrix=await p.locator('.summary tbody tr,.summary tfoot tr').evaluateAll(rows=>rows.map(r=>[...r.querySelectorAll('.report-number span:nth-child(2),.report-total a')].map(e=>parseInt(e.textContent,10))))
   expect(same(matrix,expected)&&matrix.every(([a,b,c,d])=>a+b+c===d)&&matrix[2].every((n,j)=>n===matrix[0][j]+matrix[1][j]),label,{computedFromDueDates:expected,displayed:matrix})
 }
 const initial=await count()
 expect(same(initial,[[1,2,4,7],[1,2,2,5],[2,4,6,12]]),'Initial overdue, due soon, later and total by branch',initial)
 await press(el('#buch-sommer'),'Enter')
 await record('inside')
 expect(path().includes('ausleihe.html')&&(await text('.due-date')).includes('15. Juni 2026'),'Keyboard opens the overdue loan',await text('.due-date'))
 const renew='[data-act=renew][data-book=sommer]'
 await click(renew)
 const preview=await text('dialog[open]')
 expect(['15.06.2026','29.06.2026'].every(v=>preview.includes(v)),'Preview displays old and new due dates',preview)
 await p.keyboard.press('Escape');await settle()
 expect((await text('.due-date')).includes('15. Juni')&&await el(renew).evaluate(e=>e===document.activeElement),'Escape cancels and returns focus')
 await click(renew)
 if(check.noVerticalScroll||check.fixedWorkflow)await record('middle')
 await burst('Renew Der große Sommer for fourteen days',()=>el('[data-act=confirm-renew]').click(),780)
 expect((await text('.due-date')).includes('29. Juni')&&(await text('.facts')).includes('1 von 2'),'Loan detail updates date and renewal count',await text('.facts'))
 await back(/index\.html/)
 const after=await count()
 expect(same(after,[[0,2,5,7],[1,2,2,5],[1,4,7,12]]),'One book moves from overdue to later in Mitte',after)
 await click('[data-book=mitternacht][data-act=blocked]')
 const reason=await text('dialog[open]')
 expect(/vorgemerkt/i.test(reason)&&reason.includes('16.06.2026')&&!await el('dialog [data-act=confirm-renew]').count(),'A hold blocks renewal and leaves the due date in place',reason)
 await click('dialog [data-act=mark]');await dismiss()
 const held=await text('[data-id=mitternacht]')
 expect(held.includes('16.06.2026')&&held.includes('Gemerkt'),'Return reminder replaces the action and retains the date',held)
 await click('[data-book=flusskrebse]')
 const limit=await text('dialog[open]')
 expect(limit.includes('Limit erreicht')&&!await el('dialog [data-act=confirm-renew]').count(),'A separate block applies at the renewal limit',limit)
 await p.keyboard.press('Escape');await settle()
 expect(same(await count(),after),'Both blocked requests leave the queue counts unchanged')
 await overview();await mark('Branch report')
 await reconcile(after,'Report after renewal and both blocks')
 expect((await text('.renewal-line')).includes('29.06.2026')&&(await text('#report')).includes('Gemerkt'),'Report lists renewal and saved return reminder')
 if(check.noVerticalScroll||check.fixedWorkflow)await record('end')
 await click('.summary tbody tr:first-child .later a')
 expect(await el('#branch').inputValue()==='mitte'&&await p.locator('tr[data-id]').count()===5&&(await text('[data-id=sommer] .col-due')).includes('29.06.2026'),'Mitte report count opens five matching loans including the renewed title')
 await click('#buch-sommer');await click('[data-act=undo]')
 expect((await text('.due-date')).includes('15. Juni'),'Undo restores original due date')
 await overview();await reconcile(initial,'Undo restores original report counts')
 await queue();expect(same(await count(),initial),'All twelve records agree with the report after undo')
 check.changedChoice={cancelled:true,renewed:'2026-06-29',undo:'2026-06-15',held:'2026-06-16',totals:[7,5]}
}
