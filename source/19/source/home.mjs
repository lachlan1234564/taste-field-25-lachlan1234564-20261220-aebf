import { shows, lineup, timeSpan } from './festival.mjs';
import { masthead, icon, flight, vinyl } from './graphics.mjs';
import { artistURL, gallery, link, bookmark } from './shared.mjs';

const featured = `<section class="poster" aria-label="Needlework festival">
    <h1><span class="sr-only">Needlework</span>${masthead}</h1>
    ${flight}
    <div class="poster-date">
      <time datetime="2027-06-12">Saturday 12 June 2027</time>
      <p>The Ropeworks, Bristol</p>
    </div>
    <div class="poster-plan">
      <p>An independent music festival<br>across two stages.</p>
      ${link('#lineup','Explore lineup','down','button ts-button')}
    </div>
  </section>`;

function listening() {
  return `<section class="listen piece" id="listen" aria-labelledby="listen-head">
    <div class="record-sleeve" aria-hidden="true">${vinyl}</div>
    <div class="listen-list">
      <h2 id="listen-head" class="display">Festival mix</h2>
      <p>Hear a short preview from each of the six acts.</p>
      <ol>${lineup.map(s=>`<li><button type="button" class="mix-play" data-play="${s.id}" aria-label="Play ${s.track} by ${s.name}"><span class="playback">${icon('play')}${icon('pause')}</span><span class="track-artist">${s.name}</span><span class="track-name">${s.track}</span><span class="track-duration">0:${s.seconds}</span></button></li>`).join('')}</ol>
    </div>
  </section>`;
}
function stageSection(stage) {
  const yard = stage === 'Yard';
  const text = yard ? 'The bands play under the open sky between the old brick workshops. Mara Hush plays the first set at 17:00.' : 'Step through the arch into the old rope hall for live electronics and Sola Venn’s closing set. The walk from the Yard takes about three minutes.';
  const alt = yard ? 'Strings of lights over the outdoor stage in the old factory yard.' : 'Beams of light over a keyboard player and the crowd inside the Hall.';
  return `<section class="venue venue-${stage.toLowerCase()} piece" aria-label="The ${stage} stage">
    <div class="stage-shot"><img src="assets/images/${stage.toLowerCase()}.jpg" width="1254" height="624" alt="${alt}" loading="lazy"></div>
    <div class="stage-copy">
      <h2 class="display">The ${stage}</h2>
      <p>${text}</p>
      <ul class="stage-sets">${shows.filter(s=>s.stage===stage).map(s=>`<li>
        <a href="${artistURL(s)}"><span class="time">${timeSpan(s)}</span><strong>${s.name}</strong></a>${bookmark(s)}
      </li>`).join('')}</ul>
    </div>
  </section>`;
}
const map = `<section id="info" class="info piece">
    <div class="visit">
      <h2 class="display">Festival info</h2>
      <p class="address">The Ropeworks<br>Spindle Yard, Bristol</p>
      <p>Come in through the south gate from 16:30. The Yard is straight ahead. For the Hall, turn right through the brick arch.</p>
      <p>Both stages have step-free access. You’ll find the quiet room and accessible toilets beside the info desk.</p>
    </div>
    <figure class="map"><img src="assets/images/plan.svg" alt="Site map. From the south gate, the info desk, quiet room and toilets are to the left. The Yard is ahead and the Hall is on the right." width="740" height="450" loading="lazy"></figure>
  </section>`;
const questions = [
  ['When does the music start?', 'Doors open at 16:30 on Saturday 12 June 2027. Mara Hush starts at 17:00 in the Yard and Sola Venn finishes at 22:45 in the Hall. All times are local to Bristol (BST).'],
  ['What does entry include?', 'Entry is free for all ages and covers both stages. You can come and go between sets. Saving an artist helps you plan your evening. It doesn’t reserve a place.'],
  ['Is there somewhere to sit?', 'There are benches along the west wall of the Yard and seats at the side of the Hall. Both stages have a raised viewing area with a ramp. Ask at the info desk if you’d like someone to show you the route.'],
  ['Where can I get food and water?', 'Local kitchens serve hot food in the Yard from 16:30 until 21:30. Bring an empty bottle to fill at the water point by the arch.'],
  ['Can I change my timetable?', 'Yes. Choose <a href="evening.html">My evening</a>, then Edit evening to change your picks. You can keep both sets when times overlap. <span data-saving-note>Your choices stay in this browser.</span>']
];
const practical = `<section class="practical piece" aria-labelledby="practical-title"><h2 id="practical-title" class="display">Before you go</h2>
    <div class="faq">${questions.map(([q,a])=>`<details><summary>${q}${icon('plus')}</summary><p>${a}</p></details>`).join('')}</div>
  </section>`;

const closing = `<section class="closing piece" aria-labelledby="closing-title">
    <div class="closing-copy"><h2 class="display" id="closing-title">My evening</h2>
    <p data-home-plan>Save the sets you want to catch and check which times overlap.</p>
    <div class="closing-actions">${link('timetable.html','View timetable')}${link('evening.html','My evening','diagonal','text-link saved-link')}</div></div>
    <div class="closing-print"><img src="assets/images/swallow.jpg" loading="lazy" width="1774" height="887" alt=""></div>
  </section>`;

export const home = {
  page:'home',
  description: 'Needlework is an independent music festival at the Ropeworks, Bristol, on Saturday 12 June 2027. Hear all six acts and build your own timetable.',
  content: featured + gallery() + listening() + '<div class="stage-spread">' + stageSection('Yard') + stageSection('Hall') + '</div>' + map + practical + closing
};
