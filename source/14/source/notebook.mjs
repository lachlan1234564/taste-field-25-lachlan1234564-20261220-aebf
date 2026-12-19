import {entries, doc, icon, sketch, pairList, backLink, under, study, compareURL} from './parts.mjs';

export function notebook() {
  return doc({page:'notebook',title:'Field notebook',description:'Follow a day beside an imagined river through three drawings, six samples and a collection of field observations.',styles:['notebook'],content:`
    <div class="page-bar">${backLink('index.html#notebook','exhibition')}</div>
    <header class="book-intro">
      <h1>Field notebook</h1>
      <p>One day beside an imagined river, recorded in three sketches and six samples.</p>
    </header>
    <div class="book">
      <nav class="entry-nav" aria-label="Field entries">
        ${entries.map(e=>`<a href="#${e.id}"><time datetime="${e.time}">${e.time}</time> ${e.location}</a>`).join('')}
      </nav>
      ${entries.map(e=>`<article class="entry" id="${e.id}">
        <header>
          <h2>${e.title}</h2>
          <span class="entry-time">${e.date} <span aria-hidden="true">/</span> ${e.time}</span>
        </header>
        ${sketch(e)}
        <div class="field-text">
          ${e.paragraphs.map(p=>`<p>${p}</p>`).join('')}
          ${under(e.id+'.html','Study the '+study(e.id).label.toLowerCase()+(e.id==='grains'?'s':''))}
        </div>
        <div class="field-samples">
          ${pairList(study(e.id))}
          <a class="field-compare" href="${compareURL(...study(e.id).samples)}">${icon('compare')} Compare samples</a>
        </div>
      </article>`).join('')}
    </div>
  `});
}
