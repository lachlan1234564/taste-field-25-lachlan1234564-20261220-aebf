import {copyFile, writeFile} from 'node:fs/promises';
import home from './home.mjs';
import bag from './bag.mjs';
import detail from './product.mjs';
import {products} from './layout.mjs';

const pages = {index: home, ...Object.fromEntries(products.map(oil=>[oil.id, detail(oil)])), bag};
for (const [name, content] of Object.entries(pages)) {
  await writeFile(new URL('../site/' + name + '.html',import.meta.url),content);
  console.log(name + '.html');
}
await copyFile(new URL('../CREDITS.md', import.meta.url), new URL('../site/CREDITS.md', import.meta.url));
