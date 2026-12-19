# Spindle

## Open the dashboard

Open [site/index.html](site/index.html) in a browser. There is no build, install step or server requirement. The HTML, CSS, JavaScript, SVG drawings and font in `site/` are the editable site. Keep its directory structure intact under any hosting subfolder.

For optional local HTTP testing from the workspace root, run the following command and open `http://127.0.0.1:8040/`.

```sh
python3 -m http.server 8040 --bind 127.0.0.1 --directory site
```

## Direction

The supplied local design-taste-frontend skill selected **Inspector** with seed **2733000185** and Figtree. I compared its desktop and mobile layouts with the bundled Surveyor and Switchboard alternatives. Inspector keeps the queue, selected path and next action visible together. The map uses the same street coordinates as the delivery records. On phones, selecting a row opens a map with the delivery controls below it. Short landscape screens place the controls alongside the map.

I used the bundled writing guide and the local workspace and operations guidance. The initial comparison used this command. The seed belongs to the selected Inspector result. Use `--from inspector --seed 2733000185` in place of `--from auto --count 3 --sheet` to request that direction again.

```sh
node .agents/skills/design-taste-frontend/scripts/style.mjs dashboard "Bike delivery dispatch queue, route map and detail, exception history, assign riders, resolve late deliveries and reconcile filtered totals" --media data --from auto --count 3 --sheet --start --type --words .taste-skill/labels.json --story
```

The direction proofs and browser reports stay in `.taste-skill/`. None is required by the site. See [CREDITS.md](CREDITS.md) for the artwork, font and tool notices.

## Pages

- [Dispatch queue](site/index.html) opens the 12 deliveries. Search by delivery ID, address, business or rider. The default order puts the late delivery first, then open rides by deadline, then completed deliveries.
- [Route details](site/routes.html?id=SP-1048) shows the pickup, drop-off, rider, times, delivery note and any related exception. Select the route title to choose from all 12 records. The arrows step through that roster. Each route has an `id` in its URL.
- [Exception history](site/exceptions.html) lists one open and three resolved issues at the start. Expand an entry to see its reason and outcome. A route can link straight to [one exception](site/exceptions.html?id=SP-1048).

## Try a shift

Use the profile menu and **Reset sample data** to restart at any time.

1. In **Dispatch**, select **Unassigned**. The three deliveries total 7.0 km. Use **Filters** to set the drop-off area to **North End**. Only SP-1049 remains, at 1.8 km.
2. Select **Assign rider** on SP-1049. Choose **Leo Park** and confirm with **Assign Leo**. The current filter now contains zero deliveries and 0.0 km. **Undo** returns the delivery to the queue. To continue with the figures below, leave Leo assigned.
3. Clear filters, open SP-1049 and select **View route**. Leo is heading to Index Books for pickup. Use **Dispatch queue** to return.
4. Choose **Late** and open SP-1048. On a phone, tap the row to reach its map and controls. Choose **Resolve delay**, keep **Delivered at 10:42**, add an optional note and confirm. The Late view now shows zero. The same action is available through Routes and Exceptions.
5. Open **Exceptions**. There are four resolved issues and none open. The late delivery keeps its original 10:30 deadline and its 10:42 resolution. The alternate **New deadline agreed for 11:00** outcome keeps the delivery in progress.
6. Return to **Dispatch**, clear filters and open the delivery count and distance at the bottom of the queue. Compare the totals below.

| Status | Initial deliveries | Initial km | After steps 1–5 | Final km |
| --- | ---: | ---: | ---: | ---: |
| Unassigned | 3 | 7.0 | 2 | 5.2 |
| In progress | 5 | 14.9 | 6 | 16.7 |
| Late | 1 | 3.2 | 0 | 0.0 |
| Delivered | 3 | 6.8 | 4 | 10.0 |
| **All** | **12** | **31.9** | **12** | **31.9** |

Each delivery belongs to one status. Search, rider and drop-off area narrow the counts on all status tabs. Selecting a tab narrows the rows, map stops, heading count, distance and totals table. The footer keeps the full shift of 12 as its denominator. The distance always covers the complete route. Totals are summed in tenths of a kilometre.

Select a coloured map dot to inspect a nearby delivery. The dark parcel pin marks pickup and the other pin marks drop-off. Pan by dragging or using the arrow keys on the focused map. Use the zoom controls or press + and −. The target control or Home fits the route again. Press / to search, Enter on a desktop queue row to focus its main action and Escape to return.

## Checks

The tests use Node.js 22 or later, a local Chrome or Chromium installation and the supplied skill helpers. Run them from this workspace. The browser tests use temporary profiles. HTTP checks are limited to loopback and include a nested `/demo/spindle/` path.

```sh
for file in site/js/*.js; do node --check "$file"; done
node checks/workflow.mjs
node checks/coverage.mjs
node checks/layout.mjs
node .agents/skills/design-taste-frontend/scripts/look.mjs site/index.html --kind dashboard --full --name dispatch --task checks/assign.json --task checks/mobile-map.json
node .agents/skills/design-taste-frontend/scripts/look.mjs site/routes.html --kind dashboard --full --name route
node .agents/skills/design-taste-frontend/scripts/look.mjs site/exceptions.html --kind dashboard --full --name exceptions
```

The workflow test covers mouse and touch, assignment, reassignment, undo, unassignment, both delay outcomes, history notes, filters, empty results, cross-page updates, reset and opening local files. The coverage check exercises all route links, simultaneous edits in two tabs, keyboard controls, map selection and recovery from an unknown route ID. The layout check visits all 12 queue previews at desktop, tablet, portrait and landscape sizes.

The local visual checker flags the fifth quick assignment on the 390 px screen because it starts below the scrollable list's visible edge. Scrolling the list exposes it. The separate assignment task scrolls to that exact button, assigns a rider and undoes the change.

## Limits of the sample

- The shift is fixed at 10:42 on Tuesday, 16 June 2026. The street map is illustrative. Distances and times are sample values. No live location, routing, payments, messages, external submissions or analytics are involved.
- JavaScript is required. Changes use browser storage scoped to this folder. Filters and selection belong to the current tab. If storage is unavailable, use the links within the site. In that mode Back can restore a previous snapshot and a new session can start fresh.
- The checks used Chrome with simulated touch and screen sizes. They do not cover physical devices or every browser engine.
