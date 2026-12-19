# Passage

Passage turns a short English transcript into timed captions. The project library opens directly on a playable sample. The three HTML documents, CSS, JavaScript, illustrations, sound and font in `site/` are the complete static delivery. All paths are relative. There is no build step, account, remote API, form submission or analytics.

## Open locally

Open `site/index.html` directly for the samples and text workflow. To use optional audio and video import, serve the folder on loopback from the workspace root.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory site
```

Open `http://127.0.0.1:8000/index.html`. The browser checks also mount the files beneath `/demo/short-clips/` to verify nested hosting. Only the contents of `site/` are needed at the destination.

## Direction

The supplied local skill and its bundled writing guide were the only design resources. The dashboard run produced Directory, Inline and Spotlight. **Directory, seed 441458193**, was the first viable direction. The persistent list and focused preview suit a caption workspace. Inline informed the treatment of edits inside a row. Spotlight informed the side-by-side export settings and file preview.

On phones the Projects control opens the list in a sheet. The editor puts the clip above editable captions, with a compact preview when the software keyboard reduces the available space. On wider screens the list scrolls beside the preview. Figtree is the local variable typeface. A warm orange links the active project, playback position, selected line and main action.

The original direction run used Node 24.16.0. The layout tool requires Node 22 or newer. The generated proofs and checks remain outside the site.

```sh
skill=.agents/skills/design-taste-frontend
node "$skill/scripts/style.mjs" dashboard "Transcript to timed captions. Edit a spoken line beside the sample film with playback, waveform and accurate times. Download a short WebVTT file." --from auto --start --type --media ui --story --count 3 --sheet --words .taste-skill/words.json
```

For the selected direction, replace `--from auto` with `--from directory --seed 441458193` and omit `--count 3 --sheet`.

## Pages

| Page | Purpose |
| --- | --- |
| `site/index.html` | Select or search projects, play an illustrated clip, seek from the transcript, copy the text or start a new project. |
| `site/editor.html` | Edit a caption or timestamp directly, play a single caption, scrub the timeline, split, merge, add, remove, undo or redo. |
| `site/export.html` | Check the exact WebVTT text and byte count, choose a file name, toggle cue numbers and download or copy the file. |

A relative `?project=` value keeps the same record open across pages. The built-in IDs are `coast`, `dunes`, `train` and `forest`. Each starts with its own original illustrated scene, instrumental soundtrack and timed story.

## Main task and expected result

1. Open **The Lighthouse** in Projects. Play the 28-second clip or tap a sentence to move to it.
2. Choose **Edit captions**. Select the second caption and replace its text with “I follow the path to the lighthouse.” The preview updates while typing. Changes save automatically.
3. Try a start of `00:03.715` and an end of `00:06.535`. Play the line using its triangle button. The menu beside the line also offers splitting and merging. Correct any highlighted empty text, invalid ranges or overlaps.
4. Choose **Export captions** on desktop or **Export** on a phone. Verify the preview, keep the suggested name and choose **Download VTT**.
5. The expected file is `the-lighthouse.vtt` with a UTF-8 `WEBVTT` header and eight cues. The second cue should read as follows.

```text
00:00:03.715 --> 00:00:06.535
I follow the path to the lighthouse.
```

To try new text, use **New project**, paste English text or choose **Open .txt**, and optionally give a duration or attach local media. Choose **Create captions** and adjust the suggested times. Use **Restore sample** in a sample's menu to return to its original version.

## Checks

The local scripts use Chrome, Node and Playwright Core. `studio/browser.cjs` looks for Playwright Core in the project, Node's module search path and the local runtime caches. Set `NODE_PATH` or `CHROME_PATH` when using a different local installation. The optional media import test and audio generation use FFmpeg. Tests use temporary browser contexts and reject off-site requests.

```sh
skill=.agents/skills/design-taste-frontend
node "$skill/scripts/look.mjs" --assets site/assets/art --name finalmedia
node "$skill/scripts/look.mjs" site/index.html --kind dashboard --full --edges --name home --wait 250
node "$skill/scripts/look.mjs" site/editor.html --kind dashboard --full --edges --name editor --wait 250 --task checks/editor-task.json
node "$skill/scripts/look.mjs" site/export.html --kind dashboard --full --edges --name export
node checks/journey.cjs
node checks/edge.cjs
node checks/states.cjs
node checks/layout.cjs
```

The main journey exercises an actual download at desktop, 390 px and 320 px touch viewports, plus direct file access. It compares the downloaded bytes with the preview and reads the result back through Chrome's native text-track parser. The other checks cover project switching, keyboard return, storage fallback, undo and redo, text import, local media, invalid fields, interrupted artwork loading and 41 layout widths from 320 to 2160 px. Browser evidence is written to `.taste-skill/`.

At 1280 and 320 px, the limit check creates a 5,000-character project, edits the 200th caption and verifies that the last numbered cue in the downloaded file ends at `01:00:00.000`. The phone checks also undo a deletion while a replacement preview is loading and compare the restored project across the list, player, address bar and editor link.

The original artwork and audio can be regenerated locally if desired. These commands are unnecessary for viewing or editing the site.

```sh
node studio/paint.cjs
node studio/score.cjs
```

## Known limits

- The samples have music and ambient sound. The narrative is shown in captions, with no recorded voice. New transcripts are divided by sentence, line break and phrase length. Initial timings are proportional estimates, with no speech recognition or automatic voice alignment.
- Each new transcript accepts up to 5,000 characters, 200 captions and one hour of duration. Individual caption fields accept up to 280 characters. Trimmed blank lines are omitted to keep the WebVTT structure valid.
- Optional local media import requires a served page and browser storage. Files up to 100 MB are supported when the browser can decode them and has space. Short recordings up to 12 MB and five minutes can show a computed waveform. Other files use a plain seek bar.
- Text and settings use browser storage, with a current-tab fallback. Optional media uses IndexedDB. Clearing site data removes local projects. Download a copy before closing a temporary tab or moving between browsers. Export includes text and timing only.
- Phone checks used touch emulation in Chrome. Physical mobile devices and other browser engines were not tested. Browser settings determine how a download is saved or opened.

See `CREDITS.md` for sources and licences. A copy ships with the static files.
