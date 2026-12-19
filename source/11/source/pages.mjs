import {writeFileSync} from 'node:fs';

// Static markup: the three documents work without a build or a server.
// All paths in the published HTML are relative to site/.
const icons = {
  play:'<path d="M6 4.75c0-1.1 1.2-1.7 2.1-1.14l11.5 7.2a1.4 1.4 0 0 1 0 2.38l-11.5 7.2C7.2 21 6 20.35 6 19.25z" fill="currentColor" stroke="none"/>',
  globe:'<circle cx="12" cy="12" r="9.2"/><ellipse cx="12" cy="12" rx="4.1" ry="9.2"/><path d="M3 12h18"/>',
  down:'<path d="m5.5 9 6.5 6.5L18.5 9"/>',
  copy:'<rect x="8" y="8" width="12" height="13" rx="2.2"/><path d="M15.5 8V5.2A2.2 2.2 0 0 0 13.3 3H5.2A2.2 2.2 0 0 0 3 5.2v8.6A2.2 2.2 0 0 0 5.2 16H8"/>',
  check:'<path d="m4.5 12.5 5 5 10-11"/>',
  file:'<path d="M13 2H6a2 2 0 0 0-2 2v16c0 1.2.8 2 2 2h12c1.2 0 2-.8 2-2V9l-7-7Z"/><path d="M13 2v7h7M8 13h8m-8 4h6"/>',
  book:'<path d="M12 6v14M2 4c4-1.5 7-1 10 2 3-3 6-3.5 10-2v14c-4-1.5-7-1-10 2-3-3-6-3.5-10-2Z"/>',
  close:'<path d="M5 5l14 14m0-14L5 19"/>',
  search:'<circle cx="10" cy="10" r="6.8"/><path d="m15.2 15 5.6 5.6"/>',
  minus:'<path d="M5 12h14"/>',
  plus:'<path d="M5 12h14M12 5v14"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.1"/>',
  up:'<path d="M12 20V4m-7 7 7-7 7 7"/>'
};
const icon=name=>'<svg aria-hidden="true" class="icon i-'+name+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';
const brand='<a class="brand" href="index.html" rel="home" aria-label="Rill home" data-route><img src="assets/mark.svg" alt="" width="37" height="34"><span>Rill</span></a>';
const pages=[['index','Playground'],['quickstart','Quickstart'],['usage','Usage']];
const route=(key,from)=>key==='index'?(from==='index'?'#playground':'index.html#playground'):key+'.html';
const place=(page,key)=>page===key&&key!=='index'?' aria-current="page"':'';
const links=page=>pages.map(([key,label])=>'<a href="'+route(key,page)+'" data-route'+place(page,key)+'>'+label+'</a>').join('\n        ');
const nav=page=>`<header class="site-head" id="top">
    <nav class="menu" aria-label="Main">
      ${brand}
      <div class="nav-links">${links(page)}</div>
    </nav>
  </header>`;

const footer=page=>`<footer class="ts-end">
    <div class="footer-inner">
      <div class="ts-identity">${brand}</div>
      <nav class="ts-routes" aria-label="Footer">${links(page)}</nav>
      <a class="back-top" href="#top">Back to top ${icon('up')}</a>
    </div>
  </footer>`;

const copy=(type,label,extra='')=>`<button type="button" class="copy-btn ${extra}" data-copy="${type}" aria-label="${label}" title="${label}">${icon('copy')}${icon('check')}<span>${label}</span></button>`;

