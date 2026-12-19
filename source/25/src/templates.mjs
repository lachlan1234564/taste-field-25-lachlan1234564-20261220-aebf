import { icon } from './icons.mjs'
import { chapter, closing } from './story.mjs'
import { quickstart, usage } from './guides.mjs'

const labels = {
  index: ['Rill | Help pages to Markdown or JSON', 'Try a local conversion of a public help page, inspect its fields and copy a request. Estimate your monthly cost for Rill.'],
  quickstart: ['Developer quickstart | Rill', 'Run a local conversion in your browser or Node.js. Read saved responses with cURL and inspect missing fields.'],
  usage: ['Usage and pricing | Rill', 'Estimate the cost of converting public pages. Each successful page costs one credit. Your first 500 pages each month are free.']
}

const brand = '<img src="assets/mark.svg" width="36" height="32" alt="">Rill'
function menu(name){
  return `<nav class="menu" aria-label="Main" data-ts-menu="Menu">
    <a class="brand" rel="home" href="index.html" data-route="index.html" aria-label="Rill home">${brand}</a>
    <a href="${name==='index'?'':'index.html'}#playground" data-route="index.html#playground">Playground</a>
    <a href="quickstart.html" data-route="quickstart.html" ${name==='quickstart'?'aria-current="page"':''}>Quickstart</a>
    <a href="usage.html" data-route="usage.html" ${name==='usage'?'aria-current="page"':''}>Usage &amp; pricing</a>
  </nav>`
}
function footer(){
  return `<footer class="ts-end">
    <div class="foot-inner">
      <a class="brand ts-identity" href="index.html" data-route="index.html" aria-label="Rill home">${brand}</a>
      <nav class="ts-routes" aria-label="Footer">
        <a href="index.html#playground" data-route="index.html#playground">Playground</a>
        <a href="quickstart.html" data-route="quickstart.html">Quickstart</a>
        <a href="usage.html" data-route="usage.html">Usage &amp; pricing</a>
        <a href="#top">Back to top</a>
      </nav>
    </div>
    <div class="foot-water" aria-hidden="true"></div>
  </footer>`
}
const formatPicker = (group='format')=>`<fieldset class="format-select">
  <legend class="sr">Output format</legend>
  ${['json','markdown'].map(format=>`<label>
    <input type="radio" value="${format}" name="${group}" data-format ${format==='json'?'checked':''}>
    <span>${icon(format)}${format==='json'?'JSON':'Markdown'}</span>
  </label>`).join('')}
</fieldset>`

const copy = (type,label,extra='') => `<button type="button" class="copy ${extra}" data-copy="${type}" aria-label="${label}" title="${label}">
  ${icon('copy')}${icon('tick')}<span>${label}</span>
</button>`
const app = { icon, formatPicker, copy }

function playground(api){
  return `<div class="ts-flow trial">
    <section class="piece-2" id="playground" tabindex="-1" aria-labelledby="playground-name">
      <h2 id="playground-name" class="sr">API playground</h2>
      <noscript>
        <div class="static-example">
          <h2>Sample responses</h2>
          <p>Enable JavaScript for the interactive playground, or read the saved conversions below.</p>
          ${api.pages.map(p => `<h3>${p.title}</h3>
          <p><a href="api/${p.id}.json">JSON</a> or <a href="api/${p.id}.md">Markdown</a></p>`).join('')}
          <p>Account roles has no description or update date. Its JSON response shows <code>null</code> for both fields.</p>
        </div>
      </noscript>
      <div class="work console">
        <div class="controls">
          <div class="picker">
            <div class="address" id="address">
              ${icon('globe')}
              <label class="sr" for="source-url">Sample page URL</label>
              <input id="source-url" type="text" role="combobox" dir="ltr" inputmode="url" autocapitalize="off" autocomplete="off" spellcheck="false" aria-controls="page-options" aria-expanded="false" aria-autocomplete="none" aria-describedby="sample-hint" value="${api.pages[0].url}">
              <button id="show-samples" class="icon-btn" aria-label="Choose a sample page" title="Choose a sample page" aria-expanded="false" aria-controls="page-options">${icon('down')}</button>
            </div>
            <div class="source-menu" id="sample-menu" hidden>
              <p id="sample-heading">Local sample pages</p>
              <ul id="page-options" role="listbox" aria-labelledby="sample-heading">
                ${api.pages.map(p=>`<li role="option" data-value="${p.id}" id="option-${p.id}" aria-selected="${p.id==='exports'}">
                  ${icon('doc')}<span><b>${p.title}</b><small>${p.url}</small></span>${icon('tick')}
                </li>`).join('')}
              </ul>
            </div>
          </div>
          ${formatPicker()}
          <button class="ts-button run" id="run">${icon('play')}${icon('tick')}<span>Run request</span></button>
        </div>
        <div class="run-error" role="alert" hidden>
          <span id="run-error-text"></span>
          <button data-sample="exports">Use exports</button>
          <button data-sample="roles">Use account roles</button>
        </div>
        <div class="panes">
          <div class="source-pane" id="source-pane">
            <div class="pane-head">
              <h3>${icon('doc')}Sample page</h3>
              <button type="button" id="html-toggle" class="subtle" aria-pressed="false">${icon('code')}<span>View HTML</span></button>
            </div>
            <div class="source-body" tabindex="0" role="region" aria-label="Sample article">
              <div class="source-note" hidden>
                <span role="status"></span>
                <button type="button" class="text-button">Back to fields</button>
              </div>
              <article id="source-preview"></article>
              <pre id="source-html" hidden><code></code></pre>
            </div>
          </div>
          <div class="editor" id="result-column">
            <div class="pane-head">
              <div class="view-tabs" role="tablist" aria-label="Request and result">
                <button class="mobile-source" role="tab" id="tab-source" aria-controls="mobile-article" aria-selected="false" tabindex="-1" data-view="source">Source</button>
                <button role="tab" id="tab-response" aria-controls="response" aria-selected="true" data-view="response">Response</button>
                <button role="tab" id="tab-request" aria-controls="request" aria-selected="false" tabindex="-1" data-view="request">Request</button>
                <button role="tab" id="tab-fields" aria-controls="fields" aria-selected="false" tabindex="-1" data-view="fields">Fields<span class="missing-count" aria-label="2 missing" hidden>2<span class="count-unit"> missing</span></span></button>
              </div>
              ${copy('panel','Copy response','icon-only')}
            </div>
            <div class="editor-content" id="editor-content">
              <div class="tab-content" role="tabpanel" id="response" tabindex="0" aria-labelledby="tab-response"><pre><code id="output"></code></pre></div>
              <div class="tab-content" role="tabpanel" id="request" tabindex="0" aria-labelledby="tab-request" hidden>
                <p>Run this JavaScript in the browser console on any Rill demo page.</p>
                <pre><code data-command="browser"></code></pre>
                <a class="editor-link" href="quickstart.html" data-route="quickstart.html">Open the developer quickstart</a>
              </div>
              <div class="tab-content" role="tabpanel" id="fields" tabindex="0" aria-labelledby="tab-fields" hidden>
                <div data-fields></div>
              </div>
              <div class="tab-content" role="tabpanel" id="mobile-article" tabindex="0" aria-labelledby="tab-source" hidden></div>
            </div>
          </div>
        </div>
        <div class="console-foot">
          <div class="run-state" aria-live="polite" aria-atomic="true">
            <span class="success"><i></i><span id="run-message">200 OK</span></span>
            <span class="separator" aria-hidden="true">·</span>
            <span id="run-credit">1 credit</span>
            <span class="separator" aria-hidden="true">·</span>
            <span>Local demo</span>
          </div>
          <div class="console-actions">
            <button id="inspect" class="subtle">${icon('inspect')}Inspect fields</button>
            ${copy('request','Copy request','secondary')}
          </div>
        </div>
      </div>
      <div class="demo-note">
        <p id="sample-hint">The two sample pages run in your browser and use no real credits.</p>
        <button id="reset" class="subtle">${icon('reset')}Reset demo</button>
      </div>
      <div aria-live="polite" class="sr" id="demo-status"></div>
    </section>
  </div>`
}

