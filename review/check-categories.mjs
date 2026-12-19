import {setup,sizes,settle,urlpath} from './browser.mjs'
import assert from 'node:assert/strict'
const app=await setup('15'),audit=[]
try {
 for (const size of sizes){
  const c=await app.fresh(size)
  try{
   for(const category of ['pan','bebidas','bolleria']){
    await c.go('index.html')
    const p=c.page
    await p.locator('a[href="carta.html#'+category+'"]').first().click()
    await settle(p,550)
    const selected=await p.locator('[data-filter][aria-pressed=true]').first().getAttribute('data-filter')
    const visible=await p.locator('[data-group]:visible').evaluateAll(xs=>xs.map(x=>x.dataset.group))
    const count=await p.locator('[data-product]:visible').count()
    const record={width:size.width,category,link:urlpath(p.url()),selected,visible,items:count}
    audit.push(record)
    assert.equal(selected,category)
    assert.deepEqual(visible,[category])
    assert(count>0)
   }
   assert.deepEqual(c.problems,{failedRequests:[],pageErrors:[],blocked:[]})
  }finally{await c.close()}
 }
 console.log(JSON.stringify(audit,null,2))
}finally{await app.close()}
process.exit(0)
