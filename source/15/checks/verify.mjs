// Offline consistency check for the unpacked site. Requires Node only.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';

const root = fileURLToPath(new URL('../site/', import.meta.url));
const files = readdirSync(root, { recursive: true }).filter(path => statSync(join(root, path)).isFile());
const read = path => readFileSync(join(root, path), 'utf8');
const pages = ['index.html', 'carta.html', 'recogida.html'];
const source = Object.fromEntries(pages.map(page => [page, read(page)]));
const ids = Object.fromEntries(pages.map(page =>
  [page, [...source[page].matchAll(/\bid="([^"]+)"/g)].map(match => match[1])]));
const used = new Set(pages);
let links = 0;
function reference(from, value) {
  assert(value && !/^(?:\/|[a-z][\w+.-]*:)/i.test(value), 'Expected relative link in ' + from + ' → ' + value);
  const [path, fragment] = value.split('#');
  const destination = path ? resolve(root, dirname(from), path) : join(root, from);
  assert(destination.startsWith(root), 'Path leaves site → ' + value);
  const name = destination.slice(root.length).split(sep).join('/');
  assert(files.includes(name), 'Missing file referenced in ' + from + ' → ' + name);
  if (fragment) {
    const category = name === 'carta.html' && source[name].includes('data-filter="' + fragment + '"');
    assert(category || ids[name]?.includes(fragment), 'Missing destination → ' + value);
  }
  used.add(name);
  links++;
}

for (const [page, html] of Object.entries(source)) {
  assert(html.includes('<html lang="es">') && html.includes('width=device-width'), page + ' language or viewport');
  assert.equal(ids[page].length, new Set(ids[page]).size, 'Duplicate IDs on ' + page);
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
  assert(!/<form\b|<iframe\b|\sonclick=/i.test(html));
  assert(html.includes("connect-src 'none'") && html.includes("form-action 'none'"));
  for (const target of pages) assert(html.includes('href="' + target + '"'), page + ' → ' + target);
  for (const [, ref] of html.matchAll(/\s(?:src|href)="([^"]+)"/g)) reference(page, ref);
  for (const [, list] of html.matchAll(/\ssrcset="([^"]+)"/g)) {
    for (const item of list.split(',')) reference(page, item.trim().split(/\s+/)[0]);
  }
  for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) assert(/\balt="/.test(tag), 'Missing alt in ' + page);
  for (const [, target] of html.matchAll(/\saria-(?:controls|describedby|labelledby)="([^"]+)"/g)) {
    for (const id of target.split(' ')) assert(ids[page].includes(id), 'Missing accessible label ' + id);
  }
}
assert.equal((source['index.html'].match(/<section\b/g) || []).length, 8);

for (const path of files.filter(f => f.endsWith('.css'))) {
  const css = read(path);
  assert(!/@import\b/.test(css));
  for (const [, ref] of css.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
    if (ref.startsWith('data:font/woff2;base64,')) {
      assert.equal(Buffer.from(ref.split(',')[1], 'base64').subarray(0, 4).toString(), 'wOF2');
    } else if (ref.startsWith('#')) {
      assert(ids['index.html'].includes(ref.slice(1)), 'Missing clip path ' + ref);
    } else reference(path, ref);
  }
}
for (const path of files.filter(f => f.endsWith('.js'))) {
  const js = read(path);
  new Script(js, { filename: path });
  assert(!/\b(?:fetch|sendBeacon|XMLHttpRequest|WebSocket|EventSource)\s*\(/.test(js), path + ' network access');
}
const context = { window: {} };
new Script(read('js/catalogo.js')).runInNewContext(context);
const { products, pairs, allergens, price, cost, allergyLine } = context.window.Suelo;
assert.equal(products.length, 11);
assert.equal(new Set(products.map(item => item.id)).size, products.length);
for (const item of products) {
  assert(Number.isInteger(item.price) && item.price > 0);
  assert(item.allergens.every(name => Object.hasOwn(allergens, name)));
  reference('carta.html', 'assets/img/' + item.id + '.webp');
  const expected = item.name + ' · ' + price(item.price) + '. ' + allergyLine([item.id]);
  assert(source['carta.html'].includes(expected), 'Update the script-free menu for ' + item.name);
}
assert.equal(pairs.map(pair => cost(pair) * 2).join(','), '920,1200,960');
assert.equal(pairs[0].items.join(','), 'croissant,leche');
for (const pair of pairs) {
  for (const suffix of ['', '-sm']) reference('index.html', 'assets/img/' + pair.photo + suffix + '.webp');
}
for (const path of files.filter(f => f.endsWith('.webp'))) {
  const bytes = readFileSync(join(root, path));
  assert.equal(bytes.subarray(0, 4).toString(), 'RIFF');
  assert.equal(bytes.subarray(8, 12).toString(), 'WEBP');
  assert.equal(bytes.readUInt32LE(4) + 8, bytes.length, path + ' appears truncated');
}
for (const notice of ['assets/licencia-taste.txt', 'assets/fonts/OFL.txt', 'assets/fonts/Fraunces-OFL.txt']) {
  assert(read(notice).length > 1000);
  used.add(notice);
}
assert.deepEqual(files.filter(path => !used.has(path)), [], 'Unexpected or unreferenced files in site');
console.log('OK · ' + pages.length + ' pages · ' + files.length + ' files · ' + links + ' local references');
console.log('OK · ' + products.length + ' products · ' + pairs.length + ' breakfasts · ' + price(cost(pairs[0]) * 2) + ' for two');
