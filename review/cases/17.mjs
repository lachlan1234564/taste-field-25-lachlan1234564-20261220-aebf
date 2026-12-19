import {readFile} from 'node:fs/promises'
export async function test({p,expect,mark,press,record,burst,back,settle,text,check,path}){
 const el=s=>p.locator(s).first()
 const click=async(s,ms=530)=>{await el(s).click();await settle(ms)}
 await click('[data-shift="1"]',740)
 await click('[data-caption=quay] a')
 await record('inside',850)
 expect(path().includes('north-quay-museum.html'),'Project switch opens the museum case',path())
 const directions=async(key,word)=>{
  const view=await p.evaluate(()=>({
   choice:document.querySelector('[data-room][aria-pressed=true]')?.dataset.room,
   line:document.querySelector('[data-line].selected')?.dataset.line,
   room:document.querySelector('[data-area].selected')?.dataset.area,
   instruction:document.querySelector('[data-instruction]').textContent
  }))
  expect(view.choice===key&&view.line===key&&view.room===key&&view.instruction.includes(word),'Map, selection and directions agree for '+key,view)
 }
 await click('[data-room=painting]',740);await directions('painting','Painting')
 await el('[data-room=prints]').scrollIntoViewIfNeeded()
 await burst('Switch the museum route from Painting to Prints',()=>el('[data-room=prints]').click(),920)
 await directions('prints','Prints')
 await press(el('[data-room=prints]'),'ArrowLeft');await directions('sculpture','Sculpture')
 await back(/index\.html/)
 if(await el('[data-caption=quay] a').isVisible())await click('[data-shift="-1"]',740)
 await click('[data-caption=eastbank] a',860);await mark('Eastbank Station')
 const scene=async name=>{
   const caption=el('[data-scene="'+name+'"] h2')
   await caption.waitFor({state:'visible',timeout:3800})
   expect(await p.locator('[data-scene]:visible').count()===1,'One route image and caption for '+name,await text(caption))
 }
 await scene('hall-after')
 await click('[data-view=before]');await scene('hall-before')
 await click('[data-next]');await scene('lift-before')
 await click('[data-view=after]');await scene('lift-after')
 await click('[data-next]');await scene('platform-after')
 await click('[data-view=before]');await scene('platform-before')
 await click('.handoff a[href^="brief"]');await mark('Client brief')
 expect(await el('[value=eastbank]').isChecked(),'Station reference carries over from the project')
 await click('#continue')
 expect(await el('#name').evaluate(e=>e.matches(':focus[aria-invalid=true]')),'Blank project focuses the required name')
 await el('#name').fill('West Court');await click('#continue')
 await el('#from').fill('Courtyard entrance');await el('#to').fill('Old library');await click('#continue')
 await click('label:has([value=maps])');await click('label:has([value=quay])')
 await click('#continue')
 expect((await text('.paper')).includes('Old library'),'First review shows original destination')
 await click('button[data-step="1"]');await el('#to').fill('Room 7 – Studio')
 await click('button[data-step="3"]')
 const out=await text('.paper')
 expect(out.includes('Room 7 – Studio')&&!out.includes('Old library'),'Second review reflects changed destination',out.slice(0,450))
 const [download]=await Promise.all([p.waitForEvent('download',{timeout:6500}),el('#download').click()])
 const payload=await readFile(await download.path(),'utf8')
 expect(['West Court','Courtyard entrance','Room 7 – Studio','Visitor maps','Eastbank Station','North Quay Museum'].every(s=>payload.includes(s))&&!payload.includes('Old library'),'Downloaded brief includes revised route, scope and both projects',{file:download.suggestedFilename(),contents:payload})
 await download.delete()
 check.changedChoice={from:'Old library',to:'Room 7 – Studio',exported:true}
}
