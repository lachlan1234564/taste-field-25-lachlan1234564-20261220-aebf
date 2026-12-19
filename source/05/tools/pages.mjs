// Static HTML templates. Run from the project root with node tools/pages.mjs.
import {writeFile} from 'node:fs/promises';

const paths = {
  copy:'<rect x="8" y="8" width="12.5" height="13" rx="2.2"/><path d="M15.8 4.8A2.1 2.1 0 0 0 13.7 3H5a2 2 0 0 0-2 2v8.7a2.1 2.1 0 0 0 1.8 2.1"/>',
  check:'<path d="m4.5 12.3 5 5 10-11"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  globe:'<circle cx="12" cy="12" r="9.4"/><path d="M2.6 12h18.8M12 2.6c5.4 5.8 5.4 13 0 18.8-5.4-5.8-5.4-13 0-18.8Z"/>',
  play:'<path fill="currentColor" stroke="none" d="M5.4 4.8c0-1.6 1.6-2.4 3-1.6l12 7.2c1.2.7 1.2 2.5 0 3.2l-12 7.2c-1.4.8-3 0-3-1.6Z"/>',
  braces:'<path d="M8.4 3H7C5.5 3 5 4.4 5 6v3c0 2-.9 3-2.7 3C4.1 12 5 13 5 15v3c0 1.6.5 3 2 3h1.4M15.6 3H17c1.5 0 2 1.4 2 3v3c0 2 .9 3 2.7 3-1.8 0-2.7 1-2.7 3v3c0 1.6-.5 3-2 3h-1.4"/>',
  markdown:'<rect x="1.5" y="4.75" width="21" height="14.5" rx="2.3"/><path d="M5 15.3V9l3 3.6L11 9v6.3M17 8.7v6.6m-2.3-2.4 2.3 2.4 2.3-2.4"/>',
  file:'<path d="M14 2.7H6a2 2 0 0 0-2 2v14.6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8.7l-6-6Zm0 0v6h6m-12 4h8m-8 4h5"/>',
  info:'<circle cx="12" cy="12" r="9.3"/><path d="M12 11v5.5M12 7.5v.1"/>',
  search:'<circle cx="10.4" cy="10.4" r="7.1"/><path d="m16 16 5 5"/>',
  close:'<path d="M6 6l12 12M6 18 18 6"/>',
  flask:'<path d="M8 3h8m-6 0v6.3L4 18a2.1 2.1 0 0 0 1.8 3h12.4a2.1 2.1 0 0 0 1.8-3l-6-8.7V3M7 14h10"/>',
  expand:'<path d="M14.5 4H20v5.5M20 4l-6.5 6.5m-4-6.5H4v5.5M4 4l6.5 6.5m4 9.5H20v-5.5M20 20l-6.5-6.5m-4 6.5H4v-5.5M4 20l6.5-6.5"/>',
  term:'<path d="m4 5 7 7-7 7m9-1h7"/>',
  book:'<path d="M12 6C8 3 5 3.5 2 4.5v14c3-1 6-1.5 10 1.5 4-3 7-2.5 10-1.5v-14C19 3.5 16 3 12 6Zm0 0v14"/>',
  source:'<path d="m7 6-6 6 6 6M17 6l6 6-6 6M14 4l-4 16"/>',
  arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v3.5A1.5 1.5 0 0 0 5.5 21h13a1.5 1.5 0 0 0 1.5-1.5V16"/>',
  up:'<path d="M12 20V4m-7 7 7-7 7 7"/>',
};
const icon = (name, cls='') => `<svg aria-hidden="true" focusable="false" class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
const copy = (kind, label, variant='soft-button') => `<button type="button" class="${variant} copy" data-copy="${kind}">${icon('copy','copy-glyph')}${icon('check','check-glyph')}<span>${label}</span></button>`;
const logo = `<a class="brand" href="index.html" rel="home" data-route aria-label="Rill home"><img src="assets/rill.svg" alt="" width="39" height="36">Rill</a>`;
const current = (page, link) => page === link ? ' aria-current="page"' : '';
const nav = page => `<nav class="menu" aria-label="Main" data-ts-menu>
    ${logo}
    <a href="index.html#playground" data-route${current(page,'index')}>Playground</a>
    <a href="quickstart.html" data-route${current(page,'quickstart')}>Quickstart</a>
    <a href="usage.html" data-route${current(page,'usage')}>Usage &amp; pricing</a>
  </nav>`;
const end = `<footer class="ts-end">
    <div class="footer-inner">
      ${logo}
      <nav class="ts-routes" aria-label="Footer">
        <a href="index.html#playground" data-route>Playground</a>
        <a href="quickstart.html" data-route>Developer quickstart</a>
        <a href="usage.html" data-route>Usage &amp; pricing</a>
      </nav>
      <a class="to-top" href="#top">Back to top ${icon('up')}</a>
    </div>
  </footer>`;
const formatSwitch = `<fieldset class="format-toggle">
    <legend class="sr-only">Output format</legend>
    <label><input class="sr-only" type="radio" name="format" value="json" checked><span>${icon('braces')}JSON</span></label>
    <label><input class="sr-only" type="radio" name="format" value="markdown"><span>${icon('markdown')}Markdown</span></label>
  </fieldset>`;
const selectPage = (fieldId) => `<div class="page-picker">
    ${icon('file')}
    <select data-page-select id="${fieldId}" aria-label="Sample page">
      <option value="exports">Export your workspace</option>
      <option value="roles">Account roles</option>
    </select>
    ${icon('down')}
  </div>`;
const fieldDialog = `<dialog id="inspector" aria-labelledby="inspect-heading">
    <div class="dialog-bar">
      <h2 id="inspect-heading" class="ts-title">Inspect fields</h2>
      <button type="button" class="icon-button" data-close aria-label="Close field inspector" autofocus>${icon('close')}</button>
    </div>
    <div class="dialog-content">
      <p class="field-explain">The <strong>Account roles</strong> page has no description or update date. Rill returns <code>null</code> for both fields. The page still converts successfully and costs one credit.</p>
      <fieldset class="compare-switch">
        <legend class="sr-only">Compare article metadata</legend>
        <label><input class="sr-only" name="compare" type="radio" value="roles" checked><span>Account roles</span></label>
        <label><input class="sr-only" name="compare" type="radio" value="exports"><span>Export your workspace</span></label>
      </fieldset>
      <div class="field-details">
        <div><h3><code>description</code></h3><p data-field="description"></p><p data-origin="description"></p></div>
        <div><h3><code>updated</code></h3><p data-field="updated"></p><p data-origin="updated"></p></div>
      </div>
      <details class="source-disclosure">
        <summary>${icon('source')}<span data-source-heading>View source HTML</span>${icon('down')}</summary>
        <pre tabindex="0" aria-label="Article HTML"><code id="source-evidence"></code></pre>
      </details>
      <p class="field-hint">In a support reply, omit the date when it’s missing. Keep the source link with the reply.</p>
      <button type="button" id="inspect-open" class="ts-button">Show Account roles as JSON</button>
    </div>
  </dialog>`;
const pageShell = (page, {title,description,body}) => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="theme-color" content="#f9fbff">
  <meta name="description" content="${description}">
  <meta name="referrer" content="no-referrer">
  <title>${title}</title>
  <link rel="icon" href="assets/rill.svg" type="image/svg+xml">
  <link rel="stylesheet" href="assets/font.css">
  <link rel="stylesheet" href="assets/menu.css">
  <link rel="stylesheet" href="assets/opening.css">
  <link rel="stylesheet" href="assets/body.css">
  ${page==='index'?'<link rel="stylesheet" href="assets/chapter.css">':''}
  <link rel="stylesheet" href="assets/rill.css">
  <script src="assets/rill-demo.js" defer></script>
  <script src="assets/menu.js" defer></script>
  <script src="assets/rill.js" defer></script>
  ${page==='index'?'<script src="assets/chapter.js" defer></script>':''}
</head>
<body class="page-${page}" id="top">
  <a class="skip-link" href="#main">Skip to content</a>
  <div class="rill-site">
  <header class="site-head">${nav(page)}</header>
  <noscript><p class="fallback">Enable JavaScript to run the local examples and calculate usage. The two source articles are <a href="samples/exports.html">Export your workspace</a> and <a href="samples/roles.html">Account roles</a>.</p></noscript>
  <main id="main">
    ${body}
  </main>
  ${end}
  </div>
  ${page!=='usage'?fieldDialog:''}
  <dialog id="manual-copy" aria-labelledby="manual-heading">
    <div class="dialog-bar"><h2 id="manual-heading" class="ts-title">Copy manually</h2><button type="button" class="icon-button" data-close aria-label="Close">${icon('close')}</button></div>
    <div class="dialog-content"><p>Clipboard access is unavailable. Select the text below and use your device’s Copy command.</p>
    <textarea id="manual-text" aria-label="Text to copy" readonly rows="7"></textarea></div>
  </dialog>
  <div id="notice" role="status" aria-atomic="true"></div>
</body>
</html>
`;

