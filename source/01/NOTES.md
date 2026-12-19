# Haus Ufer

Open `site/index.html` directly or serve the complete `site/` folder below any static URL. All styles, scripts, photos and fonts are local. The delivered pages need no build, package install or account.

## Direction

The first draw used the supplied local design-taste-frontend skill, its writing guide and seed **73829**. The selected photographic direction was **Salon**, with Figtree, a slim side index, a high portrait and a lower, uncropped courtyard photograph. On phones, the small portrait sits beside the name and the landscape follows at full width.

I compared the supplied Courtyard, Horizon and Diptych story patterns locally. The final design keeps Salon. The room photograph, access information and rate comparison share a single dark surface. On phones the detail link follows the rate choices. The kitchen and the walk to the ferry share a continuous lighter section. The date controls and stay summary sit together at the end. The selected room and dates carry through the separate room and enquiry pages.

## Pages

| Relative URL | Purpose |
| --- | --- |
| `index.html` | Home, six-photo gallery, room comparison, breakfast, walk to the ferry and stay calculator |
| `index.html#zimmer` | Compare rooms, choose one and open its detail |
| `index.html#lage` | Six-minute walk to the ferry |
| `index.html#aufenthalt` | Choose or change the room and travel dates |
| `garten.html` | Step-free double room, €118 for two per night |
| `see.html` | Double room, €146 for two per night |
| `dach.html` | Single room, €92 for one per night |
| `anfrage.html` | Review dates and total, add optional details, prepare, edit and copy an enquiry |
| `bildnachweise.html` | Photo attribution, original file references and licences |

## Try the stay

1. Choose **Zimmer wählen**, select **Garten** and open **Zimmer Garten ansehen**. The page shows two guests, step-free access, breakfast and €118 per night.
2. Enter any future arrival and a departure three days later. Alternatively, use the calendar icon, select two days and choose **Daten übernehmen**. The expected total is **3 Nächte × 118 € = 354 €**.
3. Choose **Zur Anfrage**. The dates and room should be unchanged. With the same dates, See costs €438 for two and Dach costs €276 for one. Breakfast is included in every total.
4. Optionally enter a name, an email address or a question. Choose **Anfrage vorbereiten**. The German draft asks about availability and price and names the room, party, dates, length and total. **Angaben ändern** returns to the entries. **Text kopieren** copies the draft locally.
5. Try an empty, past, same-day or reversed stay. An incomplete or invalid stay cannot produce a draft. Correcting the dates recalculates the total.
6. To compare again, use **Alle Zimmer**. After dates are chosen, the comparison shows all three totals with the corresponding nightly rates.

Use the arrow keys to navigate photos or calendar days. In the calendar, Page Up and Page Down change months. Enter selects a day. Escape cancels a pending calendar change or closes a photo and returns focus to the opener.

## Commands

Run from the project directory. The first command was run exactly as supplied.

```sh
node .agents/skills/design-taste-frontend/scripts/style.mjs place "hotel by a lake with three rooms and direct booking enquiries" --from auto --start --type --story --media photo --scene auto --views 6 --seed 73829
node .agents/skills/design-taste-frontend/scripts/look.mjs --assets inputs
node source/build.mjs
node source/check.mjs
node .agents/skills/design-taste-frontend/scripts/look.mjs site/index.html --kind place --full --edges --name home
for page in garten see dach anfrage bildnachweise
do
  node .agents/skills/design-taste-frontend/scripts/look.mjs "site/$page.html" --kind place --full --name "$page"
done
```

Node 24 was used. The HTML templates and room data are editable in `source/build.mjs` and `source/content.mjs`. The CSS, JavaScript and SVGs in `site/assets/` are their own unminified source. Rebuilding only rewrites the six HTML pages. All asset variants are already present. They can be regenerated on macOS with the following commands.

```sh
for photo in inputs/*.jpg
do
  name=$(basename "$photo" .jpg)
  cp "$photo" "site/assets/img/$name.jpg"
  for size in 480 960 1440
  do
    sips --resampleWidth "$size" -s format jpeg -s formatOptions 88 "$photo" --out "site/assets/img/$name-$size.jpg"
  done
done
```

## Verification

`source/check.mjs` uses the supplied local Chrome helper. It checks relative files, anchors and images. It serves a temporary copy on loopback under a nested folder with a space in its name, exercises mouse and touch layouts, and repeats the journey from a local file. It checks all three prices and occupancies, keyboard entry of full dates, calendar selection, date validation, a leap day, both European clock changes, focus return, gallery wraparound, editing and copying. Back and Forward are tested after extending a stay. A test clipboard receives the draft, leaving the system clipboard unchanged. The check reports unexpected network requests, non-GET requests and browser exceptions. The server is closed and the temporary site copy removed afterwards.

Additional checks covered fast room changes, keyboard-only calendar selection, touch swipes, malformed incoming dates, blocked session storage and refused clipboard access. A manually typed Garten stay from 28 February to 2 March 2028 came to €354 for three nights.

The visual checks covered 1440, 1024, 768, 390 and 320 CSS pixels, with additional checks around breakpoints, reduced motion and enlarged text. The review tool also flags short pages and groups of short labels for manual review. The site keeps the price table, related form fields and summaries together. Room details and the enquiry have their own URLs.

## Limits of the demonstration

- No room inventory, booking, payment, message delivery, real address, tracking or third-party requests. A draft asks the guesthouse to confirm the price and availability.
- Rates use exactly the supplied occupancies. There is no additional occupancy pricing, tax calculation or cancellation policy. Nights are calendar days, with today determined in Vienna.
- Room and dates are held in relative URL parameters and tab-local session storage when available. Explicit links can set a new stay. Back and Forward use the latest dates held in that tab. Each room page always displays its own room. Optional contact details and the draft stay in the enquiry document. Reloading or leaving that page can discard them.
- JavaScript is needed for selection, totals, the calendar, gallery and draft. The browser controls the native date-entry format. Some browsers restrict clipboard access on local files. If automatic copying is refused, the text is selected for manual copying.
- Browser checks used headless Chrome with desktop and emulated touch viewports. Physical iOS and Android devices were not tested.
- The supplied photos show Gästehaus Oberjäger in Lackenbach. They illustrate the fictional Haus Ufer. Dach uses a labelled exterior because there is no third room interior. No lake view is claimed. See `CREDITS.md` for all sources and licences.

