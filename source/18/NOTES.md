# Bogen

Open [site/index.html](site/index.html) in a modern browser. The three HTML files, CSS, JavaScript, SVGs and font in `site/` are the editable static site. There is no build step, package installation or runtime service. Relative URLs allow the folder to live below a nested path. The interface is in German.

## Design

The selected direction is **Folio**, workspace, seed **1557054483**, with Figtree. I compared the three local dashboard studies Folio, Ledger Room and Proof, including their phone layouts and final actions. The queue is a wide document with the action next to its loan. On phones the dates, status and action stay together below the book. The cover carries over into the loan record and confirmation. The report uses the same due groups and a shared twelve-book scale. Artwork and licence details are in [CREDITS.md](CREDITS.md).

Only the supplied `.agents/skills/design-taste-frontend/SKILL.md` package and its bundled writing guide and references were used for design. The private comparisons, typography proofs and browser captures live outside the site in `.taste-skill/`.

## Pages

| Page | Purpose |
| --- | --- |
| [Meine Ausleihen](site/index.html) | All twelve loans ordered by due date. Search by author or title, filter by branch and due group, or sort using column buttons. On a phone use the sort icon. |
| [Ausleihe](site/ausleihe.html?id=sommer) | Cover, book, branch, current date due, renewals used and loan history. Each loan has its own `id`. [An example with a hold](site/ausleihe.html?id=mitternacht) and [one at the renewal limit](site/ausleihe.html?id=flusskrebse) exercise both blocks. |
| [Zweigstellenbericht](site/bericht.html) | Absolute counts, recent changes and blocked loans. A branch name or a nonzero count opens the corresponding queue. |

## Try the main task

1. Choose **Demo zurücksetzen** in the footer or account menu and confirm if the example has been used before. The reference date is Wednesday, 17 June 2026.
2. In **Meine Ausleihen**, open **Der große Sommer** by Ewald Arenz. Choose **Leihfrist verlängern**. The same preview opens from **Verlängern** on the list. Cancel or press Escape to leave the date unchanged.
3. Reopen the preview and choose **Jetzt verlängern**. The due date moves from 15 to 29 June. The count goes from 0 to 1 of 2. The title moves from **Überfällig** to **Später**. **Heute verlängert** in the report lists the change in Mitte.
4. Open **Vorgemerkt** on **Die Mitternachtsbibliothek**. A hold prevents renewal. Choose **Rückgabe merken** to flag it locally. The deadline remains 16 June, the count stays at zero and the loan is still included in Nordstadt. **Gemerkt** reopens the reason and lets you remove the mark. **Der Gesang der Flusskrebse** shows the separate two-renewal limit.
5. Check **Zweigstellenbericht**. The two branches keep the same totals. Select a count to inspect its books. Undo via **Rückgängig** in the success message or the corresponding **Leihverlauf**. **Demo zurücksetzen** restores every original loan.

| Scope | Overdue before → after | Due soon before → after | Later before → after | Loans |
| --- | ---: | ---: | ---: | ---: |
| Mitte | 1 → 0 | 2 → 2 | 4 → 5 | 7 |
| Nordstadt | 1 → 1 | 2 → 2 | 2 → 2 | 5 |
| Both | 2 → 1 | 4 → 4 | 6 → 7 | 12 |

The four queue counts use the selected branch and search. The bottom count is the visible subset of the full twelve. The report always covers both branches. **Bald fällig** includes 17–24 June. **Später** starts on 25 June.

## Rules and limitations

- This is one fictional reader account. The date and initial loans are fixed so that the same cases remain available. The original term is 28 days. At most two renewals of 14 days each are allowed. A renewal starts at the previous deadline, even for an overdue title. These are demo choices.
- JavaScript is required for the catalogue and interactions. Changes are stored locally for this folder. Tabs on the same hosted origin share updates. If storage is unavailable, internal links carry the demo state in `stand`. Direct file URLs also use this fallback. With storage disabled, reopening a clean URL or navigating to an earlier snapshot can restore a different state.
- There is no real account, library integration, notification, submission, payment or tracking. Marking a return is a local note. No book is actually returned or reserved.
- Testing used Chrome in desktop and emulated touch modes. Other browser engines and physical phones were not tested.

## Commands and checks

Run in the project directory. The reproducible checks use Node 22 or newer and local Chrome. No test code ships in `site/`.

```sh
node --check site/assets/library.js
node --check site/assets/app.js
node checks/library.mjs
skill=.agents/skills/design-taste-frontend
node "$skill/scripts/look.mjs" --assets site/assets --name art
node "$skill/scripts/look.mjs" --assets site/assets/covers --name covers
node "$skill/scripts/look.mjs" --assets site/assets/fonts --name font
node "$skill/scripts/look.mjs" site/index.html --kind dashboard --full --name final-queue --task checks/renew.json --task checks/blocked.json --task checks/search.json
node "$skill/scripts/look.mjs" site/ausleihe.html --kind dashboard --full --name final-detail
node "$skill/scripts/look.mjs" 'site/ausleihe.html?id=mitternacht' --kind dashboard --full --name final-blocked
node "$skill/scripts/look.mjs" site/bericht.html --kind dashboard --full --name final-report
```

The local checker inspected 1440, 1024, 768, 390 and 320 px, including enlarged default text and reduced motion. The renewal, block and search flows passed all 30 steps at both 1440 and 390 px. The data tests also checked every loan through its limit, duplicate writes, undo and the sum of the two branches after each change.

The optional end-to-end check uses a locally available `playwright-core` with Chrome. It intercepts the subfolder URL and serves each file from disk in memory. It also opens the files directly. Supply the module path in `PLAYWRIGHT_CORE` if it is outside normal Node resolution. This workspace used the following command.

```sh
PLAYWRIGHT_CORE="$(npm root --global)/openclaw/node_modules/playwright-core" node checks/browser.mjs
```

The browser check covers the linked pages at 1440, 768, 390 and 320 px, filtering and sorting, keyboard and focus return, holds, the final allowed renewal, undo, reset, reload, direct files, disabled storage, two-tab conflicts, browser errors and outgoing requests.

Recreate the selected local design study without changing the site.

```sh
node .agents/skills/design-taste-frontend/scripts/style.mjs dashboard "Bibliothek mit zwölf Ausleihen in zwei Zweigstellen, Fälligkeiten prüfen, Buchcover, Leihfrist verlängern, Vormerkung beachten, Bericht nach Zweigstelle" --media data --from folio --seed 1557054483 --start --type --words .taste-skill/labels.json
```
