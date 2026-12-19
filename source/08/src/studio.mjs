import { projects, studio } from './data.mjs';
import { icon, photo, link, page, loupe, thumb, url } from './parts.mjs';

function studioIntro() {
  return `    <section class="studio-intro inner">
      <div class="studio-head">
        <h1 class="ts-title">${studio.title}</h1>
        <p>${studio.summary}</p>
        ${link('#anfrage','Projektanfrage vorbereiten','down')}
      </div>
      <figure class="studio-space">${photo('atelier', { priority:true,sizes:'(max-width: 50em) 100vw, 58vw' })}</figure>
    </section>

    <section class="process inner">
      <div>
        <h2 class="ts-title">Vom Ort zum Modell</h2>
        <p>${studio.description}</p>
        <p>Zurück im Studio bauen wir ein Modell. Beim Haus in St. Radegund konnten wir so mit der Familie ausprobieren, wo vor dem Wohnzimmer ein geschützter Platz im Freien entsteht.</p>
        ${link('haus-am-hang.html#plan','Den Schnitt ansehen')}
      </div>
      ${loupe('atelier-modell','Arbeitsmodell mit der Lupe ansehen','57 52')}
    </section>`;
}

function editor() {
  return `<form id="editor" novalidate autocomplete="off" aria-labelledby="anfrage-titel" aria-describedby="hinweis" hidden>
        <div class="field-wrap">
          <div class="field">
            <label for="art">Art des Vorhabens</label>
            <select id="art">
              <option>Noch offen</option>
              <option>Umbau</option>
              <option>Freiraum</option>
              <option>Holzbau</option>
              <option>Neubau</option>
              <option>Sonstiges</option>
            </select>
          </div>
          <div class="field">
            <label for="ort">Projektort <span>(optional)</span></label>
            <input type="text" id="ort" maxlength="100" autocomplete="off">
          </div>
          <div class="field wide">
            <label for="bezug">Projekt aus dem Portfolio <span>(optional)</span></label>
            <select id="bezug">
              <option value="">Kein Projekt ausgewählt</option>
              ${projects.map(p=>`<option value="${p.id}" data-kind="${p.enquiry}">${p.name}</option>`).join('\n              ')}
            </select>
          </div>
          <div class="field wide">
            <label for="vorhaben">Was haben Sie vor?</label>
            <textarea id="vorhaben" rows="4" maxlength="2400" required aria-describedby="vorhaben-fehler" placeholder="Was soll sich ändern und wer wird den Ort nutzen?"></textarea>
            <p class="error" id="vorhaben-fehler" hidden></p>
          </div>
          <div class="field">
            <label for="name">Ihr Name</label>
            <input type="text" id="name" autocomplete="off" maxlength="100" required aria-describedby="name-fehler">
            <p class="error" id="name-fehler" hidden></p>
          </div>
          <div class="field">
            <label for="email">E-Mail-Adresse</label>
            <input type="email" id="email" inputmode="email" autocapitalize="none" spellcheck="false" autocomplete="off" maxlength="254" required aria-describedby="email-fehler">
            <p class="error" id="email-fehler" hidden></p>
          </div>
        </div>
        <div class="form-actions">
          <button type="button" id="create" class="ts-button">Entwurf erstellen</button>
          <button type="button" class="text-link" id="example"><span>Beispiel einfügen</span></button>
        </div>
        <p role="status" id="form-info"></p>
      </form>`;
}
function draft() {
  return `<section id="review" aria-labelledby="review-title" hidden>
        <h3 class="review-heading" id="review-title" tabindex="-1">Ihr Entwurf</h3>
        <div class="letter">
          <p class="subject" id="subject"></p>
          <p id="message"></p>
        </div>
        <div class="form-actions">
          <button id="copy" type="button" class="ts-button">Text kopieren</button>
          <button id="edit" type="button" class="text-link"><span>Bearbeiten</span></button>
          <button id="clear" type="button" class="text-link"><span>Löschen</span></button>
        </div>
        <p role="status" id="copy-info"></p>
        <div class="manual-copy" hidden>
          <label for="copy-text">Text zum Kopieren</label>
          <textarea id="copy-text" readonly rows="7"></textarea>
        </div>
        <div class="confirm-clear" role="group" aria-labelledby="clear-label" hidden>
          <p id="clear-label">Entwurf und Eingaben löschen?</p>
          <button id="discard" type="button" class="text-link"><span>Alles löschen</span></button>
          <button id="keep" type="button" class="text-link"><span>Abbrechen</span></button>
        </div>
      </section>`;
}
function enquiry() {
  return `    <section class="enquiry inner" id="anfrage" aria-labelledby="anfrage-titel" tabindex="-1">
      <div class="enquiry-intro">
        <h2 class="ts-title" id="anfrage-titel">Projektanfrage</h2>
        <p>Ein paar Sätze genügen. Sie können den fertigen Text anschließend bearbeiten und kopieren.</p>
        <p id="hinweis">Diese Demo erstellt nur einen Entwurf im Browser. Es wird nichts verschickt.</p>
        <div class="chosen-project">
          ${projects.map(p=>`<a href="${url(p)}" hidden data-preview="${p.id}">${thumb(p)}<span>${p.name}</span>${icon('go')}</a>`).join('\n          ')}
        </div>
      </div>
      ${editor()}
      ${draft()}
      <noscript>
        <p>Für den interaktiven Entwurf brauchen Sie JavaScript. Als Vorlage können Sie diesen Text kopieren.</p>
        <p>Liebes Werkraum-Team, wir planen in … einen … . Besonders wichtig ist uns … . Können wir unser Vorhaben mit Ihnen besprechen?</p>
      </noscript>
    </section>`;
}

export function studioPage() {
  return page({
    kind:'studio',
    title:'Studio und Projektanfrage · Werkraum Architektur, Graz',
    description:'Lernen Sie das Grazer Architekturbüro Werkraum kennen und entwerfen Sie eine Anfrage für Ihr Bauvorhaben.',
    styles:['studio','scene'],
    scripts:['studio','scene'],
  },studioIntro()+'\n\n'+enquiry());
}
