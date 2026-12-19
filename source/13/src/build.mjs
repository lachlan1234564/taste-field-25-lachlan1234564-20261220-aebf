import {writeFile} from 'node:fs/promises';
import home from './home.mjs';
import team from './team.mjs';
import termin from './termin.mjs';

for (const [page, html] of Object.entries({index:home,team,termin})) {
  await writeFile(new URL('../site/' + page + '.html', import.meta.url), html);
  console.log('Wrote site/' + page + '.html');
}
