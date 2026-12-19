// Offline integrity checks. Run from any directory with Node 22+.
import { readdirSync,readFileSync,statSync,existsSync } from 'node:fs';
import { resolve,dirname,relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { Script } from 'node:vm';
import { shows,conflicts } from '../source/festival.mjs';
const dir = fileURLToPath(new URL('../site/',import.meta.url));
const html = readdirSync(dir).filter(x=>x.endsWith('.html'));
const read = file => readFileSync(resolve(dir,file),'utf8');
const counts={pages:0,references:0,sections:0};
function local(file,url) {
  if(url.startsWith('data:font/woff2;base64,')) return;
  assert(!url.startsWith('/') && !/^[a-z]+:/i.test(url),file+' contains a nonrelative reference '+url.slice(0,80));
  const [path,hash] = url.split('#');
  const target = path ? resolve(dirname(file),path) : file;
  assert(!relative(dir,target).startsWith('..'),path+' escapes the bundle');
  assert(existsSync(target) && statSync(target).isFile(),relative(dir,file)+' references missing '+url);
  if (hash) assert(read(target).includes('id="'+hash+'"'),'Unknown fragment '+url);
  counts.references++;
}
for(const name of html) {
  const file=resolve(dir,name),body=read(file);
  assert.match(body,/<html lang="en-GB">/);
  assert.equal((body.match(/<h1\b/g)||[]).length,1,name);
  assert(!/<form\b|<iframe\b|<object\b|onclick=|javascript:|<base\b/i.test(body),name);
  const ids=[...body.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(ids.length,new Set(ids).size,'Duplicate ID in '+name);
  for(const [,url] of body.matchAll(/\s(?:href|src)="([^"]*)"/g)) local(file,url);
  for(const [tag] of body.matchAll(/<img\b[^>]*>/g)) assert(tag.includes('alt='),name+' needs alt text');
  for(const [,refs] of body.matchAll(/aria-(?:labelledby|describedby|controls)="([^"]+)"/g))
    for(const id of refs.split(' ')) assert(ids.includes(id),'Missing ARIA reference '+id);
  const data=JSON.parse(body.match(/id="festival-data">(.+?)<\/script>/)[1]);
  assert.equal(data.shows.length,6);
  assert.equal(data.conflicts.length,2);
  for(const [,id] of body.matchAll(/data-(?:row|save|remove|play)="([^"]*)"/g))
    assert(shows.some(s=>s.id===id),name+' unknown act '+id);
  if(name==='index.html') counts.sections=(body.match(/<section\b/g)||[]).length;
  counts.pages++;
}
assert.equal(counts.pages,10);
assert.equal(counts.sections,8);
assert.equal(new Set(shows.map(s=>s.stage)).size,2);
assert.deepEqual(conflicts.map(c=>[c.a.id,c.b.id,c.duration]),[
  ['soft-relay','kito-vale',20], ['glass-index','eri-fold',30]
]);
for(const s of shows) {
  assert(html.includes(s.id+'.html'));
  assert(read(s.id+'.html').includes(s.from+'–'+s.to));
  local(resolve(dir,'index.html'),'assets/audio/'+s.id+'.mp3');
  local(resolve(dir,'index.html'),'assets/images/'+s.id+'.jpg');
}
for (const item of readdirSync(dir,{recursive:true})) {
  const file=resolve(dir,item);
  if(item.endsWith('.js')) {
    const js=read(file);
    new Script(js,{filename:item});
    assert(!/\b(fetch|XMLHttpRequest|sendBeacon|WebSocket|document\.cookie)\b/.test(js),'Unexpected external API in '+item);
  } else if(item.endsWith('.css')) {
    for(const [,url] of read(file).matchAll(/url\(["']?([^"')]+)["']?\)/g)) local(file,url);
  }
}
console.log('Verified the static bundle.',counts);
