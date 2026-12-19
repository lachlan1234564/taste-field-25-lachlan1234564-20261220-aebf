/* Check the generated site on disk, with no server or package installation.
   These checks target the HTML and CSS conventions used by this generator. */
import assert from 'node:assert/strict';
import { readdir, readFile, stat } from 'node:fs/promises';
import { posix as path } from 'node:path';
import { Script } from 'node:vm';
import { studies, samples, entries, sample } from './parts.mjs';
import { grainKey } from './grain-key.mjs';

const root = new URL('../site/', import.meta.url);
const files = new Set();
for (const filename of await readdir(root, {recursive:true})) {
  const name = filename.replaceAll('\\', '/');
  if ((await stat(new URL(name,root))).isFile()) files.add(name);
}
const read = name => readFile(new URL(name,root),'utf8');
const pages = [...files].filter(f => f.endsWith('.html'));
const expected = ['index', 'specimen', 'compare', 'notebook', ...studies.map(s=>s.id)];
assert.deepEqual(pages.sort(), expected.map(f=>f+'.html').sort());
assert.equal(studies.length, 3);
assert.equal(samples.length, 6);
assert.equal(new Set(samples.map(item=>item.id)).size, samples.length);
assert.equal(new Set(samples.map(item=>item.code)).size, samples.length);
assert.deepEqual(entries.map(e=>e.id), studies.map(s=>s.id));
assert.deepEqual(studies.flatMap(s=>s.samples).sort(), samples.map(s=>s.id).sort());
for (const study of studies) {
  assert.equal(study.samples.length,2);
  for (const id of study.samples) {
    const item = sample(id);
    assert.equal(item.study, study.id);
    assert.ok(item.size>0 && Number.isFinite(item.size));
  }
  assert.ok(study.notes.length);
  for (const note of study.notes) {
    assert.ok(note.x>0 && note.x<100 && note.y>0 && note.y<100);
    assert.ok(note.name && note.text);
  }
}
assert.equal(await read('assets/grain-key.svg'), grainKey(), 'Rebuild the grain key');
assert.match(await read('assets/type/OFL.txt'), /SIL OPEN FONT LICENSE/i);
assert.match(await read('assets/LICENSE.txt'), /MIT License/);

const ids = new Map();
const links = [];
const titles = new Set();
const assets = new Set();
const attr = (html,key) => [...html.matchAll(new RegExp('\\s'+key+'="([^"]*)"','g'))].map(m=>m[1]);
for (const name of files) {
  if (name.endsWith('.js')) {
    const code = await read(name);
    new Script(code, {filename:name});
    assert.doesNotMatch(code, /\b(fetch|XMLHttpRequest|WebSocket|sendBeacon)\s*\(/);
  }
  if (name.endsWith('.css')) {
    const css = await read(name);
    assert.doesNotMatch(css, /@import\b/);
    for (const [,url] of css.matchAll(/url\(\s*['"]?([^'")\s]+)['"]?\s*\)/g)) {
      if (!url.startsWith('data:font/woff2;base64,')) links.push([name,url]);
    }
  }
  if (!pages.includes(name)) continue;
  const html = await read(name);
  assert.match(html, /<html lang="en">/);
  assert.match(html, /name="viewport"/);
  assert.match(html, /<main id="main">/);
  assert.doesNotMatch(html, /<form\b|<iframe\b|<base\b|\bundefined\b|\[object Object\]/i);
  assert.equal((html.match(/<h1\b/g)||[]).length,1,name+' main title');
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  assert.ok(title && !titles.has(title),name+' needs a unique title');
  titles.add(title);
  const anchors = attr(html,'id');
  assert.equal(anchors.length,new Set(anchors).size,name+' contains a duplicate id');
  ids.set(name,new Set(anchors));
  for (const img of html.matchAll(/<img\b[^>]*>/g)) {
    for (const key of ['src','alt','width','height']) assert.equal(attr(img[0],key).length,1,name+' missing '+key+' on '+img[0]);
  }
  for (const value of [...attr(html,'for'),...attr(html,'aria-labelledby')]) {
    for (const id of value.split(' ')) assert.ok(ids.get(name).has(id),name+' missing #'+id);
  }
  for (const url of [...attr(html,'src'), ...attr(html,'href')]) links.push([name,url]);
  for (const set of attr(html,'srcset')) {
    for (const item of set.split(',')) links.push([name,item.trim().split(/\s+/)[0]]);
  }
}

// Resolve links from a deliberately nested base, as on a subfolder host.
const prefix = 'https://offline.invalid/museum/river/silt/';
const graph = new Map(pages.map(name => [name, new Set()]));
for (const [from,raw] of links) {
  const key = from+' → '+raw.slice(0,120);
  assert.ok(raw && !/^(?:[a-z]+:|[\/\\])/i.test(raw), 'Expected a relative link in '+key);
  const url = new URL(raw.replaceAll('&amp;', '&'), prefix + from);
  assert.ok(url.href.startsWith(prefix),'Escapes site folder in '+key);
  const dest = decodeURIComponent(url.pathname.slice(new URL(prefix).pathname.length));
  assert.ok(files.has(dest),'Missing file in '+key);
  if (url.hash) assert.ok(ids.get(dest)?.has(url.hash.slice(1)), 'Missing fragment in '+key);
  if (pages.includes(dest)) graph.get(from)?.add(dest);
  else assets.add(dest);
  const query = url.searchParams;
  for (const id of ['sample','left','right']) if(query.has(id)) assert.ok(sample(query.get(id)), 'Unknown sample in '+key);
  if (query.has('left')) assert.notEqual(query.get('left'),query.get('right'),key);
}
const reachable = new Set(['index.html']);
for (const current of reachable) for (const next of graph.get(current)) reachable.add(next);
assert.deepEqual([...reachable].sort(),pages);
for (const name of files) {
  assert.ok(pages.includes(name) || assets.has(name) || ['OFL.txt','LICENSE.txt'].includes(path.basename(name)), 'Unused file '+name);
}
console.log('OK · '+pages.length+' linked pages · '+assets.size+' local assets · '+links.length+' link and asset references');
