import { lineup, shows, conflicts, stageName, timeSpan } from './festival.mjs';
import { mark, masthead, icon } from './graphics.mjs';

export const artistURL = s => s.id + '.html';
export const photo = (s, lazy=true, alt=s.alt) => `<img src="assets/images/${s.id}.jpg" width="764" height="1024" alt="${alt}"${lazy?' loading="lazy"':''} decoding="async">`;
export const navlink = (href, label, isCurrent=false) => `<a href="${href}"${isCurrent?' aria-current="page"':''}>${label}</a>`;
export const link = (href, text, sym='arrow', style='button') => `<a href="${href}" class="${style}"><span>${text}</span>${icon(sym)}</a>`;
export const bookmark = (s, style='compact') => `<button type="button" class="save save-${style} requires-js" data-save="${s.id}" data-style="${style}" aria-label="Add ${s.name} to my evening" title="Add ${s.name} to my evening" aria-pressed="false">${icon('bookmark')}${style === 'compact' ? '' : '<span>'+(style==='full'?'Add to my evening':'Save')+'</span>'}</button>`;
export const stage = s => `<span class="stage-name">${stageName(s)}</span>`;
export const scheduleMeta = s => `<span class="time">${timeSpan(s)}</span><span class="dot" aria-hidden="true"></span>${stage(s)}`;
export const preview = (s, text='Play preview') => `<button type="button" class="preview requires-js" data-play="${s.id}" aria-label="Play ${s.track} by ${s.name}">${icon('play')}${icon('pause')}<span>${text}</span></button>`;
export const tile = (s,lazy=true,heading='h3') => `<article class="artist-tile">
  <a href="${artistURL(s)}" class="artist-link">
    <div class="portrait">${photo(s,lazy,'')}</div>
    <${heading}>${s.name}${icon('diagonal')}</${heading}>
    <p class="artist-meta">${scheduleMeta(s)}</p>
  </a>
  ${bookmark(s)}
</article>`;
export const arrowNav = () => `<div class="scroll-control requires-js">
  <button type="button" class="round" data-scroll="-1" aria-label="Previous artists">${icon('back')}</button>
  <button type="button" class="round" data-scroll="1" aria-label="Next artists">${icon('arrow')}</button>
</div>`;
export function gallery(list=lineup, title='Lineup') {
  return `<section class="gallery" id="lineup" aria-labelledby="lineup-heading" data-carousel>
    <div class="gallery-head"><h2 class="display" id="lineup-heading">${title}</h2>
    <div class="gallery-tools">${link('lineup.html','All artists','diagonal','text-link')}${arrowNav()}</div></div>
    <div class="film" tabindex="0" role="group" aria-label="Artist portraits" data-scroller>${list.map((s,i)=>tile(s,i>3)).join('')}</div>
  </section>`;
}

function header(page) {
  const routes = `${navlink('lineup.html','Lineup',page==='lineup')}${navlink('timetable.html','Timetable',page==='timetable')}${navlink('index.html#info','Festival info')}`;
  return `<a href="#main" class="skip-link">Skip to content</a>
  <header class="site-header" id="top">
    <div class="header-row">
      <a class="brand" href="index.html" rel="home" aria-label="Needlework home">${mark}${page==='home'?'':'<span>Needlework</span>'}</a>
      <nav class="main-links" aria-label="Main">${routes}</nav>
      <div class="utilities">
        <a class="listen-link" href="index.html#listen">${icon('sound')}Listen</a>
        <a class="my-link" data-my-link href="evening.html"${page==='evening'?' aria-current="page"':''}>${icon('bookmark')}<span>My evening</span><span class="my-count" hidden data-count></span></a>
        <button type="button" class="menu-toggle requires-js" aria-expanded="false" aria-label="Open menu" aria-controls="mobile-navigation">${icon('menu')}${icon('close')}</button>
      </div>
    </div>
    <nav id="mobile-navigation" hidden aria-label="Mobile">${routes}${navlink('index.html#listen','Listen')}</nav>
  </header>`;
}
function footer() {
  return `<footer class="end">
    <div class="footer-row"><a aria-label="Needlework home" href="index.html" class="brand">${mark}</a>
      <nav aria-label="Footer">${navlink('lineup.html','Lineup')}${navlink('timetable.html','Timetable')}${navlink('evening.html','My evening')}${navlink('index.html#info','Festival info')}${navlink('index.html#listen','Listen')}</nav>
      ${link('#top','Back to top','up','text-link back-top')}
    </div>
    <a href="index.html" class="footer-sign" aria-label="Needlework home">${masthead}</a>
    <div class="colophon"><span>Needlework 2027</span><span>Independent music festival · Bristol, UK</span><span>Fictional festival demo</span></div>
  </footer>`;
}

