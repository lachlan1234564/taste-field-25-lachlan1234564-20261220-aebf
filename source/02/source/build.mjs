/* Run with node source/build.mjs. Rewrites the five static HTML files. */
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {projects} from './projects.mjs';
import {harbourScene,radioWithBird} from './art.mjs';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const read = name => fs.readFileSync(name, 'utf8').trim();
const peaks = JSON.parse(read('source/peaks.json'));
const dog = read('source/dog.svg'), radio = read('source/radio.svg');
const mark = read('site/assets/art/mark.svg').replace('<svg ', '<svg aria-hidden="true" ');
const icon = (d,cls='') => `<svg class="icon ${cls}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const arrow = icon('<path d="m5 19 14-14M5 5h14v14"/>','arrow');
const prev = icon('<path d="M21 12H3m8-8-8 8 8 8"/>');
const up = icon('<path d="M12 21V3m-8 8 8-8 8 8"/>');
const play = icon('<path stroke-width="2.8" fill="currentColor" d="M6.5 4.4q0-.9.8-.4l12 7.5q.8.5 0 1l-12 7.5q-.8.5-.8-.4Z"/>','play-icon');
const pause = icon('<path stroke-width="4.9" stroke-linecap="butt" d="M7.7 3.9v16.2m8.6-16.2v16.2"/>','pause-icon');
const clock = sec => Math.floor(sec/60)+':'+String(Math.floor(sec%60)).padStart(2,'0');
const art = p => `assets/art/${p.slug}.webp`;
const projectURL = p => p.slug+'.html';
const enquireURL = p => 'enquire.html'+(p ? '?project='+p.slug : '');
const brand = '<a class="brand" rel="home" href="index.html">'+mark+'Radio Post</a>';
const header = (p,here) => `<header class="masthead wrap" id="top">
    <nav class="main-nav" aria-label="Main">
      ${brand}
      <a href="${here==='home'?'':'index.html'}#work">Work</a>
      <a href="${here==='home'?'':'index.html'}#about">About</a>
      <a class="enquire-link" data-enquire href="${enquireURL(p)}" ${here==='enquiry'?'aria-current="page"':''}>Enquire ${arrow}</a>
    </nav>
  </header>`;
const footer = p => `<footer class="ts-end wrap">
  ${brand}
  <nav aria-label="Footer">
    <a href="index.html#work">Work</a>
    <a href="index.html#about">About</a>
    <a data-enquire href="${enquireURL(p)}">Enquire</a>
  </nav>
  <a class="back-top" href="#top">Back to top ${up}</a>
