# Silt · Exhibition notes

Open [site/index.html](site/index.html). The seven HTML files, scripts, styles, type, artwork and licence notices in [site/](site/) are ready to use. All links are relative. The site also works under a path prefix such as `/museum/river/silt/`. There are no accounts, forms, analytics, network APIs or third-party resources to configure.

## Direction

I used the supplied local design skill and its [writing guide](.agents/skills/design-taste-frontend/references/writing.md). I selected **Mosaic**, from the **Index** direction, with layout seed **745861501**. The grain-size illustration uses the same seed for its marks. The six [original image plates](source/plates/) are independent of the layout seed.

The first two crops share a curve at very different scales. An ink cutaway connects the upper channel to the lower bank. On phones the two studies step in from opposite sides of the title. Public Sans, a warm paper ground and a single fine ruler keep the colours of the water and the deposits prominent.

The opening leads into three studies, a grain-size key, a specimen shelf, a paired comparison, a notebook excerpt and a short account of the exhibition. The desktop studies overlap as they scroll. The shelf reveals a new dish on hover, keyboard focus or a horizontal swipe. Choosing a dish opens its record. A narrow strip of the first study closes the page.

## Pages

| Page | What to try |
| --- | --- |
| [Exhibition](site/index.html) | Open an image with the plus sign or use **Explore studies**. The home page also offers **Resume** after a visit to a detail page. |
| [Braided channels](site/channel.html) | Study a river reach 1 km across. |
| [The cut bank](site/bank.html) | Follow layers across 30 cm of riverbank. |
| [Individual grains](site/grains.html) | Examine a 5 mm field of sand grains. |
| [Specimens](site/specimen.html?sample=quartz) | Choose among six dishes. Each choice has its own URL, description, median grain size, location, colour, texture and code. |
| [Compare samples](site/compare.html?left=quartz&right=silt) | Choose two different samples, swap their positions, inspect the calculated size ratio and follow either dish to its record. |
| [Field notebook](site/notebook.html) | Jump between [08:15](site/notebook.html#channel), [12:40](site/notebook.html#bank) and [17:20](site/notebook.html#grains). Each entry connects to its study, two specimens and their comparison. |

## Try the main task

1. Start at the exhibition. Choose **Explore studies**, then **View study** for *Braided channels*. Tap or click the white marker on the pale gravel bar. **A gravel bar** opens and the view changes to **2×**.
2. Drag to pan the magnified image. Expand the view and close it again. The magnification and observation stay in place. With the image focused, use `+`, `-`, the arrow keys and `0` for zoom, pan and reset. Escape closes the expanded view.
3. Open **Pale silt** under **Related specimens**. Choose the **Quartz** thumbnail. The record now shows **Quartz sand** and **0.72 mm**. The arrow keys also move between the six thumbnails.
4. Choose **Compare this sample**. Keep Quartz sand on the left and choose Pale silt on the right. The two median diameters should read **0.72 mm** and **0.024 mm**. The quartz grain is **30 times** as wide. Swapping the dishes reverses the columns and URL parameters and preserves the ratio.
5. Reload. The same pair and order should remain. **Back to Quartz sand** restores that specimen, then **Back to Braided channels** restores the observation, pan, zoom and reading position. The return link at the top of a page follows the path taken into it.
6. Use the Silt mark to go home. **Resume Braided channels** opens the saved view. Try the same route from the notebook’s **Exposed bank** entry. The comparison opens with Rust sand and Black sand. Returning to the notebook restores the reading position.
7. On a narrow phone use **Menu** for the main links. At the smallest width it is the two-line button. Tap the names above the dishes to open the native sample pickers. The sample already in the opposite column is unavailable. The middle button swaps the pair.

## Build and edit

Use Node.js 22 or newer. Run the following in the project root. The included pages already exist, so these commands are only needed for edits or verification.

```sh
node source/build.mjs
node source/check.mjs
```

The first command regenerates seven HTML files and the grain key. The second checks links, fragments, sample IDs, local assets, image attributes, script syntax, template conventions and licence files. Neither command installs packages. Edit the [templates](source/), [collection data](site/assets/collection.js) or the styles and scripts in [site/assets/](site/assets/). Rebuild after changing a template or record. All runtime assets stay in place.

To reproduce the initial layout guide separately, the following command writes the starting files under `.taste-skill/`. It leaves the exhibition in `site/` intact.

```sh
node .agents/skills/design-taste-frontend/scripts/style.mjs site \
  "Digital exhibition of river sediments, three original visual studies from an aerial view of a braided river through a cross section of its banks to grains under a microscope, explore the artwork at each scale, compare specimens and read the field notebook" \
  --media work --from mosaic --start --type --story --scene auto \
  --views 9 --pool 3 --seed 745861501 --words .taste-skill/words.json
```

For a local HTTP origin with a path prefix, run the following from the project root and open [the local exhibition](http://127.0.0.1:8000/site/). Stop with Ctrl+C.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

## Checks

The supplied local inspection tool was run over the image set and all seven pages. To repeat the main visual and interaction checks with Chrome installed, use the following commands.

```sh
LOOK=.agents/skills/design-taste-frontend/scripts/look.mjs
node "$LOOK" --assets site/assets/images --name art
node "$LOOK" site/index.html --kind site --full --name proof-index
node "$LOOK" site/channel.html --kind site --full --name proof-channel --task checks/tasks/inspect-study.json
node "$LOOK" site/specimen.html --kind site --full --name proof-specimen --task checks/tasks/pick.json
node "$LOOK" site/compare.html --kind site --full --name proof-compare --task checks/tasks/modify-compare.json
for page in bank grains notebook; do
  node "$LOOK" "site/$page.html" --kind site --full --name "proof-$page"
done
```

Optional browser tests are in [checks/](checks/). Only the tests need development packages. The Chrome checks use an installed copy of Google Chrome. The last three commands add two Playwright browser engines and run the same route in them.

```sh
npm ci --prefix checks --ignore-scripts --no-audit --no-fund
node checks/flows.mjs chromium
FILES=1 node checks/flows.mjs chromium
MOTION=1 node checks/flows.mjs chromium
node checks/touch.mjs
node checks/pairs.mjs
node checks/layout.mjs
node checks/a11y.mjs
node checks/node_modules/playwright-core/cli.js install webkit firefox
node checks/flows.mjs webkit
node checks/flows.mjs firefox
```

The flow test reads files from disk through a simulated nested host, rejects unexpected requests and checks navigation, zoom, observation text, keyboard focus, sample changes, swapping, reloads, back/forward history, notebook anchors, saved positions and reopening from another tab. Set `MOTION=1` for normal motion. Reduced motion is the default for this test.

- The main route passed at 1440, 390 and 320 CSS pixels in Chrome, WebKit and Firefox, with both motion settings. Direct file navigation was also checked in Chrome. A saved zoom now appears immediately on return. Twelve repeated WebKit phone visits recovered the same scroll position after this change.
- All 30 ordered pairs passed at 320 and 1440 pixels. The tests check the selected dishes, names, codes, grain sizes, calculated ratios, source links, URLs and duplicate prevention.
- Touch emulation covered horizontal swipes in both directions, zoomed panning, rotation, observation placement and closing the expanded study. The layout sweep covered 245 combinations, including enlarged text, dark system preference and narrow landscape windows.
- The supplied tool’s three scripted tasks passed on desktop and phone. Its design suggestions about page depth, compact labels and heading spacing were reviewed visually. The home page has nine sections. Individual artworks and tools stay focused on one task.
- Seventeen automated axe checks covered all pages at desktop and phone widths, the open phone menu and the expanded viewer. They reported no violations. Image-backed contrast required visual review.

## Limits

The three scales, drawings, measurements, sample records and field day are illustrative. The scale bars follow the artwork’s assigned width and zoom. The dish images show texture at different magnifications. Use the stated diameters to compare size. See [CREDITS.md](CREDITS.md) for sources and licences.

Interactive controls require JavaScript and a current browser. A browser with storage enabled remembers the last detail view, sample and ordered pair on this origin and path. The current tab also keeps a short return path. Clearing site data, private sessions and restrictions on local files can limit recovery. With storage blocked, the specimen and comparison URLs still retain their selections on reload. No data is sent anywhere or synced between devices. Phone checks used browser emulation. Automated tests and visual review do not constitute a full assistive-technology audit.