const playground = `<section class="piece-2" aria-label="API playground" id="playground">
  <div class="work">
    <div class="console-frame">
      <div class="console">
        <div class="controls">
          <div class="url-combo known">
            ${icon('globe')}
            <input type="text" inputmode="url" name="url" id="sample" value="https://help.example.org/exports" spellcheck="false" autocapitalize="off" autocomplete="off" aria-autocomplete="none" role="combobox" aria-controls="page-options" aria-expanded="false" aria-label="Sample page URL" aria-describedby="sample-hint">
            <span class="url-summary" data-short-url aria-hidden="true">help.example.org/exports</span>
            <button type="button" id="choose-url" aria-label="Choose a sample page" aria-haspopup="listbox" aria-expanded="false" aria-controls="page-options">${icon('down')}</button>
            <div class="url-options" id="page-options" role="listbox" aria-label="Local sample pages" hidden>
              <div role="option" id="option-exports" data-sample="exports" aria-selected="true">${icon('file')}<span>Export your workspace<small>help.example.org/exports</small></span>${icon('check')}</div>
              <div role="option" id="option-roles" data-sample="roles" aria-selected="false">${icon('file')}<span>Account roles<small>help.example.org/roles</small></span>${icon('check')}</div>
            </div>
          </div>
          ${formatSwitch}
          <div class="action"><button id="run" class="ts-button" type="button">${icon('play')}<span>Run request</span></button></div>
        </div>
        <div id="editor">
          <div class="view-bar">
            <div role="tablist" class="view-tabs" aria-label="Request details">
              <button id="response-tab" role="tab" type="button" data-view="response" aria-controls="code-panel" aria-selected="true">Response</button>
              <button id="request-tab" role="tab" type="button" data-view="request" aria-controls="code-panel" aria-selected="false" tabindex="-1">Request</button>
              <button id="source-tab" role="tab" type="button" data-view="source" aria-controls="code-panel" aria-selected="false" tabindex="-1">Source</button>
            </div>
            <p class="http-status" id="http-status"><span class="status-code">200 OK</span><a class="status-credit" data-route href="usage.html" title="Estimate monthly cost">1 credit</a></p>
            <button class="icon-button copy editor-copy" type="button" data-copy="view" aria-label="Copy response" title="Copy response">${icon('copy','copy-glyph')}${icon('check','check-glyph')}</button>
          </div>
          <div id="code-panel" tabindex="0" role="tabpanel" aria-labelledby="response-tab">
            <pre id="code-scroll"><code id="code"></code></pre>
            <p class="code-note" id="command-help" hidden>Run the <a href="quickstart.html" data-route>local demo server</a> before you paste this cURL command into a terminal.</p>
            <div id="restore" hidden><p>Only the two sample URLs work here. Choose one to try again.</p><button type="button" data-pick="exports">Export your workspace</button><button type="button" data-pick="roles">Account roles</button></div>
          </div>
          <div class="editor-end">
            <button class="text-button" id="expand" type="button" aria-controls="code-scroll" aria-expanded="false">${icon('down')}<span>Show full response</span></button>
            ${copy('request','Copy request')}
          </div>
        </div>
      </div>
    </div>
    <div class="trial-info">
      <p id="sample-hint">${icon('flask')}<span class="demo-label">Local demo<span class="demo-long"> · No credits used</span></span></p>
      <button class="text-button" data-inspect type="button">${icon('search')}Inspect missing fields</button>
    </div>
    <p id="run-result" class="sr-only" aria-live="polite" aria-atomic="true"></p>
  </div>
</section>`;

