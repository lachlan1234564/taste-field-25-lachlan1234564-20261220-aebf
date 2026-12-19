import {entries, studies, samples, sample, study, byId, doc, art, dish, icon, sketch, specimenURL, compareURL, backLink, primary, under} from './parts.mjs';

const labels = {gravel:'Gravel',silt:'Silt',ochre:'Rust',black:'Black',quartz:'Quartz',clay:'Clay'};
const fields=[['size','Median grain size'],['place','Collected at'],['shade','Colour'],['texture','Texture']];
const specimenFields = [...fields.slice(1),['code','Specimen code']];
const records = item => specimenFields.map(([key,label])=>`<div><dt>${label}</dt><dd data-field="${key}">${item[key]}</dd></div>`).join('');
const detail= item=>`<div class="specimen-copy">
  <p data-field="text">${item.text}</p>
  <dl class="readings">${records(item)}</dl>
</div>`;
function related(item) {
  const s=study(item.study);
  const e=byId(entries,item.study);
  return `<div class="related-view" data-related="${s.id}"${s.id!=='channel'?' hidden':''}>
    <a class="related-study" href="${s.id}.html">
      ${art(s,{size:'(max-width: 760px) 100vw, 54vw'})}
      <span>${s.name}${icon('open')}</span>
    </a>
    <div class="related-field">
      ${sketch(e)}
      ${under('notebook.html#'+e.id,'Read the field entry')}
    </div>
  </div>`;
}
export function specimens() {
  const current=samples[0];
  return doc({page:'specimen',title:'Specimens',description:'Inspect six illustrated river samples, see where they were collected and compare their texture and grain size.',styles:['samples'],scripts:['samples'],content:`
    <div class="page-bar">${backLink('index.html#specimens','exhibition')}</div>
    <article class="specimen-sheet">
      <header class="specimen-head" aria-live="polite" aria-atomic="true">
        <h1 data-field="name">${current.name}</h1>
        <p class="sample-size">Median grain size <strong data-field="size">${current.size} mm</strong></p>
      </header>
      <div class="specimen-plates">
      <div class="display" id="sample-view">${dish(current)}</div>
      <div class="sample-switch" role="group" aria-label="Choose a specimen">
        ${samples.map(item=>`<button type="button" class="sample-choice" data-select="${item.id}" aria-label="${item.name}" title="${item.name}" aria-pressed="${item===current}"><span class="frame">${dish(item,{decor:true})}</span>${labels[item.id]}</button>`).join('')}
      </div>
      </div>
      ${detail(current)}
      ${primary(compareURL(...study(current.study).samples),'Compare this sample','compare','data-this-sample')}
    </article>
    <section class="related" aria-label="Related study and field note">
      ${studies.map(s=>related(sample(s.samples[0]))).join('')}
    </section>
    <p class="sample-footnote">The specimens and measurements are illustrative.</p>
  `});
}
function choice(item,side) {
  return `<div class="selector select-${side}">
     <label for="choose-${side}" class="sr-only">Choose the ${side} sample</label>
     <select name="${side}" id="choose-${side}">
       ${samples.map(s=>`<option value="${s.id}"${s===item?' selected':''}>${s.name}</option>`).join('')}
     </select>
     ${icon('chevron')}
  </div>`;
}
function compareImage(item,side) {
  return `<a class="compare-image image-${side}" href="${specimenURL(item.id)}" data-image="${side}" aria-label="Open ${item.name} specimen, ${item.code}">
   ${dish(item)}<span>${item.code} ${icon('open')}</span>
  </a>`;
}
export function comparison() {
  const [a,b]=samples;
  return doc({page:'compare',title:'Compare samples',description:'Set two river samples side by side and compare the colour, size, texture and source of their grains.',styles:['samples'],scripts:['samples'],content:`
    <div class="page-bar">${backLink()}</div>
    <article class="comparison">
      <h1>Compare samples</h1>
      <div class="two-up picker">
        ${choice(a,'left')}
        <button class="round-link" id="swap" aria-label="Swap samples" title="Swap samples">${icon('swap')}</button>
        ${choice(b,'right')}
      </div>
      <div class="two-up pairing">
        ${compareImage(a,'left')}${compareImage(b,'right')}
      </div>
      <p class="ratio" aria-live="polite" aria-atomic="true" id="difference">The median grain in bar gravel is 250 times as wide as one in pale silt.</p>
      <table class="comparison-data">
        <caption class="sr-only">Sample measurements and observations</caption>
        <thead class="sr-only"><tr><td></td><th scope="col" data-value="left-name">${a.name}</th><th scope="col" data-value="right-name">${b.name}</th></tr></thead>
        <tbody>${fields.map(([key,label])=>`<tr><th scope="row">${label}</th><td data-value="left-${key}">${a[key]}${key==='size'?' mm':''}</td><td data-value="right-${key}">${b[key]}${key==='size'?' mm':''}</td></tr>`).join('')}
        <tr><th scope="row">Visual study</th>${['left','right'].map(side=>`<td><a data-study-link="${side}" href="channel.html">Braided channels</a></td>`).join('')}</tr>
        </tbody>
      </table>
      <div class="compare-explain"><p>Half the grains in each sample are smaller than the median size and half are larger. The measurements are illustrative.</p></div>
    </article>`});
}
