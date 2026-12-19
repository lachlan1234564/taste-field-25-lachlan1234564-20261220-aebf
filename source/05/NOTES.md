# Rill

Open [the playground](site/index.html) directly in a modern browser with JavaScript enabled. The entire static site lives in `site/`. It needs no build, server, API key or network access to run in the browser. The same directory works at a nested path such as `/release/rill/`.

## Pages and task

1. On [Playground](site/index.html), choose **Export your workspace**, keep **JSON**, then select **Run request**. Expect `200 OK`, one illustrative credit, the page description and an `updated` date of `2026-05-12`. **Show full response** reveals the article sections and links. **Source** shows the supplied HTML.
2. Choose **Account roles** and run it. The response is still successful. Select either `null` value or **Inspect missing fields**. The page has no meta description or dated `time` element. Compare it with **Export your workspace** and open **View source HTML** to verify the difference. Close the inspector to keep the original request, or load the comparison as JSON.
3. Switch to **Markdown** and run again. The result starts with `# Account roles`, retains the lists and links back to the export article. **Request** shows the selected cURL command. **Copy request** copies the whole command even when the response is collapsed. A separate copy button copies the current tab.
4. [Developer quickstart](site/quickstart.html) provides the optional local API file, cURL and JavaScript examples, expected results, field definitions and troubleshooting. The sample and format follow the visitor between pages. The support example on the homepage also changes with the selected page.
5. Follow **1 credit** or **Usage & pricing** to [the monthly calculator](site/usage.html). Enter the number of successful pages, use the slider or select a monthly example. The calculator on the homepage uses the same calculation. A link back to the playground keeps the selected article, format and valid count.

A successful conversion uses one credit even if a field is missing. Repeating it in the other format uses another credit. An empty URL gives a 400 response. An unknown URL gives a 404 response. Both cost zero credits and offer the two valid samples. The demo spends no credits and takes no payments.

## Expected costs

Monthly cost in USD is `max(0, successful pages − 500) × 0.002`. The calculator uses whole thousandths of a dollar so a single paid page remains visible.

| Successful pages | Free | Paid | USD per month |
| ---: | ---: | ---: | ---: |
| 0 | 0 | 0 | $0.00 |
| 500 | 500 | 0 | $0.00 |
| 501 | 500 | 1 | $0.002 |
| 1,000 | 500 | 500 | $1.00 |
| 10,000 | 500 | 9,500 | $19.00 |
| 25,500 | 500 | 25,000 | $50.00 |

## Running a copied request

The browser converts the supplied articles in memory. To execute a copied request in a terminal, start the standalone file with Node.js 18 or later from the project root.

```sh
node site/assets/rill-demo.js
```

Alternatively, use the download on Quickstart and run `node rill-demo.js` in the download folder. Leave that terminal open. The process listens only at `http://127.0.0.1:8787/v1/convert` and requires that port to be available. In a second POSIX shell, paste the copied command. This example requests Account roles with headers visible.

```sh
curl -i -X POST http://127.0.0.1:8787/v1/convert \
  -H 'Content-Type: application/json' \
  -d '{"url":"https://help.example.org/roles","format":"json"}'
```

Expect HTTP 200, `X-Rill-Credits: 1`, the title `Account roles` and both missing values as `null`. For the JavaScript version, save the example as `request.mjs` and run `node request.mjs`. Stop the first process with Ctrl+C. No web service is required for the site itself.

## Design and source

The first draw used seed **41603** from the supplied local design skill and its bundled writing guide. The selected direction was **instrument**, in the **signal** family. Public Sans uses weight 630 for headings and 500 for navigation. A cobalt point pattern frames the live request on a light, high-centre background. The phone has its own crop and control layout.

The eight homepage sections follow one request from the opening and trial through the example, support reply, missing date, integration, monthly estimate and final copy action. The drawer lifts the selected passage and the drawn underline connects the reply to its source. Reduced motion, short screens and unsupported browsers use a still layout.

Run these commands from the project root to reproduce the draw and the final light and artwork. The local skill and its outputs stay outside `site/`.

```sh
node .agents/skills/design-taste-frontend/scripts/style.mjs software "web data API for documents, web requests, JSON and Markdown, trial and usage pricing" --from auto --start --type --story --media ui --seed 41603
node .agents/skills/design-taste-frontend/scripts/gradient.mjs f9fbff,eff6ff,b4d8ff,477cfa,2246ee --at high-center --seed 41603 --shape tide --name flow --large
node tools/art.mjs
```

Edit the three page templates in `tools/pages.mjs`. The CSS and browser JavaScript in `site/assets/` are editable as shipped. The optional commands below refresh the embedded articles and the two unchanged copies, then regenerate the HTML.

```sh
node tools/sync-samples.mjs
node tools/pages.mjs
```

[Credits and licences](CREDITS.md) also ship in `site/CREDITS.md`. The full Public Sans licence is in `site/assets/OFL.txt`.

## Verification

The checks use the supplied local browser driver, Chrome, Node.js 22 or later, a POSIX shell and cURL. The integration test starts temporary loopback listeners, including the demo on port 8787, and shuts them down when finished. Stop any manually started copy first.

```sh
node tools/verify.mjs
node tools/layout-check.mjs
node .agents/skills/design-taste-frontend/scripts/look.mjs --assets site/assets --name assets
node .agents/skills/design-taste-frontend/scripts/look.mjs site/index.html --kind software --full --task tools/tests/inspect.json --task tools/tests/format.json --name checked-home
node .agents/skills/design-taste-frontend/scripts/look.mjs site/quickstart.html --kind software --full --name checked-start
node .agents/skills/design-taste-frontend/scripts/look.mjs site/usage.html --kind software --full --task tools/tests/price.json --name checked-usage
node tools/capture.mjs index 1440x900,390x844 0,end
```

- Verified byte-for-byte source copies, both formats for both pages, executable cURL and JavaScript, error responses, missing fields, focus return, manual copy, links, state and pricing boundaries. Direct file URLs and nested hosting worked without external requests, form submissions or missing assets.
- Checked 22 viewport sizes from 320 to 1,920 pixels, enlarged text at 20 and 32 pixels, keyboard navigation, rotation, browser Back, forward and reverse scrolling, and a live reduced-motion change. Both calculators were checked for clipped numbers from one to 15 digits at eight widths.
- The local visual checks completed all 16 field-inspection steps, 12 format and keyboard steps, and 10 price steps at desktop and phone widths. The checker flagged shorter supporting pages and the number of labels in the pricing opening for review. The focused guides stay short and the price breakdown remains next to its input.

## Limits

- Only the two supplied documents convert. Their canonical addresses identify the samples and are never fetched. The parser handles their HTML vocabulary. The local API accepts up to 8 KiB of JSON.
- The page count accepts nonnegative whole numbers up to 15 digits. The slider’s initial upper limit is 100,000 and extends when a larger number is entered. The default example is 10,000 successful pages.
- Navigation carries valid choices in the URL. The site has no accounts, persistent storage, analytics or external submissions. Browser restrictions can prevent automatic copying. If so, the manual copy dialog selects the text.
- The checks use emulated screen sizes in Chrome. They do not cover physical devices or every browser. The tests capture clipboard writes in an isolated profile and simulate clipboard denial, leaving the system clipboard alone.
