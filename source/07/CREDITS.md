# Oria credits and licences

This file travels with the shop. Asset paths below start in the shop folder. Source paths start in the project folder.

## Bottle and serving images

The four supplied stills in `inputs/` were created with OpenAI image generation for the fictional Oria range. The supplied terms in `inputs/CREDITS.md` allow use, adaptation and redistribution with the demonstration sites and their sources.

| Original | Use in the shop |
| --- | --- |
| `biancolilla.png` | Sky-blue Biancolilla bottle |
| `tonda-iblea.png` | Lemon-yellow Tonda Iblea bottle |
| `biancolilla-serving.png` | Focaccia, oil dish and the stone surface in the opening |
| `tonda-iblea-serving.png` | Tomatoes, basil and the sunlit wall in the opening |

`source/photos.mjs` creates the responsive WebP files in `assets/photos/`. The opening combines the four images using a hand-drawn bottle outline, CSS crops and shadows.

## Lettering and illustration

The Oria lettering in `source/oria.svg` was drawn from the supplied labels. The icons, favicon, paper texture and line drawings were made for this demonstration. They may be used, adapted and redistributed with the site and its sources. The coastal grove is an imagined scene.

- `source/icons.svg` supplies the inline controls.
- `source/engraving.mjs` draws `assets/bough.svg` and `assets/sprig.svg`.
- `source/grove.mjs` draws `assets/grove.svg`.
- `assets/favicon.svg` and `assets/paper.svg` are editable SVG files.

## Typeface

Figtree, copyright 2022 The Figtree Project Authors. The variable font is embedded in `assets/type/font.css`, supplied by the local design skill. The SIL Open Font License 1.1 is included in `assets/type/OFL.txt`.

## Layout and interaction

The supplied Design Taste Frontend skill 2.6 by Leonxlnx provided the Light opening, menu, chapter, pairing and canopy examples. The shop uses or adapts their layout, navigation, movement and leaf-shadow assets in `assets/opening.css`, `assets/body.css`, `assets/menu.*`, `assets/chapter.*`, `assets/scene.*`, `assets/surface.css` and `assets/surface-*.svg`.

Copyright © 2026 Leonxlnx. The MIT licence is included in `assets/TASTE-LICENSE.txt`.
