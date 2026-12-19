// Check the deployable folder in isolation, including relative resources and fragments.
import {readFileSync,readdirSync,statSync} from 'node:fs'
import {resolve,relative,dirname} from 'node:path'
import assert from 'node:assert/strict'
import {run} from './chrome.mjs'
import {withSubfolder} from './interaction.mjs'

const root=resolve('site')
const files=readdirSync(root,{recursive:true}).map(name=>resolve(root,name)).filter(p=>statSync(p).isFile())
const pages=files.filter(p=>p.endsWith('.html'))
const contents=file=>readFileSync(file,'utf8')
const referenced=new Set()
function check(path,from) {
  if(!path || path.startsWith('data:'))return
  assert(!/^(?:[a-z]+:|\/|\\)/i.test(path),'Absolute resource: '+path)
  const [address,hash]=path.split('#')
  const raw=decodeURIComponent(address.split('?')[0])
  const target=raw ? resolve(dirname(from),raw) : from
  assert(files.includes(target),relative(root,from)+' refers to missing file: '+path)
  if(hash) assert(contents(target).includes('id="'+hash+'"'),'Bad anchor: '+path)
  referenced.add(target)
}
for(const item of files) {
  assert(!/\.agents|\.taste-skill|^inputs|~$|\.DS_Store/.test(relative(root,item)))
  if(!item.endsWith('.css') && !item.endsWith('.html'))continue
  const content=contents(item)
  if(item.endsWith('.html')){
    assert(!content.includes('${') && !content.includes('<!--'),'Template text remains in '+item)
    assert(!/<form\b|mailto:|tel:|\btarget="_blank"/i.test(content),'Non-local action: '+item)
    for(const [,field] of content.matchAll(/\b(?:src|href)="([^"]+)"/g)) check(field,item)
    for(const [,set] of content.matchAll(/\bsrcset="([^"]+)"/g)){
      for(const part of set.split(',')) check(part.trim().split(' ')[0],item)
    }
  } else {
    for(const [,resource] of content.matchAll(/url\(["']?([^)]*?)["']?\)/g)) check(resource,item)
  }
}
assert.equal(pages.length,6)
assert(contents(resolve(root,'index.html')).match(/<section /g).length>=8)
for(const path of files.filter(f=>/\.(jpg|css|webp|svg|js)$/.test(f))) assert(referenced.has(path),'Unreferenced file '+path)
console.log(pages.length,'HTML pages,',referenced.size,'local resources and every static fragment OK.')
await withSubfolder(async base=>run(async({go,viewport,evaluate})=>{
  await viewport(1280,850)
  for(const page of pages){
    const name=relative(root,page)
    await go(base+name)
    const result=await evaluate(async()=>{
      const tags=[...document.querySelectorAll('[id]')].map(el=>el.id)
      const icons=[...document.querySelectorAll('button,a,input,select,textarea')].filter(el=>!(el.innerText?.trim()||el.ariaLabel||el.getAttribute('aria-labelledby')||el.labels?.length))
      const ids=[...document.querySelectorAll('[aria-controls],[aria-describedby],[aria-labelledby]')].flatMap(el=>['aria-controls','aria-describedby','aria-labelledby'].map(a=>el.getAttribute(a))).filter(Boolean)
      const photos=[...document.images].filter(img=>!img.closest('dialog'))
      await Promise.all(photos.map(img=>{img.loading='eager';return img.decode().catch(()=>{})}))
      return {
        language:document.documentElement.lang,
        headings:document.querySelectorAll('h1').length,
        duplicate:tags.length!==new Set(tags).size,
        unlabeled:icons.map(el=>el.outerHTML.slice(0,120)),
        noRef:ids.filter(id=>!document.getElementById(id)),
        images:photos.filter(el=>!el.hasAttribute('alt')||!el.naturalWidth).map(el=>el.src),
        fonts:document.fonts.check('16px Figtree'),
        links:[...document.links].map(a=>a.getAttribute('href')),
      }
    })
    for(const path of result.links) check(path,page)
    delete result.links
    assert.deepEqual(result,{language:'de-AT',headings:1,duplicate:false,unlabeled:[],noRef:[],images:[],fonts:true},name)
    console.log(name,'language, heading, IDs, labels, references, images & local type OK.')
  }
}))
