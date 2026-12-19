// Render five self-contained HTML documents. No package installation is needed.
import { writeFile, mkdir } from 'node:fs/promises';
import { homePage } from './home.mjs';
import { projects } from './data.mjs';
import { projectPage } from './project.mjs';
import { studioPage } from './studio.mjs';
import { elevations } from './elevations.mjs';

const directory = new URL('../site/', import.meta.url);
await mkdir(directory, { recursive: true });
const drawings = new URL('assets/images/',directory);
await mkdir(drawings,{recursive:true});
for (const [key,svg] of Object.entries(elevations)) {
  await writeFile(new URL(key+'-ansicht.svg',drawings),svg+'\n');
}
const files = [
  ['index',homePage()],
  ...projects.map((project,index) => [project.id,projectPage(project,index)]),
  ['studio',studioPage()],
];
for (const [name,markup] of files) {
  await writeFile(new URL(name+'.html',directory), markup);
  console.log('site/'+name+'.html');
}
