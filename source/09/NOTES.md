# Low Tide handoff

Open [site/index.html](site/index.html) in a current browser with JavaScript enabled. All five pages are already built. The complete `site/` folder can also sit at any path on a static host. Preserve the relative directory structure. No server, base URL, environment variables or build tools are needed to view it.

## Example visit

1. Choose **Explore walks**, then **Compare walks**. On narrow phones the button reads **Compare**. Both walks leave from Stackpole Quay. The prices are per person in GBP and include a guide.
2. Close the comparison and open **View route** under Stackpole Head. Switch between the two walks, enlarge the sketch and zoom in. The selected path, stops, timings, terrain and price change together.
3. Choose **Open packing list**. Tick walking boots and packed lunch. The long walk shows **2 of 8 packed**. Switch to 6 km for **1 of 7 packed**. Switch back to 14 km to recover the lunch tick.
4. Choose **Plan your walk**. The default party is two. Add a walker for a total of **£168**, then choose **Review reservation**. The review should show the Sunday 14 km walk, three walkers at £56 each, the meeting place and the arrival and walking times.
5. Choose **Edit reservation**, keep three walkers and select Barafundle Bay. Review again for **£96**. Blank, fractional or out-of-range party sizes show a correction and block review until fixed. The review is the last step. Nothing is booked, submitted or charged.

The home page also has a **Plan your walk** calculator. The comparison table can take visitors straight to either departure.

| Sample departure | Date | Meet | Walk | Per person | Three walkers |
| --- | --- | --- | --- | --- | --- |
| Barafundle Bay, 6 km out and back | Sat 12 June 2027 | 09:45 | 10:00–13:00 | £32 | £96 |
| Stackpole Head, 14 km circular | Sun 13 June 2027 | 08:45 | 09:00–15:30 | £56 | £168 |

## Pages and state

| File | Purpose |
| --- | --- |
| [index.html](site/index.html) | Coastal views, walk comparison, route sketch, wildlife, meeting point, equipment and party calculator |
| [route.html](site/route.html) | Switchable route guide, enlarged sketch, itinerary and access notes |
| [packing.html](site/packing.html) | Walk-specific checklist, progress and reset |
| [reserve.html](site/reserve.html) | Choose either walk and edit the party with buttons or the number field |
| [review.html](site/review.html) | Check the cost and timings, edit the plan or revisit the guides |

Links carry `walk=bay` or `walk=loop`, `party=1` through `party=8` and optional `kit` item keys. For example, [the long walk for three](site/review.html?walk=loop&party=3) shows £168. A fresh entry without parameters starts with two walkers on the 6 km departure and an empty checklist. Browsers can retain these choices in URL history. The site collects no personal details, uses no cookies or browser storage and has no tracker, payment integration, submission endpoint or external resource request.

## Selected direction

I used the supplied local Design Taste Frontend skill and its bundled writing guide. The selected direction was **Diptych**, kind **place**, seed **3736873636**. I compared three opening studies. The final design joins two coastal views during a user-controlled change and lets visitors open the full landscape from its location caption. Phones have a separate portrait view. Two equal-width departure photos carry the comparison into the next section on desktop.