</footer>`;
const page = ({title,description,where,p,content}) => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f9f5e9">
  <meta name="description" content="${description}">
  <title>${title}</title>
  <link rel="icon" type="image/svg+xml" href="assets/art/mark.svg">
  <link rel="stylesheet" href="assets/type/font.css">
  <link rel="stylesheet" href="assets/body.css">
  <link rel="stylesheet" href="assets/scene.css">
  <link rel="stylesheet" href="assets/chapter.css">
  <script defer src="assets/scene.js"></script>
  <script defer src="assets/player.js"></script>
  <script defer src="assets/chapter.js"></script>
</head>
<body class="${where}"${p?' data-project="'+p.slug+'"':''}>
  <a class="skip" href="#main">Skip to content</a>
  ${header(p,where)}
  <main id="main">${content}</main>
  ${footer(p)}
  <script type="application/json" id="projects">${JSON.stringify(projects.map(({slug,name,format,duration,alt})=>({slug,name,format,duration,alt})))}</script>
</body>
</html>
`;
const player = (item, variant='', compare=false, preload=compare?'auto':'none') => {
  const {slug,name,duration}=item;
  const reel=variant==='reel';
  const sample=variant==='sample';
  return `<div class="player ${variant}" data-track="${slug}" data-title="${name}" data-duration="${duration}"${sample?' data-part="'+item.at+'"':''}>
    <span class="native-label">${name}${compare?' · After':''}</span>
    <audio preload="${preload}" controls src="assets/audio/${slug}.mp3" aria-label="${name}${compare?' after mix':''}"></audio>
    ${compare?`<span class="native-label">${name} · Before</span>
    <audio preload="${preload}" controls src="assets/audio/${slug}-before.mp3" aria-label="${name} before mix"></audio>`:''}
    ${compare?`<div class="mix-switch" role="group" aria-label="Compare the mix" hidden>
      <button type="button" data-mix="before" aria-pressed="false">Before</button>
      <button type="button" data-mix="after" aria-pressed="true">After</button>
    </div>`:''}
    <div class="transport" hidden>
      <button type="button" class="play ts-button" aria-label="Play ${name}">
        
        ${play}${pause}${sample?name:reel?'<span class="verb">Play</span> showreel':''}
      </button>
      <div class="seek" ${sample?'hidden':''} data-wave="${peaks[slug].join(',')}" ${compare?`data-before="${peaks[slug+'-before'].join(',')}"`:''}>
        <svg class="waveform" aria-hidden="true"></svg>
        <input type="range" aria-label="Position in ${name}" step="0.05" value="0" min="0" max="${duration}">
      </div>
      <span class="time" aria-hidden="true" ${sample?'hidden':''}>${compare?'0:00 / ':''}${clock(duration)}</span>
    </div>
    ${compare?`<div class="mix-note" aria-live="polite" aria-atomic="true"><p data-text="before"><strong>Before</strong> ${item.before}</p><p data-text="after"><strong>After</strong> ${item.after}</p></div>`:''}
    <p class="play-error" role="status"></p>
  </div>`;
};
const stage = `<div class="listening" aria-hidden="true">
   <svg class="cord wide" viewBox="0 0 1440 570" fill="none" stroke="#1b1b18" stroke-width="4.6" stroke-linecap="round">
     <path d="M112 282C-35 347 32 510 214 514c107 1 225-18 217-64-6-41-109-13-61 40 66 71 432-15 612-4 211 11 296 8 356-78 34-50 27-100 17.5-133.5"/>
   </svg>
   <svg class="cord narrow" viewBox="0 0 420 247" fill="none" stroke="#1b1b18" stroke-width="2.75" stroke-linecap="round">
     <path d="M52 115C-25 144 0 251 156 227c90-14 93-36 77-43-20-9-37 19 0 32 65 23 197-2 157-65"/>
   </svg>
   ${dog}
   ${radio}
  </div>`;
const hero = `<section class="ts-peek" aria-labelledby="opening">
  <div class="hero-copy">
   <h1 class="title ts-title" id="opening">Sound design<br>&amp; mixing<span class="period">.</span></h1>
   <p>For film, animation and radio.</p>
   ${player({slug:'showreel',name:'showreel',duration:30},'reel')}
   <span class="sr-only">The reel follows a dog tuning a radio, a ferry crossing the harbour and a station call in three notes.</span>
  </div>
  ${stage}
 </section>`;
const work = `<section id="work" aria-labelledby="work-title" class="piece-2 wrap">
   <h2 class="heading" id="work-title">Selected work</h2>
   <div class="work-list">${projects.map(p=>`
    <article class="work-item">
     <a href="${projectURL(p)}" data-open-project="${p.slug}" id="work-${p.slug}" aria-label="View ${p.name} project">
       <div class="print"><img src="assets/art/${p.slug}-small.webp" width="900" height="640" alt="${p.alt}"></div>
       <h3>${p.name} ${arrow}</h3>
     </a>
     <p>${p.format}</p>
     ${player(p,'mini')}
    </article>`).join('')}
   </div>
  </section>`;
const home = () => page({title:'Radio Post · Sound design and mixing',description:'Listen to original sound for film, animation and radio by Kit Lane. Play the reel and compare three mixes.',where:'home',content:hero+work+parts()+harbour()+studio()+commission()});


const subArt = p => `<img src="assets/art/${p.slug}-small.webp" srcset="assets/art/${p.slug}-small.webp 900w, ${art(p)} 1800w" sizes="(max-width: 800px) 91vw, (max-width: 1740px) 48vw, 820px" width="1800" height="1280" alt="${p.alt}">`;
const cueList = p => `<ol class="cue-list">${p.cues.map(([start,title,text,dry])=>`
   <li><button type="button" disabled class="cue" data-cue="${start}">
     <span class="cue-dot">${play}${pause}</span>
     <span class="moment">${clock(start)}</span>
     <span class="cue-name">${title}</span>
    </button>
    <p class="cue-text" data-dry="${dry}" data-wet="${text}">${text}</p>
   </li>`).join('')}
  </ol>`;
