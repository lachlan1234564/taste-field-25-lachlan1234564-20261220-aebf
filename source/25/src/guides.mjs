// The two linked, standalone guides share the same request and volume state.
const heading=(title,copy)=>`<div class="guide-intro">
  <div class="guide-landscape" aria-hidden="true"></div>
  <div class="measure">
    <h1 class="ts-title">${title}</h1>
    <p>${copy}</p>
  </div>
</div>`

export function quickstart({icon,formatPicker,copy}){
  return `${heading('Developer quickstart','Run a local request with either sample article. The demo works without an API key.')}
  <div class="guide-body measure">
    <noscript>
      <section class="static-example">
        <h2>Run the Node.js example</h2>
        <p>Download <a href="rill.js" download="rill.js">rill.js</a> and save this code as <code>request.cjs</code> in the same folder. Run <code>node request.cjs</code> in that folder.</p>
        <pre><code>const Rill = require("./rill.js");
const article = Rill.convert({
  url: "https://help.example.org/roles",
  format: "json"
});
console.log(article);</code></pre>
        <p>Compare your result with the <a href="api/roles.json">saved Account roles response</a>. Enable JavaScript in your browser for interactive examples.</p>
      </section>
    </noscript>
    <section class="quick-work" aria-labelledby="request-heading">
      <h2 class="sr" id="request-heading">Build a request</h2>
      <div class="request-settings">
        <label for="quick-page">Sample page</label>
        <div class="select-wrap">
          ${icon('doc')}
          <select id="quick-page">
            <option value="exports">Export your workspace</option>
            <option value="roles">Account roles</option>
          </select>${icon('down')}
        </div>
        <p class="sample-address" data-current-url></p>
        <span class="format-label">Output format</span>
        ${formatPicker()}
        <p id="format-note"></p>
      </div>
      <div class="request-example">
        <div class="editor guide-code">
          <div class="pane-head">
            <div class="view-tabs" role="tablist" aria-label="Example environment">
              ${[['browser','Browser'],['node','Node.js'],['curl','cURL']].map(([key,word],i)=>`<button id="lang-${key}" aria-selected="${!i}" role="tab" data-lang="${key}" aria-controls="command-panel" tabindex="${!i?'0':'-1'}">${word}</button>`).join('')}
            </div>
            ${copy('quick','Copy request','copy-quick')}
          </div>
          <div id="command-panel" role="tabpanel" aria-labelledby="lang-browser" tabindex="0">
            <pre><code id="guide-command" data-command="browser"></code></pre>
          </div>
        </div>
        <div class="setup" id="browser-instructions">
          <p>Click <strong>Run example</strong> or paste the request into this page’s browser console. The local Rill script is already loaded.</p>
          <div class="guide-actions">
            <button id="quick-run" class="ts-button" aria-controls="quick-answer" aria-expanded="false">${icon('play')}Run example</button>
            <a href="index.html#playground" data-route="index.html#playground">Open in playground</a>
          </div>
        </div>
        <div class="setup" id="node-instructions" hidden>
          <p>Download <a href="rill.js" download="rill.js">rill.js</a>. In the same folder, save the request as <code>request.cjs</code> and run it with Node.js.</p>
          <div class="shell-line"><code>node request.cjs</code>${copy('setup','Copy setup command','icon-only')}</div>
          <p>The script includes both articles. It works offline with no packages to install.</p>
        </div>
        <div class="setup" id="curl-instructions" hidden>
          <div id="curl-setup">
            <p>From the <code>site</code> folder, serve the demo on your computer with Python 3.</p>
            <div class="shell-line"><code>python3 -m http.server 8000 --bind 127.0.0.1</code>${copy('setup','Copy setup command','icon-only')}</div>
          </div>
          <p>Run the cURL command in a terminal to read the saved <span data-current-format></span> response for <strong data-current-title></strong>. This GET request reads a local file. It never contacts the sample URL.</p>
        </div>
      </div>
      <div class="quick-answer" id="quick-answer" hidden>
        <div class="answer-top">
          <h3><span data-current-format></span> response</h3>
          ${copy('output','Copy response','subtle')}
          <button id="close-answer" class="icon-btn" aria-label="Close response">${icon('close')}</button>
        </div>
        <p class="answer-status" role="status"></p>
        <pre tabindex="0"><code id="quick-payload"></code></pre>
      </div>
    </section>
    <section class="guide-section params" id="parameters">
      <div>
        <h2>Request parameters</h2>
        <p>The browser and Node.js examples take the same two values.</p>
      </div>
      <dl class="param-list">
        <div><dt><code>url</code></dt><dd>Use the article’s public URL. The demo accepts only the two sample addresses, both on <code>help.example.org</code>.</dd></div>
        <div><dt><code>format</code></dt><dd>Choose <code>json</code> for article fields or <code>markdown</code> for formatted text. Use lowercase in your request.</dd></div>
      </dl>
    </section>
    <section class="guide-section field-guide" id="response-fields">
      <div>
        <h2>Response fields</h2>
        <p>Expand a field to see where it comes from in <strong data-current-title></strong>.</p>
        <p id="guide-markdown-info" hidden>These fields describe the JSON response. Markdown returns the article as a string.</p>
      </div>
      <div class="guide-fields" data-fields></div>
    </section>
    <section class="guide-section guide-last">
      <div><h2>Missing metadata</h2></div>
      <div>
        <p>The Account roles article has no description or update date. Both fields return <code>null</code> in JSON. Check for a value before showing a date to a customer.</p>
        <p>The conversion still costs one credit. A failed request uses none.</p>
        <div class="inline-links">
          <button class="text-button" data-sample="roles" data-inspect="true">Inspect Account roles</button>
          <a data-route="usage.html" href="usage.html">Estimate monthly cost</a>
        </div>
      </div>
    </section>
  </div>`
}

