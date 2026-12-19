// A synchronous, offline version of Rill for the two bundled documents.
// The only input to the converter is the supplied HTML. It makes no requests.
(function () {
  'use strict';
  function text(node) {
    return node.textContent.trim();
  }

  function read(html) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const url = doc.querySelector('link[rel=canonical]').getAttribute('href');
    const main = doc.querySelector('main');
    const description = doc.querySelector('meta[name=description]')?.content || null;
    const updated = main.querySelector('time[datetime]')?.getAttribute('datetime') || null;
    const copy = main.cloneNode(true);
    for (const link of copy.querySelectorAll('a')) {
      const address = new URL(link.getAttribute('href'), url);
      address.pathname = address.pathname.replace(/\.html$/, '');
      link.replaceWith('[' + text(link) + '](' + address.href + ')');
    }
    const markdown = Array.from(copy.children, block => {
      switch (block.tagName) {
        case 'H1': return '# ' + text(block);
        case 'H2': return '## ' + text(block);
        case 'OL':
        case 'UL': return Array.from(block.children, (item, i) =>
          (block.tagName === 'OL' ? (i + 1) + '. ' : '- ') + text(item)).join('\n');
        default: return text(block);
      }
    }).join('\n\n');
    return Object.freeze({title: doc.title, url, description, updated, markdown});
  }

  const articles = Object.values(window.RillSources).map(read);
  function convert({url, format = 'json'} = {}) {
    const article = articles.find(a => a.url === url);
    if (!article) {
      throw new RangeError('Choose one of the two sample URLs. Rill only reads the bundled pages in this demo.');
    }
    if (format === 'markdown') return article.markdown;
    if (format === 'json') return {...article};
    throw new RangeError('Choose json or markdown.');
  }
  window.Rill = Object.freeze({convert});
})();