const chapter = `<div class="example" data-taste-chapter="drawer" id="example">
  <section>
    <div class="tc-copy">
      <h2 class="ts-title">Find the passage your team needs</h2>
      <p>A customer asks, “<span data-question>When does my export link expire?</span>” Check the relevant section of a public help page before you reply.</p>
      <label class="field-label" for="chapter-sample">Help page</label>
      ${selectPage('chapter-sample')}
    </div>
    <div class="tc-art" data-title="Help pages">
      <ol><li>Export your workspace</li><li data-current>Create an export</li><li>Account roles</li><li>Who can do what?</li><li>Change a role</li></ol>
    </div>
  </section>
  <section>
    <div class="tc-copy">
      <h2 class="ts-title">Reply with the source</h2>
      <p data-reply>Your download link expires after 24 hours. If it’s expired, create a new export.</p>
      <button class="quiet-link" type="button" data-article>${icon('file')}<span data-page-title>Export your workspace</span></button>
      <div class="reply-actions">${copy('reply','Copy reply')}</div>
    </div>
    <div class="tc-art">
      <article><h3 data-excerpt-title>Create an export</h3><p data-excerpt>The download expires after <mark>24 hours</mark>. If the link has expired, create a new export.</p></article>
    </div>
  </section>
  <section>
    <div class="tc-copy">
      <h2 class="ts-title">What if the date is missing?</h2>
      <p data-exception>The export page includes an update date. Account roles has none, so its JSON shows <code>null</code>. Your team can still cite the page and leave the date out.</p>
      <button type="button" class="soft-button" data-inspect>${icon('search')}Compare the fields</button>
    </div>
    <div class="tc-art">
      <article class="date-pair">
        <h3 data-date-title="0">Export your workspace</h3>
        <p><code data-date-result="0">"updated": "2026-05-12"</code></p>
        <h3 data-date-title="1">Account roles</h3>
        <p><code data-date-result="1">"updated": null</code></p>
      </article>
    </div>
  </section>
</div>`;

