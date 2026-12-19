# Needlework sources and licences

All assets used by the site are local. The reference links below are for readers of these credits. The site makes no requests to them.

## Original work

The festival, location details, performers, biographies, programme and track names are fictional. The copy, page templates, planner, audio player and site styling were written for this project. The original material is supplied for use and modification with Needlework.

- The custom NEEDLEWORK lettering, looped knot mark, red thread, vinyl record and interface icons are original vector drawings in [graphics.mjs](source/graphics.mjs) and [programme.mjs](source/programme.mjs). The [festival map](site/assets/images/plan.svg) is a separate original SVG. It represents the fictional site.
- The swallow illustration and monochrome portraits and venue images were generated for this project with OpenAI image generation. The paired images were separated and encoded locally as JPEGs with FFmpeg. The files in [assets/images](site/assets/images/) are `swallow.jpg`, `mara-hush.jpg`, `soft-relay.jpg`, `kito-vale.jpg`, `glass-index.jpg`, `eri-fold.jpg`, `sola-venn.jpg`, `yard.jpg` and `hall.jpg`. No third-party stock photography was used.
- The [six instrumental previews](site/assets/audio/) are original compositions synthesised from oscillators, envelopes and noise by [score.mjs](source/score.mjs). They use no third-party recordings, loops or samples. FFmpeg with libmp3lame encoded the MP3s. The encoding tools are not distributed with the site.

| Fictional artist | Preview | Local MP3 |
| --- | --- | --- |
| Mara Hush | Salt Wind | [mara-hush.mp3](site/assets/audio/mara-hush.mp3) |
| Soft Relay | Interchange | [soft-relay.mp3](site/assets/audio/soft-relay.mp3) |
| Kito Vale | Cut Through | [kito-vale.mp3](site/assets/audio/kito-vale.mp3) |
| Glass Index | Out of Frame | [glass-index.mp3](site/assets/audio/glass-index.mp3) |
| Eri Fold | Bent Light | [eri-fold.mp3](site/assets/audio/eri-fold.mp3) |
| Sola Venn | Loose Ends | [sola-venn.mp3](site/assets/audio/sola-venn.mp3) |

## Redistributed resources

- [Figtree](https://github.com/erikdkennedy/figtree), copyright 2022 The Figtree Project Authors, is used for navigation, body text and times. [Bricolage Grotesque](https://github.com/ateliertriay/bricolage), copyright 2022 The Bricolage Grotesque Project Authors, is used for headings. Both are available under the SIL Open Font License 1.1. The supplied local starter provided the WOFF2 data in [font.css](site/assets/fonts/font.css). The [two full notices and licence texts](site/assets/fonts/OFL.txt) accompany it.
- The supplied local Design Taste Frontend 2.6 package by Leonxlnx provided the Spectrum starting composition, type resources, writing guide, paper generator and local inspection tools. Its licence is MIT, copyright 2026 Leonxlnx. The [full notice](site/assets/NOTICE.txt) stays with the site. The two paper images, [wide.png](site/assets/images/wide.png) and [phone.png](site/assets/images/phone.png), were generated with its `gradient.mjs` tool using the tide shape, high-right position and seed `3336202997`.

## Design references

The [Green Man lineup](https://www.greenman.net/line-up/) informed the transition from festival artwork to artist discovery. [End of the Road](https://endoftheroadfestival.com/) informed the separate routes for exploring artists and comparing stage times. The [Le Guess Who? festival app](https://leguesswho.com/festival-app) informed the connection between listening and saving a timetable.

One change from that review was to place the save control beside each set time and on each artist page. Visitors can hear an excerpt and choose a set without leaving the profile. All three references were used for design study only. Their branding, copy, images and recordings are absent from the site.
