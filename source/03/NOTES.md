# Kino Nord Bremen

Open [site/index.html](site/index.html) directly in a modern browser. The seven prebuilt HTML files and all runtime assets live in `site/`. You can also serve that directory under any subfolder. No installation, server, database or environment variable is needed to use the site.

## Programme and assumptions

This German-language demo covers Friday 15 and Saturday 16 January 2027, local time in Bremen. I chose those dates, the Bremen-Walle setting, a 48-seat auditorium and six screenings. The films, credits, address, venue details, seating availability and eligibility examples are fictional. The brief sets the prices at €10 regular and €7 concession. The demo uses school, university and vocational enrolment as examples of concession eligibility.

| Film | Friday | Saturday |
| --- | --- | --- |
| Gegenstrom, 102 min | 17:00–18:42, German captions | 17:30–19:12 |
| Hitzefrei, 94 min | 19:15–20:49 | 15:00–16:34 |
| Null Uhr, 98 min | 21:30–23:08 | 20:00–21:38 |

Only the Friday screening of *Gegenstrom* has captions. The CC symbol is accompanied by text. The programme explains that the captions also describe music and sounds.

## Pages

| Relative URL | Purpose |
| --- | --- |
| [index.html](site/index.html) | Poster selection, two-day schedule, caption filter, admission and venue information |
| [gegenstrom.html](site/gegenstrom.html) | Film page with a still, story, credits and both ticket links |
| [hitzefrei.html](site/hitzefrei.html) | Film page for the road comedy |
| [null-uhr.html](site/null-uhr.html) | Film page for the night-time thriller |
| [kino.html](site/kino.html) | Cinema, access and prices at [kino.html#preise](site/kino.html#preise) |
| [tickets.html](site/tickets.html) | Choose a show, or use [tickets.html?vorstellung=fr-gegenstrom](site/tickets.html?vorstellung=fr-gegenstrom) to open its ticket editor |
| [auswahl.html](site/auswahl.html) | Review, edit or remove the selection. A direct visit without a selection offers a way back to the programme. |

## Try the main task

1. Start with a fresh tab at `site/index.html`. Choose **Freitag, 15. Januar** in **Programm**. On a phone the label is **Fr, 15.01.**
2. Enable **Nur mit Untertiteln**. Only *Gegenstrom* at 17:00 should remain. Saturday has a short explanation and a return to Friday when this filter is active.
3. Open **Gegenstrom** from the list. Under **Vorstellungen**, choose **Tickets** for Friday at 17:00. The gold **Tickets wählen** button on the front page offers a shortcut to the same screening.
4. Increase **Regulär** and **Ermäßigt** once each. Choose C3 and C4. Touch or click the numbered seats. On a keyboard, Tab enters the map, arrows move between free seats, and Space or Enter toggles the focused seat. X marks an unavailable seat.
5. Choose **Auswahl prüfen**. Expect *Gegenstrom*, Friday 15 January 2027, 17:00–18:42, German captions, **Reihe C, Plätze 3 und 4**, one €10 ticket, one €7 ticket and **€17 total**.
6. Use **Auswahl ändern**, deselect C4 and choose D4. Review should show C3 and D4 at the same total. The review button stays disabled until the number of selected free seats matches the number of tickets and both are positive.
7. **Meine Auswahl** reopens the active selection in the same tab. **Auswahl löschen** opens a confirmation dialog. Escape or **Abbrechen** preserves the choice. **Löschen** clears the saved selection for that screening.

## Design

The supplied local Design Taste Frontend 2.6 skill and its bundled writing guide were used. The selected first direction was **Edition**, print, **seed 3466623014**, for a place with photographic media. I compared the three local Edition, Cinema and Macro studies through their footers. Edition's stepped baseline keeps all three posters visible. I moved the schedule directly under the feature so a visitor can choose a time before reading about the venue. The phone layout moves the posters and controls above the story. Public Sans, a custom cinema wordmark, a yellow radial symbol and red velvet connect the programme, film pages and review.

The private study and browser reports stay in `.taste-skill/`. The original images are in `source/artwork/`. The supplied skill remains under `.agents/`. Only original or licensed runtime assets are in the static package. See [CREDITS.md](CREDITS.md) for provenance and licences.

## Editable source and commands

Run commands from this directory. Node 22 or newer is sufficient for the generator. The prebuilt site can be used as delivered.

```sh
node source/build.mjs
```

Edit film data, show times, blocked seats and fares in `site/assets/programm.js`. The builder reads those data and the templates in `source/build.mjs`, writes all seven HTML pages and the favicon, and copies the credits. Hand-authored German prose in the templates also refers to the sample schedule. Review that prose if you change the dates. The CSS, browser JavaScript, images and font are edited directly under `site/assets/`.

The offline browser suite uses an installed Playwright Core and Chrome. It intercepts requests in memory for a simulated nested hosting path. It also tests direct local file access. Set `PLAYWRIGHT_CORE` to the local package directory if it is not available on the Node search path. Set `CHROME_PATH` for a different Chrome installation.

```sh
PLAYWRIGHT_CORE="$HOME/.local/node/lib/node_modules/openclaw/node_modules/playwright-core" node source/check.mjs
```

To regenerate the responsive WebP variants after replacing an original PNG, use the same local Chrome and Playwright Core setup. This step is optional.

```sh
PLAYWRIGHT_CORE="$HOME/.local/node/lib/node_modules/openclaw/node_modules/playwright-core" node source/images.mjs
```

The skill’s media, layout and interaction checks use the supplied local scripts.

```sh
skill=.agents/skills/design-taste-frontend
node "$skill/scripts/look.mjs" --assets site/assets/fotos --name bilder
node "$skill/scripts/look.mjs" site/index.html --kind place --full --edges --task source/feature-test.json --name programm
node "$skill/scripts/look.mjs" 'site/tickets.html?vorstellung=fr-gegenstrom' --kind place --full --task source/seat-test.json --name platz
node "$skill/scripts/look.mjs" 'site/auswahl.html?vorstellung=fr-gegenstrom#regulaer=1&ermaessigt=1&plaetze=C3.C4' --kind place --full --name pruefen
for page in gegenstrom hitzefrei null-uhr kino tickets; do
  node "$skill/scripts/look.mjs" "site/$page.html" --kind place --full --name "$page"
done
```

To reproduce the selected direction separately from the finished site, run the following in the same workspace. The five views describe the opening study. The final asset set has nine original images exported in 24 sizes and variants.

```sh
mkdir -p .taste-skill/replay
(
  cd .taste-skill/replay
  node ../../.agents/skills/design-taste-frontend/scripts/style.mjs place "Stadtteilkino mit drei Filmen und Filmfotos im Breitbild. Kinoprogramm für zwei Tage. Vorstellung und Plätze auswählen, Eintritt und Ermäßigung prüfen." --media photo --from edition --seed 3466623014 --start --story --type --scene auto --views 5 --pool 3 --words ../labels.json
)
```

## Verification and limitations

- Chrome was tested with desktop, touch and reduced-motion settings. Layout checks span 320–1920 CSS pixels and include 20 px and 32 px default text at 320 px. These are emulated viewports. Physical phones, Safari, Firefox and assistive technologies were not independently tested.
- The browser checks cover all six show links, day and caption filters, the €17 path, single fares, invalid and duplicate seats, maximum occupancy, keyboard movement, quick poster changes, a failed image decode, editing, cancellation, history and restoring a selection. Static checks also validate local links, dates, totals, IDs and assets. Rebuilding the HTML and re-encoding the original PNGs on this machine reproduced all 42 site files byte for byte.
- The seat controls use one Tab stop and arrow navigation. The visual checker flags dense seat labels, short task pages and the section count. The home page groups eight sections into fewer horizontal bands, pairing admission with opening times and the auditorium with access information. The ticket editor and review are focused steps in the visitor journey.
- The full two-day programme and film pages remain readable without JavaScript. JavaScript powers ticket selection. Session storage is scoped to this tab and folder. The show identifier is a public URL parameter. Seat IDs and ticket quantities are stored in the URL fragment for review and editing, so the browser does not send them in page requests. Review and editing passed with session storage blocked. In that case the selection may not resume through the header after navigating away.
- This demo never reserves seats, processes payments or submits a form. No external services, tracking, remote assets or real customer data are used.

