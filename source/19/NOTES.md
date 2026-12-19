# Needlework

Open [site/index.html](site/index.html) to start. The finished static site is self-contained. All ten pages use relative URLs and can live together under a subfolder. Only the contents of `site/` are needed to run it.

The demo imagines a free, all-ages festival at the Ropeworks, Spindle Yard, Bristol, on Saturday 12 June 2027. Doors open at 16:30. Times are local to Bristol (BST). The festival, venue, artists and programme are fictional. Saving a set has no effect outside the browser.

## Design choice

The selected direction was **Spectrum, high right**, seed **3336202997**, the first viable result of three from the supplied local Design Taste Frontend skill. I used its bundled writing guide and sound direction. The paper uses the tide pattern with colours `#f7f4e8`, `#f5eddb` and `#f7dcc5`.

The opening borrows the scale of a screen-printed gig poster. A swallow carries red thread over custom lettering. The same line marks routes on the venue map and links sets that overlap. On a wide screen, the bird separates the date and place from the lineup link. On a phone, those details move below the illustration. Bricolage Grotesque sets the headings and Figtree carries names, times and controls.

The two stages share a spread on desktop and stack on mobile. Each has its own photo, location details, running order and bookmarks. During testing I moved the editing controls out of the bottom of the list to keep the last artist reachable. They sit beside the choices on desktop and above them on phones.

## Pages

| Page | What to try |
| --- | --- |
| [Home](site/index.html) | Explore the poster, lineup, [Festival mix](site/index.html#listen), Yard, Hall, [festival information and map](site/index.html#info), visitor questions and evening summary. |
| [Lineup](site/lineup.html) | Filter all six acts by stage. Open a portrait or save a set from its bookmark. |
| [Timetable](site/timetable.html) | Use **All sets** for chronological order or **By stage** for two parallel columns drawn to a five-minute grid. |
| [My evening](site/evening.html) | Choose sets from an empty plan, edit a saved evening, remove a single set or undo a change. |

Each artist has a separate page with a portrait, biography, set time, stage, sound preview and save control. A conflicting set links to the other artist.

| Artist | Stage | Time |
| --- | --- | --- |
| [Mara Hush](site/mara-hush.html) | The Yard | 17:00–17:40 |
| [Soft Relay](site/soft-relay.html) | The Hall | 18:00–18:45 |
| [Kito Vale](site/kito-vale.html) | The Yard | 18:25–19:15 |
| [Glass Index](site/glass-index.html) | The Yard | 19:40–20:30 |
| [Eri Fold](site/eri-fold.html) | The Hall | 20:00–21:00 |
| [Sola Venn](site/sola-venn.html) | The Hall | 21:30–22:45 |

## Try both clashes and edit the result

1. Start with an empty evening. If needed, open **My evening**, choose **Edit evening**, clear all six choices and select **Save changes**.
2. Open **Lineup**, choose **Soft Relay** and try **Play preview**. Select **Add to my evening**, then **View timetable**.
3. Save **Kito Vale**. The dialog shows a 20-minute overlap with Soft Relay from 18:25 to 18:45. Choose **Keep both sets**.
4. Save **Glass Index**, then **Eri Fold**. The second overlap lasts 30 minutes from 20:00 to 20:30. Keep both again. **My evening** should say **4 sets · 2 clashes**.
5. Choose **Edit evening**. Clear Soft Relay and Glass Index and add Sola Venn. The draft should say **3 sets · No clashes**. **Cancel** keeps the previous plan. Repeat the edits and choose **Save changes**.
6. Reload. The evening should contain Kito Vale, Eri Fold and Sola Venn in time order with no clashes. Remove a set and choose **Undo** to restore it.

Single bookmarks save immediately. The clash dialog also offers a named swap and **Cancel**. Escape closes the dialog and returns focus to the initiating control. During editing, Escape discards the draft. While the undo message is visible, Ctrl+Z or Command+Z reverses the most recent change.

## Run and edit

No installation or build is needed to open the result. For ordinary browser storage and an explicit subfolder test, run the following from the project root and visit `http://127.0.0.1:8000/site/index.html`. Stop the local process with Ctrl+C.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

The [festival data](source/festival.mjs) drives all artist pages, running times and computed clashes. The [home](source/home.mjs), [programme](source/programme.mjs), [shared markup](source/shared.mjs) and [graphics](source/graphics.mjs) modules generate the HTML and favicon. Edit CSS, browser JavaScript, the SVG map and local media directly in [site/assets](site/assets/). Running the generator preserves these files. It uses Node.js 22 or newer, with no package installation.

```sh
node source/build.mjs
node checks/static.mjs
node checks/browser.mjs
node checks/reflow.mjs
```

The MP3s are already bundled. To rebuild them after changing the original instrumental arrangements, run `node source/score.mjs` with FFmpeg and libmp3lame available.

## Verification

The static check verifies the ten pages, links and fragments, local assets, identifiers, times and both clashes. The browser and reflow checks use Chrome and the supplied local skill's browser helpers. They use direct files and a temporary loopback fixture. The working files and reports stay outside the site.

- The browser run passed 616 checks. It covered mouse and touch input, keyboard navigation, filtering, opening artist pages, listening to all six tracks, swapping, keeping both, cancelling, undoing, reloading, updating a second tab, file URLs and unavailable storage. The final run recorded no external requests, failed resources or script exceptions.
- The walkthrough above passed with the audio player open at 320 × 568 and 1366 × 768, with motion enabled. The other flows used reduced motion. The portrait transition is optional and regular page links work without it.
- All 64 subsets of the six sets produced the expected ordered list, count and clashes.
- The reflow check measured 13 pages and states at 44 widths between 320 and 1920 CSS pixels, with default font sizes of 16, 20, 24 and 32 pixels. All 2,288 measurements passed and all images decoded.
- The supplied task checks passed 17 of 17 steps for the timetable and 21 of 21 for editing, at both 1440 and 390 pixels wide. I reviewed the compact heading spacing and short name/time groups flagged by the layout tool. The homepage has eight sections. The shorter planner pages keep each action beside its set.

To repeat the visual and task checks from the project root, use the supplied local scripts.

```sh
look=.agents/skills/design-taste-frontend/scripts/look.mjs
node "$look" --assets site/assets/images --name final-media
node "$look" site/index.html --kind site --full --edges --name final-index
node "$look" site/lineup.html --kind site --full --edges --name final-lineup
node "$look" site/kito-vale.html --kind site --full --edges --name final-kito-vale
node "$look" site/timetable.html --kind site --full --task checks/timetable.json --name final-timetable
node "$look" site/evening.html --kind site --full --task checks/evening.json --name final-evening
```

## Limits

- Saves are browser-local, scoped to the site's folder on the current origin. They do not sync between devices. Clearing site data clears the plan. On file URLs or when storage is blocked, a small `?sets=` value in internal links carries the six choices. Opening a fresh link without that value can lose the plan in these modes.
- JavaScript enables planning, filtering and audio. The profiles and set times are readable as static HTML. Previews require a user action. With tab storage available, the player remembers the cue and position when changing pages and resumes paused.
- Phone checks used Chrome touch emulation. Physical devices and other browser engines were not tested.
- The demo has no accounts, forms, transactions, tracking or external services. See [CREDITS.md](CREDITS.md) for originals, font licences and references.
