import {readFileSync} from 'node:fs';

const local = name => readFileSync(new URL(name,import.meta.url), 'utf8');
const shapes = local('icons.svg');
const wordmark = local('oria.svg').trim()
  .replace('<title>Oria</title>', '')
  .replace('fill="#1b2b18"', 'fill="currentColor"')
  .replace('<svg ', '<svg aria-hidden="true" focusable="false" ');
export function icon(id) {
  const [,box,paths] = shapes.match(new RegExp('<symbol id="'+id+'" viewBox="([^"]+)">([\\s\\S]*?)</symbol>'));
  return `<svg class="icon icon-${id}" viewBox="${box}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths.trim()}</svg>`;
}

export const delivery = 5;
export const freeFrom = 60;
export const products = [
  { id: 'biancolilla', name: 'Biancolilla', flavour:'Mild', price:24, label:'sky-blue', tone:'sky', dish:'Focaccia',
    compare:'A mild oil for warm bread and delicate dishes.',
    description:'A mild Sicilian olive oil. Pour it into a shallow dish and dip a piece of warm focaccia. Its gentle flavour leaves room for the bread and rosemary.',
    serving:'Oria Biancolilla beside a dish of golden oil and a piece of rosemary focaccia.',
    pairing:'Warm focaccia',
    tip:'Tear the bread while it’s warm. Dip the soft side in Biancolilla so it catches the oil and the crust stays crisp.' },
  { id: 'tonda-iblea', name:'Tonda Iblea', flavour:'Peppery', price:29, label:'lemon-yellow', tone:'lemon', dish:'Tomatoes',
    compare:'A peppery finish for ripe tomatoes and basil.',
    description:'A peppery Sicilian olive oil. Spoon it over sliced tomatoes with a little salt and fresh basil. You’ll taste the peppery finish after the sweetness of the tomatoes.',
    serving:'Oria Tonda Iblea beside sliced red tomatoes dressed with olive oil and basil.',
    pairing:'Tomatoes and basil',
    tip:'Salt thick slices of tomato and wait for the juices to gather. Add basil and a drizzle of Tonda Iblea for a peppery finish.' }
];
export const pairPrice = products.reduce((sum, oil) => sum + oil.price, 0);
const catalogue = {oils:products.map(({id,name,price}) => ({id,name,price})), freeFrom, delivery};
export const image = (oil, scene=false, sizes='50vw', {attributes='',alt, eager=false}={}) => {
  const name = 'assets/photos/'+oil.id+(scene?'-serving':'');
  const [w,h] = scene?[1536,1024]:[1122,1402];
  const caption = alt ?? (scene?oil.serving:'Oria '+oil.name+' in a dark glass bottle with a '+oil.label+' label.');
  return `<img src="${name}-${w}.webp" srcset="${name}-400.webp 400w, ${name}-800.webp 800w, ${name}-${w}.webp ${w}w" sizes="${sizes}" width="${w}" height="${h}" alt="${caption}"${eager?'':' loading="lazy"'} decoding="async"${attributes?' '+attributes:''}>`;
};
// Both supplied studio views share this silhouette. A path in the coordinates of
// the full photo keeps the contact shadow and glass separate at every size.
const glass = `<svg class="defs" width="0" height="0" aria-hidden="true" focusable="false">
  <defs>
    <clipPath id="glass" clipPathUnits="objectBoundingBox">
      <path transform="scale(.0008912656 .00071326676)" d="M479 89Q481 75 554 75Q632 74 635 88L635 129Q630 134 633 139L631 148L635 156L634 180Q632 184 624 184L629 277Q630 311 650 322C701 344 718 390 718 428L718 555L719 555V1014L718 1016L718 1246Q718 1302 705 1310C680 1335 451 1339 418 1313Q402 1304 402 1250L402 1018L400 1014L399 556L400 556L399 428C399 389 416 345 466 322Q485 313 488 277L492 184Q482 184 481 180L481 154L484 149L482 141Q486 135 479 128Z"/>
    </clipPath>
  </defs>
</svg>`;
export function pack(oil,sizes,attributes='') {
  return `<span class="pack">${image(oil,false,sizes,{alt:'',eager:true,attributes})}</span>`;
}
export function logo(){
  return `<a href="index.html" class="wordmark" rel="home" aria-label="Oria home">${wordmark}</a>`;
}
export function navigation(home=false,bag=false){
  const route = home?'':'index.html';
  return `<nav class="menu" data-ts-menu aria-label="Main">
    ${logo()}
    <a href="${route}#oils">Our oils</a>
    <a href="${route}#pairings">Pairings</a>
    <a href="${route}#delivery">Delivery</a>
    <a href="bag.html" class="nav-bag" data-ts-keep${bag?' aria-current="page"':''}>${icon('bag')} <span>Bag (<span data-count>0</span>)</span></a>
  </nav>`;
}
export function header(bag=false) {
  return `<header class="page-head">${navigation(false,bag)}</header>`;
}
export const deliveryLink = (home=false) => `<a class="delivery-link" href="${home?'':'index.html'}#delivery">${icon('truck')} <span>€${delivery} delivery <span class="middle-dot">·</span> Free from €${freeFrom}</span></a>`;
export function stepper(oil, qty=1){
  return `<div class="stepper" role="group" aria-label="${oil.name} quantity">
    <button type="button" data-change="-1" aria-label="Decrease ${oil.name} quantity"${qty===1?' disabled':''}>${icon('minus')}</button>
    <input type="number" name="${oil.id}" inputmode="numeric" min="1" step="1" value="${qty}" aria-label="${oil.name} bottles" autocomplete="off">
    <button type="button" data-change="1" aria-label="Increase ${oil.name} quantity">${icon('plus')}</button>
  </div>`;
}
export function add(oil, total=false){
  return `<button class="ts-button add" type="button" data-add="${oil.id}">Add to bag<span class="sr-only">, ${oil.name}</span>${total?'<span data-add-total>€'+oil.price+'</span>':''}</button>`;
}
function footer(home){
  const base = home ? '' : 'index.html';
  return `<footer class="ts-end">
    <div class="ts-identity">${logo()}<p>Sicilian olive oil</p></div>
    <nav class="ts-routes" aria-label="Oils">
      <a href="${base}#oils">Compare oils</a>
      <a href="biancolilla.html">Biancolilla</a>
      <a href="tonda-iblea.html">Tonda Iblea</a>
    </nav>
    <nav class="ts-service" aria-label="Shop">
      <a href="${base}#pairings">Pairings</a>
      <a href="${base}#delivery">Delivery</a>
      <a href="bag.html">Bag (<span data-count>0</span>)</a>
    </nav>
    <div class="ts-terms"><a href="#top">Back to top ${icon('up')}</a></div>
  </footer>`;
}
export function documentPage({title,description,kind,content}) {
  const home = kind === 'home';
  const styles = ['type/font','menu','base','body', 'surface',...(home?['opening','scene','chapter']:[kind])];
  return `<!doctype html>
<html lang="en" id="top">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <meta name="theme-color" content="${home?'#192914':'#faf8ef'}">
  <link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
  ${styles.map(name=>'<link rel="stylesheet" href="assets/'+name+'.css">').join('\n  ')}
  ${['menu','shop',...(home?['scene','chapter']:[kind])].map(name=>'<script src="assets/'+name+'.js" defer></script>').join('\n  ')}
</head>
<body class="${kind}">
  <script type="application/json" id="catalog">${JSON.stringify(catalogue)}</script>
  <a class="skip" href="#main">Skip to content</a>
  ${glass}
  ${content}
  ${footer(home)}
  <span class="sr-only" role="status" aria-atomic="true" id="added-status"></span>
  <div id="notice" hidden>
    <div data-message></div>
    <a href="bag.html" class="text-link">View bag</a>
    <button type="button" aria-label="Dismiss message">${icon('close')}</button>
  </div>
  <noscript><p class="no-script">Turn on JavaScript to change quantities and keep a bag on this device.</p></noscript>
</body>
</html>\n`;
}