const choice=(value='exports')=>`<div class="sample-choice">
    <label class="visually-hidden" for="sample-page">Sample page URL</label>
    <div class="combo">
      ${icon('globe')}
      <input id="sample-page" role="combobox" aria-autocomplete="none" aria-controls="page-options" aria-expanded="false" aria-haspopup="listbox" aria-describedby="sample-help" type="text" inputmode="url" spellcheck="false" autocapitalize="none" autocomplete="off" value="https://help.example.org/${value}">
      <button class="combo-toggle icon-btn" type="button" aria-controls="page-options" aria-label="Choose a sample page" aria-expanded="false">${icon('down')}</button>
    </div>
    <span id="sample-help" class="visually-hidden">Choose a local sample with the arrow keys, or enter its URL. Press Enter to run.</span>
    <div class="option-sheet" hidden>
      <div class="option-heading" id="page-list-heading">Local sample pages</div>
      <ul role="listbox" id="page-options" aria-labelledby="page-list-heading">
        ${['exports','roles'].map((id,index)=>`<li data-sample="${id}" id="option-${id}" role="option" aria-selected="${value===id}">
          ${icon('file')}<span><strong>${['Export your workspace','Account roles'][index]}</strong><span>help.example.org/${id}</span>${id==='roles'?'<small class="field-note">Missing description and date</small>':''}</span>${icon('check')}
        </li>`).join('')}
      </ul>
    </div>
  </div>`;

const format=()=>`<div class="format" role="group" aria-label="Response format">
    <button type="button" data-format="json" aria-pressed="true">JSON</button>
    <button type="button" data-format="markdown" aria-pressed="false">Markdown</button>
  </div>`;
const requestKind=()=>`<div class="language" role="group" aria-label="Request language">
    <button type="button" data-language="js" aria-pressed="true">JavaScript</button>
    <button type="button" data-language="curl" aria-pressed="false">cURL</button>
  </div>`;
const missing=()=>`<button type="button" class="missing-action" data-inspect="description" hidden>${icon('info')}<span>Inspect missing fields</span></button>`;

const inspector=()=>`<dialog id="inspect" aria-labelledby="inspect-title" class="sheet-dialog">
    <header><h2 class="ts-title" id="inspect-title">Inspect fields</h2><button type="button" class="icon-btn" data-close aria-label="Close inspector">${icon('close')}</button></header>
    <div class="dialog-body">
      <p class="inspect-article" data-article></p>
      <div class="field-options" role="group" aria-label="Field to inspect">
        <button type="button" data-field="description" aria-pressed="true">description</button>
        <button type="button" data-field="updated" aria-pressed="false">updated</button>
      </div>
      <p class="field-output"><code id="field-value"></code></p>
      <p id="field-cause"></p>
      <div class="source-preview">
        <h3 id="source-fragment-title"></h3>
        <pre><code id="field-source"></code></pre>
      </div>
      <p id="field-hint"></p>
      <button type="button" class="link-btn" id="inspect-source">${icon('file')}View full source</button>
    </div>
  </dialog>`;

const manualCopy=`<dialog id="manual-copy" aria-labelledby="manual-title" class="sheet-dialog copy-dialog">
    <header><h2 class="ts-title" id="manual-title">Copy text</h2><button type="button" class="icon-btn" data-close aria-label="Close copy window">${icon('close')}</button></header>
    <div class="dialog-body">
      <p>Your browser couldn’t copy automatically. Copy the selected text using your device’s copy command.</p>
      <textarea readonly aria-label="Text to copy" rows="7" spellcheck="false"></textarea>
    </div>
  </dialog>`;

const requestBody=()=>`<div class="request-content">
    <div class="request-row">${requestKind()}${copy('request','Copy request')}</div>
    <pre class="request-code"><code data-request-code></code></pre>
    <p class="code-guide" data-request-help></p>
  </div>`;
const responseBody=()=>`<div class="output-body">
    <pre class="response-code"><code data-response-code></code></pre>
    ${copy('response','Copy response','icon-copy')}
  </div>`;
const sourceBody=()=>`<div class="source-content">
    <div class="source-row">
      <div class="language" role="group" aria-label="Source view">
        <button type="button" data-source-mode="page" aria-pressed="true">Article</button>
        <button type="button" data-source-mode="html" aria-pressed="false">HTML</button>
      </div>
      <button type="button" data-inspect="description" class="subtle-action">${icon('search')}Inspect fields</button>
    </div>
    <article class="sample-text" data-original></article>
    <pre class="original-code" hidden><code data-original-html></code></pre>
  </div>`;

