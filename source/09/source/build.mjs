import { cp, mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { documentFor } from './shared.mjs'
import { sun } from './art.mjs'
import homePage from './home.mjs'
import { routePage, packingPage } from './guide.mjs'
import { reservePage, reviewPage } from './reservation.mjs'

const dir = new URL('../site/', import.meta.url)
await mkdir(new URL('assets/icons/',dir),{recursive:true})
await cp(new URL('assets/',import.meta.url),new URL('assets/',dir),{recursive:true})
const pages = [
  ['index','Guided coastal walks in Pembrokeshire','Explore two guided walks from Stackpole Quay in Wales. Compare a 6 km morning at £32 with a 14 km day at £56 per person.', homePage],
  ['route','Route guide','Follow the walks to Barafundle Bay and Stackpole Head on an illustrated map. Compare times, terrain and stops.',routePage],
  ['packing','What to bring','Check off walking gear, food and water for your day on the Pembrokeshire coast.',packingPage],
  ['reserve','Reserve a walk','Choose a guided walk and see the total for your party. Preview only, with no payment or submission.', reservePage],
  ['review','Reservation review','Review your selected departure, meeting point, party size and price. No booking or payment is made.', reviewPage]
]
for (const [file,title,description,render] of pages) {
  await writeFile(new URL(file+'.html',dir),documentFor(file,title,description,render()))
}
const favicon=sun().replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" style="color:#17504b;--sun:#e8a427" ')
await writeFile(new URL('assets/icons/sun.svg',dir),favicon)

// A shallow irregular cut carries the page colour into the landscape.
let s = 3736873636
const rand = () => ((s = (Math.imul(1664525, s) + 1013904223) >>> 0) / 2 ** 32)
let edge='M0 10', offset=0
for(let x=0; x<1920; x+=1) {
  offset=offset*.83+(rand()-.5)*2.1
  const y=12+Math.sin(x*.013)*2.2+Math.cos(x*.027)*1.8+Math.sin(x*.062)*1.2+Math.sin(x*.0047)*2.1+offset+rand()*1.55
  edge+=' '+x+','+y.toFixed(1)
}
await writeFile(new URL('assets/icons/paper.svg',dir),`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 26" preserveAspectRatio="none"><path fill="#f8f7ef" d="${edge} 1920,12V26H0Z"/></svg>`)
console.log('Built '+pages.length+' HTML pages and 2 SVG assets in '+fileURLToPath(dir))
