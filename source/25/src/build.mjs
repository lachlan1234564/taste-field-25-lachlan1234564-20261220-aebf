/* Build the offline pages and the standalone local client from the two CC0 inputs. */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { resolve, dirname } from 'node:path'
import { pageMarkup } from './templates.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const read = path => readFileSync(resolve(root, path), 'utf8')
const write = (path, value) => writeFileSync(resolve(root,'site',path),value)
const sources = Object.fromEntries(['exports','roles'].map(id=>[id,read('inputs/'+id+'.html')]))
const logic = read('src/rill-core.js').replace('/* INPUT_DOCUMENTS */ {}', () => JSON.stringify(sources, null, 2))
write('rill.js',logic)
const api = createRequire(import.meta.url)('../site/rill.js')
mkdirSync(resolve(root,'site','api'), { recursive:true })
for (const {id, url} of api.pages) {
  const data=api.convert({url,format:'json'})
  write('api/'+id+'.json',JSON.stringify(data,null,2)+'\n')
  write('api/'+id+'.md',api.convert({url,format:'markdown'})+'\n')
}
for (const name of ['index','quickstart','usage']) write(name+'.html',pageMarkup(name,api))
console.log('Built index.html, quickstart.html, usage.html, rill.js and four local responses.')