const calculator = (usage=false) => `<div class="cost-box" data-calculator>
  <div class="volume-control">
    <label for="pages">Successful pages per month</label>
    <div class="number-field">
      <input type="text" inputmode="numeric" id="pages" name="pages" autocomplete="off" spellcheck="false" value="10,000" aria-describedby="cost-error">
      <span>pages</span>
    </div>
    <p id="cost-error" class="form-error" role="alert" hidden></p>
    <div class="range-field">
      <input id="range" aria-label="Successful pages per month" type="range" min="0" max="100000" step="1" value="10000">
      <div class="range-labels"><span>0</span><span id="range-max">100,000</span></div>
    </div>
    <p class="limit-note">Enter a page count above 100,000 to extend the slider.</p>
  </div>
  <div class="receipt" aria-live="polite" aria-atomic="true">
    <p>Estimated monthly cost</p>
    <div class="cost-line"><output for="pages range" id="total">$19.00</output> <span>USD</span></div>
    <dl>
      <div><dt>Free pages</dt><dd id="free-count">500</dd></div>
      <div><dt>Paid pages</dt><dd id="paid-count">9,500</dd></div>
      <div><dt>Per paid page</dt><dd>$0.002</dd></div>
    </dl>
  </div>
  ${usage ? '<p class="calc-foot">A page with missing fields still counts if it converts successfully. Failed requests use no credits.</p>' : ''}
</div>`;

const lastAction = `<section class="piece-8" aria-label="Selected sample request">
  <div class="work">
    <div class="file-block" aria-hidden="true">${icon('file')}<span data-format-label>JSON</span></div>
    <div><p data-page-title>Export your workspace</p><span data-short-url>help.example.org/exports</span></div>
  </div>
  <div class="action">
    <a class="quiet-link" href="index.html#playground" data-route>Edit request</a>
    ${copy('request','Copy JSON request','ts-button')}
  </div>
</section>`;

