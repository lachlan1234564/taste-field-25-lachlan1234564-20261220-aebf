/* Rill local demo. This file works as a classic browser script or a Node module.
   Its two source documents are embedded by src/build.mjs. No HTTP client. */
(function (root) {
  'use strict';
  const sources = {
  "exports": "<!doctype html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n<title>Export your workspace</title>\n<meta name=\"description\" content=\"Download a copy of your workspace as CSV or JSON.\">\n<link rel=\"canonical\" href=\"https://help.example.org/exports\">\n</head>\n<body>\n<main>\n<h1>Export your workspace</h1>\n<p>Owners and admins can download a copy of the workspace. The export includes open and archived projects.</p>\n<h2>Create an export</h2>\n<ol>\n<li>Open Settings and select Data exports.</li>\n<li>Choose CSV for a spreadsheet or JSON for a full project archive.</li>\n<li>Select Create export. When the status changes to Ready, select Download.</li>\n</ol>\n<p>The download expires after 24 hours. If the link has expired, create a new export.</p>\n<p>See <a href=\"roles.html\">Account roles</a> for access rules.</p>\n<p>Updated <time datetime=\"2026-05-12\">12 May 2026</time></p>\n</main>\n</body>\n</html>\n",
  "roles": "<!doctype html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n<title>Account roles</title>\n<link rel=\"canonical\" href=\"https://help.example.org/roles\">\n</head>\n<body>\n<main>\n<h1>Account roles</h1>\n<p>Every workspace member has one role. Open Settings and select People to see yours.</p>\n<h2>Who can do what?</h2>\n<ul>\n<li>Owners manage billing, transfer ownership and export workspace data.</li>\n<li>Admins invite members, manage projects and export workspace data.</li>\n<li>Members create and edit projects. They can only download individual files.</li>\n</ul>\n<h2>Change a role</h2>\n<p>An owner can select a person, choose a different role and save the change. A workspace must always have one owner.</p>\n<p>Read <a href=\"exports.html\">Export your workspace</a> to create an archive.</p>\n</main>\n</body>\n</html>\n"
};
  const extract = (html, pattern) => html.match(pattern)?.[1] ?? null;
  const clean = s => s.replace(/<[^>]+>/g, '').trim();
  const pages = Object.entries(sources).map(([id, html]) => ({
    id, html, title: extract(html, /<title>([^<]+)<\/title>/),
    url: extract(html, /<link rel="canonical" href="([^"]+)"/),
    description: extract(html, /<meta name="description" content="([^"]+)"/),
    updated_at: extract(html, /<time datetime="([^"]+)"/)
  }));

  // Read only the block types present in the two trusted sample documents.
  // Cross-links refer to the other document's canonical URL.
  function renderArticle(page) {
    const main = extract(page.html, /<main>([\s\S]*?)<\/main>/);
    const markdown = [], text = [], links = [];
    function inline(html) {
      return html.replace(/<a href="([^"]+)">([^<]+)<\/a>/g, (_, href, label) => {
        const target = pages.find(p => p.id + '.html' === href);
        if (!target) throw new Error('The article link has no local target.');
        links.push({ text: label, url: target.url });
        return '[' + label + '](' + target.url + ')';
      }).replace(/<\/?time[^>]*>/g, '').trim();
    }
    for (const [, tag, block] of main.matchAll(/<(h1|h2|p|ol|ul)>([\s\S]*?)<\/\1>/g)) {
      if (tag === 'ol' || tag === 'ul') {
        const list = Array.from(block.matchAll(/<li>(.*?)<\/li>/g),
          ([, item], i) => (tag === 'ol' ? i + 1 + '. ' : '- ') + inline(item));
        markdown.push(list.join('\n'));
        text.push(list.join('\n'));
      } else {
        markdown.push((tag === 'h1' ? '# ' : tag === 'h2' ? '## ' : '') + inline(block));
        if (tag !== 'h1') text.push(clean(block));
      }
    }
    const { title, url, description, updated_at } = page;
    return {
      json: { title, url, description, updated_at, text: text.join('\n\n'), links },
      markdown: markdown.join('\n\n')
    };
  }

  function convert({ url, format } = {}) {
    const page = pages.find(p => p.url === url);
    if (!page) throw new RangeError('Choose the exports or account roles sample URL.');
    if (format !== 'json' && format !== 'markdown') throw new RangeError('Use json or markdown.');
    return renderArticle(page)[format];
  }
  const api = Object.freeze({ convert, pages: Object.freeze(pages.map(Object.freeze)) });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Rill = api;
})(globalThis);
