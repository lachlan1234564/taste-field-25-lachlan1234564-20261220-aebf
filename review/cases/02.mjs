export async function test({p,expect,log,mark,press,record,burst,back,settle,text,check,path,delay}){
 const el=s=>p.locator(s).first()
 const click=async s=>{await el(s).click();await settle(350)}
 const playing=()=>p.locator('audio').evaluateAll(list=>list.filter(n=>!n.paused&&!n.ended).map(n=>({file:n.currentSrc.split('/').pop(),elapsed:Number(n.currentTime.toFixed(2)),duration:Number(n.duration.toFixed(2))})))
 const listen=async name=>{
  const ctl=el('.play')
  await ctl.click()
  await p.waitForFunction(()=>Array.from(document.querySelectorAll('audio')).some(n=>!n.paused&&n.currentTime>.15))
  const a=await playing()
  expect(a.length===1&&a[0].file===name+'.mp3'&&a[0].duration>1,'Play '+name,a)
  await ctl.click()
 }
 await listen('showreel')
 for(const id of ['good-reception','pocket-orbit']){
  await click('#work-'+id);if(id==='good-reception')await record('inside',800);else await mark(id)
  await listen(id)
  await back(/index\.html/)
 }
 await click('#work-night-ferry');await mark('Night Ferry')
 await listen('night-ferry')
 await press(el('input[type=range]'),'ArrowRight')
 const v=Number(await el('input[type=range]').inputValue())
 await burst('Switch Night Ferry from after to before at the same cue',()=>el('[data-mix=before]').click())
 let w=Number(await el('input[type=range]').inputValue())
 check.changedChoice={from:'after',to:'before',secondsBeforeSwitch:v,secondsAfterSwitch:w}
 expect(await el('[data-mix=before]').getAttribute('aria-pressed')==='true'&&Math.abs(v-w)<.15,'Preserve position across mixes',{v,w})
 await click('[data-cue="3.4"]')
 const audio=await playing()
 expect(audio.length===1&&audio[0].file==='night-ferry-before.mp3'&&audio[0].elapsed>=3.3,'Play the before mix from the horn cue',audio)
 await el('.play').click()
 await click('a.project-enquiry')
 await mark('Enquiry')
 const ref=await el('#reference').inputValue(), detail=await text('.ref-detail')
 expect(ref==='night-ferry'&&/before/i.test(detail),'Preserve project and mix in enquiry',{ref,detail})
 await el('#message').fill('Please add a harbour scene.')
 await click('#prepare')
 const draft=await el('#preview').inputValue()
 expect(draft.includes('Night Ferry')&&/before/i.test(draft)&&draft.includes('harbour scene'),'Prepare local draft with reference',draft)
 await click('#edit')
 expect(await el('#message').inputValue()==='Please add a harbour scene.','Edit retains the project details')
}
