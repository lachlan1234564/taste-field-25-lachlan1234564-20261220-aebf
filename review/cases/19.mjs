export async function test({p,expect,mark,press,record,burst,back,settle,text,check,path}){
 const el=s=>p.locator(s).first(),click=async(s,delay=390)=>{await el(s).click();await settle(delay)}
 const ids=['sola-venn','mara-hush','glass-index','kito-vale','eri-fold','soft-relay']
 const summary=async value=>expect((await text('[data-summary]')).trim()===value,'Saved count matches '+value,await text('[data-summary]'))
 const profile=async(id)=>{
  expect(path().endsWith('/'+id+'.html')&&(await text('h1')).trim().toLowerCase().replaceAll(' ','-')===id,'Linked profile '+id,await text('.performance'))
  await click('.profile-actions .preview',290)
  await p.waitForFunction(()=>{const a=document.querySelector('audio');return !a.paused&&a.currentTime>0&&Number.isFinite(a.duration)},null,{timeout:4000})
  const sample=await p.evaluate(()=>{const a=document.querySelector('audio');return {file:new URL(a.currentSrc).pathname,duration:a.duration,playing:a.currentTime>0}})
  expect(sample.file.endsWith('/'+id+'.mp3')&&sample.duration>20,'Play the local sample for '+id,sample)
  await click('[data-player-close]',200)
  expect(await el('audio').evaluate(a=>a.paused),'Close stops playback')
 }
 await press(el('#lineup .artist-link'),'Enter');await record('inside',800);await profile(ids[0])
 await back(/index\.html/)
 await click('.gallery-tools a[href="lineup.html"]')
 await mark('Lineup')
 for(const key of ['Yard','Hall','all']){
  await click('[data-stage="'+key+'"]')
  const stages=await p.locator('[data-in-stage]:visible').evaluateAll(xs=>xs.map(x=>x.dataset.inStage))
  expect(key==='all'?stages.length===6:stages.length===3&&stages.every(k=>k===key),'Filter lineup by '+key,stages)
 }
 for(const id of ids.slice(1)){
  await click('.artist-link[href="'+id+'.html"]');await mark('Artist '+id);await profile(id)
  if(id!=='soft-relay')await click('[data-back-lineup]')
 }
 await click('.profile-actions [data-save]')
 await click('.profile-info a[href="timetable.html"]');await mark('Festival timetable')
 const times=await p.locator('#list-view [data-row]').evaluateAll(rows=>rows.map(r=>({id:r.dataset.row,times:r.querySelector('.time').textContent.match(/\d\d:\d\d/g)})))
 const minutes=s=>Number(s.slice(0,2))*60+Number(s.slice(3))
 const pairs=[]
 for(let i=0;i<times.length;i++)for(let j=i+1;j<times.length;j++){
   const a=times[i],b=times[j],start=[a.times[0],b.times[0]].sort()[1],end=[a.times[1],b.times[1]].sort()[0]
   if(start<end)pairs.push({a:a.id,b:b.id,start,end,minutes:minutes(end)-minutes(start)})
 }
 expect(times.length===6&&pairs.length===2&&pairs[0].minutes===20&&pairs[1].minutes===30,'Two conflicts computed from all six displayed times',{times,pairs})
 const plus=id=>'#list-view [data-save="'+id+'"]'
 await el(plus('kito-vale')).scrollIntoViewIfNeeded()
 await burst('Adding Kito Vale displays a 20-minute conflict with Soft Relay',()=>el(plus('kito-vale')).click(),720)
 for(const pair of pairs){
   if(pair===pairs[1]){await click(plus('glass-index'));await click(plus('eri-fold'))}
   const message=await text('#clash-detail')
   expect([pair.start,pair.end,pair.minutes+' minutes'].every(x=>message.includes(x)),'Dialog matches computed overlap',message)
   await click('[data-keep]')
 }
 await click('.my-link');await mark('Saved evening')
 await summary('4 sets · 2 clashes')
 for(const action of ['cancel','apply']){
   await click('[data-has-plan] [data-edit]')
   for(const id of ['kito-vale','eri-fold','mara-hush','sola-venn'])await click('label[data-row="'+id+'"]',260)
   const draft=await text('[data-draft-summary]')
   expect(draft.includes('4 sets · No clashes'),'Draft after removing two overlaps and adding two artists',draft)
   await click('[data-'+action+']:visible')
   await summary(action==='apply'?'4 sets · No clashes':'4 sets · 2 clashes')
 }
 await p.reload({waitUntil:'domcontentloaded'});await settle(700)
 const saved=await p.locator('.set-list-mine [data-row]:visible strong').allInnerTexts()
 expect(saved.join('/')==='Mara Hush/Soft Relay/Glass Index/Sola Venn','Reload keeps the edited plan in chronological order',saved)
 await click('[data-remove="glass-index"]:visible');await summary('3 sets · No clashes')
 await click('[data-undo]');await summary('4 sets · No clashes')
 check.changedChoice={before:'4 sets, 2 conflicts',cancelRestored:true,after:saved,undoRestored:true}
}
