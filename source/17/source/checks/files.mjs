// Node only. Check the complete, assembled tree including srcset alternatives.
import {readFileSync, readdirSync, statSync, existsSync} from 'node:fs';
import {join, relative, resolve, sep, extname, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

const root = fileURLToPath(new URL('../../site/', import.meta.url));
const files = readdirSync(root, {recursive:true}).filter(file => statSync(join(root, file)).isFile());
const read = file => readFileSync(join(root, file), 'utf8');
const pages = files.filter(file => file.endsWith('.html'));
const ids = new Map();
let checks = 0;
for (const page of pages) {
  const html = read(page);
  const elements = Array.from(html.matchAll(/\sid="([^"]+)"/g), m=>m[1]);
  assert.equal(new Set(elements).size, elements.length, page + ' has duplicate IDs');
  assert.equal((html.match(/<h1(?:\s|>)/g)||[]).length, 1, page+' needs one h1');
  assert(html.startsWith('<!doctype html>') && html.includes('lang="en"'));
  assert(!/<form\b|<iframe\b|<script(?![^>]*src=)/i.test(html), 'Unexpected form or embedded code in ' + page);
  for (const tag of html.matchAll(/<img\b[^>]*>/g)) {
    for (const attr of ['alt','width','height']) assert(tag[0].includes(' '+attr+'='), 'Missing '+attr+' in '+page);
  }
  ids.set(page, new Set(elements));
}

const referenced = new Set(['index.html']);
const check = (file, href) => {
  checks++;
  assert(!/^(?:\/|[a-z][a-z+.-]*:)/i.test(href), 'Non-relative link in ' + file + ' ' + href);
  const [part, hash] = href.split('#');
  const path = part.split('?')[0];
  const target = path ? relative(root, resolve(root,dirname(file),decodeURIComponent(path))) : file;
  assert(!target.startsWith('..' + sep), 'Link escapes site in ' + file);
  assert(existsSync(join(root,target)), 'Missing asset ' + target + ' linked from ' + file);
  if (hash && ids.has(target)) assert(ids.get(target).has(hash), 'Missing anchor in ' + file + ' ' + href);
  referenced.add(target);
};
for (const file of files) {
  assert(!/(?:\.taste-skill|\.agents|node_modules|\.DS_Store|\.map$)/.test(file));
  if (extname(file) === '.html') {
    for (const [,url] of read(file).matchAll(/\s(?:src|href)="([^"]+)"/g)) check(file,url);
    for (const [,set] of read(file).matchAll(/\ssrcset="([^"]+)"/g)) {
      for (const pair of set.split(',')) check(file,pair.trim().split(/\s+/)[0]);
    }
    for (const [,id] of read(file).matchAll(/\s(?:for|aria-labelledby|aria-describedby|aria-controls)="([^"]+)"/g)) {
      for (const anchor of id.split(' ')) check(file, '#' + anchor);
    }
  } else if (extname(file) === '.css') {
    for (const [,url] of read(file).matchAll(/url\(["']?([^"')]+)["']?\)/g)) check(file,url);
  }
}
const orphans = files.filter(x => !referenced.has(x) && !x.endsWith('.txt'));
assert.deepEqual(orphans, [], 'Unreferenced files');
console.log(pages.length + ' documents, '+ files.length +' package files, '+checks+' local references checked.');