I moved both distances and prices into the opening so visitors can compare costs before scrolling. The [National Trust walk guide](https://www.nationaltrust.org.uk/visit/wales/stackpole-estate/stackpole-wildlife-walk) separates arrival information from the walk stages. Here, meeting times and the address sit beside the stages on desktop and immediately above them on a phone. The packing section uses individual drawings so walkers can scan it quickly. The [credits](CREDITS.md) describe all assets, reference sites and licences.

To regenerate the selected layout study from this directory with the supplied skill, use Node.js 22 or later. Its working files stay under `.taste-skill/` outside the site.

```sh
node .agents/skills/design-taste-frontend/scripts/style.mjs place "Guided coastal walking days in Wales, sea cliffs, winding paths and coves, compare two departures and review a party reservation" --media photo --from diptych --seed 3736873636 --start --type --story --scene auto --views 7 --image site/assets/images/bay.webp --image site/assets/images/arch.webp --image site/assets/images/quay.webp --image site/assets/images/headland.webp --title "Walk the Welsh coast"
```

## Editing and checking

Run commands from the project directory. The build has no package dependencies. [source/trips.mjs](source/trips.mjs) holds the sample walks, party limit and packing items. The other modules in [source](source/) contain the templates, SVG drawings and build script. Edit CSS, JavaScript and static media in [source/assets](source/assets/). The build copies the assets, writes all five HTML files and generates the two SVG files in `site/assets/icons/`. It can recreate the full site from the source directory alone. Changes made directly in `site/` will be overwritten.

```sh
node source/build.mjs
node checks/static.mjs
```

The optional browser tests use Playwright’s headless Chromium build. The package lock pins the two development dependencies. The first two commands install the test tools and browser. Skip these if already installed. The tests serve no pages over the network.

```sh
npm ci --prefix checks --ignore-scripts --no-audit --no-fund
node checks/node_modules/playwright-core/cli.js install chromium --only-shell
npm test --prefix checks
```

The walkthrough can also run in desktop Chrome or Playwright WebKit. Desktop Chrome passed the walkthrough here, though its updater sometimes kept the test process open after the final case. The default suite uses a standalone Chromium build to avoid that issue. The WebKit installation is only needed once.

```sh
TEST_ENGINE=chrome node checks/walkthrough.mjs
node checks/node_modules/playwright-core/cli.js install webkit
TEST_ENGINE=webkit node checks/walkthrough.mjs
TEST_ENGINE=webkit node checks/landscape.mjs
```

The local design checks can be repeated separately.

```sh
node .agents/skills/design-taste-frontend/scripts/look.mjs --assets site/assets/images --name art-final
node .agents/skills/design-taste-frontend/scripts/look.mjs --assets site/assets/fonts --name type
node .agents/skills/design-taste-frontend/scripts/look.mjs site/index.html --kind place --full --edges --task checks/home.json --name last-index
node .agents/skills/design-taste-frontend/scripts/look.mjs site/reserve.html --kind place --full --task checks/reserve.json --name last-reserve
node .agents/skills/design-taste-frontend/scripts/look.mjs site/packing.html --kind place --full --task checks/packing.json --name last-packing
node .agents/skills/design-taste-frontend/scripts/look.mjs site/route.html --kind place --full --name last-route
node .agents/skills/design-taste-frontend/scripts/look.mjs site/review.html --kind place --full --name last-review
```

## Verification

- The dependency-free check verified five pages, all 244 relative references, local assets, page identifiers, dates and prices. Repeated builds produced identical files. The site totals about 3 MiB.
- Chromium and WebKit completed the walkthrough at 320, 390, 768, 1024 and 1440 pixels wide. The fixture reads local files directly or fulfils requests from disk at a simulated nested path. It checks all 16 party totals, invalid input, route changes, checklists, history and review edits. Both engines also completed a touch walkthrough in four landscape phone layouts from 568 × 320 through 932 × 430.
- The full Chromium suite passed, including keyboard navigation, swipes, switching to reduced motion while a photo changes, rapid reversals, a failed image load and focus return. The layout check covered 235 page and viewport combinations including larger default type. Automated axe checks found no violations in 17 tested page and dialog states.
- The supplied skill completed the 16 home, 12 packing and 12 reservation steps at both 390 and 1440 pixels wide. Its layout heuristics flagged the shorter utility pages and their many brief labels. I kept compact rows for the checklist, dates and prices. I checked the white header against the actual images after a solid-colour warning while the comparison dialog was open.

## Limits of the demonstration

Dates, schedules, party size of one to eight and route variations are illustrative choices. There is no availability feed, booking service or live weather, closure or tide data. The map is an original sketch, with no surveyed distances or turn-by-turn navigation. The generated coastal views are illustrative. The interactive controls require JavaScript. Browser tests use emulated sizes and input, and automated accessibility checks cannot establish full conformance or replace testing with assistive technology and physical devices.