export function calculator({icon}, compact = false) {
  return `<div class="calculator ${compact?'compact':''}" data-calculator>
    <div class="volume-input">
      <label for="monthly-count">Successful pages per month</label>
      <div class="entry-wrap">
        <button class="subtract" aria-label="Subtract one page">${icon('minus')}</button>
        <input id="monthly-count" inputmode="numeric" autocomplete="off" spellcheck="false" type="text" value="10,000" aria-describedby="count-error">
        <button class="add" aria-label="Add one page">${icon('plus')}</button>
      </div>
      <p id="count-error" class="count-error" role="alert" hidden></p>
      ${compact?'':`<div class="volume-slider">
        <div class="slider-track">
          <input type="range" id="page-range" aria-label="Adjust successful pages per month" min="0" max="20000" step="1" value="10000">
        </div>
        <div class="bounds" aria-hidden="true"><span>0</span><span id="max-label">20,000</span></div>
      </div>
      <div class="presets" role="group" aria-label="Try a monthly page count">
        ${[500,501,10000,50000].map(n=>`<button data-volume="${n}" aria-pressed="false">${n.toLocaleString('en-US')}</button>`).join('')}
      </div>`}
    </div>
    <div class="estimate">
      <p class="estimate-label">Estimated monthly cost</p>
      <div class="total-wrap" aria-live="polite" aria-atomic="true">
        <output id="total-cost" for="monthly-count">$19.00</output> <span class="currency">USD</span>
      </div>
      <div class="breakdown">
        <dl>
          <div><dt>Total credits</dt><dd id="total-credits">10,000</dd></div>
          <div><dt>Free pages</dt><dd id="free-pages">500</dd></div>
          <div><dt>Paid pages</dt><dd id="paid-pages">9,500</dd></div>
        </dl>
        <p id="subtotal">9,500 × $0.002 = $19.00</p>
      </div>
    </div>
  </div>`
}

export function usage(app){
  return `${heading('Usage &amp; pricing','Each successful page costs one credit. The first 500 pages each month are free, then each additional page costs $0.002 USD.')}
    <div class="guide-body measure">
      <section id="estimate" aria-labelledby="estimate-title">
        <h2 id="estimate-title" class="sr">Monthly cost calculator</h2>
        <noscript>
          <div class="static-example">
            <h2>Calculate your monthly cost</h2>
            <p>Count the pages that converted successfully. Subtract 500, then multiply any remaining pages by $0.002. For example, 1,000 successful pages cost $1.00.</p>
            <p>Enable JavaScript for the live calculator.</p>
          </div>
        </noscript>
        ${calculator(app)}
      </section>
      <section class="guide-section examples">
        <div>
          <h2>At the free limit</h2>
          <p>Only the pages above 500 count toward your bill. <span class="volume-help">Choose a page count to see the calculation.</span></p>
        </div>
        <table>
          <caption class="sr">Monthly cost by number of successful pages.</caption>
          <thead><tr><th scope="col">Pages</th><th scope="col">Free</th><th scope="col">Paid</th><th scope="col">USD</th></tr></thead>
          <tbody>
            ${[[0,'$0.00'],[500,'$0.00'],[501,'$0.002'],[1000,'$1.00'],[10000,'$19.00']].map(([n,price])=>`<tr><th scope="row"><noscript>${n.toLocaleString('en-US')}</noscript><button data-volume="${n}" aria-label="Estimate ${n.toLocaleString('en-US')} pages">${n.toLocaleString('en-US')}</button></th><td>${Math.min(500,n)}</td><td>${Math.max(0,n-500).toLocaleString('en-US')}</td><td>${price}</td></tr>`).join('')}
          </tbody>
        </table>
      </section>
      <section class="guide-section guide-last">
        <div><h2>What uses a credit?</h2></div>
        <div>
          <p>One successful conversion to JSON or Markdown uses one credit. Converting the same page twice successfully uses two credits.</p>
          <p>Missing fields don’t make a request fail. For example, Account roles has no update date, but the article still converts. Failed requests use no credits.</p>
          <p>The playground runs locally. It won’t use credits or charge you.</p>
          <div class="inline-links">
            <a class="ts-button" href="index.html#playground" data-route="index.html#playground">${app.icon('terminal')}Try a request</a>
            <a href="quickstart.html" data-route="quickstart.html">Developer quickstart</a>
          </div>
        </div>
      </section>
    </div>`
}