const home = {
  title:'Rill | Help pages to Markdown or JSON',
  description:'Try the Rill API on two public help articles. Inspect the result, copy a request and see what your support team would pay per month.',
  body:`<div class="landing">
    <section class="ts-instrument" aria-labelledby="offer">
      <h1 class="title ts-title" id="offer">Turn help pages into<br> Markdown or JSON</h1>
      <p class="context"><span>An API for support teams.</span> <a href="usage.html" data-route>500 free pages a month</a>, then $0.002 each.</p>
    </section>
    <div class="ts-flow trial">${playground}</div>
  </div>
  ${chapter}
  <div class="ts-flow continuation">
    <section class="piece-6">
      <h2 class="heading ts-title">Try it in your terminal</h2>
      <p class="context">Send a page URL and format to <code>POST /v1/convert</code>. The local API uses the same two articles as the playground. You don’t need a key.</p>
      <a class="action quiet-link" href="quickstart.html" data-route>${icon('term')}Developer quickstart${icon('arrow')}</a>
    </section>
    <section class="piece-7" id="estimate">
      <h2 class="heading ts-title">What would it cost?</h2>
      <div class="records">
        <p>Each successful page costs one credit. The first 500 each month are free. Each additional page costs $0.002.</p>
        ${calculator()}
        <a class="quiet-link" href="usage.html" data-route>See usage examples${icon('arrow')}</a>
      </div>
    </section>
    ${lastAction}
  </div>
  <dialog id="article-dialog" aria-labelledby="article-heading">
    <div class="dialog-bar"><h2 id="article-heading" class="ts-title" data-page-title>Export your workspace</h2><button type="button" class="icon-button" data-close aria-label="Close source article" autofocus>${icon('close')}</button></div>
    <div class="dialog-content article-body"></div>
  </dialog>`
};

const quickstart = {
  title:'Developer quickstart | Rill',
  description:'Run a local example of the Rill API, send a request with cURL or JavaScript and check your Markdown or JSON response.',
  body:`<section class="sub-intro ts-instrument">
    <h1 class="title ts-title">Developer quickstart</h1>
    <p class="context">Convert a public help page on your computer. This demo uses the same two articles as the playground and needs no API key.</p>
  </section>
  <div class="docs sub-surface">
    <div class="docs-main">
      <section id="setup">
        <h2>Start the local API</h2>
        <p>Download the demo file. In a terminal, open the folder where you saved it and run the command below with Node.js 18 or later.</p>
        <a href="assets/rill-demo.js" class="soft-button" download="rill-demo.js">${icon('download')}Download rill-demo.js</a>
        <div class="cmd-line"><code>node rill-demo.js</code>${copy('setup','Copy','text-button')}</div>
        <p>Wait for <code>Rill demo ready</code>. Keep that terminal open. Press <kbd>Ctrl</kbd> + <kbd>C</kbd> when you’re done.</p>
      </section>
      <section id="send">
        <h2>Send a request</h2>
        <p id="curl-instructions">Choose a page and format. Paste the cURL command into a second terminal using a POSIX shell such as Bash or Zsh.</p>
        <p id="js-instructions" hidden>Save this example as <code>request.mjs</code>. In a second terminal, run <code>node request.mjs</code> from the same folder.</p>
        <div class="request-settings">${selectPage('docs-page')}${formatSwitch}</div>
        <div class="request-example">
          <div class="view-bar">
            <div class="view-tabs" role="tablist" aria-label="Request language">
              <button role="tab" type="button" id="curl-tab" data-language="curl" aria-controls="request-panel" aria-selected="true">cURL</button>
              <button role="tab" type="button" id="js-tab" data-language="js" aria-controls="request-panel" aria-selected="false" tabindex="-1">JavaScript</button>
            </div>
            ${copy('example','Copy request','text-button')}
          </div>
          <pre role="tabpanel" id="request-panel" aria-labelledby="curl-tab" tabindex="0"><code id="request-example"></code></pre>
        </div>
        <p class="endpoint-note">The demo listens on <code>127.0.0.1</code> at port <code>8787</code>. It reads both articles from the demo file and never contacts their sample URLs.</p>
      </section>
      <section id="verify">
        <h2>Check the response</h2>
        <p id="expected"></p>
        <p>HTTP <code>200</code> means the page converted. The <code>X-Rill-Credits</code> header shows <code>1</code> for a successful page or <code>0</code> for an error. The local demo doesn’t use real credits.</p>
        <p id="curl-headers">To see the headers, add <code>-i</code> after <code>curl</code>.</p>
        <a href="index.html#playground" data-route class="quiet-link">${icon('braces')}<span id="check-play">View the JSON response</span></a>
      </section>
      <section id="fields">
        <h2>What’s in the result?</h2>
        <p>Markdown keeps the headings, paragraphs, lists and links. JSON separates the article into fields.</p>
        <dl class="schema">
          <div><dt><code>title</code></dt><dd>The article title.</dd></div>
          <div><dt><code>url</code></dt><dd>The canonical page URL.</dd></div>
          <div><dt><code>description</code></dt><dd>Text from the page’s description tag, or <code>null</code> if it’s missing.</dd></div>
          <div><dt><code>updated</code></dt><dd>The date in the article’s <code>time</code> element, or <code>null</code> if there’s no date.</dd></div>
          <div><dt><code>sections</code></dt><dd>Headings with their paragraphs, steps or list items.</dd></div>
          <div><dt><code>links</code></dt><dd>Link text and the corresponding full URL.</dd></div>
        </dl>
        <button class="soft-button" type="button" data-inspect>${icon('search')}Inspect missing fields</button>
      </section>
      <section id="errors">
        <h2>If a request fails</h2>
        <dl class="schema troubleshooting">
          <div><dt>Connection refused</dt><dd>Check that the demo is running in the first terminal on port 8787.</dd></div>
          <div><dt>400</dt><dd>Check the JSON. Supply a <code>url</code> and set <code>format</code> to <code>json</code> or <code>markdown</code>.</dd></div>
          <div><dt>404</dt><dd>Use <code>/v1/convert</code> and choose one of the two sample URLs above.</dd></div>
          <div><dt>405</dt><dd>Use the <code>POST</code> method.</dd></div>
          <div><dt>413</dt><dd>Keep the request body under 8 KB. Send the URL and format only.</dd></div>
          <div><dt>415</dt><dd>Set the <code>Content-Type</code> header to <code>application/json</code>.</dd></div>
        </dl>
        <a href="usage.html" data-route class="quiet-link">Estimate monthly usage${icon('arrow')}</a>
      </section>
    </div>
    <nav class="contents" aria-label="On this page">
      <a href="#setup">Start the local API</a>
      <a href="#send">Send a request</a>
      <a href="#verify">Check the response</a>
      <a href="#fields">Response fields</a>
      <a href="#errors">Troubleshooting</a>
    </nav>
  </div>`
};

