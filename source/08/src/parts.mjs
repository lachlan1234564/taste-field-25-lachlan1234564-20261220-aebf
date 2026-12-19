import { projects, photos } from './data.mjs';

export const icons = {
  next: '<path d="M2 16h42M30 2l14 14-14 14"/>',
  back: '<path d="M44 16H2M16 2 2 16l14 14"/>',
  go: '<path d="M5 19 19 5M5 5h14v14"/>',
  up: '<path d="M12 21V3M4 11l8-8 8 8"/>',
  down: '<path d="M12 3v18M4 13l8 8 8-8"/>',
  left: '<path d="M22 12H2m8-8-8 8 8 8"/>',
  right: '<path d="M2 12h20m-8-8 8 8-8 8"/>',
  grid: '<g fill="currentColor" stroke="none"><path d="M2 2h8.5v8.5H2zm11.5 0H22v8.5h-8.5zM2 13.5h8.5V22H2zm11.5 0H22V22h-8.5z"/></g>',
  full: '<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/>',
  close: '<path d="m4 4 16 16M20 4 4 20"/>',
  copy: '<path d="M9 8h11v14H9zM5 17H3V2h11v2"/>',
  check: '<path d="m3 12 6 6L21 5"/>',
};
export function icon(key) {
  const wide = key === 'next' || key === 'back';
  return `<svg class="icon i-${key}" viewBox="0 0 ${wide ? '46 32' : '24 24'}" width="${wide ? 46 : 24}" height="${wide ? 32 : 24}" fill="none" stroke="currentColor" stroke-width="${wide ? 1.55 : 1.7}" aria-hidden="true" focusable="false">${icons[key]}</svg>`;
}
export function photo(key, { sizes = '(max-width: 47.5em) 100vw, 55vw', alt, priority, css = '' } = {}) {
  const [text, width, height] = photos[key];
  const base = `assets/images/${key}`;
  return `<img${css ? ` class="${css}"` : ''} src="${base}.webp" srcset="${base}-768.webp 768w, ${base}.webp ${width}w" sizes="${sizes}" width="${width}" height="${height}" alt="${alt ?? text}" ${priority ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}
export const wordmark = `<span class="wordmark ts-title">Werkraum</span>`;
export const thumb = (project, alt='') => `<img width="240" height="160" src="assets/images/${project.main}-240.webp" alt="${alt}">`;
export const locationLine = project => `${project.type}, ${project.place}, ${project.year}`;
export const elevation = (p, hidden = false) =>
  `<img class="elevation" width="800" height="304" loading="lazy" src="assets/images/${p.id}-ansicht.svg" alt="${p.elevation}" data-elevation="${p.id}"${hidden ? ' hidden' : ''}>`;
export const url = project => `${project.id}.html`;
export const draftLink = project => project ? `studio.html?bezug=${project.id}#anfrage` : 'studio.html#anfrage';
export const link = (href, label, glyph = 'go', css = '') =>
  `<a class="text-link ${css}" href="${href}"><span>${label}</span>${glyph ? icon(glyph) : ''}</a>`;

function head({title, description, styles, scripts}) {
  return `<!doctype html>
<html lang="de-AT">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light">
  <meta name="theme-color" content="#fbfaf7">
  <meta name="description" content="${description}">
  <meta name="referrer" content="no-referrer">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self' file:; img-src 'self' file: data:; font-src 'self' file: data:; style-src 'self' file: 'unsafe-inline'; script-src 'self' file:; connect-src 'none'; form-action 'none'; object-src 'none'; base-uri 'none'">
  <title>${title}</title>
  <link rel="icon" href="assets/zeichen.svg" type="image/svg+xml">
  <link rel="stylesheet" href="assets/fonts/font.css">
  ${['body','menu',...styles].map(file => `<link rel="stylesheet" href="assets/css/${file}.css">`).join('\n  ')}
  ${['menu',...scripts].map(file => `<script defer src="assets/js/${file}.js"></script>`).join('\n  ')}
</head>`;
}
function navigation(kind, project) {
  const anchor = kind === 'home' ? '#projekte' : 'index.html#projekte';
  return `<header class="masthead">
    <nav class="menu" data-ts-menu="Menü" aria-label="Hauptnavigation">
      <a rel="home" class="brand" href="index.html" aria-label="Werkraum Architektur, Graz – Startseite">
        ${wordmark}<span class="descriptor">Architektur, Graz</span>
      </a>
      <a class="nav-link" href="${anchor}"${kind === 'studio' ? '' : ' aria-current="location"'}>Projekte</a>
      <a class="nav-link" href="${kind === 'studio' ? '#anfang' : draftLink(project).split('#')[0]}"${kind === 'studio' ? ' aria-current="page"' : ''}>Studio</a>
      <a class="nav-link nav-enquiry" href="${kind === 'studio' ? '#anfrage' : draftLink(project)}">Projektanfrage ${icon('go')}</a>
    </nav>
  </header>`;
}
function footer(kind, project) {
  return `<footer class="ts-end">
    <a class="end-brand" href="index.html" aria-label="Werkraum – Startseite">${wordmark}</a>
    <p class="base">Architekturbüro<br>Graz, Österreich</p>
    <nav aria-label="Weitere Seiten">
      <a href="${kind === 'home' ? '' : 'index.html'}#projekte">Alle Projekte</a>
      <a href="${kind==='studio' ? '#anfang' : draftLink(project).split('#')[0]}">Studio</a>
      <a href="${kind==='studio' ? '#anfrage' : draftLink(project)}">Projektanfrage</a>
    </nav>
    <div class="colophon">
      <p>© Werkraum</p>
      <p>Fiktive Projekte, KI-Visualisierungen</p>
    </div>
    <a class="to-top" href="#anfang"><span>Nach oben</span>${icon('up')}</a>
  </footer>`;
}

export function page(options, body, end='') {
  return `${head(options)}
<body id="anfang" class="${options.kind}">
  <a class="skip" href="#inhalt">Zum Inhalt springen</a>
  ${navigation(options.kind, options.project)}
  <main id="inhalt" tabindex="-1">
${body}
  </main>
  ${footer(options.kind, options.project)}
  ${end}
</body>
</html>
`;
}

export function loupe(key, label, focus='50 50') {
  return `<figure class="loupe" data-taste-scene="loupe" data-label="${label}" data-focus="${focus}">
    <div class="ts-window">${photo(key, {sizes:'(max-width: 47.5em) 100vw, 42vw'})}</div>
  </figure>`;
}

export function register() {
  return `<section class="directory inner" id="projekte" aria-labelledby="register-title" tabindex="-1">
      <h2 id="register-title" class="ts-title">Alle Projekte</h2>
      <ol class="index-list">
        ${projects.map(p=>`<li>
          <a class="index-link" href="${url(p)}">
            ${thumb(p)}
            <span class="index-name">${p.name}</span>
            <span class="index-place">${p.place}</span>
            <span class="index-type">${p.type}</span>
            <span class="index-year">${p.year}</span>
            ${icon('go')}
          </a>
        </li>`).join('\n        ')}
      </ol>
    </section>`;
}
