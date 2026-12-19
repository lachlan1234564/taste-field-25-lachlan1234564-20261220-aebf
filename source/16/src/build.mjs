import { writeFileSync } from 'node:fs'
import { oils, footer, bottleShape } from './components.mjs'
import { bag, drawer } from './bag.mjs'
import { product } from './product.mjs'
import { home } from './home.mjs'
import './botanical.mjs'

function writePage(id, title, description, content, styles, scripts) {
  const file=id==='home'?'index':id
  const link=f=>`<link rel="stylesheet" href="styles/${f}.css">`
  const script=f=>`<script src="scripts/${f}.js" defer></script>`
  const template = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="${id==='home'?'#132d22':'#faf7ef'}">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <link rel="icon" href="images/icon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="fonts/font.css">
  ${['shop','bag',...styles,'reflow'].map(link).join('\n  ')}
  <noscript>${link('static')}</noscript>
  ${['shop',...scripts].map(script).join('\n  ')}
</head>
<body id="top" class="${id==='home'?'home':id==='bag'?'bag-page':'product-page'}">
<a class="skip-link" href="${id==='home'?'#oils':'#content'}">Skip to ${id==='home'?'oils':'content'}</a>
<noscript><p class="script-note">Turn on JavaScript to choose quantities and use the bag.</p></noscript>
${bottleShape}
${content}
${footer}
${id==='bag'?'':drawer}
<script id="catalogue" type="application/json">${JSON.stringify({oils:oils.map(({id,name,price})=>({id,name,price})),flatRate:5,freeFrom:60})}</script>
<div class="visually-hidden" role="status" data-shop-status></div>
</body>
</html>
`
  writeFileSync('site/'+file+'.html',template)
}
writePage('home','Oria · Sicilian olive oil','Compare mild Biancolilla and peppery Tonda Iblea, two Sicilian olive oils in 500 ml bottles. From €24. Free delivery from €60.',`<main id="content">\n${home}\n</main>`,['opening','body','scene','chapter','surface'],['scene','chapter'])

for (const oil of oils) {
  writePage(oil.id, oil.name + ' · 500 ml · Oria',oil.description,product(oil),['product'],['gallery'])
}
writePage('bag','Your bag · Oria','Review your bottles of Oria Sicilian olive oil, change quantities and see your total with delivery.',bag,[],[])
