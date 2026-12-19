# Contour Desk Lamp

Open [site/index.html](site/index.html) directly, or place the entire `site/` folder under a static host at any depth. All three pages use relative URLs. The finished shop needs no build step, server process, package installation or network connection.

## Direction

I chose **Pairing** with seed **2450597877** from the supplied local skill's three studies. The comparison seed was **41508326**. I reviewed Sentence, Pairing and Measure from opening to footer. Pairing keeps an A5 notebook and pencil next to the lamp for scale, leaves room for the price and finish controls, and lets the reader see exactly where the light falls. Measure informed the dimension lines in the fitting guide.

The overview starts with a single studio scene. Three close views follow the shade, the adjustable arm and the hinge. A mount comparison, a desk setting, the specifications and a review of the selected lamp complete the eight sections. On a phone, a separate portrait camera keeps the lamp above the controls. A short landscape screen uses the wide scene.

## Pages

| File | Purpose |
| --- | --- |
| [index.html](site/index.html) | Switch the light on and off, compare finishes, try the reach and mount, then review the current lamp. |
| [configure.html](site/configure.html) | Set all three options, inspect four image views, see the selection and total, and manage the demo bag. |
| [fitting-guide.html](site/fitting-guide.html) | Measure the desk, check the clamp, compare the base footprint and arm lengths, then take the chosen setup to the configurator. |

The header, phone menu and footer link all three pages. The bag opens on each page.

## Try the main task

1. Open the overview in a fresh tab. The default is Poppy red with a 35 cm arm and desk base for **$150 USD**. Switch the lamp on, choose Cobalt blue and select **Configure yours**.
2. Choose **50 cm** and **Desk clamp**. The product image, selection and total change together. Expect **Cobalt blue · 50 cm arm · Desk clamp** and **$180 USD**. Both finishes and both mounts have the same price. Only the longer arm adds $30.
3. Inspect the shade, hinge and mount using thumbnails, arrows or a horizontal swipe. Enlarge an image, zoom in and pan. Close the viewer with its close button or Escape.
4. Open **Fitting guide**. Enter `25` for thickness and `70` for clear depth in millimetres. **Check fit** should offer the clamp. Try `55` and `40` to see both reasons the clamp would fail and the base alternative. Switching units converts entered values. The base needs a circle 18 cm across.
5. Use the recommended mount. Check that the chosen finish and arm have carried over. **Add to bag** creates a local line item. Increase the quantity to two and expect **$360 USD**. Return to one, edit the arm to 35 cm and choose **Update bag**. Expect **$150 USD**. Removing the line leaves an empty bag and **$0 USD**.

## Source and commands

Run commands from this directory. Node.js 22 or newer is needed only to rebuild templates or run the checks. The supplied HTML, CSS, scripts, font and images are ready to use as delivered.

```sh
node source/build.mjs
node source/check.mjs
node source/layout-check.mjs
node source/contrast-check.mjs
```

The build regenerates the three HTML files and `site/assets/mark.svg`. Edit the page templates in `source/` and the shared catalog in [ui.mjs](source/ui.mjs). CSS and browser scripts in `site/assets/` are their editable sources. No bundler is used.

The browser checks use the supplied skill's local Chrome helpers. The interaction test starts a temporary loopback server and also opens the files directly. It checks all eight configurations, totals, the fitting calculator, keyboard and touch interaction, editing, changing quantities, combining identical items and emptying the bag. It blocks one local picture to verify that the old image stays visible until a successful retry. Snapshots go to `.work/checks/`. The test closes its browser and server.

The layout check scans all three pages at 20 screen sizes and three default font sizes. It checks the names of images and controls in Chrome’s accessibility tree at 390 and 1440 pixels. The contrast check samples the rendered photograph behind the visible overview text with both finishes and both light settings.

To repeat the supplied skill's responsive checks with a local Chromium browser, run

```sh
skill=.agents/skills/design-taste-frontend
node "$skill/scripts/look.mjs" site/index.html --kind product --full --task source/home-flow.json --name home
node "$skill/scripts/look.mjs" site/configure.html --kind product --full --task source/config-flow.json --name configure
node "$skill/scripts/look.mjs" site/fitting-guide.html --kind product --full --task source/guide-flow.json --name guide
```

To reproduce the original direction comparison, run

```sh
node .agents/skills/design-taste-frontend/scripts/style.mjs product \
  "Configurable desk lamp. Adjustable arm, two enamel finishes, two arm lengths, table base or edge clamp. Compare the fit and configure a lamp from USD 150." \
  --media model --single --from auto --start --type --story --count 3 --sheet \
  --words source/labels.json --seed 41508326
```

The optional image source is [studio.py](source/studio.py). Use Blender 4.5 LTS with Cycles. The scripts default to the standard Blender application path on macOS. Set `BLENDER` to the executable elsewhere. These commands render the full set or a single image.

```sh
THREADS=4 source/render-set.sh all
THREADS=4 source/render.sh --out site/assets/images --samples 24 lamp-cobalt-long-clamp
```

The batch script also accepts `hero`, `portrait`, `products`, `details` or `room`. Use `--save` with the single-image command and an output folder outside `site/` to keep an editable Blender scene. See [CREDITS.md](CREDITS.md) for sources and licences.

## Verification results

- All five end-to-end runs passed. They covered a hosted subfolder at 1440 × 900, 390 × 844 and 844 × 390, direct files at 360 × 740 with reduced motion, and a 320 × 568 screen with session storage blocked. There were no external requests or browser exceptions.
- The supplied task checks passed on desktop and phone. They completed 14 steps on the overview, 13 in the configurator and 12 in the fitting guide. The skill flags short pages and clusters of labels on the two task pages. Those labels belong to the options and calculator. The overview contains the full eight-section story.
- The 180 layout checks passed. The skill's contrast review used the pale page color beneath the overlaid header. Sampling the actual night photo behind the bag count gave a contrast ratio of at least 11.69 to 1 at 1440 pixels and 12.54 to 1 at 390 pixels. The lowest ratio across the 24 sampled overview states was 6.28 to 1.
- All 26 production WebP files have distinct contents and the intended frame sizes. A separate draft render of the complete batch reproduced all 26 filenames.

## Scope and limitations

- This is an English demonstration shop. No checkout, real orders, payment, submission, tracking or external requests are implemented.
- The brief set the USD pricing. The finish names, 35 and 50 cm lengths, product specifications and fit limits are demonstration data. The calculator accepts thicknesses from 15 to 50 mm inclusive and requires 60 mm of clear depth. These dimensions have not been validated for a manufactured lamp.
- The opening and room scenes show the standard arm and base in the chosen finish. The final overview summary, main configurator view and bag reflect all three options.
- JavaScript is needed for changing options, checking fit and using the bag. The site uses tab-scoped session storage. File URLs and browsers with blocked storage carry the bag in relative links. The shop collects no contact or payment information.
- Browser checks use local Chrome with emulated touch, screen sizes and motion preferences. Physical phones, Safari and Firefox were not tested.
