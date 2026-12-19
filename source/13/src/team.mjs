import {layout,team,photo,icon,formatPrice} from './ui.mjs';
export default layout({
  page: 'team', title: 'Unsere Barbiere · Seitensprung Köln',
  description:'Lerne Toni und Malik kennen. Sieh dir die Schnitte der beiden Barbiere an und wähle, bei wem du einen Termin möchtest.',
  css:['team'],
  content:`<div class="team-page wrap">
      <h1 class="page-title">Unsere Barbiere</h1>
      <p class="team-lead">Bei beiden kostet der Haarschnitt ${formatPrice('schnitt')}, mit Barttrimmen ${formatPrice('bart')}.</p>
      ${Object.entries(team).map(([key,person])=>`<section id="${key}" class="profile" aria-labelledby="name-${key}">
        <div class="profile-shot">${photo(key,'(max-width: 680px) 85vw, 37vw',key==='toni'?'fetchpriority="high"':'loading="lazy"')}</div>
        <div class="bio">
          <h2 id="name-${key}">${person.name}</h2>
          <h3>${person.specialty}</h3>
          <p>${person.bio}</p>
          <a class="button" href="termin.html?barbier=${key}" data-book data-person="${key}">${icon('calendar')}Termin bei ${person.name}</a>
        </div>
        <figure class="profile-example">
          ${photo(person.work,'(max-width: 680px) 36vw, 16vw')}
          <figcaption>${key==='toni'?'Tiefer Fade von Toni':'Bartkontur von Malik'}</figcaption>
        </figure>
      </section>`).join('\n      ')}
      <aside class="any-person">
        <h2 class="heading">Wer hat zuerst Zeit?</h2>
        <p>Ohne festen Wunsch siehst du die freien Zeiten von beiden.</p>
        <a class="text-link" href="termin.html?barbier=alle" data-book data-person="alle">Alle Termine ansehen</a>
      </aside>
    </div>`
});
