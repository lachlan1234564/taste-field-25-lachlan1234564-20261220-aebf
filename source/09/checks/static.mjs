// Offline validation using Node only.
import { readFile, readdir, stat } from 'node:fs/promises'
import { resolve, dirname, extname, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { strict as assert } from 'node:assert'
import { walks } from '../source/trips.mjs'

const base = fileURLToPath(new URL('../site/',import.meta.url))
const files = (await readdir(base,{recursive:true})).sort()
const pages = files.filter(file=>extname(file)==='.html')
assert.deepEqual(pages,['index.html','packing.html','reserve.html','review.html','route.html'])
const ids = new Map(), refs = [], used = new Set(['index.html','assets/fonts/OFL.txt'])
const pathFor = name => resolve(base,name)
let bytes = 0
for (const file of files) {
  const info=await stat(pathFor(file))
  if(info.isDirectory()) continue
  assert.ok(info.size>0,'Empty file '+file)
  bytes+=info.size
  assert(!file.includes('node_modules')&&!file.includes('.taste-skill')&&!file.includes('SKILL.md'))
  const ext=extname(file)
  assert(['.html','.css','.js','.webp','.woff2','.txt','.svg'].includes(ext),file)
  if(!['.html','.css','.js'].includes(ext)) continue
  const source=await readFile(pathFor(file),'utf8')
  assert(!/https?:\/\/(?!www\.w3\.org\/2000\/svg)|localhost|\.agents\/|\.taste-skill|PLACEHOLDER|TODO\b/i.test(source),'External reference or unfinished content in '+file)
  assert(!/\b(?:fetch|XMLHttpRequest|sendBeacon|WebSocket|window\.open|localStorage|sessionStorage)\b|<form\b|<iframe\b|mailto:|tel:/.test(source),'Network or storage API in '+file)
  if(ext==='.html') {
    assert.equal((source.match(/<h1\b/g)||[]).length,1)
    assert(source.startsWith('<!doctype html>')&&source.includes('lang="en-GB"'))
    const list=[...source.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1])
    assert.equal(new Set(list).size,list.length,'Duplicate id in '+file)
    ids.set(file,list)
    for (const [match] of source.matchAll(/<img\b[^>]*>/g)) assert(/\salt="/.test(match),'Missing alt text in '+file)
    for (const [,ref] of source.matchAll(/\s(?:href|src)="([^"]+)"/g)) refs.push({file,ref})
    for(const [,set] of source.matchAll(/\ssrcset="([^"]+)"/g)) {
      for (const candidate of set.split(',')) refs.push({file,ref:candidate.trim().split(/\s+/)[0]})
    }
    for(const [,id] of source.matchAll(/\s(?:aria-controls|aria-labelledby|aria-describedby|for)="([^"]+)"/g)) {
      for (const item of id.split(' ')) assert(list.includes(item),'Missing label '+item+' in '+file)
    }
    const data=JSON.parse(source.match(/<script type="application\/json" id="guide-data">(.+?)<\/script>/)[1])
    assert.deepEqual(data.walks.map(w=>[w.distance,w.price]),[[6,32],[14,56]])
    if(file==='index.html') assert((source.match(/<section\b/g)||[]).length>=8)
  }
  if(ext==='.css') {
    for(const [,ref] of source.matchAll(/url\(["']?([^"')]+)["']?\)/g)) refs.push({file,ref})
  }
}
for(const {file,ref} of refs) {
  assert(!/^(?:\/|[a-z]+:)/i.test(ref),'Absolute path '+ref)
  const [url,id]=ref.split('#')
  const target=url.split('?')[0]
  const path=target?resolve(dirname(pathFor(file)),target):pathFor(file)
  assert(path.startsWith(base),'Link outside site: '+ref)
  const local=relative(base,path).split(sep).join('/')
  assert(files.includes(local),'Missing '+local+' from '+file)
  if(id) assert(ids.get(local).includes(id),'Missing target '+ref+' in '+file)
  used.add(local)
}
for (const file of files) if (extname(file) && !used.has(file)) throw Error('Unreferenced file '+file)
for(const walk of walks) {
  const date=new Date(walk.iso+'T12:00:00Z')
  const expected=new Intl.DateTimeFormat('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(date).replace(',','')
  assert.equal(walk.date,expected)
  assert.equal(walk.price,walk.distance===6?32:56)
}
console.log('PASS',pages.length,'pages,',refs.length,'relative references,',(bytes/1024/1024).toFixed(2),'MiB. Local links, identifiers, dates, walk data and assets verified.')
