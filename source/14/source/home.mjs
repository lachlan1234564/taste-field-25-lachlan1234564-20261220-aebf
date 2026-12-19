import {studies, entries, sketch, samples, sample, study, doc, art, dish, icon, caption, primary, under, compareURL, specimenURL} from './parts.mjs';
const crop=(s,area)=>`<a class="mosaic-crop ${area}" data-art="${s.id}" href="${s.id}.html" aria-label="Open ${s.name} study, scale bar ${s.measure}">
  ${art(s,{size:'(max-width:760px) 92vw, 68vw',eager:true,priority:area==='work'})}
  ${caption(s)}
  <span class="plus-mark">${icon('plus')}</span>
</a>`;
const mosaic=`<section class="ts-mosaic" aria-labelledby="title">
    ${crop(study('channel'),'work')}
    <div class="engraving"><img src="assets/images/formation.webp" alt="Ink drawing of a river bend above layers of sand and gravel." width="960" height="583"></div>
    <h1 class="ts-title title" id="title">River sediments</h1>
    <div class="context">
      <p>Three visual studies of a river, from shifting channels to a single grain of sand.</p>
      ${primary('#studies','Explore studies','down')}
      <a class="resume" id="continue" href="index.html" hidden>${icon('resume')}<span>Resume last view</span></a>
    </div>
    ${crop(study('bank'),'other')}
  </section>`;

const chapters=`<div id="studies" class="chapters" data-taste-chapter="drift">
   ${studies.map(s=>`<section id="study-${s.id}" aria-labelledby="heading-${s.id}">
     <a class="tc-art" href="${s.id}.html" tabindex="-1" aria-hidden="true">${art(s,{size:'(min-width: 801px) 64vw, 100vw'})}</a>
     <div class="tc-copy">
       <div class="tc-title">
         <h2 id="heading-${s.id}">${s.name}</h2>
         <span class="width-key"><i></i>${s.width} across</span>
       </div>
       <div class="tc-intro"><p>${s.copy}</p>${under(s.id+'.html','View study', 'aria-label="View study, '+s.name+'"')}</div>
     </div>
   </section>`).join('\n   ')}
  </div>`;

export function home() {
  return doc({page:'home',title:'River sediments',description:'A digital exhibition of river sediments. Explore three visual studies, compare six samples and read the field notebook.',styles:['chapter','opening','scene'],scripts:['chapter','scene'],content:`${mosaic}
  ${chapters}
  <div class="ts-flow">
   <section class="piece-5" id="sizes">
     <div class="heading">
       <h2>What counts as silt?</h2>
       <p>A grain of silt is finer than sand and coarser than clay. On the Wentworth scale, its diameter falls between about 0.004 and 0.063 millimetres.</p>
     </div>
     <ul class="work size-chart" aria-label="Approximate grain diameters">
       ${[['Clay','Below 0.004 mm'],['Silt','0.004–0.063 mm'],['Sand','0.063–2 mm'],['Gravel','2 mm and up']].map(([name,range],i)=>`<li><span class="heap"><img src="assets/grain-key.svg" style="left:-${i*100}%" width="800" height="100" alt="" loading="lazy"></span>${name} <small>${range}</small></li>`).join('')}
     </ul>
   </section>
   <section class="piece-6" id="specimens">
     <div class="work">
       <h2>Specimens</h2>
       <div class="shelf" data-taste-scene="cut">
         <div class="ts-titles">${samples.map(item=>`<a href="${specimenURL(item.id)}" data-pick="${item.id}" class="ts-work"><span class="ts-name">${item.name}</span>${icon('open')}</a>`).join('')}</div>
         <a class="ts-stage" href="${specimenURL('gravel')}" aria-label="View Bar gravel" data-dish-link>${dish(sample('gravel'),{lazy:true})}</a>
       </div>
     </div>
   </section>
   <section class="piece-7" id="comparison">
     <div class="work"><h2>Compare two samples</h2><p>The median grain in the black sand is twice as wide as one in the rust-coloured band above it.</p>${primary(compareURL('ochre','black'),'Compare samples','compare')}</div>
     <div class="action">${dish(sample('ochre'),{lazy:true})}${dish(sample('black'),{lazy:true})}</div>
   </section>
   <section class="piece-8" id="notebook">
     <div class="heading"><h2>Field notebook</h2><p>“From the high bank I counted three channels. At the water’s edge I found a fourth, just wide enough for my boot.”</p>${under('notebook.html','Read the notebook')}</div>
     <div class="records">${sketch(entries[0])}</div>
   </section>
   <section class="piece-9" id="about">
     <h2 class="context">About the exhibition</h2>
     <div class="action"><p>Silt follows an imaginary river at three scales. Its digital artworks were made with generative image tools. The field entries, sample measurements and scale bars illustrate the story.</p>
     <p>Your last view and sample choices stay in this browser.</p></div>
   </section>
  </div>`});
}
