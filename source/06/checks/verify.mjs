// A dependency-free preflight for the static distribution. Run with Node 22+.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { Script } from 'node:vm';
import { posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const folder = fileURLToPath(new URL('../site/', import.meta.url));
const files = readdirSync(folder, { recursive: true })
  .filter(name => statSync(folder + name).isFile())
  .map(name => name.replaceAll('\\', '/'));
const names = new Set(files);
const read = name => readFileSync(folder + name, 'utf8');
const pages = files.filter(name => name.endsWith('.html')).sort();
assert.deepEqual(pages, ['editions.html', 'index.html', 'order.html', 'reader.html']);
const used = new Set(pages);
let references = 0;

// Resolve paths relative to their containing document, including CSS url().
function check(from, url) {
  assert(url && !/^(?:[\w+.-]+:|[/\\])/.test(url), `${from} has a non-relative reference ${url}`);
  const [ref, hash] = url.split('#');
  const path = decodeURIComponent(ref.split('?')[0]);
  const dest = path ? posix.join(posix.dirname(from), path) : from;
  assert(names.has(dest), `${from} references missing file ${dest}`);
  if (hash) assert(read(dest).includes('id="' + hash + '"'), `Missing target ${dest}#${hash}`);
  used.add(dest);
  references++;
}

for (const file of files) {
  assert(statSync(folder + file).size > 0, `Empty file ${file}`);
  if (file.endsWith('.js')) {
    const source = read(file);
    new Script(source, { filename: file });
    assert.doesNotMatch(source, /\b(fetch|XMLHttpRequest|WebSocket|sendBeacon|document\.cookie)\b/);
  }
  if (file.endsWith('.css')) {
    for (const [, path] of read(file).matchAll(/url\(\s*["']?([^"')\s]+)/g)) check(file, path);
  }
  if (!file.endsWith('.html')) continue;
  const source = read(file);
  assert.match(source, /<html lang="en">/);
  assert.match(source, /connect-src 'none'/);
  assert.match(source, /form-action 'none'/);
  assert.doesNotMatch(source, /<(form|base|iframe|object|embed)\b/i);
  const ids = [...source.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length, `Duplicate ID on ${file}`);
  for (const [, url] of source.matchAll(/\s(?:href|src)="([^"]*)"/g)) check(file, url);
  for (const [, list] of source.matchAll(/\ssrcset="([^"]+)"/g)) {
    for (const choice of list.split(',')) check(file, choice.trim().split(/\s+/)[0]);
  }
  for (const [img] of source.matchAll(/<img\b[^>]*>/g)) {
    for (const attr of ['alt', 'width', 'height']) assert(img.includes(' ' + attr + '="'), `${file} needs ${attr} on ${img}`);
  }
  for (const [, group] of source.matchAll(/\saria-(?:labelledby|describedby|controls)="([^"]+)"/g)) {
    for (const id of group.split(' ')) assert(ids.includes(id), `${file} refers to missing ID ${id}`);
  }
}

// Include the variants loaded by the gallery, ink switcher and reader scripts.
for (const size of ['', '-sm']) {
  for (const view of ['paperback', 'hardback', 'arch', 'shore', 'back']) {
    check('index.html', 'assets/books/' + view + size + '.webp');
  }
  for (let n = 1; n <= 10; n++) {
    check('reader.html', 'assets/reader/spread-' + String(n).padStart(2, '0') + size + '.webp');
  }
}
for (const plate of ['both', 'blue', 'red']) check('index.html', 'assets/photos/proof-' + plate + '.webp');
for (const font of ['familjen-grotesk', 'newsreader']) {
  const path = 'assets/fonts/' + font + '/OFL.txt';
  assert.match(read(path), /SIL OPEN FONT LICENSE/i);
  used.add(path);
}
assert.deepEqual(files.filter(file => !used.has(file)), [], 'Unexpected files in distribution');
console.log(`Verified ${pages.length} pages, ${files.length} files and ${references} local references.`);
