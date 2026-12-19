import {launch,wait,assert} from './browser.mjs';
import {readdir} from 'node:fs/promises';

const chrome = await launch({hosted:true});
const files = (await readdir(new URL('../site/',import.meta.url))).filter(file => file.endsWith('.html'));
const links = [];
const idsByName = {};
const problems = [];
const variants = [
  [1440,900,16],[1920,1080,16],[1366,768,16],[1280,720,16],
  [1101,768,16],[1050,900,16],[1024,768,16],[900,1000,16],[820,1180,16],
  [768,1024,16],[761,690,16],[760,690,16],[650,880,16],[568,320,16],
  [430,932,16],[390,844,16],[375,667,16],[360,780,16],[340,750,16],[320,640,16],
  [390,844,20],[320,680,20],[320,720,32],[390,844,32],[768,1024,24],[1024,768,28],[1440,900,32]
];
function geometry() {
  let errors = [];
  const page = document.documentElement;
  if (page.scrollWidth > page.clientWidth + 1) errors.push('document +' + (page.scrollWidth-page.clientWidth));
  const selectors = [
    '.room-rates label', '.request-grid', '.detail-task', '.ts-salon .work', '.ts-salon .title','.room-head',
    '.detail-intro', '.tc-copy', '.ts-flow>section', '.masthead','.form-actions',
    '.ts-end','.ending', '.piece-8 .action','.credits', '.menu', '.date-fields', '.field-control'
  ];
  for (const el of document.querySelectorAll(selectors.join(','))) {
    if (el.scrollWidth - el.clientWidth > 2 && el.clientWidth > 1) errors.push('.' + el.className + ' +' + (el.scrollWidth-el.clientWidth));
  }
  const rect = el => el.getBoundingClientRect();
  const overlap = (a,b) => Math.min(a.right,b.right)-Math.max(a.left,b.left)>1 && Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1;
  for(const [one,two] of [
    ['.masthead .menu','.lead'],['.masthead .quick','.portrait'],['.masthead .menu','.drawing'],
    ['.intro .title','.portrait'],['.intro .title','.lead'],['.tc-copy .steamer','#faehre'],
    ['.piece-7','.piece-8'], ['.stay-image','.stay-about'], ['.piece-8 .action .button','[data-when]']
  ]) {
    const a=document.querySelector(one),b=document.querySelector(two);
    if(!a || !b || !a.checkVisibility() || !b.checkVisibility()) continue;
    if(one === '.tc-copy .steamer') {
      const text = document.createRange(); text.selectNodeContents(b);
      if(!overlap(rect(a),text.getBoundingClientRect())) continue;
    }
    if(overlap(rect(a),rect(b))) errors.push('overlap '+one+' + '+two);
  }
  for (const label of document.querySelectorAll('.room-rates label')) {
    const cells = [...label.querySelectorAll('.choice-name,.choice-detail,.choice-price')];
    for (let i=0;i<cells.length-1;i++) {
      const a=document.createRange(),b=document.createRange();
      a.selectNodeContents(cells[i]);b.selectNodeContents(cells[i+1]);
      if([...a.getClientRects()].some(r=>[...b.getClientRects()].some(t=>overlap(r,t)))) errors.push('colliding room label ' + label.querySelector('.choice-name').innerText);
    }
  }
  return [...new Set(errors)];
}

try {
  const t = await chrome.context();
  for(const file of files) {
    // Run with a selected stay to include the longest captions and the live totals.
    await t.go(file + '?zimmer=garten&anreise=2032-03-27&abreise=2032-03-30&fragen=fruehstueck,ankunft');
    const audit = await t.js(async () => {
      const media = [...document.images];
      for (const img of media) img.loading = 'eager';
      await Promise.all(media.map(img=>img.decode().catch(()=>{})));
      return {
        title:document.title,
        lang:document.documentElement.lang,
        ids:[...document.querySelectorAll('[id]')].map(el=>el.id),
        hrefs:[...document.links].map(a=>a.getAttribute('href')),
        missing:media.filter(img=>!img.hasAttribute('alt')||!img.naturalWidth).map(img=>img.src),
        forms:document.forms.length,
        headings:[...document.querySelectorAll('h1')].filter(el=>el.checkVisibility()).map(el=>el.textContent),
        badLabels:[...document.querySelectorAll('button,a,input,textarea,select')].filter(el =>
           !(el.innerText || '').trim() && !el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby') && !el.labels?.length
        ).map(el=>el.outerHTML.slice(0,130)),
      };
    });
    assert.equal(audit.lang,'de-AT');
    assert.equal(audit.headings.length,1);
    assert.equal(new Set(audit.ids).size,audit.ids.length);
    assert.deepEqual(audit.missing,[],file);
    assert.deepEqual(audit.badLabels,[],file);
    assert.equal(audit.forms,0);
    idsByName[file] = audit.ids;
    for (const link of audit.hrefs) {
      assert(!/^(?:[a-z]+:|\/|\.\.)/i.test(link),file + ' external link ' + link);
      links.push([file,link]);
    }
    let standard = 16;
    for(const [w,h,sz] of variants) {
      if (sz !== standard) {
        await t.call('Page.setFontSizes',{fontSizes:{standard:sz,fixed:Math.round(sz*.8125)}});
        standard=sz;
      }
      await t.size(w,h);
      await t.js(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))));
      const e = await t.js(geometry);
      if (e.length) problems.push({file,w,h,sz,e});
    }
    console.log('Checked',file,variants.length,'layouts');
    await t.call('Page.setFontSizes',{fontSizes:{standard:16,fixed:13}});
    await t.size(1440,900);
  }
  for(const [file,href] of links) {
    const dest = new URL(href,chrome.base+file);
    assert(dest.href.startsWith(chrome.base),href);
    const target = dest.pathname.split('/').pop();
    if (target === 'CREDITS.md') continue;
    assert(files.includes(target),target);
    if (dest.hash) assert(idsByName[target].includes(dest.hash.slice(1)),file+' '+href);
  }
  assert.deepEqual(t.errors,[]);
  await t.close();
  console.log('Checked',links.length,'local links, labels and photo loads.');
  if (problems.length) {
    console.log(JSON.stringify(problems,null,1));
    process.exitCode = 1;
  } else console.log('PASS',variants.length*files.length,'layouts including large default type');
} finally {await chrome.close();}