const usage = {
  title:'Usage & pricing | Rill',
  description:'Estimate your monthly cost. One credit per successful page. The first 500 each month are free, then each additional page costs USD 0.002.',
  body:`<section class="sub-intro ts-instrument">
    <h1 class="title ts-title">Usage &amp; pricing</h1>
    <p class="context">Each successful page costs one credit. The first 500 each month are free. Each additional page costs $0.002.</p>
  </section>
  <div class="ts-flow price-flow">
    <section id="estimate" class="sub-surface" aria-label="Monthly cost calculator">
      ${calculator(true)}
    </section>
    <section class="examples">
      <h2 class="ts-title">Monthly examples</h2>
      <p>Choose a page count to see it in the calculator.</p>
      <table class="volume-table">
        <thead><tr><th scope="col">Successful pages</th><th scope="col">Free</th><th scope="col">Paid</th><th scope="col">Cost (USD)</th></tr></thead>
        <tbody>${[500,501,1000,5000,10000,50000].map(n=>`<tr data-preset="${n}"><th scope="row"><button type="button" aria-label="Estimate ${n.toLocaleString('en-US')} pages">${n.toLocaleString('en-US')}</button></th><td>500</td><td>${(n-500).toLocaleString('en-US')}</td><td>$${((n-500)*.002).toFixed(n===501?3:2)}</td></tr>`).join('')}</tbody>
      </table>
    </section>
    <section class="counting">
      <h2 class="ts-title">What counts as a page?</h2>
      <p>Converting <strong data-page-title>Export your workspace</strong> to <span data-format-label>JSON</span> takes one credit. Converting it again in the other format takes a second credit. Failed requests use none.</p>
      <p>If your team converts both sample pages once a day for 30 days, that’s 60 credits. All 60 fit within the monthly allowance.</p>
    </section>
    ${lastAction}
  </div>`
};

for(const [page,data] of Object.entries({index:home,quickstart,usage})){
  await writeFile('site/'+page+'.html',pageShell(page,data));
}
