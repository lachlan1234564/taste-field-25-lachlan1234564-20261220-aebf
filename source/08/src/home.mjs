import { projects, studio } from './data.mjs';
import { icon, photo, thumb, url, link, locationLine, page, register, draftLink, elevation } from './parts.mjs';

const [library, court, house] = projects;
function print(project, priority = false) {
  const portrait = 'assets/images/' + project.main.split('-')[0] + '-hoch';
  return `<picture><source media="(max-width: 40.625em) and (orientation: portrait)" srcset="${portrait}-768.webp 768w, ${portrait}.webp 1086w" sizes="91vw">${photo(project.main, {sizes:'(max-width: 65.625em) 82vw, 70vw', priority})}</picture>`;
}
function opening() {
  return `    <section class="ts-cameo" aria-label="Ausgewählte Projekte" aria-roledescription="Karussell" data-showcase>
      <div class="frame">
        <button type="button" class="step step-back" aria-label="Voriges Projekt" data-step="-1" hidden>${icon('back')}</button>
        <a class="work" href="${url(library)}" aria-label="Projekt ansehen, ${library.name}" draggable="false" data-work>
          ${print(library,true)}
        </a>
        <button type="button" class="step step-next" aria-label="Nächstes Projekt" data-step="1" hidden>${icon('next')}</button>
      </div>
      <div class="frame-caption">
        <div class="caption" aria-live="polite" aria-atomic="true">
          <h1 class="ts-title"><a class="project-name" href="${url(library)}" data-title><span>${library.name}</span>${icon('go')}</a></h1>
          <p class="context" data-meta>${locationLine(library)}</p>
        </div>
        <div class="picks" role="group" aria-label="Projekt anzeigen">
          ${projects.map((p,i)=>`<a href="${url(p)}" class="pick" data-id="${p.id}" data-name="${p.name}" data-meta="${p.type}, ${p.place}, ${p.year}" aria-label="${p.name}"${i === 0 ? ' aria-current="true"' : ''}>
            ${thumb(p)}
            <template>${print(p)}</template>
          </a>`).join('\n          ')}
        </div>
      </div>
      <div class="showcase-base">
        ${link('#projekte','Alle Projekte','grid','show-index')}
        <p class="counter" aria-hidden="true"><output data-count>01</output><span class="slash">/</span>03</p>
      </div>
      <p class="image-status" role="status"></p>
    </section>`;
}
function spreads() {
  return `    <div class="ts-flow">
      <div class="prints inner" data-taste-chapter="prints">
        <section>
          <div class="tc-art">${photo(library.second, { sizes:'(max-width: 47.5em) 91vw, 37vw' })}</div>
          <div class="tc-copy">
            <h2 class="ts-title">Lesen am Fenster</h2>
            <p>Hohe Regale teilten den Lesesaal der Bibliothek Geidorf in schmale Gänge. Wir haben die Bücher an einer Wand zusammengefasst und den Platz an den drei Bogenfenstern für die Leserinnen und Leser freigemacht.</p>
            ${link(url(library)+'#plan','Grundrisse vergleichen')}
          </div>
        </section>
        <section>
          <div class="tc-art">${photo(library.detail, { sizes:'(max-width: 47.5em) 91vw, 37vw' })}</div>
          <div class="tc-copy">
            <h2 class="ts-title">Durchs Regal</h2>
            <p>Der Eingang zum Saal liegt mitten in der neuen Bücherwand. Das Eichenholz der Regale zieht sich um die Türöffnung bis in den Gang.</p>
            ${link(url(library),library.name)}
          </div>
        </section>
      </div>

      <section class="court-story">
        <a class="wide-work photo-link" href="${url(court)}" aria-label="Projekt Innenhof Lend ansehen">
          ${photo(court.main, {sizes:'100vw'})}
        </a>
        <div class="story-caption inner">
          <div>
            <h2 class="ts-title">${court.name}</h2>
            <p>${court.intro}</p>
            ${link(url(court),'Zum Hof')}
          </div>
          <a class="court-detail photo-link" href="${url(court)}#detail-title" aria-label="Die Bank unter der Linde im Detail">
            ${photo(court.detail, {sizes:'(max-width: 47.5em) 55vw, 30vw'})}
          </a>
        </div>
      </section>

      <section class="house-story inner">
        <div class="house-words">
          <h2 class="ts-title">${house.name}</h2>
          <p>${house.intro}</p>
          ${link(url(house),'Zum Holzhaus')}
        </div>
        <a class="house-work photo-link" href="${url(house)}" aria-label="Projekt Haus am Hang ansehen">
          ${photo(house.second, {sizes:'(max-width: 47.5em) 87vw, 40vw'})}
        </a>
      </section>

      ${register()}

      <section class="studio-story inner">
        <a class="photo-link" href="studio.html" aria-label="Unser Studio in Graz">
          ${photo('atelier', {sizes:'(max-width: 47.5em) 91vw, 46vw'})}
        </a>
        <div>
          <h2 class="ts-title">Unser Studio</h2>
          <p>${studio.summary}</p>
          ${link('studio.html','Zum Studio')}
        </div>
      </section>
      <section class="contact-strip inner">
        <div>
          <h2 class="ts-title">Was haben Sie vor?</h2>
          <p>Wo möchten Sie bauen und was soll sich dort verändern? Ein paar Sätze reichen für den ersten Entwurf Ihrer Anfrage.</p>
          ${link(draftLink(), 'Projektanfrage vorbereiten', 'go', 'enquire')}
        </div>
        <div class="drawings">${projects.map((p,i)=>elevation(p,i>0)).join('\n          ')}</div>
      </section>
    </div>`;
}

export function homePage() {
  return page({
    kind:'home',
    title:'Werkraum · Architekturbüro in Graz',
    description:'Drei Arbeiten von Werkraum in der Steiermark. Entdecken Sie die Bibliothek Geidorf, den Innenhof Lend und das Haus am Hang.',
    styles:['opening','chapter','home'],
    scripts:['showcase','chapter'],
  }, opening()+'\n\n'+spreads());
}
