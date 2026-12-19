import { shows, lineup, stageName, timeSpan, conflicts, minutes } from './festival.mjs';
import { icon } from './graphics.mjs';
import { tile, photo, artistURL, link, bookmark, scheduleMeta, preview } from './shared.mjs';

const event = '<p class="date-place"><time datetime="2027-06-12">Saturday 12 June 2027</time><span class="dot"></span><span>Bristol, UK (BST)</span></p>';
const ribbon = `<svg class="ribbon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 184" fill="none" aria-hidden="true"><path d="M4 126C150 12 232 159 342 149C507 136 589 14 508 19C398 25 393 194 578 146C739 104 720 60 931 80" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg>`;
const lineupPage = {
  page:'lineup',title:'Lineup',
  description:'Meet the six artists playing Needlework in Bristol. Choose a stage, listen to a preview or save sets to your evening.',
  content:`<div class="page-intro">
    <h1>Lineup</h1>${event}${ribbon}
  </div>
  <div class="programme-wrap">
    <div class="filter-row">
      <div role="group" class="stage-filter requires-js" aria-label="Filter artists by stage">${['All stages','The Yard','The Hall'].map((name,i)=>`<button type="button" data-stage="${['all','Yard','Hall'][i]}" aria-pressed="${!i}">${name}</button>`).join('')}</div>
      ${link('timetable.html','See set times','arrow','text-link')}
    </div>
    <div class="lineup-grid">${lineup.map((s,i)=>`<div data-in-stage="${s.stage}">${tile(s,i>=3,'h2')}</div>`).join('')}</div>
    <p class="filter-report sr-only" aria-live="polite"></p>
  </div>`
};
function artistPage(s,i) {
  const overlap = conflicts.find(o=>o.a===s || o.b===s);
  const other = overlap && (overlap.a===s ? overlap.b : overlap.a);
  const next = lineup[(i+1)%lineup.length];
  const previous = lineup[(i+lineup.length-1)%lineup.length];
  const note = other ? `<p class="artist-warning">${icon('clash')}<span>${overlap.duration} min overlap with <a href="${artistURL(other)}">${other.name}</a> from ${overlap.from} to ${overlap.to}.</span></p>` : '';
  return {
    page:'artist', title:s.name,
    description:`${s.name} play${['glass-index','soft-relay'].includes(s.id)?'':'s'} ${stageName(s)} at Needlework on Saturday 12 June 2027, ${timeSpan(s)} BST. Listen to ${s.track} and save the set.`,
    content:`<div class="artist-page">
      <div class="artist-way"><a href="lineup.html" class="text-link" data-back-lineup>${icon('back')}Lineup</a>
        <div class="artist-paging">
          <a href="${artistURL(previous)}" class="round" rel="prev" aria-label="Previous artist, ${previous.name}">${icon('back')}</a>
          <a href="${artistURL(next)}" class="round" rel="next" aria-label="Next artist, ${next.name}">${icon('arrow')}</a>
        </div>
      </div>
      <article class="profile">
        <div class="profile-photo">${photo(s,false)}${ribbon}</div>
        <div class="profile-info">
          <h1>${s.name}</h1>
          <p class="genre">${s.genre}<span class="dot"></span>${s.home}</p>
          <div class="bio"><p>${s.intro}</p><p>${s.set}</p></div>
          <div class="performance">
            <div class="show-day">Sat 12 June 2027</div>
            <p>${scheduleMeta(s)}</p>
            ${note}
          </div>
          <div class="profile-actions">${bookmark(s,'full')}${preview(s,'Play preview')}</div>
          ${link('timetable.html','View timetable','arrow','text-link')}
        </div>
      </article>
      <div class="next-act">
        <a href="${artistURL(next)}"><span>Next artist</span><div class="next-name">${photo(next,true,'')}<span class="display">${next.name}</span>${icon('arrow')}</div></a>
      </div>
    </div>`
  };
}

