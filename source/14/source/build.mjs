import { writeFile } from 'node:fs/promises';
import { studies } from './parts.mjs';
import { home } from './home.mjs';
import { studyPage } from './study.mjs';
import { notebook } from './notebook.mjs';
import { specimens, comparison } from './specimens.mjs';
import { grainKey } from './grain-key.mjs';

// CSS, JavaScript, fonts and image plates are maintained in place in site/assets.
const files = [
  ['index.html', home()],
  ...studies.map(study => [study.id + '.html', studyPage(study)]),
  ['specimen.html', specimens()],
  ['compare.html', comparison()],
  ['notebook.html', notebook()],
  ['assets/grain-key.svg', grainKey()]
];
for (const [name, content] of files) {
  await writeFile(new URL('../site/' + name, import.meta.url), content);
}
console.log('Wrote ' + files.map(([name]) => name).join(', '));
