// Rill offline demo. Either load this file in the playground or run
// node rill-demo.js in a terminal. Node 18+ needs no extra packages.
// Both fictional articles are CC0 1.0. No remote pages are fetched.
(() => {
  'use strict';
  /* samples:start */
  const samples = {
    "exports": "<!doctype html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n<title>Export your workspace</title>\n<meta name=\"description\" content=\"Download a copy of your workspace as CSV or JSON.\">\n<link rel=\"canonical\" href=\"https://help.example.org/exports\">\n</head>\n<body>\n<main>\n<h1>Export your workspace</h1>\n<p>Owners and admins can download a copy of the workspace. The export includes open and archived projects.</p>\n<h2>Create an export</h2>\n<ol>\n<li>Open Settings and select Data exports.</li>\n<li>Choose CSV for a spreadsheet or JSON for a full project archive.</li>\n<li>Select Create export. When the status changes to Ready, select Download.</li>\n</ol>\n<p>The download expires after 24 hours. If the link has expired, create a new export.</p>\n<p>See <a href=\"roles.html\">Account roles</a> for access rules.</p>\n<p>Updated <time datetime=\"2026-05-12\">12 May 2026</time></p>\n</main>\n</body>\n</html>\n",
    "roles": "<!doctype html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n<title>Account roles</title>\n<link rel=\"canonical\" href=\"https://help.example.org/roles\">\n</head>\n<body>\n<main>\n<h1>Account roles</h1>\n<p>Every workspace member has one role. Open Settings and select People to see yours.</p>\n<h2>Who can do what?</h2>\n<ul>\n<li>Owners manage billing, transfer ownership and export workspace data.</li>\n<li>Admins invite members, manage projects and export workspace data.</li>\n<li>Members create and edit projects. They can only download individual files.</li>\n</ul>\n<h2>Change a role</h2>\n<p>An owner can select a person, choose a different role and save the change. A workspace must always have one owner.</p>\n<p>Read <a href=\"exports.html\">Export your workspace</a> to create an archive.</p>\n</main>\n</body>\n</html>\n"
  };
  /* samples:end */

  // Deliberately limited to the supplied HTML vocabulary. This is a fixture
  // converter, not a parser for arbitrary pages or user-supplied markup.
  const match = (html, pattern) => html.match(pattern)?.[1] ?? null;
  const text = str => str.replace(/<[^>]*>/g, '').trim();
  const canonical = str => match(str, /<link rel="canonical" href="([^"]+)"/);

  function readPage(id, html) {
    const title = match(html, /<title>([^<]+)<\/title>/);
    const url = canonical(html);
    const description = match(html, /<meta name="description" content="([^"]+)"/);
    const updated = match(html, /<time datetime="([^"]+)"/);
    const body = match(html, /<main>([\s\S]*?)<\/main>/);
    let section = {heading: title, paragraphs: []};
    const sections = [section], links = [], lines = [];
    const blocks = body.matchAll(/<(h1|h2|p|ol|ul)>([\s\S]*?)<\/\1>/g);
    for (const [, tag, content] of blocks) {
      if (tag === 'h1') {
        lines.push('# ' + text(content));
      } else if (tag === 'h2') {
        section = {heading: text(content)};
        sections.push(section);
        lines.push('## ' + section.heading);
      } else if (tag === 'ol' || tag === 'ul') {
        const items = Array.from(content.matchAll(/<li>(.*?)<\/li>/g), item => text(item[1]));
        section[tag === 'ol' ? 'steps' : 'items'] = items;
        lines.push(items.map((item, i) => (tag === 'ol' ? (i+1) + '. ' : '- ') + item).join('\n'));
      } else {
        const copy = content.replace(/<a href="(\w+)\.html">([^<]+)<\/a>/g, (_, target, label) => {
          const href = canonical(samples[target]);
          links.push({text: label, url: href});
          return '[' + label + '](' + href + ')';
        });
        lines.push(text(copy));
        if (!content.includes('<time ')) (section.paragraphs ??= []).push(text(content));
      }
    }
    const json = {title, url, description, updated, sections, links};
    const markdown = lines.join('\n\n');
    return {id, title, url, html, json, markdown};
  }

  const pages = Object.entries(samples).map(([id,html]) => readPage(id,html));
  const error = (status, message) => ({status, credits: 0, type:'application/json', body: JSON.stringify({error: message},null,2)});
  function convert({url, format} = {}) {
    if (format !== 'json' && format !== 'markdown') return error(400, 'Choose json or markdown.');
    if (typeof url !== 'string' || !url.trim()) return error(400, 'Choose a sample page.');
    const page = pages.find(item => item.url === url.trim());
    if (!page) return error(404, 'This demo only contains https://help.example.org/exports and https://help.example.org/roles.');
    return {
      status: 200, credits: 1,
      type: format === 'json' ? 'application/json' : 'text/markdown',
      body: format === 'json' ? JSON.stringify(page.json, null, 2) : page.markdown
    };
  }

  if (typeof window !== 'undefined') {
    window.RillDemo = Object.freeze({pages, convert});
  } else if (typeof process !== 'undefined' && process.versions?.node) {
    // Optional, read-only local API for the quickstart. No URL is fetched,
    // no input is saved and the listener is bound only to the loopback address.
    import('node:http').then(({createServer}) => {
      const server = createServer(async (request, response) => {
        function send(result) {
          response.writeHead(result.status, {
            'Content-Type': result.type + '; charset=utf-8',
            'X-Rill-Credits': String(result.credits),
            'Cache-Control': 'no-store',
            'X-Content-Type-Options': 'nosniff'
          });
          response.end(result.body + '\n');
        }
        if (request.url !== '/v1/convert') return send(error(404, 'Use /v1/convert.'));
        if (request.method !== 'POST') return send(error(405, 'Use POST.'));
        if (request.headers['content-type']?.split(';')[0].trim() !== 'application/json') {
          return send(error(415, 'Set Content-Type to application/json.'));
        }
        let data = '', bytes = 0;
        request.setEncoding('utf8');
        try {
          for await (const part of request) {
            bytes += Buffer.byteLength(part, 'utf8');
            if (bytes > 8192) return send(error(413, 'The demo accepts up to 8 KB of JSON.'));
            data += part;
          }
          const input = JSON.parse(data);
          if (!input || typeof input !== 'object' || Array.isArray(input)) return send(error(400, 'Send a JSON object.'));
          send(convert(input));
        } catch {
          send(error(400, 'Check the JSON syntax.'));
        }
      });
      server.on('error', err => {
        console.error(err.code === 'EADDRINUSE' ? 'Port 8787 is already in use. Close the other local server before retrying.' : err.message);
        process.exitCode = 1;
      });
      server.listen(8787, '127.0.0.1', () => {
        console.log('Rill demo ready at http://127.0.0.1:8787/v1/convert');
        console.log('Press Ctrl+C to stop.');
      });
    });
  }
})();