function home(api) {
  return `<main id="main">
    <div class="hero-area">
      <section class="ts-instrument">
        ${menu('index')}
        <h1 class="title ts-title">Turn help pages into<br>Markdown or JSON</h1>
        <p class="context">Convert public help articles for your support team with one API call.<br>
          <a data-route="usage.html" href="usage.html">500 pages free each month, then $0.002 per page.</a></p>
        <div class="work river" aria-hidden="true">
          <div class="sky"></div><div class="scene"></div>
          <div class="boat"></div>
        </div>
        <div class="action">
          <a class="ts-button" href="#playground">${icon('terminal')}Try a request</a>
          <a class="ts-button secondary" href="usage.html" data-route="usage.html">${icon('calculator')}Estimate cost</a>
        </div>
      </section>
      ${playground(api)}
    </div>
    ${chapter(app)}
    ${closing(app)}
  </main>`
}

export function pageMarkup(name, api) {
  const [title,description] = labels[name]
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light">
  <meta name="description" content="${description}">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; base-uri 'none'; connect-src 'none'; form-action 'none'; object-src 'none'; font-src 'self' data:; img-src 'self' data:; style-src 'self' 'unsafe-inline'">
  <title>${title}</title>
  <link rel="icon" type="image/svg+xml" href="assets/mark.svg">
  <link rel="stylesheet" href="assets/type/font.css">
  <link rel="stylesheet" href="assets/css/menu.css">
  <link rel="stylesheet" href="assets/css/body.css">
  <noscript><link rel="stylesheet" href="assets/css/static.css"></noscript>
  ${name==='index'?'<link rel="stylesheet" href="assets/css/opening.css">\n  <link rel="stylesheet" href="assets/css/chapter.css">':'<link rel="stylesheet" href="assets/css/guides.css">'}
  <script defer src="rill.js"></script>
  <script defer src="assets/js/menu.js"></script>
  <script defer src="assets/js/common.js"></script>
  ${name==='index'?'<script defer src="assets/js/playground.js"></script>\n  <script defer src="assets/js/chapter.js"></script>':name==='quickstart'?'<script defer src="assets/js/quickstart.js"></script>':''}
  ${name!=='quickstart'?'<script defer src="assets/js/cost.js"></script>':''}
</head>
<body data-page="${name}" id="top">
  <a class="skip" href="#${name==='index'?'playground':'main'}">${name==='index'?'Skip to playground':'Skip to content'}</a>
  ${name==='index'?home(api):`<header class="sub-head">${menu(name)}</header>
  <main id="main">${name==='usage'?usage(app):quickstart(app)}</main>`}
  ${footer()}
  <div role="status" aria-live="polite" class="copy-status"></div>
  <dialog id="copy-dialog" aria-labelledby="copy-heading">
    <div class="dialog-title">
      <h2 id="copy-heading">Copy the text below</h2>
      <button aria-label="Close" class="icon-btn">${icon('close')}</button>
    </div>
    <p>Automatic copying is unavailable. Select the text and use your device’s Copy command.</p>
    <textarea readonly aria-label="Text to copy" rows="7"></textarea>
  </dialog>
</body>
</html>
`
}
