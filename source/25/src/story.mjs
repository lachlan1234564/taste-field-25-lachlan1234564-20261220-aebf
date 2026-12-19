import { calculator } from './guides.mjs'

// The article index, sample support reply and optional fields share a single
// choice. The reply only quotes an update date when supplied by the article.
export function chapter({icon,copy}){
  return `<div class="chapter" data-taste-chapter="drawer">
    <section class="piece-3">
      <div class="tc-copy">
        <h2>From article to reply</h2>
        <p>Choose a customer’s question to see the passage a support agent can use in a reply.</p>
        <div class="question-list" role="group" aria-label="Customer question">
          <button data-sample="exports" aria-pressed="true"><span>When does my export link expire?</span></button>
          <button data-sample="roles" aria-pressed="false"><span>Can a member export the workspace?</span></button>
        </div>
      </div>
      <div class="tc-art" data-title="Help center">
        <ol class="sr" id="article-index" aria-label="Help article headings">
          <li>Export your workspace</li>
          <li data-current>Create an export</li>
          <li>Account roles</li>
          <li>Who can do what?</li>
          <li>Change a role</li>
        </ol>
        <div class="td-desk">
          <div class="td-tray" aria-hidden="true"></div>
          <div class="td-sheets" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
          <article class="lifted" data-taste-shift="draw">
            <h3 data-current-title></h3>
            <p id="passage"></p>
          </article>
          <div class="td-front" aria-hidden="true"><span>Help center</span></div>
        </div>
      </div>
    </section>
    <section class="piece-4" aria-labelledby="reply-heading">
      <div class="tc-copy">
        <h3 id="reply-heading">Sample reply</h3>
        <p id="sample-reply" aria-live="polite"></p>
        <div class="reply-citation" id="reply-citation">
          <a id="reply-source" href="#playground" aria-label="See this article in the playground"></a>
          <span id="reply-stamp" hidden>Updated <time></time></span>
        </div>
        <div class="reply-actions">
          <label><input type="checkbox" id="attach-source" checked> Include source</label>
          ${copy('reply','Copy reply','subtle')}
        </div>
      </div>
    </section>
    <section class="piece-5" id="missing-fields">
      <div class="tc-copy">
        <h2>When a field is missing</h2>
        <p id="meta-explanation">The export article includes a description and an update date. Compare it with Account roles, where both fields are missing.</p>
        <p id="missing-explanation" hidden>Account roles has no description or update date. Rill returns <code>null</code> for both fields. You can still link to the article in a reply.</p>
        <button class="text-button" type="button" data-sample="roles" data-inspect="true">${icon('inspect')}Inspect the missing fields</button>
      </div>
      <div class="tc-art metadata" aria-live="polite">
        <div class="compare-controls" role="group" aria-label="Compare JSON metadata">
          <button data-sample="exports" aria-pressed="true">Exports</button>
          <button data-sample="roles" aria-pressed="false">Account roles</button>
        </div>
        <dl>
          <div><dt>title</dt><dd data-current-title></dd></div>
          <div><dt>description</dt><dd id="meta-description"></dd></div>
          <div><dt>updated_at</dt><dd id="meta-updated"></dd></div>
        </dl>
        <p class="meta-count"></p>
      </div>
    </section>
  </div>`
}

export function closing(app){
  const {icon,copy} = app
  return `<div class="ts-flow end-flow">
    <section class="piece-6">
      <h2 class="heading">Run it locally</h2>
      <p class="context">The developer quickstart uses your <span data-current-format></span> request for <strong data-current-title></strong>. Try it in your browser, run a Node.js script or read the saved response with cURL.</p>
      <div class="action"><a class="ts-button secondary" href="quickstart.html" data-route="quickstart.html">${icon('book')}Developer quickstart</a></div>
    </section>
    <section class="piece-7" id="cost">
      <div class="heading">
        <h2>What will it cost?</h2>
        <p>Each successful page uses one credit. Your first 500 pages each month are free, then each additional page costs $0.002.</p>
        <a href="usage.html" data-route="usage.html">See usage &amp; pricing</a>
      </div>
      <div class="records">${calculator(app,true)}</div>
    </section>
    <section class="piece-8" aria-label="Keep the selected response">
      <div class="work">
        <img src="assets/page.svg" alt="" width="46" height="52">
        <div><strong data-current-title></strong><span data-current-url></span></div>
      </div>
      <div class="action">
        ${copy('output','Copy JSON','subtle')}
        <a href="api/exports.json" download="exports.json" class="ts-button" data-file>${icon('download')}<span>Download <span data-current-format></span></span></a>
      </div>
    </section>
  </div>`
}
