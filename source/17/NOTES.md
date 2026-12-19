# Pilot House

Open [site/index.html](site/index.html) to start. The complete static site is in `site/`. It has no runtime package dependencies, remote assets, analytics, accounts or submission endpoint. All navigation and asset paths are relative, so the folder can sit anywhere under a static host.

## Pages

| Page | What to try |
| --- | --- |
| [Home](site/index.html) | Switch between projects using the arrows, keyboard or a horizontal swipe. Open the photo or its title. Use About to see how the designer works and add a service to a brief. |
| [Eastbank Station](site/eastbank-station.html) | Follow the step-free route to Platform 4. Compare the old and new signs at the ticket hall, lift and platform. |
| [North Quay Museum](site/north-quay-museum.html) | Choose Painting, Sculpture or Prints on the visitor map. The highlighted room, route and written directions change together. |
| [Prepare a brief](site/brief.html) | Describe a place, route and scope. Review the result, edit it, copy the text, download a UTF-8 text file or print a copy. |

## Walkthrough

1. On the home page, open Eastbank Station. On a phone, the menu beside **Prepare a brief** also lists both projects.
2. Choose **Before** at the ticket hall, then **After**. The ambiguous two-way sign becomes a right turn for Platforms 3–4. Choose **Go to the lift** and compare the projecting lift symbol with the small plaque. Continue to Platform 4 to see the number facing the arriving passenger. The selected version stays in place as you move along the route.
3. Follow **Prepare a brief** from the case study. Eastbank Station should already appear as a reference. Enter a project name and choose **Continue to route**. Add a start and destination, or select **I need help choosing a route**.
4. In **Scope**, choose services, change the project references, and add timing and budget if known. Select **Review brief**. The preview should match the choices, with blank optional fields omitted. Return to a step to edit it. On a phone, the copy, download and print controls are below the preview.
5. **Copy brief** and **Download .txt** use the same plain text. **Print** shows the brief without the editor or site navigation. Nothing is sent to the designer. **Clear brief** requires confirmation and leaves any downloaded copies alone.

For a quick demonstration, choose **Use a sample brief** on a blank first step, then **Review**. The Hill Street Library example stays labelled as a sample. To try a second starting point, open the museum case study and use its brief link. The museum is added to the references without discarding the rest of the draft.

## Direction and seed

I used the supplied local `design-taste-frontend` skill 2.6 and its bundled `references/writing.md`. The selected portfolio direction was **script**, seed **1579871510**, the first workable option on the three-direction sheet. The opening pairs a short sentence with the project’s pictograms. The wide station view has a separate portrait composition on phones. Instrument Sans carries the signs and copy, with Anybody used for the route number. The home page uses the `drift` chapter and the case studies use the `expand` detail treatment. Reduced motion keeps the result visible without the transition.

The opening, visitor question, station, museum, folded guide, designer, services and invitation form the eight home sections. The detail pages and brief are deliberately shorter. The supplied checker flags this for editorial review. The case studies use fictional locations and generated concept imagery. [CREDITS.md](CREDITS.md) records the sources, licences and design references.

## Edit and run

Use the project root for these commands. No build is required to open the delivered files. To serve them on loopback, optionally run the following and open `http://127.0.0.1:8080/`.

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory site
```

Edit the common page layout in `source/shell.html`, page content in `source/pages/` and the symbols in `source/icons.svg`. The following command assembles the four HTML files and favicon. It leaves the hand-edited CSS, JavaScript, fonts and images in `site/` in place.

```sh
node source/build.mjs
```

The original PNGs are in `source/art/`. If you replace them, `node source/encode.mjs` re-exports the local WebP files using Chrome and the supplied browser helper. Keep the same file names and dimensions or adjust the corresponding image markup.

To reproduce the selected design starting point separately from the site, use the local generator with the saved labels. It writes reference files under `.taste-skill/`. The finished layout and interactions are in the editable source.

```sh
skill=.agents/skills/design-taste-frontend
node "$skill/scripts/style.mjs" portfolio \
  "Wayfinding designer, station signage and museum projects, architectural signage in context, directional arrows, visitor route before and after, prepare a brief" \
  --media work --pool 4 --story --scene auto --views 9 --from script \
  --seed 1579871510 --start --type --words source/words.json
```

## Verification

The checks use Node.js 22 or newer. The browser checks use a locally installed Chromium browser and the supplied skill’s browser helpers. No package installation is needed.

```sh
node source/checks/files.mjs
node source/checks/browser.mjs
node source/checks/fallback.mjs
skill=.agents/skills/design-taste-frontend
node "$skill/scripts/look.mjs" --assets site/assets/images --name media
node "$skill/scripts/look.mjs" site/index.html --kind portfolio --full --edges --task source/checks/gallery.json --name home-final
node "$skill/scripts/look.mjs" site/eastbank-station.html --kind portfolio --full --edges --task source/checks/route.json --name station-final
node "$skill/scripts/look.mjs" site/north-quay-museum.html --kind portfolio --full --edges --task source/checks/guide.json --name museum-final
node "$skill/scripts/look.mjs" site/brief.html --kind portfolio --full --edges --task source/checks/brief.json --task source/checks/reset.json --name brief-final
```

The file check verifies paths, fragment targets, field labels, image references and unused files. The browser check uses direct files and a temporary loopback host under `/design/pilot-house/`. It exercises navigation, keyboard and touch controls, validation, references, draft recovery, copy fallback, clear confirmation and text output. Clipboard and print calls are intercepted. The test reads the download data in memory and renders a PDF through Chrome. It makes no real submissions or downloads. Set `SHOTS=1` on the browser command to retain screenshots and the example PDF under `.taste-skill/check/`.

The delivered build passed the path check (270 references across 47 files), the browser check (373 assertions) and the no-script check at 320 and 1440 pixels. This included returning to an edited brief using Back and Forward, long route names, image load failures and blocked session storage. The responsive review covers 320, 390, 768, 1024 and 1440 CSS pixels, including reduced motion and enlarged text. The home gallery, all six station views, the museum map and both brief tasks passed the supplied desktop and phone checks.

## Limits

- The editor, gallery changes and interactive maps need JavaScript. The project pages, six station views, static museum directions and a brief outline remain available without it.
- The editor uses session storage in the current tab. A browser that blocks storage can keep the draft in memory only while the page is open. Save a copy before leaving. When automatic clipboard access is unavailable, the editor selects the text for manual copying.
- Testing used desktop Chrome and simulated phone and tablet sizes. Physical devices, other browser engines and individual printer settings were not verified. The sign designs and map are demonstrations for a fictional portfolio.
