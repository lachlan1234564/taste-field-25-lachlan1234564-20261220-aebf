// Refresh the local HTML data and the four static GET responses from inputs/.
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {openTab, startChrome, CPU_GL} from '../.agents/skills/design-taste-frontend/scripts/lib/browser.mjs';

const ids=['exports','roles'];
const sources=Object.fromEntries(ids.map(id=>[id,readFileSync('inputs/'+id+'.html','utf8')]));
const file='site/assets/articles.js';
const script='// Generated from the original CC0 articles in inputs/.\nwindow.RillSources = Object.freeze('+JSON.stringify(sources,null,2)+');\n';
writeFileSync(file,script);
const chrome=startChrome({args:CPU_GL});
try {
  await chrome.ready;
  const tab=await openTab(chrome);
  const res=await tab.call('Runtime.evaluate',{expression:script+readFileSync('site/assets/rill.js','utf8')});
  if (res.exceptionDetails) throw Error(res.exceptionDetails.text);
  for (const id of ids) {
    const url='https://help.example.org/'+id;
    const folder='site/api/'+new URL(url).host;
    mkdirSync(folder,{recursive:true});
    const json=await tab.evaluate(url=>window.Rill.convert({url,format:'json'}),url);
    const md=await tab.evaluate(url=>window.Rill.convert({url,format:'markdown'}),url);
    writeFileSync(folder+'/'+id+'.json',JSON.stringify(json,null,2)+'\n');
    writeFileSync(folder+'/'+id+'.md',md+'\n');
    console.log(id,json.title,json.description,json.updated);
  }
  await tab.close();
} finally {await chrome.close()}
