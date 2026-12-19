# Rill static site

Open [site/index.html](site/index.html) directly in a modern browser. The complete distribution is in `site/`. Keep that folder’s contents together when using a subfolder on a static host. No installation, build, API key or running service is needed to use the site.

## Pages

| File | Purpose |
| --- | --- |
| [index.html](site/index.html) | Test a sample URL, compare the original article with the result, inspect a field, copy the request and try a monthly estimate. |
| [quickstart.html](site/quickstart.html) | Choose a page and format, run JavaScript in the demo or copy a cURL command, and check the fields against the source. |
| [usage.html](site/usage.html) | Enter monthly successful pages, review the free and paid counts and compare price examples. |

## Try the customer flow

1. Open the playground. The initial response is **Export your workspace** in JSON. Choose **Run request** to run it again. Expect `200 OK`, one credit in ordinary usage, the supplied description and the update date `2026-05-12`. This local demo spends no credits.
2. Open the URL selector and choose **Account roles**. Select **JSON** and run the request. Both `description` and `updated` are `null`. Choose either underlined value or **Inspect missing fields**. The inspector shows the relevant original HTML. Switch fields, open the full source or press Escape to return.
3. Select **Markdown**, then **Show full response**. The article keeps its headings, list items and cross-link to the exports page. **Source** offers the rendered article and HTML. Following an article link switches the local sample.
4. Open **Request** or **Quickstart**. Choose **JavaScript** and **Copy request**. The copied call runs in the browser console on either of these two pages. The quickstart’s **Run example** button runs it without a console. Choose **cURL** for a terminal command that reads the matching static file at the current location. **Copy response** copies the complete result, including text outside the collapsed preview.
5. In **From help article to reply**, choose a question and select **Read the reply**. It uses the corresponding passage from the selected source. **Check a missing field** lets the app preview use a paragraph when a description is absent. The JSON still contains `null`.
6. Open **Usage**. Test 500, 501 and 10,000 successful pages. Expect USD 0.00, USD 0.002 and USD 19.00. At 10,000 pages, 500 are free and 9,500 are paid. Each successful page costs one credit. Only successful pages beyond the first 500 per month cost USD 0.002 each.
7. To check failure handling, clear the URL or enter an unrecognised one. Expect a local error, zero credits and a choice of both samples. Invalid monthly volumes remove the previous estimate until corrected.

## Direction and source

The exact draw chose **Signal / Instrument**, seed **41603**, with Public Sans at weight 630 for titles and 500 for navigation. The paired article and result, question drawer and cost example follow one selection. The brand mark and three locally drawn valley views repeat the river motif across the opening and footer.

Only the supplied local design package and its writing guide informed the build. I compared its software edit, handoff and decision sequences locally. There were no external reference sites or asset downloads. Both original CC0 help documents are unchanged in `inputs/`. Credits and licence notices are in [CREDITS.md](CREDITS.md) and in the distribution.

The editable HTML templates and icon paths are in `source/pages.mjs`. Browser scripts and styles in `site/assets/` are hand-editable. `source/fixtures.mjs` embeds the source documents and runs the browser converter to create four matching static responses. `source/landscape.mjs` draws the WebPs. The site has no runtime dependency on the design skill, the generator or the checks.

## Commands

Run these from the workspace root to reproduce the original design draw and regenerate the distribution. Regeneration uses Node.js 22 or newer, local Chrome or Chromium, and the supplied skill.

```sh
node .agents/skills/design-taste-frontend/scripts/style.mjs software "web data API for documents, web requests, JSON and Markdown, trial and usage pricing" --from auto --start --type --story --media ui --seed 41603
node .agents/skills/design-taste-frontend/scripts/gradient.mjs eff6ff,fff6ef,ffdabc,ffa582 --at high-center --seed 41603 --name morning --large
node source/landscape.mjs
node source/fixtures.mjs
node source/pages.mjs
```

The generated font stylesheet and OFL notice are already in `site/assets/`. The three Node scripts rebuild the generated portions while retaining the editable CSS, client scripts, logo and licences.

```sh
node .agents/skills/design-taste-frontend/scripts/look.mjs --assets site/assets --name artwork
sh checks/last-pass.sh
```

The last run is recorded in [checks/results.txt](checks/results.txt). The check script runs the supplied local layout and interaction checks for the three pages, then `node checks/verify.mjs`, `node checks/layout.mjs` and `node checks/static.mjs`. It uses a temporary Chrome profile and a short-lived loopback port for the subfolder check. It also uses the local cURL binary. No external service is called.

## Verification and limits

- All 78 scripted steps passed at both desktop and phone sizes. These cover desktop and touch-sized Chrome, the keyboard, focus return, the missing-field inspector, changing formats, the quickstart and the calculator. The separate layout sweep covered 814 combinations of view, width and type size from 320 to 1920 CSS pixels, with no page overflow or clipped controls. Numeric examples and field labels stay near the controls they describe.
- All 338 integration assertions passed across a file URL and a nested loopback URL. There were no external requests. The test compares all four responses to the saved files, executes the copied JavaScript and checks cURL reads, round-trip page state, invalid entries and pricing boundaries. Clipboard writes are intercepted during tests. The denied-clipboard fallback presents selectable text.
- This is a static demonstration of the two bundled HTML files. Status codes and credit counts describe demo outcomes. No live extraction, submission, payment, analytics or account system is connected. The converter covers the elements in these articles. The example.org addresses are identifiers only.
- The JavaScript request depends on the local Rill helper. cURL reads a saved response and requires access to the same file or host. Without JavaScript, the saved responses and price table remain available.
- Amounts use integer thousandths of a US dollar. The input accepts nonnegative whole counts up to 15 digits and optional grouped commas. A long editable value can scroll inside the input at large text sizes.
- The layout tool also suggested reviewing section count and short text groups. The home page follows eight parts, with the support examples grouped into a drawer. The two task pages keep their field labels, price rows and controls visible together.
- Browser checks used Chrome emulation. Physical phones, Safari and Firefox were not independently tested.
