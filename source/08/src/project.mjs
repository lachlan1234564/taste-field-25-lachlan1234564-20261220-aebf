import { projects, photos } from './data.mjs';
import { icon, photo, thumb, url, link, page, draftLink, loupe, elevation } from './parts.mjs';
import { planMarkup } from './plans.mjs';

const planText = {
  library:'Grundrisse vergleichen',
  court:'Hofpläne vergleichen',
  house:'Schnitte vergleichen',
};
function projectIntro(project) {
  const p = project;
  return `    <article class="project-content">
    <header class="project-lead inner">
      <div class="project-label">
        ${link('index.html#projekte','Alle Projekte','grid','show-index')}
        <h1 class="ts-title">${p.name}</h1>
        <p class="where">${p.type}, ${p.place}, ${p.year}</p>
      </div>
      <div class="intro-image">
        <a href="assets/images/${p.main}.webp" data-large="0" aria-label="Großansicht öffnen, ${p.name}">
          ${photo(p.main, { priority:true, sizes:'(max-width: 50em) 100vw, 63vw' })}
          <span class="open-view">${icon('full')}</span>
        </a>
      </div>
      <div class="lead-words">
        <p>${p.intro}</p>
        ${link('#plan',planText[p.plan],'down')}
      </div>
    </header>
    <dl class="facts inner">
      ${[['Ort',p.district],[p.measure,p.area],['Fertigstellung',p.year],['Werkraum',p.role]]
        .map(([label,fact])=>`<div><dt>${label}</dt><dd>${fact}</dd></div>`).join('\n      ')}
    </dl>`;
}
function projectStory(p) {
  return `    ${planMarkup(p)}

    <section class="details inner" aria-labelledby="detail-title">
      <figure class="detail-image">
        <a href="assets/images/${p.second}.webp" data-large="1" aria-label="Großansicht öffnen, ${p.note}">
          ${photo(p.second,{ sizes:'(max-width: 47.5em) 98vw, 46vw' })}
          <span class="open-view">${icon('full')}</span>
        </a>
        <figcaption>${p.note}</figcaption>
      </figure>
      <div class="detail-text">
        <h2 class="ts-title" id="detail-title">${p.detailTitle}</h2>
        <p>${p.detailCopy}</p>
      </div>
      <div class="detail-zoom">
        ${loupe(p.detail,'Detail mit der Lupe ansehen',p.plan === 'court'?'54 67':'47 55')}
        <div class="zoom-caption">
          <p>${p.material}</p>
          <a href="assets/images/${p.detail}.webp" aria-label="Großansicht des Details öffnen" data-large="2">${icon('full')}</a>
        </div>
      </div>
    </section>

    <section class="project-enquiry inner">
      <div>
        <h2 class="ts-title">${p.question}</h2>
        <p>${p.prompt}</p>
        ${link(draftLink(p),'Projektanfrage vorbereiten')}
      </div>
      ${elevation(p)}
    </section>
    </article>`;
}
function nextProject(next) {
  return `    <nav class="next-project inner" aria-label="Nächstes Projekt">
      <a href="${url(next)}">
        ${thumb(next)}
        <div><span>Nächstes Projekt</span><strong>${next.name}</strong></div>
        ${icon('next')}
      </a>
    </nav>`;
}
function lightbox(p) {
  const views = [p.main,p.second,p.detail];
  return `<dialog class="lightbox" aria-label="Bilder von ${p.name}" data-viewer>
    <div class="viewer-rail">
      <span>${p.name}</span>
      <button type="button" data-close autofocus aria-label="Großansicht schließen">Schließen ${icon('close')}</button>
    </div>
    <div class="viewer-image">${views.map((key,i)=>`
      <img loading="lazy" src="assets/images/${key}.webp" width="${photos[key][1]}" height="${photos[key][2]}" alt="${photos[key][0]}" hidden data-index="${i}">`).join('')}
    </div>
    <div class="viewer-rail">
      <p aria-live="polite" aria-atomic="true"><span data-position></span> <span data-feedback></span></p>
      <div class="viewer-controls">
        <button type="button" data-prev aria-label="Voriges Bild">${icon('back')}</button>
        <button type="button" data-next aria-label="Nächstes Bild">${icon('next')}</button>
      </div>
    </div>
  </dialog>`;
}

export function projectPage(project,index) {
  return page({
    kind:'project',
    title:project.name+' · Werkraum Architektur',
    description:project.intro,
    project,
    styles:['project','plans','scene'],
    scripts:['viewer','scene'],
  }, [projectIntro(project),projectStory(project),nextProject(projects[(index+1)%projects.length])].join('\n\n'), lightbox(project));
}
