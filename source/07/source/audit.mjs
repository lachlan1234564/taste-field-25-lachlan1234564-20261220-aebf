// A dependency-free check of this shop's relative links, anchors and assets.
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {dirname,join,normalize,relative,resolve,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {products,delivery,freeFrom} from './layout.mjs';

const site = fileURLToPath(new URL('../site/',import.meta.url));
const files = new Set();
for (const item of readdirSync(site,{recursive:true,withFileTypes:true})) {
  assert(!item.isSymbolicLink(), 'Unexpected link to another folder');
  if (item.isFile()) files.add(relative(site,join(item.parentPath,item.name)));
}
const text = file => readFileSync(join(site,file),'utf8');
const pages = ['index.html','biancolilla.html','tonda-iblea.html','bag.html'];
const anchors = new Map();
const used = new Set(['index.html']);
let checked = 0;
for (const file of files) {
  if (!/\.(html|svg)$/.test(file)) continue;
  const body = text(file);
  const ids = [...body.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(ids).size,ids.length,file+' has duplicate IDs');
  anchors.set(file,new Set(ids));
}
function check(file,raw) {
  if(raw.startsWith('data:font/woff2')) return;
  assert(raw && !/^(?:\/|[\w-]+:)/.test(raw),file+' has a nonrelative link '+raw.slice(0,80));
  const [path,id]=raw.split('#');
  // A fragment-only CSS URL points to an SVG definition in the page.
  if(!path && id && file.endsWith('.css')) {
    for(const page of pages) if(text(page).includes('href="'+file+'"')) check(page,raw);
    return;
  }
  const target=path ? normalize(join(dirname(file),decodeURIComponent(path.split('?')[0]))) : file;
  assert(!target.startsWith('..'+sep)&&files.has(target),file+' is missing '+target);
  if(id) assert(anchors.get(target)?.has(id),file+' has an unresolved fragment '+raw);
  used.add(target);
  checked++;
}
for (const file of files) {
  if (!/\.(html|css|svg|js)$/.test(file)) continue;
  const body = text(file);
  assert(!/\.taste-skill\/|\.agents\/|\/Users\/|\bXMLHttpRequest\b|\bfetch\s*\(|\bsendBeacon\s*\(/.test(body),file+' includes a build path or request API');
  if(file.endsWith('.html')) {
    assert(pages.includes(file));
    assert(!/<(?:form|iframe|base)\b/.test(body));
    assert(body.includes('<html lang="en"') && /<title>[^<]+<\/title>/.test(body));
    const catalog=JSON.parse(body.match(/<script type="application\/json" id="catalog">(.+?)<\/script>/)[1]);
    assert.deepEqual(catalog,{oils:products.map(({id,name,price})=>({id,name,price})),delivery,freeFrom});
    for(const [,refs] of body.matchAll(/\saria-(?:controls|labelledby|describedby)="([^"]+)"/g))
      for(const id of refs.split(' ')) assert(anchors.get(file).has(id),file+' missing '+id);
    for(const [img] of body.matchAll(/<img [^>]+>/g)) assert(/\salt="/.test(img),file+' image lacks alt');
    for(const [,set] of body.matchAll(/\ssrcset="([^"]+)"/g))
      for(const src of set.split(',')) check(file,src.trim().split(/\s+/)[0]);
  }
  if(/\.(html|svg)$/.test(file))
    for(const [,path] of body.matchAll(/\s(?:src|href|xlink:href)="([^"]+)"/g)) check(file,path);
  if(/\.(css|svg)$/.test(file))
    for(const [,path] of body.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) check(file,path.trim());
}
for (const page of pages) assert(used.has(page),'Unlinked page '+page);
for (const file of files) if(!/\.(txt|md)$/.test(file)) assert(used.has(file),'Unreferenced asset '+file);
for (const [a,b] of [['CREDITS.md','CREDITS.md'],['assets/TASTE-LICENSE.txt','.agents/skills/design-taste-frontend/LICENSE']]) {
  assert.equal(text(a),readFileSync(resolve(site,'..',b),'utf8'));
}
assert(text('assets/type/OFL.txt').includes('SIL OPEN FONT LICENSE Version 1.1'));
console.log('PASS',pages.length,'pages,',files.size,'files,',checked,'references. All local links, anchors, assets and licences accounted for.');
