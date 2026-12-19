// Run with Node. The resulting site directory has no runtime dependencies.
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const read = file => readFileSync(file,'utf8');
const pages = {
  index: {
    title:'Pilot House | Wayfinding for public spaces',
    description:'Explore signage for Eastbank Station and a visitor map for North Quay Museum. Compare a step-free route and prepare your own wayfinding brief.',
    css:['chapter','home'], js:['chapter','gallery']
  },
  'eastbank-station': {
    title:'Eastbank Station | Pilot House',
    description:'Follow the step-free route from the ticket hall to Platform 4. Compare the signs before and after at three points along the way.',
    css:['scene','project','route'], js:['scene','route']
  },
  'north-quay-museum': {
    title:'North Quay Museum | Pilot House',
    description:'Trace a number from the entrance directory through a folded guide to the sculpture gallery at North Quay Museum.',
    css:['scene','project','museum'], js:['scene','museum']
  },
  brief: {
    title:'Prepare a brief | Pilot House',
    description:'Describe your place and visitor route, choose the design work you need and save a local copy of your wayfinding brief.',
    css:['brief'], js:['brief']
  }
};
const icons = [...read('icons.svg').matchAll(/<symbol id="([\w-]+)" viewBox="([^"]+)">([\s\S]*?)<\/symbol>/g)];
const pilot=icons.find(x=>x[1]==='pilot');
writeFileSync('../site/assets/pilot.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+pilot[2]+'" fill="#1033dc">'+pilot[3]+'</svg>\n');
for(const [page, data] of Object.entries(pages)){
  const isBrief=page==='brief';
  const values = {
    page, ...data,
    home:page==='index'?'':'index.html',
    brief:page==='eastbank-station'?'brief.html?reference=eastbank':
      page==='north-quay-museum'?'brief.html?reference=quay':'brief.html',
    'brief-current': isBrief?' aria-current="page"':'',
    styles:data.css.map(x=>'<link rel="stylesheet" href="css/'+x+'.css">').join('\n  '),
    scripts:data.js.map(x=>'<script defer src="js/'+x+'.js"></script>').join('\n  '),
    content:read('pages/'+page+'.html').trimEnd().split('\n').map(l=>l?'    '+l:'').join('\n')
  };
  const used = new Set();
  const body=read('shell.html').replace(/{{([\w-]+)}}/g, (token,key)=>values[key]??token)
    .replace(/{{i:([\w-]+)}}/g, (_,name)=>{
      const icon=icons.find(x=>x[1]===name);
      if(!icon)throw Error('Missing icon '+name);
      used.add(name);
      return '<svg aria-hidden="true" focusable="false" class="icon icon-'+name+'" viewBox="'+icon[2]+'"><use href="#ph-'+name+'"></use></svg>';
    });
  const defs=icons.filter(x=>used.has(x[1])).map(x=>x[0].replace('id="','id="ph-')).join('\n    ');
  const html=body.replace('{{symbols}}','<svg aria-hidden="true" width="0" height="0" class="symbols" xmlns="http://www.w3.org/2000/svg">\n    '+defs+'\n  </svg>');
  if(html.includes('{{'))throw Error('Unresolved placeholder in '+page);
  writeFileSync('../site/'+page+'.html',html);
}
