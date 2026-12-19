import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { catalog, paths, mark, header, dialogs, footer } from './ui.mjs';
import { home } from './home.mjs';
import { configurator } from './configure.mjs';
import { guide } from './guide.mjs';

const site = fileURLToPath(new URL('../site/',import.meta.url));
mkdirSync(site + 'assets', { recursive:true });
const pages = {
  home: [home, 'Contour Desk Lamp', 'An adjustable desk lamp from $150 USD. Choose your finish, arm length and mount.'],
  configure: [configurator, 'Configure your lamp · Contour', 'Choose a finish, arm length and desk mount. See your lamp and the total as you go.'],
  guide: [guide, 'Fitting guide · Contour', 'Measure the space for a desk base or clamp and compare the two arm lengths.']
};
for (const [page,[content,title,description]] of Object.entries(pages)) {
  const html = `<!doctype html>
<html lang="en" data-finish-id="poppy" data-arm="short" data-mount="base">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="description" content="${description}">
  <meta name="theme-color" content="${page==='home'?'#e9e7e3':'#faf9f7'}">
  <meta name="color-scheme" content="light">
  <title>${title}</title>
  <link rel="icon" type="image/svg+xml" href="assets/mark.svg">
  <link rel="preload" href="assets/type/latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="assets/type/font.css">
  <link rel="stylesheet" href="assets/body.css">
  ${page==='home'?'<link rel="stylesheet" href="assets/chapter.css">':''}
  <link rel="stylesheet" href="assets/${page}.css">
  <script type="application/json" id="product">${JSON.stringify(catalog)}</script>
  <script defer src="assets/shop.js"></script>
  ${page==='home'?'<script defer src="assets/chapter.js"></script>':''}
</head>
<body data-page="${page}">
  <div class="shop-shell">
  ${header(page)}
  <noscript><p class="no-js">Enable JavaScript to change the preview, check measurements and use the demo bag.</p></noscript>
  ${content}
  ${footer(page)}
  </div>
  ${dialogs(page)}
  <div class="visually-hidden" role="status" data-photo-message></div>
</body>
</html>
`;
  writeFileSync(site+paths[page],html);
}
writeFileSync(site+'assets/mark.svg',mark.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace('currentColor','#ec3b14'));
console.log('Built ' + Object.values(paths).join(', '));