const run=()=>`<button type="button" class="ts-button run" id="run">${icon('play')}<span>Run request</span></button>`;
const resultTabs=['response','request','source'];
const fallback = name=>name==='usage' ? `<noscript><section class="static-note">
      <h2>Monthly costs</h2>
      <p>Enable JavaScript for a custom estimate. The table below gives the cost for six page counts.</p>
    </section></noscript>` : `<noscript><section class="static-note">
      <h2>Saved responses</h2>
      <p>Enable JavaScript to run the playground, inspect fields or copy a request. You can open the saved results directly.</p>
      <h3>Export your workspace</h3>
      <a href="api/help.example.org/exports.json">Exports JSON</a>
      <a href="api/help.example.org/exports.md">Exports Markdown</a>
      <h3>Account roles</h3>
      <p>The source has no description or update date. Both fields return null in JSON.</p>
      <a href="api/help.example.org/roles.json">Roles JSON</a>
      <a href="api/help.example.org/roles.md">Roles Markdown</a>
    </section></noscript>`;

const consoleHTML=`<section class="piece-2 playground" id="playground" aria-label="Request playground" tabindex="-1">
      ${fallback('index')}
      <div class="work console">
        <div class="controls">${choice()}${format()}${run()}</div>
        <div class="output">
          <div class="tab-row">
            <div role="tablist" aria-label="Playground views">${resultTabs.map((id,i)=>`<button type="button" role="tab" aria-selected="${i===0}" aria-controls="${id}-panel" tabindex="${i===0?0:-1}" id="${id}-tab">${id.charAt(0).toUpperCase()+id.slice(1)}</button>`).join('')}</div>
            <div class="status"><span class="ok" data-status>200 OK</span><span class="dot-divider" aria-hidden="true">·</span><span data-charge>1 credit</span></div>
          </div>
          <section role="tabpanel" id="response-panel" aria-labelledby="response-tab">
            <div id="result">
              ${responseBody()}
              <div class="panel-actions">
                <button type="button" id="expand" aria-expanded="false" class="subtle-action"><span>Show full response</span>${icon('down')}</button>
                ${copy('request','Copy request')}
              </div>
            </div>
            <div class="error-state" hidden>
              <h2 id="error-name">Page unavailable</h2>
              <p id="error-explanation"></p>
              <div class="recovery"><button data-choose="exports" type="button">Export your workspace</button><button data-choose="roles" type="button">Account roles</button></div>
            </div>
          </section>
          <section role="tabpanel" id="request-panel" aria-labelledby="request-tab" hidden>${requestBody()}</section>
          <section role="tabpanel" id="source-panel" aria-labelledby="source-tab" hidden>${sourceBody()}</section>
          <div class="missing-note" hidden><span>This page has no description or update date.</span>${missing()}</div>
        </div>
      </div>
      <p class="demo-note">Two local samples. No credits spent.</p>
      <div class="visually-hidden" role="status" id="run-status"></div>
    </section>`;

function page(name,title,description,content,scriptNames){
  const isHome=name==='index';
  const markup=`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="theme-color" content="#dcecff">
  <meta name="description" content="${description}">
  <title>${title}</title>
  <link rel="icon" href="assets/mark.svg" type="image/svg+xml">
  <link rel="stylesheet" href="assets/font.css">
  <link rel="stylesheet" href="assets/site.css">
  <link rel="stylesheet" href="assets/body.css">
  <noscript><link rel="stylesheet" href="assets/static.css"></noscript>
  ${isHome?'<link rel="stylesheet" href="assets/chapter.css">':'<link rel="stylesheet" href="assets/guide.css">'}
  ${scriptNames.map(id=>'<script src="assets/'+id+'.js" defer></script>').join('\n  ')}
</head>
<body class="${name}">
  <div class="site-canvas">
  <a href="#main" class="skip">Skip to content</a>
  ${nav(name)}
  <main id="main">
    ${content}
  </main>
  ${footer(name)}
  </div>
  ${name==='usage'?'':inspector()+manualCopy}
  <div id="notice" class="notice" role="status"></div>
</body>
</html>
`;
  writeFileSync('site/'+name+'.html',markup);
}

