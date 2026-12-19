export async function test({p,expect,log,mark,press,record,burst,back,settle,text,check}){
 const el=s=>p.locator(s).first()
 await el('a[data-room-link]:visible').click();await record('inside',950)
 const detail=await text()
 expect(/Garten/.test(detail)&&/118/.test(detail)&&/stufenfrei/i.test(detail),'Open step-free Garten with rate','Garten, €118')
 await back(/index\.html/)
 for(const [href,name] of [['see','See'],['dach','Dach'],['bildnachweise','Bildnachweise']]){
  await el('a[href*="'+href+'.html"]:visible').click();await settle()
  await mark(name)
  expect((await text()).includes(name),'Read '+name,p.url().split('/').at(-1))
  await p.goBack({waitUntil:'domcontentloaded'});await settle()
 }
 await el('a[href*="garten.html"]:visible').click();await settle()
 const choose=async (selector,date)=>{await el(selector).fill(date);await el(selector).press('Tab');await settle(280)}
 await choose('#anreise','2027-05-13')
 await choose('#abreise','2027-05-16')
 let price=await text('[data-price]')
 expect(price.includes('354'),'Three nights in Garten',price)
 await press(el('[data-continue]'))
 await mark('Enquiry page')
 const dates=[await el('#anreise').inputValue(),await el('#abreise').inputValue(),await el('#zimmerwahl').inputValue()]
 expect(dates.join('/')==='2027-05-13/2027-05-16/garten','Dates and room carry over',dates)
 await el('#zimmerwahl').scrollIntoViewIfNeeded()
 await burst('Switch the three-night enquiry from Garten to See',()=>el('#zimmerwahl').selectOption('see'))
 const see=await text('[data-price]')
 expect(see.includes('438'),'Recalculate for See',see)
 await el('#zimmerwahl').selectOption('dach');await settle()
 const dach=await text('[data-price]')
 check.changedChoice={garten:price,see,dach}
 expect(dach.includes('276'),'Recalculate for Dach',dach)
 await el('#wuensche').fill('Ist eine frühe Anreise möglich?')
 await el('#prepare').click();await settle()
 const draft=await el('#draft-text').inputValue()
 expect(draft.includes('Dach')&&draft.includes('276')&&draft.includes('frühe Anreise'),'Prepare local enquiry',draft)
 await el('#revise').click();await settle()
 expect(await el('#wuensche').inputValue()==='Ist eine frühe Anreise möglich?','Revise retains the question')
}
