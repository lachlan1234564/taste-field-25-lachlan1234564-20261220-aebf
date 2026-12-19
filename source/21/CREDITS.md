# Oria sources and licences

## Bottle and serving images

The four originals in [inputs](inputs/CREDITS.md) were supplied for this fictional shop. They were created with OpenAI image generation. The supplied terms allow use, adaptation and redistribution with these demonstration sites and their sources.

| Supplied original | Use in the shop |
| --- | --- |
| [biancolilla.png](inputs/biancolilla.png) | Sky-blue studio portrait, large cutout and bag thumbnail |
| [tonda-iblea.png](inputs/tonda-iblea.png) | Lemon-yellow studio portrait, large cutout and bag thumbnail |
| [biancolilla-serving.png](inputs/biancolilla-serving.png) | Sunlit table, focaccia pairing, olive branch and tasting detail |
| [tonda-iblea-serving.png](inputs/tonda-iblea-serving.png) | Tomato salad pairing and Tonda Iblea serving view |

[prepare.mjs](tools/prepare.mjs) makes the local WebP sizes in [site/images](site/images/) and traces the bottle outlines. The opening layers the Tonda Iblea cutout over the Biancolilla table scene in CSS.

## Oria artwork and copy

The [wordmark](site/images/oria.svg) and [olive branch](site/images/branch.svg) draw on the lettering and sprig on the supplied labels. The [branch drawing](tools/branch.mjs), [olive icon](site/images/olive.svg) and [interface icons](tools/pages.mjs) were made for this project. These original graphics and the shop copy may be used, adapted and redistributed with the demo and its sources. Product names, flavours, volumes, prices and delivery terms come from the brief.

## Typeface

[Figtree](site/css/font.css) is embedded locally as a WOFF2 variable font from the supplied skill. Copyright 2022 The Figtree Project Authors. Distributed under the [SIL Open Font License 1.1](site/css/OFL.txt).

## Layout and motion

The supplied **Taste Skill 2.6** by Leonxlnx provided the `light` starting layout, story and type styles, the `pairing` scene, the `drift` chapter and the `canopy` surface, including its two shadow SVGs. The site adapts those materials under the [MIT licence](site/css/LICENSE.txt), copyright 2026 Leonxlnx. Both licence notices ship inside the static site.

All artwork, fonts and code used at runtime are local. The site uses no third-party services.
