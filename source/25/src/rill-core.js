/* Rill local demo. This file works as a classic browser script or a Node module.
   Its two source documents are embedded by src/build.mjs. No HTTP client. */
(function (root) {
  'use strict';
  const sources = /* INPUT_DOCUMENTS */ {};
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
