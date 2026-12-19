# Bellwether handoff

Open [site/index.html](site/index.html). The four HTML files, stylesheets and plain JavaScript are the editable source. No build, package installation or internet connection is required. The whole `site/` folder can sit below any path on a static host. Keep its directory structure intact.

## Design

The supplied local Design Taste Frontend 2.6 skill and its bundled writing guide were used. The first selected direction was **Habitat**, low left, **seed 1946**, with a field chapter and an expanding workshop scene. The opening follows a loaded touring bike through the Dales. The tools beside the prices turn up again in the diary and on the review slip. On phones the whole bike sits above the heading and the diary becomes a single column.

The [Woodrup workshop menu](https://www.woodrupcycles.com/workshop) shows the difference between a check and work that includes adjustments. Bellwether uses that distinction in the first two choices, then carries the choice and duration to the start times. Sources and licences are in [CREDITS.md](CREDITS.md).

## Pages

| File | What to try |
| --- | --- |
| [index.html](site/index.html) | Compare prices, match a symptom to a repair, or choose one of the next three times. |
| [repairs.html](site/repairs.html) | Compare the work included in each repair and select a prefilled booking. The two details have `#safety-check` and `#service` links. |
| [workshop.html](site/workshop.html) | Check example hours, tick and reset the packing list, and read the drop-off and collection guidance. |
| [book.html](site/book.html) | Choose a repair, day and start time. Add an optional note, review, edit and finish a local demo. |

## Main task and expected result

1. From **Repairs & prices**, choose **Book a service**. The diary should show **Service, 90 minutes, £72**. A safety check is **30 minutes, £25**.
2. Change weeks with the arrow buttons, then select a day. Dates with no fitting slot are disabled. Each time button is a start in Leeds local time.
3. Choose a start. The end time and price appear before review. If the service starts at 09:00, it ends at 10:30. Switching to a safety check at the same start changes the end to 09:30.
4. Try a short gap. For example, select a 16:30 safety check on a weekday when offered. Changing to a service clears that time and explains why. If no service fits that day, the diary shows another available day and explains the change. Select a new time to continue.
5. Add a sample note, such as “Rear rack rattles with panniers on”. Choose **Review booking**. Check the repair, duration, price, day, time range and note. **Edit booking** returns to the current selection.
6. Choose **Confirm demo booking**. The page should say **Demo booking complete** and explain that no appointment was made. **Start another demo** clears the current choices and note.

The home page time links carry the selected repair, day and start directly to the diary. They are checked again on arrival. Tab moves between groups, arrow keys change radio selections and Escape closes the mobile menu.

## Local data and limits

- This is a demonstration. The Holbeck address, hours, work descriptions, existing jobs and closures are examples. The artwork depicts an imagined location. There is no live availability, submission, payment, email, tracking or external map.
- The diary in [calendar.js](site/assets/js/calendar.js) models one stand. It shows six working weeks starting with the first available day after today in `Europe/London`. It uses the device clock and displays half-hour starts. Tuesday to Friday run from 09:00 to 17:00 and Saturday from 09:00 to 15:00. Lunch is 12:30 to 13:30. Sunday, Monday, 25 and 26 December and 1 January are closed.
- The whole repair must fit between existing jobs, lunch and closing. A repair may finish exactly at a boundary. Sample jobs stay fixed to their calendar dates. Finishing a demo does not consume availability.
- The active choices and optional note can remain in the tab’s browser history to support editing, Back and Forward. Notes never enter the URL or leave the browser. Use example text. The checklist is local to the page.
- JavaScript is needed for the live diary, review and checklist count. The principal information and navigation work without it. Checks used Chrome with desktop and mobile emulation. Physical devices and other browser engines were not tested.

## Commands

Run from the directory containing this file. To open directly on macOS and run the dependency-free checks with Node 22 or newer, use

```sh
open site/index.html
node --test checks/*.test.mjs
```

The local skill’s browser checks use Chrome and keep their reports in `.taste-skill/look/` outside the deliverable. They use a temporary loopback address for the static files.

```sh
skill=".agents/skills/design-taste-frontend"
node "$skill/scripts/look.mjs" --assets site/assets/art --name packaged-art
node "$skill/scripts/look.mjs" --assets site/assets/fonts --name packaged-fonts
node "$skill/scripts/look.mjs" site/index.html --kind site --full --task checks/home-flow.json --name home-final
node "$skill/scripts/look.mjs" site/repairs.html --kind site --full --name repairs-final
node "$skill/scripts/look.mjs" site/workshop.html --kind site --full --task checks/workshop-flow.json --name workshop-final
node "$skill/scripts/look.mjs" site/book.html --kind site --full --task checks/booking-flow.json --name book-final
```

The initial direction comparison used the following command. It only creates private design proofs. It is unnecessary for serving or editing the site.

```sh
skill=".agents/skills/design-taste-frontend"
node "$skill/scripts/style.mjs" site "Independent touring bicycle repair workshop in Leeds, two ink illustration of loaded touring bike on a Yorkshire lane, safety checks, service prices and booking a repair time" --media work --from stencil,feature,habitat --start --type --display condensed --story --scene auto --views 5 --pool 3 --words .taste-skill/labels.json --seed 1946 --count 3 --sheet
```

## Checks performed

- Seven Node tests cover prices, fixed durations, interval boundaries, the UK clock, dates across 2026–2028, relative links, assets and offline constraints.
- The supplied browser checks cover widths of 1440, 1024, 768, 390 and 320 pixels. The interaction checks run at 1440 and 390 pixels. Layout review prompts about short inner pages, control labels and the three practical visit sections were inspected visually.
- Additional Chrome checks exercised the files directly and under a locally intercepted nested path. Mouse, touch, keyboard, reduced motion, Back and Forward, reload, stale links, full weeks, clock rollover, long notes and restricted browser history were covered. Tests used London, Sydney, Los Angeles and Tokyo device time zones.
- Layout checks sampled 42 widths from 280 to 1920 pixels at 16, 20 and 32 pixel default type sizes. Axe-core checked the four pages, open mobile menu, review and completion states. Automated checks supplement manual visual inspection.