const chapter=`<div class="chapter-wrap content-width">
      <div class="chapter-heading"><h2 class="ts-title">From help article to reply</h2></div>
      <div data-taste-chapter="drawer" data-stage="index">
        <section>
          <div class="tc-copy">
            <h3><button type="button" data-step="index" aria-expanded="true" aria-controls="step-index">Find the right passage ${icon('down')}</button></h3>
            <div id="step-index">
              <p>Choose a customer question to find the answer in <strong data-article></strong>.</p>
              <label for="question" class="visually-hidden">Customer question</label>
              <div class="select-wrap"><select id="question"></select>${icon('down')}</div>
              <button class="link-btn" type="button" data-next="reply">Read the reply</button>
            </div>
          </div>
          <div class="tc-art" data-title="Help desk" aria-hidden="true">
            <ol><li>Export access</li><li>File formats</li><li data-current>Download links</li></ol>
          </div>
        </section>
        <section>
          <div class="tc-copy">
            <h3><button type="button" data-step="reply" aria-expanded="false" aria-controls="step-reply">Preview a support reply ${icon('down')}</button></h3>
            <div id="step-reply" hidden>
              <p class="customer-question"></p>
              <p>The excerpt comes straight from <strong data-article></strong>. You can copy it into a reply.</p>
              ${copy('reply','Copy reply')}
            </div>
          </div>
          <div class="tc-art reply-art" hidden><article><h4 data-article></h4><p class="reply"></p></article></div>
        </section>
        <section>
          <div class="tc-copy">
            <h3><button type="button" data-step="missing" aria-expanded="false" aria-controls="step-missing">Check a missing field ${icon('down')}</button></h3>
            <div id="step-missing" hidden>
              <p id="field-story"></p>
              <button class="link-btn" type="button" id="try-missing">Inspect Account roles</button>
              <label class="fallback-choice" hidden><input type="checkbox" id="fallback">Use the opening paragraph as a preview</label>
            </div>
          </div>
          <div class="tc-art detail-art" hidden><article><h4>Article preview</h4><p class="fallback-text"></p><code class="field-raw"></code></article></div>
        </section>
      </div>
    </div>`;

const priceInput=`<div class="number-field">
    <label for="page-count">Successful pages per month</label>
    <div class="number-controls">
      <button type="button" class="icon-btn" id="subtract" aria-label="Subtract one page">${icon('minus')}</button>
      <input type="text" id="page-count" inputmode="numeric" value="10,000" spellcheck="false" aria-describedby="count-error" autocomplete="off">
      <button type="button" class="icon-btn" id="add" aria-label="Add one page">${icon('plus')}</button>
    </div>
    <p id="count-error" role="alert" hidden></p>
  </div>`;

