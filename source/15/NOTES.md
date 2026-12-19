# Suelo · Handoff

[Open the home page](site/index.html) · [Menu](site/carta.html) · [Pickup](site/recogida.html) · [Prepared breakfast receipt](PEDIDO.pdf) · [Credits and licences](CREDITS.md)

## Run and edit

Open `site/index.html` in a current browser. On macOS, run `open site/index.html` from the project directory. The three HTML pages, CSS, classic scripts, fonts and images in `site/` are the editable, ready-to-use source. There is no build, framework, router, account or installation step. The whole folder can sit under a nested base path. Links are relative and include the HTML filenames.

To change the demonstration products, edit [catalogo.js](site/js/catalogo.js). Prices are integer cents. Update the matching script-free menu in [carta.html](site/carta.html) and any affected static examples. [suelo.js](site/js/suelo.js) defines the 21 quarter-hour choices from 08:00 through 13:00, validates the basket and manages local state. The [pickup stylesheet](site/css/recogida.css) includes the A5 print layout for a saved order.

## Prepared order for two

I chose the classic breakfast and 10:00 local time in Valencia. [PEDIDO.pdf](PEDIDO.pdf) was printed from the saved state in an isolated local browser. A new visitor starts with an empty basket. [Open this example draft](site/recogida.html?desayuno=clasico&hora=10%3A00) to start with the two breakfasts in an empty session. The example leaves an existing basket intact.

| Product | Units | Each | Line total | Recipe allergens |
| --- | ---: | ---: | ---: | --- |
| Croissant de mantequilla | 2 | 2,40 € | 4,80 € | Gluten (trigo), leche y huevo |
| Café con leche | 2 | 2,20 € | 4,40 € | Leche |
| **Total including IVA** | **4** | | **9,20 €** | |

### Repeat the task on a phone or desktop

1. On **Inicio**, select **Pedir para recoger**. The header also has **Mi pedido**. With a previous order, use **Empezar otro pedido** or **Vaciar pedido** and confirm to start fresh.
2. Under **Desayuno para dos**, keep the two croissants and two cafés con leche. The price and recipe allergens are visible before adding.
3. Select **Añadir para dos · 9,20 €**. Check both quantities and the total. Pick **10:00** under **Hora de recogida**.
4. Select **Guardar pedido de prueba**. Expect **Pedido guardado**, four products, **9,20 €**, **10:00**, the fictional Ruzafa pickup address and a notice that nothing was sent or charged.
5. Refresh to check retention. **Editar pedido** returns to the editable quantities and time. **Empezar otro pedido** opens a confirmation that can be cancelled with Escape.

The [home page](site/index.html) also offers three breakfast choices via the photos, previous and next controls and the **Desayuno para dos** selector. The opening captions price one breakfast. The selector prices two. The page continues through the bakery, loaf, coffee counter, coca de llanda, pickup planner and visit details.

The [menu](site/carta.html) contains 11 priced items across **Bollería**, **Bebidas** and **Pan**. Select **Alérgenos** to hide recipes with chosen ingredients. To assemble the example individually, add two croissants and two coffees with milk. Select **Elegir recogida** on desktop or **Ver mi pedido (4)** on a phone. The [pickup page](site/recogida.html) supports edits, local saving and a printable summary.

## Design direction

Used the supplied local `design-taste-frontend` skill, its `references/writing.md` guide and its bundled print direction. The candidate sheet compared Edition, Cinema and Light. The selected direction is **Edition**, seed **2018711745**. The fourth visual choice became a croissant and café con leche. The photographs share morning light, wood and checked cloth. The large red identity, cut paper edges and small illustrated pair carry through to the menu and receipt. The second breakfast sits beside the first on desktop. A phone keeps one photo in view with controls and swipe support.

The original comparison used `--from auto --count 3 --sheet`. This replay command reproduced the selected starter and sequence. It writes only design working files outside `site/`.

```sh
skill=.agents/skills/design-taste-frontend
node "$skill/scripts/style.mjs" place \
  "neighbourhood bakery and coffee bar in Valencia with sunlit breakfast photography sourdough bread butter croissants freshly brewed coffee and pickup orders for two from eight to one" \
  --media photo --from edition --seed 2018711745 --start --type --story \
  --views 8 --pool 4 --scene auto --words .taste-skill/labels.json
```

## Checks

Run from the project directory. Node 24.16.0 was used. The consistency check needs only Node. The supplied visual and interaction checks need Node 22+ and a compatible local Chromium browser.

```sh
node checks/verify.mjs
skill=.agents/skills/design-taste-frontend
node "$skill/scripts/look.mjs" site/index.html --kind place --name prueba-inicio --task checks/inicio.json --full
node "$skill/scripts/look.mjs" site/carta.html --kind place --name prueba-carta --task checks/carta.json --full
node "$skill/scripts/look.mjs" site/recogida.html --kind place --name prueba-recogida --task checks/recogida.json --full
node "$skill/scripts/look.mjs" --assets site/assets/img --name fotos
```

For the optional browser suite, the two test-only package versions are pinned in [checks/package.json](checks/package.json). With those dependencies installed under `checks/` and Chrome available, use `node checks/browser.mjs chrome`. The full run also uses Playwright’s WebKit and Firefox binaries. The following commands include optional tool installation. No test dependencies or browser binaries are distributed with the site.

```sh
npm install --prefix checks --ignore-scripts
node checks/node_modules/playwright-core/cli.js install webkit firefox
node checks/browser.mjs chrome webkit firefox
```

Add `--receipt` to a Chrome run to regenerate `PEDIDO.pdf` from the tested order. The checks intercept nested-path requests from local files, use isolated browser contexts and require no running web server.

### Results

- The offline verifier found 56 site files, 140 valid local references, 11 products, and three correctly priced breakfast pairs. All 25 WebP files decoded. The supplied contact sheet samples at most 24.
- The skill checked 1440, 1024, 768, 390 and 320 px. At both 1440 and 390 px, all 14 home, 12 menu and 16 pickup steps passed. Screenshots and reports are in `.taste-skill/look/`.
- The manual review retained Fraunces for identity headings and Familjen Grotesk for text and controls. The home page has eight sections. The shorter menu and pickup pages group prices and allergens by item. These choices account for the skill’s serif, depth and short-copy review prompts.
- All 24 ordering scenarios passed across Chrome, WebKit and Firefox, covering direct files, a nested site path, touch, storage restrictions, the complete time list, edits, saving, reloading, filters and reset. The automated axe-core checks reported zero violations in 14 Chrome page states across desktop and phone.
- Additional checks covered widths from 280 to 2240 px, larger default text, keyboard focus, swipe, reduced motion, light and dark browser preferences, rapid gallery reversals, photo failure and retry, corrupted stored values, and navigation history. The site keeps its light paper palette in either colour preference.

## Limits of the demonstration

- Suelo, its address, hours, product data and allergen information are fictional. The recipe filter cannot rule out traces. These data cannot establish whether real food is safe to eat.
- The shop hours are 08:00–15:00. Only the 08:00–13:00 pickup window is selectable. This demo has no dates, stock levels, live availability or actual reservation. No personal data, payment, form submission, tracking or external service is involved.
- JavaScript enables ordering. Without it the full menu, prices, allergens, opening hours and navigation remain available.
- One order is kept locally for this site path. With storage blocked, **Ver resumen de prueba** displays a temporary summary. Direct files and storage-restricted sessions carry product codes, quantities, choice, time and demo status in local links. With storage blocked, Back can restore an earlier URL snapshot. Browser tests simulate devices and do not constitute a full accessibility or physical-device audit.
