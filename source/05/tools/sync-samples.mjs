// Only needed if the two source articles change. No dependencies.
import {copyFile, readFile, writeFile, mkdir} from 'node:fs/promises';
const demo = 'site/assets/rill-demo.js';
const article = {};
await mkdir('site/samples', {recursive:true});
for(const id of ['exports', 'roles']) {
  article[id] = await readFile('inputs/' + id + '.html', 'utf8');
  await copyFile('inputs/' + id + '.html', 'site/samples/' + id + '.html');
}
const source = await readFile(demo, 'utf8');
const pattern = /\/\* samples:start \*\/[\s\S]*?\/\* samples:end \*\//;
if (!pattern.test(source)) throw Error('Cannot find sample markers');
const block = '/* samples:start */\n  const samples = ' + JSON.stringify(article,null,2).replaceAll('\n','\n  ') + ';\n  /* samples:end */';
await writeFile(demo, source.replace(pattern, () => block));
