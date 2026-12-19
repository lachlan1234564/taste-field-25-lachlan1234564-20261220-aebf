# Rill

Open [site/index.html](site/index.html) directly in a modern browser. The three static pages are ready to use. Keep the contents of `site/` together when serving them from a subfolder. All page, asset and download links are relative.

## Pages

- [Playground](site/index.html#playground) converts either sample, shows the source and response, and lets you inspect fields, copy a request and download the selected result. The same article supplies a sample support reply.
- [Developer quickstart](site/quickstart.html) offers a runnable browser example, a Node.js script and a cURL command for the saved response. It explains request parameters and all six JSON fields.
- [Usage and pricing](site/usage.html) estimates the monthly USD cost with a number field, step controls, slider, presets and an example table. There is also a compact calculator on the home page.

The selected page, format and valid monthly volume travel with internal links. For example, open [Account roles as Markdown with 501 pages](site/index.html?page=roles&format=markdown&pages=501#playground). Only the two sample IDs, the two formats and an integer count are carried over.

## Try the main task

1. Choose **Try a request** and open the sample URL menu. Select **Account roles**, choose **JSON** and press **Run request**. Expect a local 200 OK response and one simulated credit. On a phone the **Source** tab contains the article and HTML.
2. Select the underlined `null` beside `description` or `updated_at`, or use **Inspect fields**. The article has no description meta tag or dated time element. Both JSON keys remain present with the value `null`. **View source HTML** opens the original article. **Back to fields** restores focus to the inspected field.
3. Choose **Compare with exports**. The description is present and `updated_at` is `2026-05-12`. Inspect the original HTML to see the matching line. The sample support reply only shows an update date when the source provides one.
4. Switch to **Markdown**. Check the heading, list and link to the other article. **Copy request** copies the currently selected `Rill.convert` call. Run it in this demo’s browser console, or open **Quickstart** and press **Run example** for the same result. The copy icon inside the editor copies the displayed material. The final download follows the selected page and format.
5. Try an unsupported address. The playground leaves the previous successful result visible, reports zero credits for the failed request and offers both valid examples. No address is fetched. **Reset demo** restores the exports article in JSON.
6. Open **Usage & pricing**, choose **500**, then add one page. Expect 500 free pages, one paid page and **$0.002 USD**. Try 10,000 for 9,500 paid pages and **$19.00 USD**. The home calculator and the usage page use the same calculation.

Every successful page uses one credit, including conversions with missing fields. The formula is `max(0, successful pages − 500) × USD 0.002`. Prices use integer thousandths of a dollar and retain the third decimal when it matters.

| Successful pages per month | Free | Paid | Cost in USD |
| ---: | ---: | ---: | ---: |
| 0 | 0 | 0 | $0.00 |
| 500 | 500 | 0 | $0.00 |
| 501 | 500 | 1 | $0.002 |
| 1,000 | 500 | 500 | $1.00 |
| 10,000 | 500 | 9,500 | $19.00 |

## Local commands

Run these from the workspace root. No dependency installation is needed. The build and checks used Node.js 24.16.0.

```sh
node src/build.mjs
node src/landscape.mjs
```

The first command rebuilds all three HTML pages, [rill.js](site/rill.js) and the four responses in [site/api](site/api/) from [src](src/) and [inputs](inputs/). The second command is only needed to redraw the two landscape PNGs. CSS, client-side JavaScript, SVGs and the local font are editable directly in [site/assets](site/assets/). Keep that directory when rebuilding.

For a local HTTP test or the cURL example, optionally run the following command and open `http://127.0.0.1:8000/index.html`.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory site
```

## Design

The requested first draw selected **Instrument** from the supplied software Signal guide with seed **41603**. The opening pairs Public Sans at weight 630 with a high-centre fan gradient and original pixel artwork drawn separately for wide and narrow screens. The playground follows the opening. The selected article carries through the illustrated drawer, example reply, missing-field comparison, quickstart and final download. Motion respects the browser’s reduced-motion setting.

I used the supplied writing guide and reviewed the local Window, Afterimage and Viewport sequences through their footers. That comparison informed the source and result pairing and the decision to preserve the last successful result on an error. The skill, generated studies and browser reports stay outside the site. See [CREDITS.md](CREDITS.md) for asset sources and licences.

```sh
node .agents/skills/design-taste-frontend/scripts/style.mjs software "web data API for documents, web requests, JSON and Markdown, trial and usage pricing" --from auto --start --type --story --media ui --seed 41603
node .agents/skills/design-taste-frontend/scripts/gradient.mjs f8fbff,e0f0ff,bddfff,93c4f4 --at high-center --seed 41603
```

These are the design commands. The finished site already includes the font, sky backgrounds and other assets it needs.

## Checks

The tests use the supplied browser helpers with a local Chrome installation. The integration check also needs cURL. Its temporary HTTP server binds to loopback and shuts down at the end.

```sh
node checks/verify.mjs
node checks/reflow.mjs
node .agents/skills/design-taste-frontend/scripts/look.mjs site/index.html --kind software --full --task checks/playground.json --name playground-final
node .agents/skills/design-taste-frontend/scripts/look.mjs site/quickstart.html --kind software --full --task checks/quickstart.json --name quickstart-final
node .agents/skills/design-taste-frontend/scripts/look.mjs site/usage.html --kind software --full --task checks/usage.json --name usage-final
```

- Verified both original input documents and all four outputs, including visible text, cross-links, dates, missing values and lists. Executed the browser and Node.js requests and checked the cURL responses for both articles and formats.
- Exercised direct-file and nested HTTP hosting, phone navigation, keyboard and focus return, invalid input, switching views, clipboard fallback, linked page state, and cost boundaries. The integration check observed no runtime errors or unexpected network requests.
- The full page checks covered 1440, 1024, 768, 390 and 320 CSS pixels. All 44 scripted steps passed at each of 1440 and 390 pixels. The separate reflow check tested 588 page, width and font-size combinations with base fonts from 16 to 32 pixels.
- Reviewed the layout checker’s section-count and text-density prompts. The home page has eight sections, including the request, reply and selected download. The two reference pages stay focused on individual tasks. The shorter elements the checker flagged include real controls, field names and comparison values.

## Limits

- This is an offline demonstration using exactly two supplied articles. The converter understands their markup. There is no live scraping, remote API, sign-in, tracking, submission, payment or credit balance. The cURL example reads a saved response from a local server.
- JavaScript powers the interactive examples. With it disabled, the pages still provide saved outputs, a Node.js example and pricing examples. The calculator accepts nonnegative whole counts of up to 15 digits.
- The checks used browser emulation for phone dimensions and text preferences. They did not cover physical phones or every browser engine. Automatic copy depends on browser permission. The clipboard test used a private substitute and separately exercised the manual copy dialog.
