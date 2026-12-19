import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';

const site = fileURLToPath(new URL('../site/', import.meta.url));
const read = name => readFileSync(join(site, name), 'utf8');
const files = readdirSync(site, { recursive: true }).filter(f => statSync(join(site,f)).isFile());
const pages = files.filter(name => name.endsWith('.html')).sort();

function local(from, ref) {
  assert.doesNotMatch(ref, /^(?:[a-z]+:|\/|\\)/i, 'Use a relative URL from ' + from + ' to ' + ref);
  const [path, anchor] = ref.split('#');
  const name = path.split('?')[0];
  const target = name ? relative(site, resolve(site,dirname(from), decodeURIComponent(name))) : from;
  assert.ok(files.includes(target), from + ' references missing ' + target);
  if (anchor) assert.ok(read(target).includes('id="' + anchor + '"'), 'Missing #' + anchor + ' on ' + target);
  return target;
}

test('All pages use relative links, bundled assets and unique IDs', () => {
  assert.deepEqual(pages, ['book.html','index.html','repairs.html','workshop.html']);
  for (const page of pages) {
    const text = read(page);
    assert.ok(text.includes('lang="en-GB"'));
    assert.equal(text.match(/<h1\b/g)?.length, 1);
    const ids = Array.from(text.matchAll(/\bid="([^"]+)"/g), m => m[1]);
    assert.equal(new Set(ids).size,ids.length,page);
    for (const m of text.matchAll(/\b(?:for|aria-labelledby|aria-describedby|aria-controls)="([^"]+)"/g))
      for (const id of m[1].split(' ')) assert.ok(ids.includes(id), page + ' references missing #' + id);
    const links = new Set();
    for (const m of text.matchAll(/\b(?:href|src)="([^"]+)"/g)) links.add(local(page,m[1]));
    for (const m of text.matchAll(/\bsrcset="([^"]+)"/g))
      for (const candidate of m[1].split(',')) local(page,candidate.trim().split(' ')[0]);
    for (const m of text.matchAll(/<img\b[^>]*>/g)) {
      assert.match(m[0], / alt="/);
      assert.match(m[0], / width="\d+"/);
      assert.match(m[0], / height="\d+"/);
    }
    for (const destination of pages) {
      if (page !== destination) assert.ok(links.has(destination), 'No link from ' + page + ' to ' + destination);
    }
  }
  for (const file of files.filter(f => f.endsWith('.css'))) {
    for (const m of read(file).matchAll(/url\(['"]?([^)'"]+)['"]?\)/g)) local(file,m[1]);
  }
});

test('No forms, remote services, tracking or embedded third-party pages', () => {
  for (const page of pages) {
    const text=read(page);
    assert.doesNotMatch(text,/<(?:form|iframe|object|embed|base)\b/i);
    assert.match(text,/connect-src 'none'/);
    assert.match(text,/form-action 'none'/);
  }
  for (const file of files.filter(f => f.endsWith('.js'))) {
    assert.doesNotMatch(read(file), /\b(fetch|XMLHttpRequest|sendBeacon|WebSocket|localStorage|sessionStorage)\b|document\.cookie|https?:\/\//);
  }
});
