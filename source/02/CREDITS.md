# Radio Post credits

Radio Post is a fictional one-person sound studio. Kit Lane, Pip the dog and all three productions were created for this demonstration. The stories and credits describe imaginary work.

## Original sounds

All ten audio files in `site/assets/audio/` were made for this portfolio. The compositions, performances and effects come from `source/sound.py`. It synthesises the instruments, radio static, switches, footsteps, calls, water, horn, bells, chains and echoes from oscillators, envelopes, noise and generated impulse responses. It uses no recordings, sample packs or third-party music.

| Production | Audio files | Length |
| --- | --- | --- |
| Good Reception | `good-reception-before.mp3` and `good-reception.mp3` | 16 seconds each |
| Night Ferry | `night-ferry-before.mp3` and `night-ferry.mp3` | 20 seconds each |
| Pocket Orbit | `pocket-orbit-before.mp3` and `pocket-orbit.mp3` | 12 seconds each |
| Good Reception in parts | `dial.mp3`, `tune.mp3` and `bird.mp3` | 3, 5 and 1 second |
| Showreel | `showreel.mp3`, edited from the three final mixes | 30 seconds |

The waveforms use measurements of these sounds from `source/peaks.json`. NumPy and FFmpeg with libmp3lame were used as production tools. They are not bundled with the site.

## Original artwork and writing

The signal mark, dog, radio, bird, three project covers, animated harbour, tape recorder, winged envelope, paper texture and interface icons are original drawings and textures. The editable artwork is in `source/dog.svg`, `source/radio.svg`, `source/art.mjs`, `source/render-art.mjs`, `source/build.mjs` and the SVGs in `site/assets/art/`. The project text and cue descriptions are in `source/projects.mjs` and `source/build.mjs`. There are no stock images.

Permission is granted to use, copy, modify and redistribute the original Radio Post sounds, artwork, text and code for any purpose, with or without attribution. The third-party materials below retain their own licences.

## Supplied materials

- **Figtree** by the Figtree Project Authors, copyright 2022. The local variable font in `site/assets/type/font.css` was supplied with the selected layout. The [SIL Open Font License 1.1](site/assets/type/OFL.txt) accompanies it.
- **Taste Skill 2.6** by Leonxlnx, copyright 2026. Layout and typography were adapted from the supplied local Peek starting files. The bundled writing guide informed the copy. The [MIT licence](site/assets/taste-LICENSE.txt) is included. The skill, comparison studies and browser helpers stay outside the site.
