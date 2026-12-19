import {studies, entries, art, icon, doc, sketch, pairList, backLink, under, primary, compareURL, byId, caption} from './parts.mjs';

function viewer(s) {
  const control = (btn,title,glyph,extra='')=>`<button type="button" data-tool="${btn}" aria-label="${title}" title="${title}" ${extra}>${icon(glyph)}</button>`;
  return `<div class="viewer-wrap">
    <figure class="viewer" aria-label="Interactive view of ${s.name}">
      <div class="lens" data-art="${s.id}" role="group" tabindex="0" aria-label="${s.name}. Use plus and minus to zoom, arrow keys to pan and 0 to reset.">
        <div class="plane">${art(s,{full:true, eager:true, priority:true})}</div>
        <div class="pins">${s.notes.map((n,i)=>`<button class="pin" data-pin="${i}" aria-label="${n.name}" aria-pressed="false" style="--x:${n.x}%;--y:${n.y}%"><span></span></button>`).join('')}</div>
        <div class="lens-scale">${caption(s)}</div>
      </div>
      <div class="tools" role="group" aria-label="View controls">
        <div class="zoom">
          ${control('out','Zoom out','minus','disabled')}
          <output class="zoom-level" aria-label="Magnification">1×</output>
          ${control('in','Zoom in','plus')}
          ${control('reset','Reset view','reset','disabled')}
        </div>
        <div class="options">
          <button type="button" data-tool="pins" aria-pressed="true" aria-label="Show markers">${icon('pin')}<span>Markers</span></button>
          ${control('expand','Expand artwork','expand')}
        </div>
      </div>
      <div class="observation" hidden>
        <div role="status" aria-live="polite"><h3></h3><p></p></div>
        ${control('dismiss','Close observation','close')}
      </div>
    </figure>
    <dialog class="enlarged" aria-labelledby="expanded-title">
      <header class="viewer-top">
        <h2 id="expanded-title">${s.name}</h2>
        <button type="button" data-tool="close" aria-label="Close expanded view">Close ${icon('close')}</button>
      </header>
    </dialog>
  </div>`;
}

export function studyPage(s) {
  const entry=byId(entries,s.id);
  return doc({page:'study',id:s.id,title:s.name,description:s.copy,styles:['study'],scripts:['viewer'],content:`
    <div class="page-bar">${backLink('index.html#study-'+s.id,'studies')}
      <nav class="study-switch" aria-label="Change scale">
        ${studies.map(st=>`<a href="${st.id}.html" ${st===s?'aria-current="page"':''}>${st.label} <span>${st.width}</span></a>`).join('')}
      </nav>
    </div>
    <article class="study">
      <div class="study-opening">
        <header class="study-title">
          <h1>${s.name}</h1>
          <span class="width-key"><i></i>${s.width} across</span>
        </header>
        ${viewer(s)}
        <div class="study-intro"><p>${s.copy}</p><p class="pin-instruction">${icon('pin')} Select a marker to look closer.</p>
          <div class="mini-samples">
            <h2>Related specimens</h2>
            ${pairList(s)}
            ${under(compareURL(...s.samples),'Compare these samples')}
          </div>
        </div>
      </div>
      <section class="observation-story">
        ${sketch(entry)}
        <div><h2>${entry.title}</h2><p>${s.detail}</p>${under('notebook.html#'+s.id,'Read the field entry')}</div>
      </section>
      <nav class="other-studies" aria-label="Other studies">
        <h2>Other scales</h2>
        ${studies.filter(st=>st!==s).map(st=>`<a href="${st.id}.html">${art(st,{size:'(min-width:760px) 45vw,100vw'})}<span>${st.name} ${icon('open')}</span></a>`).join('')}
      </nav>
    </article>`});
}
