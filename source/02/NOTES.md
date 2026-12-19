# Radio Post

Open [site/index.html](site/index.html). The ready-to-use folder is `site/`. It contains five static HTML pages and their local assets. It needs no installation, compilation, external service or server-side routing.

To try a nested path over HTTP, run this from the workspace root and open [the local site](http://127.0.0.1:8080/site/). Stop the server with Ctrl+C.

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Only the contents of `site/` are needed for hosting. Keep the directories together. All runtime paths are relative. No page sends an enquiry, starts a payment, loads a third-party resource or tracks a visitor.

## Direction

**Peek** (`peek`), seed **1688074216**, from the supplied local Taste Skill 2.6. I used its character guidance and bundled writing guide. I compared the Peek, Shelf life and Mosaic layouts and page sequences locally. Peek gave the play button a visible consequence. Pip listens to the radio, tilts his head and closes his eyes during the reel. The dial moves and his tail wags. Pausing releases the pose. On phones the pair moves below the player, connected by a shorter cord.

The eight home sections cover the reel, selected work, the bird story, isolated sounds, the Night Ferry comparison, Kit’s introduction, studio services and the enquiry. The same bird, radio and harbour appear at different scales. The ferry follows the audio position. Selecting a mix updates the artwork and written notes. The project, mix and time carry into the draft.

The direction was drawn with the following local command. The private studies and writing inputs are in `.taste-skill/`. To select the same opening directly, replace `--from auto` with `--from peek --seed 1688074216` and omit `--count 3 --sheet`. These commands are for design studies only.

```sh
skill=.agents/skills/design-taste-frontend
node "$skill/scripts/style.mjs" portfolio \
  "Sound designer for film, animation and radio, original short sound mixes with illustrated cassette artwork, play the projects and compare before and after mixes, enquire about a project" \
  --from auto --media work --start --type --story --scene auto --views 3 \
  --pool 3 --words .taste-skill/words.json --count 3 --sheet
```

## Pages

| Page | What to try |
| --- | --- |
| [Home](site/index.html) | Play the 30-second reel. Listen to three project previews, the tuning dial, the radio tune and the bird on their own. Compare the ferry mixes. Open the services under About. |
| [Good Reception](site/good-reception.html) | A 16-second animation cue. Listen for the bird taking over from the radio. |
| [Night Ferry](site/night-ferry.html) | A 20-second short film cue. Listen for the horn crossing the harbour and the wake arriving later. |
| [Pocket Orbit](site/pocket-orbit.html) | A 12-second radio ident. Compare the dry three-note call with its moving echoes. |
| [Enquire](site/enquire.html) | Review, change or remove the project reference. Prepare, edit and copy a local draft. |

## Main task and expected result

1. Start on Home. Press **Play showreel**, seek on the waveform and pause. Playback always starts on request. Starting another sound pauses the current one.
2. From **Selected work**, open **Night Ferry**. Play **The horn** in Listening notes, then switch between **Before** and **After**. Both takes follow the same timeline. The picture, description and cue notes reflect the chosen mix. With the waveform focused, the arrow keys move half a second and Shift + arrow moves two seconds.
3. Pause near the horn. Choose **Enquire about a similar project**. The reference should show Night Ferry, the chosen mix and the current time. **Review mix** returns to that moment, paused. **Use this as a reference** returns to the draft.
4. Change the reference or select **No reference**. Only **Project details** is required. A supplied email must be valid. Use fictional details for this demonstration.
5. Choose **Prepare draft**. The preview contains the supplied text and the selected reference. **Edit draft** restores the fields. **Copy draft** copies the preview or selects the text for manual copying if clipboard access is unavailable. Nothing is submitted.

## Editing and rebuilding

The generated HTML is included. These commands run from the workspace root. Node 22 or newer is sufficient for the HTML build. No npm packages are needed.

```sh
node source/build.mjs
node source/check.mjs
```

- Edit `source/projects.mjs` for project copy, metadata, times and descriptions. Edit `source/build.mjs` for page markup. Running it rewrites the five HTML files.
- The CSS and browser scripts in `site/assets/` are editable directly. The HTML build leaves them intact.
- `source/art.mjs`, `source/dog.svg` and `source/radio.svg` supply the illustrations. The remaining SVGs are editable in `site/assets/art/`.
- `source/sound.py` synthesises ten stereo MP3s at 44.1 kHz and measures each waveform into `source/peaks.json`. The studio, projects and sounds are fictional and original. See [CREDITS.md](CREDITS.md) for sources and licences.

To regenerate the covers, paper texture, audio and HTML after changing the artwork or sound, use the following optional commands. The art renderer and checks use Chrome and the supplied skill’s local browser helper. The sound generator needs Python with NumPy and FFmpeg with libmp3lame on PATH.

```sh
node source/render-art.mjs
python3 source/sound.py
node source/build.mjs
```

Here the Python interpreter with NumPy was `/Applications/Blender.app/Contents/Resources/4.5/python/bin/python3.11`.

## Checks and limitations

- `node source/check.mjs` passed 1,235 checks at 1440×900, 390×844, 844×390, 320×720 and 1024×768. The first four setups used a nested path containing a space. The last used direct file URLs. Every browser request stayed local.
- The checks cover relative links, image decoding, silent startup, playback, scrubbing, rapid mix reversals, cue jumps, focus return, reference memory, validation, editing, copying and storage denial. A simulated clipboard tests both success and refusal without changing the system clipboard.
- The supplied visual checker covered all five pages at 1440, 1024, 768, 390 and 320 CSS pixels. Each desktop and phone task passed. It flagged the shorter detail and enquiry pages for depth, and the form labels at tablet widths. I kept those pages focused and the fields individually labelled. The home page has eight sections.
- The checks used Chrome with mouse, keyboard and emulated touch, including reduced motion, dark system colours and enlarged text. Physical phones and Safari were not tested. With scripts disabled, native audio players and text remain available. The shared player, timed cues and draft composer need JavaScript.
- Project links carry only a recognised project, mix and optional time. Local storage remembers one reference when available. Draft fields stay in session storage for this tab and never enter a URL. If storage is blocked, follow the links to retain the reference and copy the draft before leaving. Browser rules for file URLs, clipboard access and storage vary.
- All six mixes and four additional clips decoded locally. FFmpeg measured each at −16.8 LUFS integrated. Matched pairs have equal lengths. A browser may briefly buffer when switching files on a slow connection.

To repeat the supplied layout and interaction checks, use these commands from the workspace root.

```sh
skill=.agents/skills/design-taste-frontend
node "$skill/scripts/look.mjs" --assets site/assets/art --name final-art
for page in index good-reception night-ferry pocket-orbit enquire
do
  case "$page" in
    index) task=home ;;
    enquire) task=draft ;;
    *) task=compare ;;
  esac
  node "$skill/scripts/look.mjs" "site/$page.html" --kind portfolio --full \
    --task ".taste-skill/checks/$task-task.json" --name "handoff-$page"
done
```
