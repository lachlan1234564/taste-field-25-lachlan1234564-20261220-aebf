export async function test({p,phone,expect,mark,press,record,burst,back,settle,text,check,path}){
 const el=s=>p.locator(s).first(),click=async(s,ms=470)=>{await el(s).click();await settle(ms)}
 const choose=async val=>{const s='.settings label:has(input[value="'+val+'"])';if(!await el(s+' input').isChecked())await click(s)}
 const read=async(finish,arm,mount)=>{
  const img='lamp-'+finish+'-'+arm+'-'+mount+'.webp'
  const sample=await el('.gallery img[data-photo=gallery]').evaluate(e=>({file:new URL(e.currentSrc).pathname.split('/').pop(),width:e.naturalWidth}))
  const label=(finish==='cobalt'?'Cobalt blue':'Poppy red')+' · '+(arm==='long'?'50':'35')+' cm arm · Desk '+mount
  const observed=await text('.config-summary [data-summary]'),amount=await text('.config-summary [data-total]')
  expect(observed===label&&amount===(arm==='long'?'$180 USD':'$150 USD')&&sample.width>0&&sample.file===img,'Selected lamp, image file and total agree',{observed,amount,sample})
 }
 const guide=async(a,b,result)=>{
  await el('#thickness').fill(String(a));await el('#clearance').fill(String(b));await click('[data-check]',690)
  const recommended=await el('[data-fit-result]').getAttribute('data-choose-mount')
  const reason=await text('[data-reason]')
  expect(recommended===result,'Fitting result for '+a+' mm thickness and '+b+' mm clearance',{recommended,reason})
  return reason
 }
 await press(el('[data-light-switch]'),'Enter')
 expect((await text('[data-light-state]')).trim()==='on','Keyboard turns on the lamp')
 await click('.hero .swatch-option:has([value=cobalt])',650)
 expect((await text('.hero [data-finish]'))==='Cobalt blue','Finish change shows on the overview')
 await click('.hero .primary');await record('inside',900)
 await read('cobalt','short','base')
 for(const [f,a,m] of [['poppy','short','base'],['poppy','short','clamp'],['cobalt','short','clamp'],['cobalt','long','clamp'],['poppy','long','clamp'],['poppy','long','base'],['cobalt','long','base']]){
   await choose(f)
   if(f==='cobalt'&&a==='long'&&m==='clamp'){
    const action=el('.settings label:has(input[value=long])')
    await action.scrollIntoViewIfNeeded()
    await burst('Choose the longer arm and add $30 to a blue lamp with clamp',()=>action.click(),920)
   }else await choose(a)
   await choose(m);await read(f,a,m)
 }
 await click('.fit-link');await mark('Fitting guide')
 const bad=await guide(55,40,'base')
 expect(bad.includes('50 mm')&&bad.includes('60 mm'),'Both failed measurements are explained',bad)
 await guide(15,60,'clamp');await guide(50,60,'clamp');await guide(50,59,'base')
 await guide(25,70,'clamp')
 await click('[data-fit-result]');await read('cobalt','long','clamp')
 await back(/fitting-guide\.html/)
 await guide(25,70,'clamp');await click('[data-fit-result]')
 await click('[data-add]',720)
 const bag=async(sum,options)=>{
   const label=await text('#bag [data-line-options]'),total=await text('#bag [data-bag-total]')
   expect(total==='$'+sum+' USD'&&label===options,'Bag line and total agree',{label,total})
 }
 const long='Cobalt blue · 50 cm arm · Desk clamp'
 await bag(180,long);await click('[data-delta="1"]');await bag(360,long)
 await click('[data-delta="-1"]');await click('[data-edit]',700)
 await choose('short');await read('cobalt','short','clamp')
 await click('[data-add]',700);await bag(150,'Cobalt blue · 35 cm arm · Desk clamp')
 expect(await p.locator('#bag [data-line-options]').count()===1,'Updating the bag replaces the existing line')
 await p.keyboard.press('Escape');await settle()
 expect(await el('[data-add]').evaluate(e=>e===document.activeElement),'Escape returns focus to the configurator')
 check.changedChoice={testedCombinations:8,quantityTwo:360,afterEdit:150,onlyLongArmAddsUSD:30}
}
