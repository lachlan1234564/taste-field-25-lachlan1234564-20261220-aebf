import {icon,close,fitLink,swatches,arms,mounts,total,summary,image} from './ui.mjs';

const views = [
  ['lamp', 'Full lamp', 'lamp-poppy-short-base'],
  ['head', 'Shade', 'head-poppy'],
  ['hinge', 'Hinge', 'hinge-poppy'],
  ['mount', 'Mount', 'mount-poppy-short-base']
];
function navigation() {
  return `<div class="gallery-navigation">
    <button type="button" class="icon-button" data-shift="-1" aria-label="Previous view">${icon('previous',24)}</button>
    <span class="gallery-name" data-view-name>Full lamp</span>
    <button type="button" class="icon-button" data-shift="1" aria-label="Next view">${icon('next',24)}</button>
  </div>`;
}

export const configurator = `<main class="config-main" id="main">
  <section class="gallery" aria-label="Product views" aria-roledescription="carousel">
    <div class="photo-stage" data-swipe>
      ${image('gallery','lamp-poppy-short-base','Poppy red Contour lamp with a 35 cm arm and desk base.',{lazy:false,extra:'fetchpriority="high"',size:1600})}
      <button class="icon-button expand" aria-label="Enlarge lamp view" aria-controls="viewer" aria-haspopup="dialog" type="button" data-open="viewer">${icon('expand',23)}</button>
    </div>
    <div class="gallery-bar">
      <div class="thumbs" role="group" aria-label="Select view">
        ${views.map(([id,label,src], i) => `<button type="button" class="thumbnail" data-view="${id}" aria-label="${label}" aria-pressed="${i===0}">
          ${image(id,src,'',{size:80,extra:'aria-hidden="true"'})}
        </button>`).join('')}
      </div>
      ${navigation()}
    </div>
    <p class="visually-hidden" role="status" data-gallery-status></p>
  </section>
  <section class="config-options" aria-labelledby="config-title">
    <div class="config-intro">
      <h1 id="config-title">Configure your lamp</h1>
      <p>Contour Desk Lamp, from $150 USD</p>
    </div>
    <div class="settings">
      ${swatches('config',true)}
      ${arms('config')}
      <div class="config-mount">
        ${mounts('config')}
        ${fitLink()}
      </div>
    </div>
    <div class="config-purchase">
    <div class="config-summary" aria-live="polite" aria-atomic="true">
      <p>${summary}</p>
      <div class="total-row"><span>Total</span>${total}</div>
    </div>
    <div class="config-actions">
      <button type="button" class="ts-button wide add" data-add>
        <span data-add-label>Add to bag</span>
        ${icon('bag',22)}
      </button>
      <a data-cancel-edit class="text-link" href="configure.html" hidden>Cancel edit</a>
      <p class="demo">Demo shop. No payment required.</p>
    </div>
    </div>
  </section>
</main>
<dialog class="viewer" id="viewer" aria-label="Enlarged lamp view">
  ${close('enlarged view')}
  <button class="zoom" type="button" aria-label="Zoom in">
    ${icon('plus',18)}${icon('minus',18)}<span>Zoom in</span>
  </button>
  <div class="viewer-image" data-swipe tabindex="0" role="group" aria-label="Lamp image" aria-describedby="viewer-help"></div>
  <p class="visually-hidden" id="viewer-help">Press Enter to zoom in or out. Use the arrow keys to pan when zoomed in.</p>
  ${navigation()}
</dialog>`;

