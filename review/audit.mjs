import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { chromium } from 'playwright-core'
import { serve } from './http.mjs'
import { sizes,results,admin,settle } from './browser.mjs'
const file=rel=>path.join(results,rel)
const all=JSON.parse(fs.readFileSync(file('manifest.json'),'utf8'))
const skill='c3f24d92206b4e84deb523789c72688c9a051e5c'
assert.equal(all.skill.sha,skill)
assert.equal(all.sites.length,25)
assert.equal(new Set(all.sites.map(x=>x.id)).size,25)
const matches={}
let n=0,normal=0,reduced=0,tasks=0,measurements=0,reducedMeasurements=0
for(const [name,expected] of Object.entries(all.reviewToolsSHA256||{})){
 assert.equal(createHash('sha256').update(fs.readFileSync(file(name))).digest('hex'),expected,name)
 n++
}
assert.equal(all.sites.filter(x=>x.status==='complete').reduce((sum,x)=>sum+x.subpages.length,0),all.completeSubpages)
assert.equal(all.sites.reduce((sum,x)=>sum+['home','middle','end','inside','phone'].filter(k=>x.links[k]).length,0),all.views)
for(const entry of all.sites){
 assert(['complete','incomplete','failed','unstarted'].includes(entry.status))
 assert.equal(entry.skillSHA,skill)
 for(const [key,digest] of Object.entries(entry.hashes)){
  assert(fs.existsSync(file(key)),key)
  assert.equal(createHash('sha256').update(fs.readFileSync(file(key))).digest('hex'),digest,key)
  n++
 }
 if(entry.status==='complete'){
  assert(entry.subpages.length>=2,entry.id+' subpage count')
  assert.equal(entry.handoff,'first')
  assert.equal(entry.siteBytesPreserved,true)
  assert.deepEqual(entry.missingEvidence,[])
  assert.equal(entry.links.interaction?.length,3)
  for(const name of ['home','middle','end','inside','phone'])assert(entry.checks.views[name],entry.id+' '+name)
  for(const name of ['NOTES.md','CREDITS.md','brief.txt'])assert(entry.hashes[entry.links.source+name],entry.id+' '+name)
  if(entry.prescribedCommand){
   assert.equal(entry.startingCommand,entry.prescribedCommand)
   assert.equal(entry.startingSeedArgument,entry.prescribedSeed)
   assert.equal(entry.seed,entry.prescribedSeed)
  }
  for(const rel of [entry.links.website,...entry.subpages])assert(fs.existsSync(file(rel.split(/[?#]/)[0])),rel)
  assert(entry.checks.checks?.length===2,entry.id+' missing viewport')
  assert.deepEqual(entry.checks.checks.map(t=>[t.width,t.height]),sizes.map(s=>[s.width,s.height]))
  const route=url=>decodeURIComponent(new URL(url,'http://127.0.0.1/').pathname).slice(1)
  const subpages=entry.subpages.map(route)
  assert.equal(new Set(subpages).size,subpages.length,entry.id+' duplicate counted subpage')
  assert(!subpages.includes(route(entry.links.website)),entry.id+' home counted as a subpage')
  for(const test of entry.checks.checks){
   assert.equal(test.task,'passed')
   assert.deepEqual(test.failed,[])
   assert(test.changedChoice && test.keyboardAction && test.back?.ok,entry.id+' interactions at '+test.width)
   for(const state of test.pages){
    assert.equal(state.overflowX,0,state.url+' page overflow')
    assert.deepEqual(state.brokenImages,[],state.url+' image failure')
    measurements++
   }
   for(const state of test.reduced){
    assert.equal(state.enabled,true)
    assert.equal(state.overflowX,0,state.url+' reduced motion overflow')
    assert.equal(state.midpointOverflowX,0,state.url+' reduced motion midpoint overflow')
    assert.deepEqual(state.brokenImages,[],state.url+' image failure')
    reducedMeasurements++
   }
   tasks++
   const seen=new Set(test.pages.map(p=>route(p.url)))
   const seenReduced=new Set(test.reduced.filter(p=>p.enabled).map(p=>route(p.url)))
   for(const subpage of subpages){
    assert(seen.has(subpage),subpage+' missing visit at '+test.width)
    normal++
    assert(seenReduced.has(subpage),subpage+' missing reduced-motion visit at '+test.width)
    reduced++
   }
  }
  if(entry.links.interaction){
   assert.deepEqual(entry.links.interaction,entry.checks.interaction.frames.map(name=>entry.links.proof+name))
   for(const filename of entry.links.interaction)assert(entry.hashes[filename],filename)
  }
  assert.deepEqual(entry.checks,JSON.parse(fs.readFileSync(file(entry.links.proof+'checks.json'),'utf8')))
  assert.equal(entry.briefSHA256,entry.hashes[entry.links.brief],entry.id+' brief')
  for(const [input,sha] of Object.entries(entry.inputs))assert.equal(sha,entry.hashes[entry.links.source+'inputs/'+input],entry.id+' input '+input)
  for(const [name,view] of Object.entries(entry.checks.views)){
   assert.equal(view.sha256,entry.hashes[entry.links[name]],entry.id+' '+name)
   assert.equal(view.scale,1)
  }
 }
 if(entry.prescribedSeed&&Object.keys(entry.inputs).length){
  if(matches[entry.prescribedSeed])assert.deepEqual(entry.inputs,matches[entry.prescribedSeed])
  else matches[entry.prescribedSeed]=entry.inputs
 }
}
console.log('Recorded task runs',tasks,'normal states',measurements,'reduced-motion pages',reducedMeasurements)
console.log('Counted subpage visits across both widths',normal,'with reduced-motion visits',reduced)
if(process.argv.includes('--files')){
 console.log('Checked '+n+' files, matched inputs and manifest references.')
 process.exit(0)
}
const srv=await serve(results)
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 for(const viewport of sizes){
  const page=await browser.newPage({viewport,deviceScaleFactor:1})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
  await page.goto(srv.origin+'/',{waitUntil:'domcontentloaded'})
  await settle(page,180)
  assert.equal(await page.locator('article').count(),25)
  assert.equal(await page.locator('input[name=view]:checked').getAttribute('value'),'middle')
  assert.equal(await page.locator('article .middle:visible').count(),25)
  const allLinks=await page.locator('a').evaluateAll(as=>as.map(a=>a.getAttribute('href')))
  assert.equal(allLinks.length,all.views+all.sites.filter(x=>x.links.website).length)
  for(const href of new Set(allLinks)){
   assert(href&&!href.includes('..')&&!href.includes(':'),href)
   const r=await fetch(srv.origin+'/'+href,{method:'HEAD'})
   assert.equal(r.status,200,href)
  }
  for(const view of ['middle','home','end','inside','phone']){
   await page.locator('label:has(input[value="'+view+'"])').click()
   assert.equal(await page.locator('article .'+view+':visible').count(),25)
   const sizes=await page.locator('img:visible').evaluateAll(async imgs=>{for(const img of imgs)img.loading='eager';await Promise.all(imgs.map(img=>img.decode()));return imgs.map(i=>[i.naturalWidth,i.naturalHeight])})
   for(const s of sizes)assert.deepEqual(s,view==='phone'?[390,844]:[1440,900])
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),view+' overflow')
  }
  for(const group of ['extract','shop','lake','all']){
   await page.locator('label:has(input[value="'+group+'"])').click()
   assert.equal(await page.locator('article:visible').count(),group==='all'?25:3)
  }
  assert.deepEqual(errors,[])
  console.log(viewport.width+'px OK. All gallery modes, group filters, '+allLinks.length+' local links, image decodes and dimensions.')
  await page.close()
 }
 const extra=all.sites.flatMap(site=>[
  ...(site.links.interaction||[]),
  ...Object.entries(site.links).filter(([key])=>key.startsWith('scroll-')).map(([,url])=>url)
 ])
 if(extra.length){
  const page=await browser.newPage()
  await page.goto(srv.origin+'/',{waitUntil:'domcontentloaded'})
  for(const file of extra){
   const size=await page.evaluate(async file=>{
    const img=new Image()
    img.src=file
    await img.decode()
    return [img.naturalWidth,img.naturalHeight]
   },file)
   assert.deepEqual(size,file.endsWith('scroll-phone.jpg')?[390,844]:[1440,900],file)
  }
  await page.close()
  console.log('Additional interaction and literal scroll JPEGs decoded',extra.length)
 }
 console.log('Files checked',n,'Counts',all.counts,'views',all.views,'complete subpages',all.completeSubpages)
}finally{
 srv.close()
 await Promise.race([browser.close(),new Promise(resolve=>setTimeout(resolve,12500).unref())])
}
process.exit(0)