const enquiryButton = (p,text='Start an enquiry') => `<a class="cta ts-button" href="${enquireURL(p)}" data-enquire>${text} ${arrow}</a>`;

function project(p,index) {
  const next = projects[(index+1)%projects.length];
  return page({
    title:p.name+' · Radio Post',
    description:p.story+' Compare the first pass and the final mix.',
    where:'project',p,content:`
  <div class="wrap project-body">
   <a class="back" href="index.html#work-${p.slug}">${prev} All work</a>
   <section class="project-top" aria-labelledby="project-name">
     <div class="project-title">
       <h1 id="project-name">${p.name}</h1>
       <p>${p.format} <span aria-hidden="true">·</span> ${p.duration} seconds</p>
     </div>
     <div class="print project-print">${subArt(p)}</div>
     <div class="project-main">
       <p class="project-story">${p.story}</p>
       <div class="compare">
         <h2>Compare the mix</h2>
         ${player(p,'full',true)}
       </div>
       <a class="text-link project-enquiry" data-enquire href="${enquireURL(p)}">Enquire about a similar project ${arrow}</a>
     </div>
   </section>
   <section class="listening-notes" aria-labelledby="listen">
     <div>
       <h2 class="heading" id="listen">Listening notes</h2>
       <p class="role">${p.role} by Kit Lane.</p>
     </div>
     ${cueList(p)}
   </section>
   <div class="end-pair">
    <section class="closing-note">
      <h2 class="heading">${p.insight}</h2>
      <p>${p.note}</p>
      ${enquiryButton(p,'Use this as a reference')}
    </section>
    <a class="next-project" href="${projectURL(next)}">
      <div class="print"><img loading="lazy" src="assets/art/${next.slug}-small.webp" alt="" width="900" height="640"></div>
      <div><p>Next project</p><h2>${next.name} ${arrow}</h2></div>
    </a>
   </div>
  </div>`});
}
projects.forEach((p,index)=>fs.writeFileSync('site/'+projectURL(p),project(p,index)));

function enquiry() {
  const down = icon('<path d="m4 8 8 8 8-8"/>');
  const copy = icon('<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V4q0-2-2-2H5Q3 2 3 4v9q0 2 2 2"/>');
  return page({
    title:'Enquire · Radio Post',where:'enquiry',
    description:'Prepare an enquiry draft for Radio Post. Choose a project as a sound reference and describe what you’re making.',
    content:`
    <div class="enquiry-layout wrap">
      <div class="intro">
        <h1 class="page-heading">Start an enquiry<span class="period">.</span></h1>
        <p>Tell me what you’re making and what you’d like it to sound like. You’ll get a draft to copy. Nothing is sent.</p>
        <img src="assets/art/post.svg" width="586" height="370" alt="">
      </div>
      <div class="draft-area">
        <noscript>Turn on JavaScript to prepare a local draft. Nothing is sent.</noscript>
        <div id="composer" hidden>
          <section class="reference" aria-labelledby="reference-label">
            <label for="reference" id="reference-label">Project reference</label>
            <div class="ref-row">
              <div class="thumbnail" hidden><img id="thumbnail" width="900" height="640" alt=""></div>
              <div class="ref-info">
                <div class="selector">
                  <select id="reference">
                    <option value="">No reference</option>
                    ${projects.map(p=>`<option value="${p.slug}">${p.name}</option>`).join('')}
                  </select>
                  ${down}
                </div>
                <p class="ref-detail" aria-live="polite" hidden><span></span><a href="index.html#work" id="review">Review mix ${arrow}</a></p>
              </div>
            </div>
          </section>
          <div class="fields" role="group" aria-label="Enquiry details">
            <label for="person">Your name
              <input id="person" placeholder="Sam" maxlength="90" autocomplete="off">
            </label>
            <label for="email">Email
              <input id="email" type="email" placeholder="sam@example.com" maxlength="180" autocomplete="off">
            </label>
            <label class="full-field" for="message">Project details <span>(required)</span>
              <textarea id="message" rows="4" required placeholder="I’m working on a two-minute film. The first scene is set on a busy train platform…" maxlength="3000" aria-describedby="detail-error"></textarea>
              <span class="detail-error" role="alert" id="detail-error"></span>
            </label>
            <label class="full-field" for="timing">Timing
              <input id="timing" placeholder="Rough cut in May, final mix in June" maxlength="180" autocomplete="off">
            </label>
          </div>
          <div class="draft-action">
           <button type="button" class="cta" id="prepare">Prepare draft ${arrow}</button>
           <p>This tab remembers your draft while you work.</p>
          </div>
        </div>
        <section id="result" hidden aria-labelledby="draft-title">
          <h2 id="draft-title" tabindex="-1">Your enquiry draft</h2>
          <p id="draft-status">Ready to copy. Nothing has been sent.</p>
          <textarea readonly id="preview" rows="10" aria-label="Enquiry draft" spellcheck="false"></textarea>
          <div class="result-actions">
            <button type="button" class="cta" id="copy">${copy} Copy draft</button>
            <button type="button" class="text-link" id="edit">Edit draft</button>
          </div>
          <p class="copy-status" role="status"></p>
        </section>
      </div>
    </div>`
  }).replace('</head>','  <script defer src="assets/enquiry.js"></script>\n</head>');
}
fs.writeFileSync('site/enquire.html',enquiry());

