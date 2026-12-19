# Independent browser checks

The original observations and JPEGs are in [proof](../proof/). Each [scenario](cases/) describes the paths, inputs and expected outcomes for one first handoff. The scripts are optional. Reading the results or serving the gallery requires no browser packages.

## Replay from a local checkout

Use a disposable environment without accounts or personal data and a local Chrome installation. Run the following from the repository root. It copies the review tools into a temporary directory, installs Playwright Core there, checks the gallery, then exercises site 01. Replace 01 with another recorded scenario to change sites.

```sh
export REVIEW_ROOT="$PWD"
runner=$(mktemp -d)
cp -R review/. "$runner/"
npm install --prefix "$runner" --no-save --ignore-scripts --no-package-lock --no-audit --no-fund playwright-core@1.56.1
node "$runner/audit.mjs"
node "$runner/replay.mjs" 01
```

The audit reads the manifest, checks file hashes and matched inputs, and visits every gallery mode on loopback. It checks each counted subpage against the normal and reduced-motion records at both widths. It also verifies that the saved records include a changed choice, Back and a keyboard action, and checks the recorded overflow and broken image fields. The audit inspects the saved evidence. Use the separate replay command to repeat a task. It counts a path once per width and ignores changes to its query or fragment. Replay writes fresh evidence to a new temporary directory and prints the path. The portable copy changes where files are read and written and returns a failing exit code for failed checks. The recorded scenarios keep their original test inputs. Dates, browser versions, locale, layout and animation timing can affect future replays.

The run used Node 24.16.0, Chrome 159 and fresh browser contexts at 1440 × 900 and 390 × 844, with one display pixel per CSS pixel. The phone is Chrome emulation. The runner allows local site reads, blocks external page requests, and uses local demo values. Selected API examples may start a supplied loopback server. Review each scenario before running it. In particular, 05 needs the demo port 8787 available. No real accounts or keys are needed.

To exercise the three category links on 15 from the home page at both widths, run `node "$runner/check-categories.mjs"` after setup. Their URL fragments select products through JavaScript. The observed counts are in the manifest.

## Reproducing the two rejected style commands

[The validator log](style-options.json) records the initial commands for 03 and 20 and the successful commands from the same builder runs. Both initial commands exited with code 1. To check the errors, place the extracted skill under `.agents/skills/design-taste-frontend/` in a new empty folder and run each initial command from that folder. The check rejects the `--views` and `--media` combination before reading any labels or generating files. The coordinator repeated only the failing argument checks in disposable directories. Neither site was rebuilt.

## Matched sets

[The nine ratings](ratings.json) follow four questions about the opening, middle, feedback and end. The scores and reasons were recorded by ID before opening the plan. [Shared file digests](code-overlap.json) compare identical web code between pairs of matched projects. The coordinator checked these against local outputs of the pinned skill. The manifest preserves the public file hashes. Hidden working files are excluded.

## How to read a record

- The five comparison views include the initial home, scroll midpoint, end, first linked detail and phone midpoint. For fixed-height apps the gallery uses the workflow. In 10 the document moves by just one CSS pixel. The extra scroll-middle, scroll-phone and scroll-end JPEGs record those positions too. The three interaction frames show the state before input, immediately after input and after settling. Instant changes can produce identical frames. For example, the second and third captures in 05, 07 and 21 have the same bytes. Both were captured independently and retained. The audit also decodes the interaction frames and any extra literal scroll views.
- Each check records route, viewport, fonts, image failures, page overflow, small text and possible local clipping. A clipping candidate can be intentional. The text scan samples common controls and text elements. It cannot establish full readability or accessibility.
- The normal-motion visit exercises the task, changes a choice and uses browser history and a keyboard action. A separate reduced-motion visit checks the pages reached, scrolls and reverses, and records keyboard focus on the home page. These samples do not establish accessibility compliance.
- Read the event list and recorded values for the scope of each assertion. A completed task can have a secondary issue. Gaps and exceptions remain in the manifest. Browser-runner corrections are separate from site defects. Builders never received our checks or feedback.