function setRow(s,mode,describedBy='') {
  const edit = mode==='edit', mine = mode==='mine';
  const heading = `<span class="set-identity">${photo(s,false,'')}<span><strong>${s.name}</strong><span class="set-info"><span class="time">${timeSpan(s)}</span><span class="dot"></span>${stageName(s)}</span></span></span>`;
  if(edit) return `<label class="set-row edit-row" data-row="${s.id}"><input type="checkbox" name="pick" value="${s.id}"${describedBy ? ' aria-describedby="'+describedBy+'"' : ''}>${heading}<span class="checkbox">${icon('check')}</span></label>`;
  return `<div class="set-row" data-row="${s.id}">
    <a href="${artistURL(s)}">${heading}</a>
    ${mine ? `<button type="button" data-remove="${s.id}" class="remove" aria-label="Remove ${s.name} from my evening">${icon('close')}<span>Remove</span></button>` : bookmark(s,'text')}
  </div>`;
}
function setList(mode) {
  const content = shows.map(s=>{
    const match=conflicts.find(c=>c.a===s);
    if (conflicts.some(c=>c.b===s)) return '';
    if (!match) return `<div class="time-group" data-group="${s.id}">${setRow(s,mode)}</div>`;
    const {b,duration,from,to}=match;
    const notice=mode+'-overlap-'+s.id;
    return `<div class="time-group" data-group="${s.id} ${b.id}">
      ${setRow(s,mode,notice)}
      <div class="overlap" id="${notice}">${icon('clash')}<span>${duration} min overlap <span class="overlap-times">· ${from}–${to}</span></span></div>
      ${setRow(b,mode,notice)}
    </div>`;
  }).join('');
  return `<div class="set-list set-list-${mode}">${content}</div>`;
}
function timetableGrid() {
  return `<div class="grid-timetable" id="stage-view" hidden>
    <div class="timeline-head"><div>The Yard</div><div>The Hall</div></div>
    <div class="timeline">
    ${Array.from({length:7},(_,i)=>`<div aria-hidden="true" class="tick" style="grid-row:${1+12*i}">${17+i}:00</div>`).join('')}
    ${shows.map(s=>`<div class="block" data-block="${s.id}" style="grid-column:${s.stage==='Yard'?2:3}; grid-row:${1+(minutes(s.from)-1020)/5}/span ${(minutes(s.to)-minutes(s.from))/5}">
      <a href="${artistURL(s)}"><strong>${s.name}</strong><span class="time">${timeSpan(s)}</span><span class="sr-only">${stageName(s)}</span></a>
      ${bookmark(s)}
    </div>`).join('')}
    </div>
    <div class="grid-notes">${conflicts.map(c=>`<p>${icon('clash')}<span>${c.a.name} and ${c.b.name} overlap for ${c.duration} minutes (${c.from}–${c.to}).</span></p>`).join('')}</div>
  </div>`;
}

const miniPlan = `<aside class="mini-plan" aria-labelledby="mini-title">
    <h2 id="mini-title">My evening</h2>
    <div class="mini-empty" data-empty>
      <p>Save a set to add it here. We’ll flag any time clashes as you go.</p>
      <img src="assets/images/swallow.jpg" width="1774" height="887" alt="">
    </div>
    <div data-has-plan hidden>
      <p data-summary></p>
      <ul>${shows.map(s=>`<li data-mini="${s.id}"><a href="${artistURL(s)}"><span class="time">${s.from}</span>${s.name}</a><button class="remove-mini" type="button" data-remove="${s.id}" aria-label="Remove ${s.name} from my evening">${icon('close')}</button></li>`).join('')}</ul>
      ${link('evening.html','View my evening')}
    </div>
    <p class="save-hint" data-storage-hint>Saved in this browser.</p>
  </aside>`;
const timePage = {
  page:'timetable',title:'Timetable',
  description:'Set times for the Yard and the Hall on Saturday 12 June. Compare overlapping sets and build your personal Needlework timetable.',
  content:`<div class="page-intro">
    <h1>Timetable</h1>${event}${ribbon}
  </div>
  <div class="programme-wrap times-layout">
    <section class="schedule" aria-label="All set times">
      <div class="view-bar requires-js">
        <div class="stage-filter" role="group" aria-label="Timetable layout">
          <button type="button" aria-pressed="true" data-view="list">All sets</button>
          <button type="button" aria-pressed="false" data-view="stage">By stage</button>
        </div>
        <a class="pocket-summary text-link" href="evening.html">My evening <span data-small-count>(0)</span>${icon('diagonal')}</a>
      </div>
      <div id="list-view">${setList('all')}</div>
      ${timetableGrid()}
    </section>
    ${miniPlan}
  </div>`
};
const eveningPage = {
  page:'evening',title:'My evening',
  description:'See your personal timetable for Needlework. Check time clashes, edit your picks or choose more sets.',
  content:`<div class="page-intro">
    <h1 id="evening-title" tabindex="-1">My evening</h1>${event}${ribbon}
  </div>
  <div class="programme-wrap evening-wrap">
    <div data-saved>
      <section class="empty-evening" data-empty aria-labelledby="empty-title">
        <div><h2 id="empty-title">No sets saved yet</h2>
        <p>Choose the artists you’d like to see. We’ll put them in time order and flag any clashes.</p>
        <div class="empty-actions"><button type="button" class="button requires-js" data-edit>Choose sets${icon('plus')}</button>${link('timetable.html','View timetable','arrow','text-link')}</div></div>
        <img src="assets/images/swallow.jpg" alt="" width="1774" height="887">
      </section>
      <section class="evening-list" data-has-plan hidden aria-label="Saved sets">
        <div class="evening-head">
          <div><h2 data-summary></h2><p class="save-hint" data-storage-hint>Saved in this browser.</p></div>
          <button type="button" class="button" data-edit>${icon('edit')}Edit evening</button>
        </div>
        ${setList('mine')}
        <div class="more-times">${link('timetable.html','View all set times','arrow','text-link')}</div>
      </section>
    </div>
    <section class="editing" aria-labelledby="evening-title" hidden data-editor>
      <p id="edit-help">Select the sets you want to keep. You can save both if their times overlap.</p>
      ${setList('edit')}
      <div class="edit-dock"><strong data-draft-summary aria-live="polite"></strong><div class="edit-actions">
        <button class="underlink" type="button" data-cancel>Cancel</button>
        <button class="button" type="button" data-apply>Save changes${icon('check')}</button>
      </div></div>
    </section>
  </div>`
};
export const programme = {
  lineup:lineupPage, timetable:timePage, evening:eveningPage,
  ...Object.fromEntries(lineup.map((s,i)=>[s.id,artistPage(s,i)]))
};