function parts() {
  const solo=[
    {slug:'dial',name:'Tuning dial',duration:3,at:0},
    {slug:'tune',name:'Radio tune',duration:5,at:3},
    {slug:'bird',name:'Bird call',duration:1,at:6.2}
  ];
  return `
    <div class="workbench wrap">
      <div class="figure">${radioWithBird(radio)}</div>
      <section class="piece-3" aria-labelledby="whistle">
        <h2 class="heading" id="whistle">A bird in the band</h2>
        <p>In <a href="good-reception.html" data-open-project="good-reception">Good Reception</a>, Pip the dog tilts his head when the radio clicks off. He can still hear the tune. I gave the last few notes to a bird outside his window.</p>
      </section>
      <section class="piece-4" aria-labelledby="samples">
        <h3 id="samples">Hear the sounds on their own</h3>
        <div class="samples">${solo.map(s=>player(s,'sample')).join('')}</div>
        <p class="part-note" role="status"></p>
      </section>
    </div>`;
}
function harbour() {
  const p=projects[1];
  return `
    <section class="piece-5 harbour" aria-labelledby="night">
      <div class="tc-art">${harbourScene()}</div>
      <div class="wrap">
       <div class="tc-copy">
        <h2 id="night">Inside Night Ferry</h2>
        <p>I moved the horn from one ear to the other so you can follow the boat out of sight. Switch mixes while it plays.</p>
        <div class="compare">
          <h3>Compare the mix</h3>
          ${player(p,'full',true,'none')}
        </div>
        <a class="text-link" data-open-project="night-ferry" href="night-ferry.html">Explore Night Ferry ${arrow}</a>
       </div>
      </div>
    </section>`;
}
function studio() {
  return `
   <div class="studio wrap" id="about">
    <section class="piece-6" aria-labelledby="hello">
      <h2 class="heading" id="hello">Hi, I’m Kit Lane.</h2>
      <p>Radio Post is my one-person sound studio. I make effects, write music and mix them with the voices in your film, animation or radio spot.</p>
    </section>
    <div class="figure"><img loading="lazy" src="assets/art/recorder.svg" width="626" height="486" alt=""></div>
    <section class="piece-7" aria-label="How I work">
      <details>
        <summary>Sound design</summary>
        <p>I can start with a storyboard or a rough cut. I’ll mark the moments that need sound, then build a first pass for you to hear against the picture.</p>
      </details>
      <details>
        <summary>Original music</summary>
        <p>Sometimes a character needs a whole tune. Sometimes a station needs three notes. I’ll try a short sketch against your edit before I write the full cue.</p>
      </details>
      <details>
        <summary>Final mix</summary>
        <p>I’ll balance speech, music and effects for the way people will listen. You’ll get a stereo mix and separate tracks for each part, ready for your editor.</p>
      </details>
    </section>
   </div>`;
}
function commission() {
  return `
    <section class="piece-8 wrap" aria-labelledby="brief">
      <div>
       <h2 class="heading" id="brief">What are you making?</h2>
       <p>Pick a reference from the reel or describe a scene you have in mind.</p>
      </div>
      ${enquiryButton()}
    </section>`;
}
fs.writeFileSync('site/index.html',home());