const player = `<aside class="player" id="player" hidden aria-label="Preview player">
  <div class="player-inner">
    <div class="playing"><img width="48" height="48" data-player-art alt=""><div><a data-player-artist></a><span data-player-title></span></div></div>
    <div class="player-tools">
      <button type="button" data-player-prev aria-label="Previous track">${icon('prev')}</button>
      <button type="button" aria-label="Play" class="round" data-player-toggle>${icon('play')}${icon('pause')}</button>
      <button type="button" data-player-next aria-label="Next track">${icon('next')}</button>
    </div>
    <div class="player-time"><span data-time>0:00</span><input type="range" min="0" max="100" value="0" step="0.1" aria-label="Track position"><span data-duration>0:00</span></div>
    <button type="button" aria-label="Close player" data-player-close>${icon('close')}</button>
  </div>
  <audio preload="none"></audio>
</aside>`;

const overlays = `<dialog class="conflict-dialog" aria-labelledby="clash-title" aria-describedby="clash-detail">
  <button class="round close-dialog" type="button" data-dismiss aria-label="Cancel" autofocus>${icon('close')}</button>
  <div class="conflict-heading">${icon('clash')}<h2 id="clash-title">Time clash</h2></div>
  <p id="clash-detail"></p>
  <div data-choices></div>
  <div class="dialog-options">
    <button class="button" type="button" data-keep>Keep both sets</button>
    <button class="button outline" type="button" data-swap></button>
    <button class="underlink" type="button" data-dismiss>Cancel</button>
  </div>
</dialog>
<div class="toast" hidden>
  <span data-notice></span>
  <button type="button" class="undo" aria-keyshortcuts="Control+Z Meta+Z" data-undo>Undo</button>
  <button type="button" class="dismiss" aria-label="Dismiss message" data-dismiss-toast>${icon('close')}</button>
</div>
<div class="sr-only" role="status" data-status></div>`;

const facts = {
  shows: shows.map(({id,name,stage,from,to,track})=>({id,name,stage,from,to,track})),
  conflicts: conflicts.map(({a,b,duration,from,to})=>({a:a.id,b:b.id,duration,from,to})),
  order: lineup.map(s=>s.id)
};
export function pageHTML({page,title,description,content}) {
  const name = page === 'home' ? 'Needlework | Independent music festival in Bristol' : title + ' | Needlework';
  return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${name}</title>
<meta name="description" content="${description}">
<meta name="theme-color" content="#f7f4e8">
<meta name="referrer" content="no-referrer">
<style>@view-transition {navigation:auto}</style>
<link rel="icon" type="image/svg+xml" href="assets/knot.svg">
<link rel="stylesheet" href="assets/fonts/font.css">
<link rel="stylesheet" href="assets/base.css">
<link rel="stylesheet" href="assets/programme.css">
<link rel="stylesheet" href="assets/home.css">
<link rel="stylesheet" href="assets/access.css">
<script type="application/json" id="festival-data">${JSON.stringify(facts)}</script>
<script src="assets/site.js" defer></script>
<script src="assets/planner.js" defer></script>
<script src="assets/player.js" defer></script>
</head>
<body data-page="${page}">
<div class="shell">
<div class="paper"></div>
${header(page)}
<noscript><p class="no-js">You can browse all artists and set times. Turn on JavaScript to save an evening or play music previews.</p></noscript>
<main id="main" tabindex="-1">${content}</main>
${footer()}
</div>
${overlays}
${player}
</body>
</html>\n`;
}
