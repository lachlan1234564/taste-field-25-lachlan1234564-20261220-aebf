# Oria credits and licences

## Product and serving images

The four original stills came with the brief. They were made with OpenAI image generation for the fictional Oria range. The [supplied licence](inputs/CREDITS.md) allows use, adaptation and redistribution with these demonstration sites and their sources.

| Source | Local derivatives in `site/images/` |
| --- | --- |
| [Biancolilla bottle](inputs/biancolilla.png) | `biancolilla-{320,640,1122}.webp` |
| [Tonda Iblea bottle](inputs/tonda-iblea.png) | `tonda-iblea-{320,640,1122}.webp` |
| [Biancolilla with focaccia](inputs/biancolilla-serving.png) | `biancolilla-serving-{640,960,1536}.webp` |
| [Tonda Iblea with tomatoes](inputs/tonda-iblea-serving.png) | `tonda-iblea-serving-{640,960,1536}.webp` |

[The media script](tools/media.mjs) produces the responsive WebP files. The opening combines cutouts of the two bottles with crops of the two serving scenes. The olive and dipping dish close-ups come from the focaccia scene.

## Artwork and interface

The [Oria wordmark](site/images/oria.svg) follows the lettering on the supplied labels. The [site icon](site/images/icon.svg), [olive branch](site/images/olive-branch.svg), bottle outline and interface icons are original vector work for this demo. The [branch generator](src/botanical.mjs) and [shared components](src/components.mjs) contain the editable drawings. These assets may be used, adapted and redistributed with the demo and its sources under the same terms as the supplied Oria artwork.

## Typeface

Figtree is copyright 2022 The Figtree Project Authors. The local design package supplied the variable WOFF2 embedded in [font.css](site/fonts/font.css). It is distributed under the [SIL Open Font License 1.1](site/fonts/OFL.txt). Keep this notice with the font.

## Design and code sources

The supplied local `design-taste-frontend` package provided the Light layout, menu and page patterns, pairing scene, drift chapter, canopy shadows and local browser utilities. The adapted styles and scripts and the two canopy SVGs retain the [MIT licence and copyright notice](site/styles/LICENSE.txt), copyright 2026 Leonxlnx. The design studies used the same local package and supplied stills. The shop copy, layout adaptations, bag logic and tests were made for Oria.

The site loads its artwork, font, scripts and styles locally. It uses no external stock library, hosted font or analytics service.
