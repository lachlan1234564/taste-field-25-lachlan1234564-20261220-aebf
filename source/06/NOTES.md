# Drift Press · Low Sun

Open [site/index.html](site/index.html) in a current browser. The four HTML documents, CSS and classic JavaScript files are the editable website source. They run directly from disk. For subfolder hosting, copy the contents of `site/` together and keep their relative paths. There is no build command, package installation, API key or server requirement.

## Design

I chose the **Light** direction, seed **38164**, from the supplied local Design Taste Frontend 2.6 skill. I used its bundled writing guide, the **panes** scene for the wave photograph and the **drift** chapter for the paper and binding details. The original cover, page sequence and book models give the choices a visible effect.

*Low Sun* is a fictional English photobook edited by Mara Ellis. A warm tabletop carries the light from the cover across the navigation. Newsreader repeats the title on the printed book. Familjen Grotesk carries the other text and controls. The sun and water introduce the two inks, vermilion and cobalt blue. Readers can separate the inks on the home page. In portrait the cover sits above the title and actions. On short landscape screens the cover moves beside them.

The bookseller references in [CREDITS.md](CREDITS.md) informed one specific decision. Both bindings, their physical differences and their prices stay visible together. Choosing the signed hardback reveals its cloth spine and ribbon, keeps the quantity and changes the price from USD 38 to USD 64 per copy. The choice carries through to the review.

## Pages

| Local page | What to try |
| --- | --- |
| [The book](site/index.html) | Browse four views, enlarge the book, switch inks, open a selected spread or compare bindings. Photo credits are under About Drift Press. |
| [Reader](site/reader.html) | Opens directly on *Sea stacks*, pages 8–9. Turn with the arrows, Left and Right keys or a horizontal swipe. Home and End go to the first and last samples. Try [all spreads](site/reader.html?view=all) or [Shingle](site/reader.html?spread=5). |
| [Editions](site/editions.html) | Choose [paperback](site/editions.html?edition=paperback) or [signed hardback](site/editions.html?edition=hardback), set the quantity and open Book details. |
| [Order review](site/order.html) | Opens the current tab’s bag. An empty bag leads back to the editions. A filled bag supports edits, removal, Undo and a local completion screen. |

The reader has ten selected spreads from a fictional 128-page book. Click or tap a spread to enlarge it. Drag or scroll to inspect the print. In the enlarged view, use the zoom buttons or the +, − and 0 keys. Escape closes the viewer. The current spread stays in the URL on reload.

## Test the main task

1. Start in a fresh tab on **The book** and select **Open reader**. Both facing pages appear immediately.
2. Go to the next spread, then choose **All spreads** and **Shingle**. The caption should show pages 54–55. Open the enlarged view and close it.
3. Open **Editions**. Leave **Paperback** selected and set the quantity to two. **Add to bag** should show $76.
4. Add those books, then select **Add the signed hardback**. Add one copy for $64. The bag should contain three books and show **$140 USD**.
5. Increase the paperback quantity to three. The total becomes $178. Change it back to two, remove the hardback and choose **Undo**. The total returns to $140. **Change edition** lets you replace a line or merge it into the other binding.
6. Choose **Finish review**. The completion view should show the two quantities and $140 USD. The bag count returns to zero. No order, payment, email or personal information is sent.

## Commands and results

Run these checks from the project root with Node 22 or newer. The second check also uses a locally installed Chrome, Edge or Chromium and the supplied skill’s browser driver. It opens a fresh context, blocks HTTP and HTTPS, and drives the local files with mouse and touch input.

```sh
node checks/verify.mjs
node checks/flow.mjs
```

The file check passed for four pages, 58 files and 153 references. The browser check completed the $140 order, removal, Undo and empty-bag return at 1440 × 900, 390 × 844 and 568 × 320.

The commands below reproduce the design comparison and the supplied skill’s page checks. They write working material under `.taste-skill/` outside the distribution.

```sh
skill=.agents/skills/design-taste-frontend/scripts
node "$skill/style.mjs" product "independent publisher, a two colour book of tidal photographs, printed in cobalt ink, read a sample and choose an edition" --media photo --single --seed 38164 --from auto --start --type --story --scene auto --views 10 --words checks/labels.json --count 3 --sheet
node "$skill/look.mjs" site/index.html --kind product --full --task checks/home.json --name home
node "$skill/look.mjs" site/reader.html --kind product --full --task checks/reader.json --name reader
node "$skill/look.mjs" site/editions.html --kind product --full --task checks/editions.json --name editions
node "$skill/look.mjs" site/order.html --kind product --full --name order
```

- The supplied page check covered 320, 390, 768, 1024 and 1440 px. On desktop and phone, the home and reader tasks passed 18 of 18 steps each. Editions passed 13 of 13. The order page check starts empty. The cross-page check above covers the filled order.
- Additional local tests exercised Chrome, Firefox and WebKit with phone and desktop viewports, direct files and a simulated subfolder containing a space. They covered keyboard return, zoom, invalid quantities, swapping bindings, mixed orders, refresh and completion. Chrome touch tests also exercised swipes. Delayed and failed image loads kept the last successful view.
- HTML and JavaScript syntax checks passed. Automated axe checks flagged no violations in 23 page and dialog states. Text over the textured surfaces was checked separately. Layout checks included 320 px with enlarged default text, short landscape screens, reduced motion and dark system preferences. The paper palette deliberately stays light.

## Optional book studio

[artwork/studio.py](artwork/studio.py) contains the editable Blender model, cameras and lighting. The two local cover plates and the reader images supply its textures. The site already includes all rendered images. To render the seven views again with Blender 4.5 on the command path, run the following from the project root.

```sh
blender --background --factory-startup --python-exit-code 1 --python artwork/studio.py -- --draft paperback hardback arch shore back detail linen
```

All seven draft views were verified. The command writes PNGs to `artwork/renders/` and leaves the site unchanged. Omit `--draft` for full resolution. The retained textures are compressed WebP copies, so a fresh render can differ slightly from the supplied images.

## Limitations

- JavaScript is needed for the interactive reader and bag. The static opening spread and book information remain readable without it. The sample contains ten spreads. It does not include the other pages of the fictional book.
- Each binding allows 1–99 copies. Prices are USD book totals only. There is no shipping, tax, stock, customer account or payment service. No forms, analytics, cookies or external requests are used by the site.
- The bag normally lasts for the browser tab. Direct files and browsers blocking session storage carry book quantities in the local query parameters `pb` and `hb`. With storage blocked, using Back or reopening an old URL can restore that URL’s earlier quantities. Follow the site links to carry the current bag forward.
- Phone testing used browser emulation. Physical devices and assistive technology were not tested.
