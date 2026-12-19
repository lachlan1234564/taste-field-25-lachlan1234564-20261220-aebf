import {image, arms, summary, total, configure} from './ui.mjs';
import {armDrawing, baseDrawing, mountDrawing} from './drawings.mjs';

function measurement(key, id, label) {
  return `<div class="measurement">
    <label for="${id}"><span class="measure-key" aria-hidden="true">${key}</span>${label}</label>
    <div class="number-field">
      <input id="${id}" name="${id}" inputmode="decimal" type="text" maxlength="12" autocomplete="off" aria-describedby="${id}-unit ${id}-error">
      <span id="${id}-unit" data-unit>mm</span>
    </div>
    <p class="field-error" id="${id}-error" hidden></p>
  </div>`;
}

export const guide = `<main class="guide-main" id="main">
  <div class="guide-intro">
    <h1>Fitting guide</h1>
    <p>Check the edge of your desk, the space on top and how far you want the lamp to reach.</p>
  </div>
  <section class="guide-part check-fit" id="clamp" aria-labelledby="clamp-title">
    <div class="diagram-plate">${mountDrawing()}</div>
    <div class="guide-copy">
      <h2 id="clamp-title">Will the clamp fit?</h2>
      <p>The clamp fits a flat edge 15 to 50 mm thick. Under the desk, leave at least 60 mm between the edge and the nearest drawer or support.</p>
      <div class="measuring" role="group" aria-label="Clamp fit calculator">
        <fieldset class="units">
          <legend>Measure in</legend>
          <label><input type="radio" name="unit" value="mm" checked>mm</label>
          <label><input type="radio" name="unit" value="in">in</label>
        </fieldset>
        <div class="measurements">
          ${measurement('A','thickness','Desk thickness')}
          ${measurement('B','clearance','Clear depth')}
        </div>
        <button type="button" class="ts-button" data-check>Check fit</button>
        <div role="status" aria-atomic="true" class="fit-answer" hidden>
          <h3 data-verdict></h3>
          <p data-reason></p>
          <a href="configure.html" class="text-link" data-fit-result></a>
        </div>
      </div>
    </div>
  </section>
  <section class="guide-part reversed" id="base" aria-labelledby="base-title">
    <div class="base-views">
      <div class="diagram-plate">${baseDrawing()}</div>
      ${image('base','mount-poppy-short-base','The round poppy red base resting on a wooden desktop.')}
    </div>
    <div class="guide-copy">
      <h2 id="base-title">Space for the base</h2>
      <p>Cut out a paper circle 18 cm (7.1 in) across. Set it beside your keyboard or notebook to check the footprint. Leave room behind it for the cord.</p>
      <a href="configure.html?mount=base" class="text-link" data-choose-mount="base">Use the desk base</a>
    </div>
  </section>
  <section class="guide-part reach" id="arm" aria-labelledby="reach-title">
    <div class="diagram-plate">${armDrawing()}</div>
    <div class="guide-copy">
      <h2 id="reach-title">Which arm length?</h2>
      <p>The arm runs from the elbow to the shade. Choose 35 cm (13.8 in) for close work, or 50 cm (19.7 in) for a wider desk. The lower arm stays the same.</p>
      ${arms('guide',true)}
      <div class="guide-review">
        <div aria-live="polite" aria-atomic="true">
          <p>${summary}</p>
          <p class="end-price">Total &nbsp;${total}</p>
        </div>
        ${configure('Open configuration')}
      </div>
    </div>
  </section>
</main>`;
