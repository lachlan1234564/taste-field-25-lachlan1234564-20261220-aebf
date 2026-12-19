# Seitensprung

Open [site/index.html](site/index.html). The three finished German pages are static and work from disk. The entire `site/` folder can also sit below a path prefix. All runtime links and assets are relative. There is no install or build step to view it.

## Pages

| Page | Purpose |
| --- | --- |
| [Startseite](site/index.html) | Browse the shop photos, compare both prices, see two finished cuts, open barber profiles, preview dates, and find the example address and hours. |
| [Barbiere](site/team.html) | Read the profiles of Toni and Malik, see their work and choose either barber or the first available slot. Direct profile links use `#toni` and `#malik`. |
| [Termin](site/termin.html) | Choose the service, barber, day and time. Review, edit or finish a local example appointment. |

## Direction

The supplied local Design Taste Frontend 2.6 and its bundled writing guide were used. The first viable direction was **Proofs** from the index family, seed **4188172465**. The generator inputs used `place`, `--media photo`, `--from auto`, `--start`, `--type`, `--story`, `--scene auto`, `--views 8`, `--pool 3`, `--count 3`, `--words .taste-skill/labels.json` and `--sheet`. Other candidates were Threshold and Showcase.

The active photograph rises above two neighboring prints. On narrow screens the neighbors become swipe previews. Figtree, the bespoke script wordmark and red scissors connect the shop window, the price list and the booking page. The heading and both prices stay outside the photographs. The navigation sits above the gallery to keep the appointment link easy to find.

The eight home sections cover the opening offer, comparison, haircut example, beard example, barbers, first visit, date preview and shop visit. The Field sequence became two side-by-side examples on a dark surface, stacked on phones. The barber portraits use the local Panes effect. Reduced motion keeps the final compositions.

Following the service-to-appointment path on the [reference sites](CREDITS.md) led to direct links from each price to a preselected service. A profile link changes the barber while retaining the selected service. The summary uses that service's photograph.

## Main task and expected results

1. Open **Preise**. Compare **Haarschnitt** at 34 € for 30 minutes with **Haarschnitt + Bart** at 48 € for 45 minutes. The extra 14 € covers beard trimming and shaping the cheek and neck lines.
2. Choose **Termin wählen** in the 48 € row. The booking page should open with that service already checked. Choose Malik and a time.
3. Change the day. Then use the next five days control and choose another date. **Haarschnitt + Bart**, **48 €**, **45 Min.** and **Malik** remain selected. The old time clears and the new day shows its own slots. On a phone the summary is below the times.
4. Select a time and choose **Auswahl prüfen**. Check the date, start and end time, barber, service, price and address. **Auswahl ändern** or Escape returns to the selected slot.
5. Choose **Demo abschließen**. The final screen says that no reservation was made. **Neu planen** resets the picker. Browser back, forward and reload also work.
6. Repeat with the 34 € cut and Toni. The price should remain 34 € and the duration 30 minutes. On the home page the shorter date preview also carries the chosen service and day to the appointment page.

## Editing and checks

The editable HTML templates are in [src](src/). The styles, JavaScript and assets in [site/assets](site/assets/) are direct, editable source files. [data.js](site/assets/js/data.js) supplies the service details, barber profiles and sample availability. Regenerate HTML after changing templates or catalogue copy.

From the project root with Node 22 or newer, run the following commands.

```sh
node src/build.mjs
node --test checks/site.mjs
```

The standard-library tests check output against source, subfolder links, fragments, local media, the two prices and 450 open days of demonstration slots. The site itself uses the next 30 open dates.

The supplied skill's local Chrome checks can be repeated with these commands. Their output goes into `.taste-skill/`, outside the export.

```sh
skill=.agents/skills/design-taste-frontend
node "$skill/scripts/look.mjs" --assets site/assets/images
node "$skill/scripts/look.mjs" site/index.html --kind place --name startseite --full --edges
node "$skill/scripts/look.mjs" site/team.html --kind place --name barbiere --full
node "$skill/scripts/look.mjs" site/termin.html --kind place --name terminwahl --full
node "$skill/scripts/look.mjs" site/termin.html --kind place --name ablauf --task checks/termin.json --full
```

For the additional browser test, run `node checks/browser.cjs` with Chrome and an existing `playwright-core` installation. If it is outside Node's normal resolution path, set `PLAYWRIGHT_CORE` to the installed module directory. This optional check intercepts an example subfolder host entirely in memory. It also opens the exported files directly.

- The 21-step appointment test passed at 1440 and 390 pixels.
- End-to-end checks passed at 1440, 1024, 390 and 320 pixels, including both services, phone swipes, keyboard controls, date changes, history navigation, profile links, reload, invalid inputs, and no external requests.
- The layout sweep checked all pages at 66 widths between 280 and 2100 pixels. The 36 larger-text checks used 20, 24 and 32 pixel default type at four widths on all three pages. The site keeps its cream and dark wood palette in both system color preferences.
- The local design checker can flag compact title spacing, short inner pages and numerous small appointment labels. These were reviewed visually. The calendars and price options keep distinct labels for accessibility.

## Demo boundaries

Toni, Malik, the address, hours, 30- and 45-minute durations, images and availability are examples. Dates start after today in Cologne time. The sample shop closes Sundays, Mondays, 24–26 and 31 December, and 1 January. Opening hours and dates are illustrative.

The interactive picker requires JavaScript. Selection is stored only in the local page URL and this tab's session storage where available. There are no customer details, network submissions, payments, real reservations or analytics. Testing used Chrome and touch emulation, without a physical iOS or Android device. Sources and licence notices are in [CREDITS.md](CREDITS.md).