const pricingIntro='Each successful page costs one credit. The first 500 credits each month are free. Each additional page costs USD 0.002.';
const homeRest=`${chapter}
    <div class="ts-flow content-width lower-flow">
      <section class="piece-6">
        <div class="heading"><h2 class="ts-title">Use the result in your app</h2>
          <p>Choose Markdown for a readable article, or JSON to get the same text with its title, URL, description and update date.</p>
          <a href="quickstart.html" data-route class="link-btn">${icon('book')}Developer quickstart</a>
        </div>
        <div class="work integration-art" aria-hidden="true" data-taste-shift="draw">
          <div class="ts-scene">
            <div class="ts-base">
              <div class="paper-stack">${icon('file')}</div>
              <img src="assets/mark.svg" alt="" width="44" height="40">
              <div class="output-sheet" data-format-text>JSON</div>
            </div>
            <svg class="ts-trail" viewBox="0 0 480 160" preserveAspectRatio="none"><path pathLength="1" d="M62 104 C132 104 148 49 241 49 S340 104 422 104" fill="none" stroke="currentColor" stroke-width="2"/></svg>
          </div>
        </div>
      </section>
      <section class="piece-7">
        <div class="heading"><h2 class="ts-title">Estimate your monthly cost</h2>
          <p>${pricingIntro}</p>
          <a href="usage.html" data-route class="link-btn">See usage breakdown</a>
        </div>
        <div class="records cost-mini">
          ${priceInput}
          <div class="mini-total"><span>Monthly cost</span><output for="page-count" data-total>$19.00</output></div>
          <p class="cost-math" data-math>9,500 paid pages × $0.002</p>
        </div>
      </section>
      <section class="piece-8 finish" aria-label="Selected request">
        <div class="work">${icon('file')}<span data-article>Export your workspace</span><span class="finish-format" data-format-text>JSON</span></div>
        <div class="action">${copy('request','Copy request','ts-button')}<a href="#playground">Edit request</a></div>
      </section>
    </div>`;

const intro=`<section class="ts-instrument" aria-labelledby="main-title">
      <h1 class="title ts-title" id="main-title">Turn help pages into<br>Markdown or JSON<span class="stop">.</span></h1>
      <p class="context">Convert public help articles for your support team with one API request.</p>
      <p class="rate"><a href="usage.html" data-route>500 pages free each month</a>, then $0.002 per page.</p>
    </section>
    <div class="ts-flow first-flow">${consoleHTML}</div>`;
const shared=['articles','rill','ui','demo'];
page('index','Rill · Help pages to Markdown or JSON','Convert a public help article to Markdown or JSON. Test two local examples, copy a request and estimate monthly usage.',intro+'\n    '+homeRest,[...shared,'chapter','cost']);

const quickstart=`<article class="guide content-width">
      <header class="guide-intro">
        <h1 class="ts-title">Developer quickstart</h1>
        <p>Convert a sample article in your browser or read the same result with cURL. Both examples use local files and need no API key.</p>
      </header>
      ${fallback('quickstart')}
      <section aria-labelledby="pick-title" class="doc-work">
        <div class="section-lead">
          <h2 id="pick-title" class="ts-title">Choose a request</h2>
          <p>Choose one of the two local articles. Rill uses its URL to find the saved HTML.</p>
          <label for="quick-page">Sample article</label>
          <div class="select-wrap">
            <select id="quick-page"><option value="exports">Export your workspace</option><option value="roles">Account roles</option></select>${icon('down')}
          </div>
          <span class="format-label">Response format</span>
          ${format()}
        </div>
        <div class="console guide-console">
          ${requestBody()}
          <div class="guide-bottom">
            <button type="button" id="test-request" class="ts-button">${icon('play')}Run example</button>
            <a href="index.html#playground" data-route>Open playground</a>
          </div>
        </div>
      </section>
      <section class="guide-result" id="guide-result" aria-labelledby="result-title">
        <div class="result-title"><h2 class="ts-title" id="result-title">Expected response</h2><span class="status"><span class="ok" data-status>200 OK</span><span aria-hidden="true">·</span>1 credit</span></div>
        <p class="guide-result-text"></p>
        <div class="guide-response">
          ${responseBody()}
          <div class="panel-actions">
            <button type="button" id="expand" aria-expanded="false" class="subtle-action"><span>Show full response</span>${icon('down')}</button>
            ${missing()}
          </div>
        </div>
        <p class="inline-status" id="run-status" role="status"></p>
      </section>
      <section class="fields">
        <div class="section-lead">
          <h2 class="ts-title">Read the fields</h2>
          <p id="format-explanation"></p>
          <button class="link-btn" type="button" data-inspect="description">${icon('search')}Inspect fields</button>
        </div>
        <dl class="field-list">
          <div><dt><code>title</code></dt><dd>The article’s page title.</dd></div>
          <div><dt><code>url</code></dt><dd>The canonical URL from the source.</dd></div>
          <div><dt><code>description</code></dt><dd>The meta description, or <code>null</code> if absent.</dd></div>
          <div><dt><code>updated</code></dt><dd>The date in the <code>time</code> element, or <code>null</code> if absent.</dd></div>
          <div><dt><code>markdown</code></dt><dd>The full article, including headings, lists and links.</dd></div>
        </dl>
      </section>
      <details id="guide-source"><summary>Read the original article and HTML ${icon('down')}</summary>${sourceBody()}</details>
      <section class="guide-last">
        <h2 class="ts-title">What counts as a page?</h2>
        <p>A successful conversion uses one credit, even if a field is missing. A failed request uses none. You can run the local examples as often as you like for free.</p>
        <a class="link-btn" href="usage.html" data-route>Estimate monthly cost</a>
      </section>
    </article>`;
