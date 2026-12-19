export async function test({p,expect,mark,press,record,burst,back,settle,text,check,path}){
 const el=s=>p.locator(s).first(),click=async(s,ms=430)=>{await el(s).click();await settle(ms)}
 const b='[data-row="biancolilla"]',t='[data-row="tonda-iblea"]',plus=' [data-step="1"]'
 const totals=async(label,mild,peppery)=>{
   const subtotal=mild*24+peppery*29,fee=subtotal>=60?0:5
   const expected=['€'+subtotal,fee?'€5':'Free','€'+(subtotal+fee)]
   const result=await Promise.all(['subtotal','delivery','total'].map(async key=>(await text('.summary [data-'+key+']')).trim()))
   const n=Number(await text('.shop-nav [data-bag-count]'))
   expect(n===mild+peppery&&result.join('/')===expected.join('/'),label,{count:n,amounts:result})
   return result
 }
 const names=await text('#oils')
 expect(['Biancolilla','Tonda Iblea','€24','€29'].every(v=>names.includes(v)),'Both names and unit prices are in the comparison',names.slice(0,400))
 for(const [i,id,dish] of [[0,'biancolilla','focaccia'],[1,'tonda-iblea','tomato'],[0,'biancolilla','focaccia']]){
  await click('[data-dish="'+i+'"]',820)
  const target='#dish-'+i
  const result={dish:await text('[data-dish="'+i+'"]'),copy:await text(target+' p'),link:await el(target+' a').getAttribute('href'),alt:await el(target+' img').getAttribute('alt')}
  expect(await el(target).isVisible()&&result.link===id+'.html'&&result.copy.toLowerCase().includes(dish)&&result.alt.toLowerCase().includes(dish),'Serving suggestion, image and link for '+dish,result)
 }
 await click('#dish-0 a');await record('inside',800)
 expect(path().endsWith('/biancolilla.html'),'Focaccia leads to the mild bottle',path())
 await press(el('[data-photo="1"]'),'Enter')
 expect(await el('[data-view="1"]').isVisible()&&await el('[data-photo="1"]').getAttribute('aria-pressed')==='true','Keyboard shows the serving view')
 await click('.buy-button');await click('[data-dismiss]');await click('.alternative a');await mark('Tonda Iblea')
 expect(path().endsWith('/tonda-iblea.html')&&(await text('.shop-nav [data-bag-count]')).trim()==='1','Second product retains first bottle',path())
 await click('.buy-button');await click('[data-view-bag]');await mark('Bag')
 const mixed=await totals('One of each with delivery',1,1)
 await back(/tonda-iblea\.html/)
 expect((await text('.shop-nav [data-bag-count]')).trim()==='2','Back retains both choices')
 await click('.shop-nav a[href="bag.html"]')
 await el(b+plus).scrollIntoViewIfNeeded()
 await burst('Increase the mild quantity from one to two and remove the delivery charge',()=>el(b+plus).click(),760)
 const trio=await totals('Three bottles qualify for free delivery',2,1)
 await p.reload({waitUntil:'domcontentloaded'});await settle(760)
 await totals('Free delivery survives reload',2,1)
 await click('[data-review]')
 const review=await text('dialog[open]')
 expect(['Biancolilla','Tonda Iblea','€77','Free'].every(k=>review.includes(k)),'Local review shows both lines and the delivered total',review)
 await p.keyboard.press('Escape');await settle()
 expect(!await el('dialog[open]').count(),'Escape closes order review')
 await el(b+' input').fill('1');await el(b+' input').press('Enter');await settle()
 await totals('Typing one mild bottle restores the €5 charge',1,1)
 await click('[data-remove="biancolilla"]');await totals('Removing mild leaves the peppery bottle',0,1)
 await click('[data-undo]');await totals('Undo restores the mixed order',1,1)
 await click('[data-remove="biancolilla"]');await click('[data-dismiss]');await click(t+plus)
 const peppery=await totals('Two peppery bottles still incur delivery',0,2)
 check.changedChoice={mixed,trio,peppery}
}
