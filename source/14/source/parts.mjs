import '../site/assets/collection.js';
export const {studies, samples, entries} = globalThis.Silt;
export const byId = (rows, id)=>rows.find(s=>s.id===id);
export const sample = id=>byId(samples,id);
export const study = id=>byId(studies,id);
export const compareURL = (a,b)=>'compare.html?left='+a+'&amp;right='+b;
export const specimenURL = id=>'specimen.html?sample='+id;
const shapes = {
  compare:'<circle cx="8.6" cy="12" r="6.9"/><circle cx="15.4" cy="12" r="6.9"/>',
  open:'<path d="M4 20 20 4M5 4h15v15"/>',
  plus:'<path d="M4 12h16M12 4v16"/>',
  minus:'<path d="M4 12h16"/>',
  down:'<path d="M12 2.5v18.7M4 13l8 8 8-8"/>',
  right:'<path d="M2.5 12H21M13 4l8 8-8 8"/>',
  back:'<path d="M21 12H3M11 4l-8 8 8 8"/>',
  top:'<path d="M12 21V3M4 11l8-8 8 8"/>',
  chevron:'<path d="m5 9 7 7 7-7"/>',
  swap:'<path d="M3 8h17l-4.5-4.5M21 16H4l4.5 4.5"/>',
  close:'<path d="M4 4l16 16M4 20 20 4"/>',
  menu:'<path d="M1 8h22M1 16h22"/>',
  resume:'<path d="M4.5 9A8 8 0 1 1 5 16M4 3v6h6M12 7v5l3 2"/>',
  expand:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
  reset:'<path d="M5 3v6h6M5 9a8 8 0 1 1-.6 5"/>',
  pin:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M1 12h4m14 0h4M12 1v4m0 14v4"/>',
  notes:'<path d="M2 4c4-1 7.5-1 10 1.5C14.5 3 18 3 22 4v16c-4-1-7.5-1-10 1.5C9.5 19 6 19 2 20ZM12 5.5v16"/>',
  check:'<path d="m3 12 6 6L21 6"/>'
};
export const icon=(name,cls='')=>`<svg class="icon ${cls}" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${shapes[name]}</svg>`;
export const brand=`<a class="brand" rel="home" href="index.html" aria-label="Silt home"><img alt="" src="assets/silt.svg" width="52" height="44">Silt</a>`;
export function nav(page) {
  const link=(id,url,label,attr='')=>`<a class="nav-${id}" href="${url}" ${attr}${page===id?' aria-current="page"':''}>${label}</a>`;
  return `<a class="skip" href="#main">Skip to content</a>
    <header class="masthead" id="top">
      <nav aria-label="Main" class="menu" data-ts-menu>
        ${brand}
        ${link('study',page==='home'?'#studies':'index.html#studies','Studies')}
        ${link('specimen','specimen.html','Specimens','data-open-collection')}
        ${link('notebook','notebook.html','Field notebook')}
        ${link('compare','compare.html',icon('compare')+'Compare','data-ts-keep data-open-compare')}
      </nav>
    </header>`;
}
export function footer(){
  return `<footer class="ts-end" id="end">
    <div class="ts-identity">${brand}<p>A digital exhibition<br>of river sediments.</p></div>
    <nav class="ts-routes" aria-label="Explore Silt">
      <a href="index.html#studies">Studies</a>
      <a href="specimen.html" data-open-collection>Specimens</a>
      <a href="notebook.html">Field notebook</a>
      <a href="compare.html" data-open-compare>Compare samples</a>
    </nav>
    <div class="ts-service"><a class="round-link" href="#top" aria-label="Back to top" title="Back to top">${icon('top')}</a></div>
    <div class="ts-terms"><p>Illustrated studies and sample data from an imagined river.</p><a href="index.html#about">About the exhibition</a></div>
    <div class="foot-art" aria-hidden="true"></div>
  </footer>`;
}
export function doc({page,id=page,title,description,content,scripts=[],styles=[]}){
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${description}">
  <meta name="theme-color" content="#f8f7f2">
  <style>@media (prefers-reduced-motion: no-preference) { @view-transition { navigation: auto; } }</style>
  <title>${title} · Silt</title>
  <link rel="icon" href="assets/silt.svg" type="image/svg+xml">
  ${['type/font','menu','body',...styles].map(f=>`<link rel="stylesheet" href="assets/${f}.css">`).join('\n  ')}
  ${['collection','menu','visit',...scripts].map(f=>`<script defer src="assets/${f}.js"></script>`).join('\n  ')}
</head>
<body data-page="${page}" data-id="${id}">
  ${nav(page)}
  <main id="main">
    ${content}
  </main>
  ${footer()}
</body>
</html>
`;
}
export function art(s,{size='100vw',eager=false,priority=false,full=false}={}) {
  return `<img width="1536" height="1024" src="assets/images/${s.id}.webp" ${full?'':`srcset="assets/images/${s.id}-small.webp 810w, assets/images/${s.id}.webp 1536w" sizes="${size}"`} alt="${s.alt}" ${eager?'':'loading="lazy"'} ${priority?'fetchpriority="high"':''} decoding="${eager?'sync':'async'}">`;
}
export function dish(item, {decor=false, lazy=false}={}){
  return `<span class="dish" data-dish="${item.id}" ${decor?'aria-hidden="true"':`role="img" aria-label="${item.alt}"`}><img src="assets/images/tray.webp" alt="" width="1536" height="1024" ${lazy?'loading="lazy" decoding="async"':'decoding="sync"'}></span>`;
}
export function caption(s){
  return `<span class="photo-label" aria-hidden="true"><span class="ruler"></span>${s.measure}</span>`;
}
export const backLink=(href='index.html',title='exhibition')=>`<a class="back-link" data-return href="${href}">${icon('back')}<span>Back to ${title}</span></a>`;
export const primary=(url,text,glyph='right',extra='')=>`<a class="primary" href="${url}" ${extra}>${text} ${icon(glyph)}</a>`;
export const under=(url,text,extra='')=>`<a class="text-link" href="${url}" ${extra}>${text}${icon('open')}</a>`;

export const sketch=entry=>`<div class="sketch" data-sketch="${entry.illustration}"><img loading="lazy" src="assets/images/notebook.webp" alt="${entry.alt}" width="1024" height="1536"></div>`;
export const pairList=s=>`<div class="sample-pair">${s.samples.map(id=>{
  const item=sample(id);
  return `<a href="${specimenURL(id)}" class="sample-chip">${dish(item,{decor:true})}<span>${item.name}</span>${icon('open')}</a>`;
}).join('')}</div>`;