page('quickstart','Developer quickstart · Rill','Run a local Rill conversion in JavaScript or read a static example with cURL. Inspect JSON fields or copy full Markdown.',quickstart,shared);

const usage=`<article class="guide content-width usage-page">
      <header class="guide-intro">
        <h1 class="ts-title">Usage &amp; pricing</h1>
        <p>${pricingIntro}</p>
      </header>
      ${fallback('usage')}
      <section class="calculator" aria-labelledby="calculator-title">
        <div class="calc-controls">
          <h2 class="ts-title" id="calculator-title">Monthly estimate</h2>
          ${priceInput}
          <div class="presets" role="group" aria-label="Example monthly page counts">
            ${[500,1000,10000,100000].map(n=>`<button type="button" data-count="${n}" aria-pressed="${n===10000}">${n.toLocaleString('en-US')}</button>`).join('')}
          </div>
          <p>Count completed conversions in either format. Leave out failed requests and local demos.</p>
        </div>
        <div class="receipt">
          <div class="total-name">Estimated cost per month</div>
          <div class="total-line"><output for="page-count" data-total>$19.00</output> <span>USD</span></div>
          <dl class="breakdown">
            <div><dt>Credits used</dt><dd data-credits>10,000</dd></div>
            <div><dt>Free pages used</dt><dd data-free>500</dd></div>
            <div><dt>Paid pages</dt><dd data-paid>9,500</dd></div>
          </dl>
          <p data-math>9,500 paid pages × $0.002</p>
        </div>
      </section>
      <section class="price-examples">
        <div class="section-lead"><h2 class="ts-title">After the first 500</h2>
          <p>The 501st successful page adds $0.002. Each additional 1,000 pages adds $2.00.</p>
          <p>Estimates show fractions of a cent when needed.</p>
        </div>
        <table>
          <caption class="visually-hidden">Examples of monthly costs in US dollars</caption>
          <thead><tr><th scope="col">Pages</th><th scope="col">Free</th><th scope="col">Paid</th><th scope="col">Cost (USD)</th></tr></thead>
          <tbody>${[[0,0,0,'0.00'],[500,500,0,'0.00'],[501,500,1,'0.002'],['1,000',500,500,'1.00'],['10,000',500,'9,500','19.00'],['100,000',500,'99,500','199.00']].map(([total,free,paid,cost])=>`<tr><th scope="row">${total}</th><td>${free}</td><td>${paid}</td><td>$${cost}</td></tr>`).join('')}</tbody>
        </table>
      </section>
      <section class="guide-last">
        <h2 class="ts-title">Missing fields still count</h2>
        <p>The Account roles article has no description or update date. Rill still returns the article, so the conversion costs one credit. You can inspect the example here for free.</p>
        <a class="link-btn" href="index.html?page=roles&amp;format=json#playground" data-role-example>Try Account roles</a>
      </section>
    </article>`;
page('usage','Usage & pricing · Rill','Estimate the cost of successful page conversions. Get 500 free each month, then pay USD 0.002 per page.',usage,['ui','cost']);
