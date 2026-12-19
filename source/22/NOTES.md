# Haus Ufer

Open [site/index.html](site/index.html) directly or serve the complete `site/` folder at any path. Everything needed at runtime is in that folder. There is no installation, framework, account, network API or build requirement for viewing the site.

## Direction

The requested draw selected **Salon**, the photographic guide, with **seed 73829**. I used the local German writing guidance and the supplied Figtree variable font. The small bedroom detail sits high above the headline. The whole courtyard photo sits lower across the page. The mobile version pairs the title with the smaller photo, then shows the full courtyard below. A drawing of a ferry and a house above ripples ties the setting to the identity.

I compared the local Salon, Manifest and Showcase proofs and their page sequences, keeping the first draw. The room comparison comes immediately after the opening. I moved the cost for the selected dates beside the next action. The final composition covers the house, room comparison, step-free access, a two-night price example, breakfast, the walk to the ferry, travel dates and the stay summary. Breakfast and the ferry share a spread at desktop widths. The local visual review groups the two sections at the same scroll position.

The photo reveal uses the supplied Panes treatment. The breakfast and ferry views change scale with native scrolling, and window light falls behind the date controls. Reduced motion shows stable images. No public sites or outside assets were needed.

## Pages

| File | Purpose |
| --- | --- |
| [index.html](site/index.html) | German home page with gallery, room comparison, breakfast, location, date choice and running quote |
| [zimmer-garten.html](site/zimmer-garten.html) | Garten, step-free, 118 € for two per night |
| [zimmer-see.html](site/zimmer-see.html) | See, 146 € for two per night |
| [zimmer-dach.html](site/zimmer-dach.html) | Dach, 92 € for one per night |
| [anfrage.html](site/anfrage.html) | Change room and dates, check the total and prepare an editable message |
| [bildnachweise.html](site/bildnachweise.html) | Photo provenance and licences, with no outbound navigation |

[The credits](CREDITS.md) are also copied into the site. The six images show Gästehaus Oberjäger in Lackenbach and illustrate the fictional property. Two bedroom interiors were supplied, so Dach uses the roof and garden exterior. No view from a particular room is promised.

## Try a stay

1. Open the home page and choose **Zimmer ansehen**. Pick Garten, See or Dach. The photograph, details link and date link follow the choice. **Alle Bilder** opens all six uncropped photos. Use the arrows, swipe, or press Escape to return.
2. Open **Garten ansehen**, then choose **Anreise**. Pick a future date and a departure three calendar days later. Press **Übernehmen**. The detailed rate becomes **3 Nächte × 118 €** with a **354 €** total for two. Breakfast is included.
3. Follow **Zimmer anfragen**. The enquiry page carries the chosen room and dates. Change to See for **438 €** or select one guest for Dach at **276 €**. Going back to two guests restores the last room for two. The home-page date calculator also leads here.
4. Optionally add a name, email and question. Press **Entwurf erstellen** to read and edit the German text. **Text kopieren** copies it locally. If clipboard access is denied, the text is selected for manual copying. **Angaben ändern** reopens the choices. If an updated price replaces a manually edited draft, its previous wording remains available on the same page.
5. Try an empty, past or reversed stay. The site asks for a correction before producing the draft. Closing the calendar without applying changes keeps the last confirmed dates.

## Rebuild and check

Run commands from the project root. Node 24.16.0 and local Chrome were used. The supplied skill requires Node 22 or newer. No package download is needed.

The starting draw was run exactly as supplied.

```sh
node .agents/skills/design-taste-frontend/scripts/style.mjs place "hotel by a lake with three rooms and direct booking enquiries" --from auto --start --type --story --media photo --scene auto --views 6 --seed 73829
node .agents/skills/design-taste-frontend/scripts/look.mjs --assets inputs
```

The editable HTML templates and room data are in `src/`. CSS, JavaScript, the two illustrations and the local type are editable in `site/assets/`. The optional first command refreshes the full JPEGs and reduced WebP sources from the supplied photos. The second regenerates all six HTML files and the site copy of the credits in place.

```sh
node src/photos.mjs
node src/build.mjs
```

The browser checks use disposable local Chrome profiles. The subfolder tests serve only the finished directory under `/reisen/haus-ufer/` on a temporary loopback port and close it afterwards.

```sh
node .agents/skills/design-taste-frontend/scripts/look.mjs site/index.html --kind place --full --edges --name responsive
node .agents/skills/design-taste-frontend/scripts/look.mjs site/zimmer-garten.html --kind place --full --name garten
node .agents/skills/design-taste-frontend/scripts/look.mjs site/anfrage.html --kind place --full --name anfrage
node checks/site.mjs
node checks/flow.mjs
node checks/edge-cases.mjs
node checks/recovery.mjs
node checks/reflow.mjs
```

- The static and runtime checks cover relative links, anchors, image decoding, Figtree, labels, headings and IDs across all six pages. The browser saw only local GET requests.
- The end-to-end checks exercise all rooms at 1440 and 390 pixels and a direct file session at 320 pixels. Clipboard success and denial are simulated to avoid changing the system clipboard.
- Additional checks cover keyboards, touch, focus return, rapid photo changes, the failed-decode fallback, a blocked-storage session, reloads, date validation, leap day, year boundaries and both clock changes in Austria.
- A six-week calendar month was checked on six short portrait and landscape screens from 320 × 568 to 844 × 390. The calendar uses two columns on wider landscape screens. On a 480 × 280 display, the month stays visible while the days scroll with keyboard focus.
- The layout check covers 72 combinations of four page types, six widths and three default text sizes. The skill, comparison proofs, screenshots and browser reports stay outside `site/`.

## Demo limits

- Room rates apply once per night at the listed occupancy. Only the supplied rates are represented. Dates start at the current day in Austria. Nights use calendar dates, so a time change never adds or subtracts a night.
- This is a local demonstration. It does not check inventory, book a stay, take payment, send mail or submit a form. There are no analytics or tracking scripts.
- Room and dates pass through relative links and may be kept in the current tab's session and history. Names, contact details, notes and draft text remain in the open document. Copy text before closing or reloading if you want to keep it.
- The interactive features need JavaScript and a modern browser with native dialog support. Checks used Chrome, including emulated touch and reduced motion. Physical devices and other browser engines were not tested.
