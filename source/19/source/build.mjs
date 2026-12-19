import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { pageHTML } from './shared.mjs';
import { home } from './home.mjs';
import { mark } from './graphics.mjs';
import { shows, conflicts } from './festival.mjs';
import { programme } from './programme.mjs';

const out = fileURLToPath(new URL('../site/', import.meta.url));
mkdirSync(out+'assets', {recursive:true});
if (conflicts.length !== 2 || shows.length !== 6 || new Set(shows.map(s=>s.stage)).size !== 2 || conflicts.some(({a,b})=>a.stage === b.stage)) throw new Error('Check acts, stages and overlaps');
const pages = {index: home, ...programme};
for (const [file,data] of Object.entries(pages)) {
  writeFileSync(out + file + '.html', pageHTML(data));
}
writeFileSync(out+'assets/knot.svg',mark.replace('currentColor','#f43b1c'));
console.log('Wrote '+Object.keys(pages).length+' pages to site/.');
