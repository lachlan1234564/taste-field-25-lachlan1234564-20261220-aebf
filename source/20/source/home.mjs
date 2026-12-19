import {icon, image, fitLink, configure, swatches, arms, summary, total} from './ui.mjs';
import {armDrawing} from './drawings.mjs';

function mountCard(mount, name, caption) {
  const base = mount === 'base';
  return `<label class="mount-choice">
    ${image(mount,`mount-poppy-short-${mount}`,base?'Round poppy red base resting on an ash desk.':'Poppy red clamp tightened over the edge of the desk.')}
    <span class="mount-caption">
      <input type="radio" name="home-mount" value="${mount}" data-option="mount" ${base?'checked':''}>
      <span><strong>${name}</strong><span>${caption}</span></span>
    </span>
  </label>`;
}

export const home = `<main id="main">
  <section class="hero ts-pairing" aria-labelledby="lamp-title">
    <div class="studio-view">
      <picture>
        <source media="(max-width: 559px), (max-width: 760px) and (min-height: 501px), (max-aspect-ratio: 1/1), (max-width: 34em)" srcset="assets/images/mobile-poppy.webp">
        <img width="3024" height="2043" data-photo="hero" src="assets/images/hero-poppy.webp" alt="Poppy red Contour desk lamp with a 35 cm arm and round base, beside an A5 notebook and pencil." fetchpriority="high">
      </picture>
    </div>
    <div class="hero-content">
      <h1 id="lamp-title" class="title">Contour<br> Desk Lamp</h1>
      <p class="starting-price">From $150 <span>USD</span></p>
      <div class="hero-choices">${swatches('hero')}</div>
      <div class="action">${configure()}</div>
    </div>
    <div class="hero-tools">
      <a href="#details" class="explore">${icon('down',18)}<span>Explore details</span></a>
      <button class="light-switch" type="button" role="switch" aria-label="Lamp light" aria-checked="false" data-light-switch>
        ${icon('light',22)}<span>Light <span data-light-state>off</span></span>
        <span class="track" aria-hidden="true"></span>
      </button>
    </div>
  </section>

  <div id="details" data-taste-chapter="track">
    <section>
      <div class="tc-art">
        ${image('head','head-poppy','The white diffuser sits just inside the rim of the poppy red shade.')}
      </div>
      <div class="tc-copy">
        <h2>Light on the page</h2>
        <p>Tilt the shade over your work. A frosted lens just inside the rim spreads light across the page.</p>
        <p>With the switch on top of the shade, you can aim the lamp and turn it on with one hand.</p>
      </div>
    </section>
    <section>
      <div class="tc-art diagram-plate">${armDrawing()}</div>
      <div class="tc-copy">
        <h2>How much reach?</h2>
        <p>The upper arm runs from the elbow to the shade. Choose 35 cm for a notebook in front of you, or add 15 cm to reach across a wider desk.</p>
        ${arms('overview', true)}
        <p class="choice-note" data-tc-focus data-arm-note>The 35 cm arm is included.</p>
      </div>
    </section>
    <section>
      <div class="tc-art">
        ${image('hinge','hinge-poppy','View of the pivot between the two arms, with a loop of cable around the hinge.')}
      </div>
      <div class="tc-copy">
        <h2>Three pivot points</h2>
        <p>Raise the lower arm, bend the elbow, then angle the shade. A spring between the lower rails balances the weight of the head.</p>
      </div>
    </section>
  </div>

  <div class="ts-flow">
    <section class="mounts piece-5" aria-labelledby="mount-question">
      <div class="mount-intro">
        <h2 class="heading" id="mount-question">Base or clamp?</h2>
        <p>Both cost the same. Choose a base if you move the lamp often, or a clamp to keep the desk clear.</p>
        ${fitLink('Check the fit')}
      </div>
      <fieldset class="mount-comparison">
        <legend class="visually-hidden">Choose your mount</legend>
        ${mountCard('base', 'Desk base', 'Needs a flat circle 18&nbsp;cm across.')}
        ${mountCard('clamp', 'Desk clamp', 'Fits edges 15 to 50&nbsp;mm thick.')}
      </fieldset>
    </section>

    <section class="room piece-6" aria-labelledby="room-title">
      <div class="room-copy">
        <h2 id="room-title"><span data-finish>Poppy red</span></h2>
        <p>The same powder coat runs from the shade to your choice of mount.</p>
        ${swatches('room',true)}
      </div>
      ${image('room','room-poppy','Poppy red Contour lamp at a wooden writing desk.',{size:1680})}
    </section>

    <section class="specs piece-7" aria-labelledby="specs-title">
      <h2 id="specs-title">Lamp details</h2>
      <dl class="records">
        <div><dt>Light source</dt><dd>Warm white LED with a frosted diffuser</dd></div>
        <div><dt>Shade</dt><dd>Spun aluminum, 20.6 cm across</dd></div>
        <div><dt>Upper arm</dt><dd>35 cm or 50 cm, measured between pivots</dd></div>
        <div><dt>Mount</dt><dd>Weighted desk base or padded clamp</dd></div>
        <div><dt>In the box</dt><dd>One lamp in your chosen finish and arm length, one mount and a power cord</dd></div>
      </dl>
    </section>

    <section class="your-lamp piece-8" aria-labelledby="choice-title">
      <div class="last-photo">${image('lamp','lamp-poppy-short-base','Poppy red Contour with a 35 cm arm and desk base.')}</div>
      <div class="last-choice">
        <h2 id="choice-title">Your Contour</h2>
        <div role="status" aria-atomic="true"><p>${summary}</p><p class="end-price">${total}</p></div>
        ${configure('Review configuration')}
      </div>
    </section>
  </div>
</main>`;

