export async function test({p,expect,log,mark,press,record,burst,back,settle,text,check,path}){
 const el=s=>p.locator(s).first(),click=async s=>{await el(s).click();await settle(430)}
 const b='[data-item=biancolilla]',t='[data-item=tonda-iblea]',plus=' [data-step="1"]',minus=' [data-step="-1"]'
 const at=async(label,subtotal,fee,delivered)=>{
   const values=await Promise.all(['subtotal','delivery','total'].map(async key=>(await text(el('[data-'+key+']:visible'))).trim()))
   expect(values.join('/')===[subtotal,fee,delivered].join('/'),label,values)
   return values
 }
 await click('.opening .ts-button');await settle(350)
 const comparison=await text('#oils')
 expect(['Biancolilla','Tonda Iblea','€24','€29'].every(v=>comparison.includes(v)),'Compare both oils and prices',comparison.slice(0,290))
 await click('.choice:first-child'+plus);await click('.choice:first-child .details-link');await record('inside',850)
 expect(path().includes('biancolilla.html')&&(await text('[data-estimate]')).includes('€53'),'Two mild bottles carry to the detail estimate',await text('[data-estimate]'))
 await click('.flavours a[href^="tonda-iblea"]');await mark('Peppery oil')
 expect(path().includes('tonda-iblea.html')&&(await text('[data-estimate]')).includes('€63'),'Flavour switch keeps two bottles',await text('[data-estimate]'))
 await back(/biancolilla\.html/)
 await press(el('[data-photo="1"]'),'Enter')
 expect((await el('[data-photo="1"]').getAttribute('aria-pressed'))==='true','Show serving view with keyboard')
 await click('[data-buy] .add')
 await at('Mild pair in the bag panel','€48','€5','€53')
 await click('dialog[open] '+b+minus);await click('.drawer-lines [data-add=tonda-iblea]')
 const mixed=await at('One of each in the panel','€53','€5','€58')
 await click('.drawer-end .ts-button');await mark('Full bag')
 await at('Panel and bag agree','€53','€5','€58')
 await el(b+plus).scrollIntoViewIfNeeded()
 await burst('Add a second mild bottle and remove the delivery charge',()=>el(b+plus).click(),840)
 const trio=await at('Three bottles qualify for free delivery','€77','Free','€77')
 await click('[data-open-review]')
 expect((await text(el('dialog[open] [data-total]'))).includes('€77'),'Order review includes delivery',await text(el('dialog[open] [data-total]')))
 await p.keyboard.press('Escape');await settle()
 expect(await el('[data-open-review]').evaluate(e=>document.activeElement===e),'Escape restores review focus')
 await click('[data-remove=biancolilla]');await at('Removing mild bottles restores the delivery charge','€29','€5','€34')
 await click('[data-undo]');await at('Undo restores free delivery','€77','Free','€77')
 await click('[data-remove=biancolilla]');await click(t+plus)
 const peppery=await at('Two peppery bottles still incur delivery','€58','€5','€63')
 await p.reload({waitUntil:'domcontentloaded'});await settle(730)
 await at('Reload keeps the two peppery bottles and the fee','€58','€5','€63')
 check.changedChoice={mixed,trio,peppery}
}
