export async function test({p,c,expect,mark,press,record,burst,back,settle,text,check,path}){
 const el=s=>p.locator(s).first(),click=async(s,ms=430)=>{await el(s).click();await settle(ms)}
 const tidy=s=>s.replace(/\s+/g,' ').trim()
 const arrival='2027-05-13',departure='2027-05-16'
 const field=async selector=>await el(selector).inputValue()
 const day=d=>'[data-day="'+d+'"]'
 const quote=async(room,guests,total)=>{
  const sample={room:await field('#zimmerwahl'),guests:await field('#gaeste'),arrival:await field('#anreise'),departure:await field('#abreise'),price:tidy(await text(el('[data-total]:visible')))}
  expect(sample.room===room&&sample.guests===String(guests)&&sample.price===total+' €'&&sample.arrival===arrival&&sample.departure===departure,'Three-night quote for '+room,sample)
 }
 await c.context.grantPermissions(['clipboard-read','clipboard-write'],{origin:new URL(c.base).origin})
 await click('.intro a',820)
 await press(el('.room-actions [data-detail]'),'Enter')
 await record('inside',930)
 expect(path().includes('zimmer-garten.html')&&tidy(await text('main')).includes('118 €'),'Open Garten with the keyboard',await text('h1'))
 await click('[data-picker=anreise]')
 for(let n=0;n<8&&!await el(day(arrival)).count();n++)await click('[data-month="1"]',180)
 await click(day(arrival),200);await click(day(departure),300)
 expect(tidy(await text('.calendar-note')).includes('354 €'),'Calendar preview totals three nights',await text('.calendar-note'))
 await click('[data-apply-dates]')
 expect(tidy(await text(el('[data-total]')))==='354 €'&&(await text(el('[data-total-note]'))).includes('3 Nächte'),'Room page agrees with calendar',await text(el('[data-total-note]')))
 await click('.room-planner [data-continue]');await mark('Enquiry')
 await quote('garten',2,354)
 await click('[data-picker=abreise]');await click(day('2027-05-15'))
 await p.keyboard.press('Escape');await settle()
 await quote('garten',2,354)
 await el('#zimmerwahl').scrollIntoViewIfNeeded()
 await burst('Switch from Garten to See without changing dates',()=>el('#zimmerwahl').selectOption('see'),800)
 await quote('see',2,438)
 await el('#wunsch').fill('Ist eine frühe Anreise möglich?')
 await click('#entwurf-erstellen')
 const original=await field('#anfragetext')
 expect(['Zimmer See','3 Nächte','438 €','zwei Personen','13.05.2027','16.05.2027','frühe Anreise'].every(v=>tidy(original).includes(v)),'The draft contains the See quote, dates and question',original)
 const edited=original+'\nFrage zur Fähre.'
 await el('#anfragetext').fill(edited)
 await click('#bearbeiten')
 await el('#gaeste').selectOption('1');await settle();await quote('dach',1,276)
 await el('#gaeste').selectOption('2');await settle();await quote('see',2,438)
 await el('#gaeste').selectOption('1');await settle();await quote('dach',1,276)
 await click('#entwurf-erstellen')
 const draft=await field('#anfragetext')
 expect(['Zimmer Dach','3 Nächte','276 €','eine Person','13.05.2027','16.05.2027','frühe Anreise'].every(v=>tidy(draft).includes(v))&&!draft.includes('Zimmer See'),'Current draft is for one person in Dach',draft)
 await click('#vorheriger-entwurf summary')
 expect((await el('#vorheriger-entwurf pre').textContent())===edited,'Earlier manual wording is available verbatim in a separate disclosure')
 await click('#kopieren')
 expect(await p.evaluate(async s=>await navigator.clipboard.readText()===s,draft),'The clipboard matches the revised draft')
 for(const [id,heading] of [['zimmer-see','Zimmer See'],['zimmer-dach','Zimmer Dach'],['bildnachweise','Bildnachweise']]){
  await click('footer a[href^="'+id+'.html"]');await mark(heading)
  const actual=tidy(await text('h1'))
  expect(path().includes(id+'.html')&&actual.includes(heading),'Reach '+heading+' using a footer link',actual)
 }
 await back(/zimmer-dach\.html/)
 check.changedChoice={garten:354,see:438,dach:276,nights:3,guestCountChanged:true,cancelledDateReverted:true,previousDraftPreserved:true}
}
