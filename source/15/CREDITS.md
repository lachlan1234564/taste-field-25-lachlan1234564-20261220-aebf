# Suelo · Sources and licences

## Images and artwork

The Suelo wordmark, walking croissant and cup, bakery scenes, food images and Spanish copy were created for this fictional project. The photo-style scenes and the two initial black-and-white drawings were generated with OpenAI ImageGen for Suelo. They depict an invented bakery. No stock photos, real shop branding or third-party product images are included.

All image paths below are relative to [the local assets](site/assets/). Each `-sm` file is the smaller version of the corresponding image.

| Asset | Source and treatment |
| --- | --- |
| `img/desayuno.webp`, `img/tostada.webp`, `img/canela.webp` and their `-sm` variants | Original breakfast compositions made for this project. |
| `img/recogida.webp`, `img/barra.webp`, `img/fachada.webp` and their `-sm` variants | Original packaging, coffee counter and street scenes. |
| `img/amasado.webp`, `img/hogaza.webp` | Two crops from the original bakery diptych. |
| `img/croissant.webp`, `img/leche.webp`, `img/tomate.webp`, `img/zumo.webp`, `img/rollo.webp`, `img/cortado.webp` | Individual crops from the three original breakfast studies. |
| `img/madre.webp`, `img/semillas.webp`, `img/napolitana.webp`, `img/solo.webp`, `img/coca.webp` | Crops of the original bakery and four-product studies. |
| `art/suelo.svg`, `art/pareja.svg` | Suelo lettering and character drawing, traced into single-ink SVGs. |
| `art/sol.svg`, `art/espiga.svg`, `art/rayos.svg`, embedded interface icons, scalloped masks and checker trim | Original SVG paths and CSS drawn for the site. |

The original assets are supplied as project work for Suelo, with no third-party stock licence or attribution requirement. No separate open-source licence is asserted for the original creative work. [Sharp](https://sharp.pixelplumbing.com/) and [Potrace for Node](https://www.npmjs.com/package/potrace) were used offline to produce the WebP and SVG files. Neither tool ships in the site.

## Fonts and code

| Material | Source | Licence included in the site |
| --- | --- | --- |
| Familjen Grotesk, upright variable, 400–700 | © 2021 [The Familjen Grotesk Project Authors](https://github.com/Familjen-Sthlm/Familjen-Grotesk). Supplied in the local Edition starter. | [SIL Open Font License 1.1](site/assets/fonts/OFL.txt) |
| Fraunces, upright Latin variable, 100–900 | © 2020 [The Fraunces Project Authors](https://github.com/undercasetype/Fraunces). From [Fontsource Variable 5.3.2](https://www.npmjs.com/package/@fontsource-variable/fraunces/v/5.3.2), `fraunces-latin-full-normal.woff2`. | [SIL Open Font License 1.1](site/assets/fonts/Fraunces-OFL.txt) |
| Edition opening, navigation, typography helpers, chapter and photographic scene | Supplied local `design-taste-frontend` 2.6 starter and story files, © 2026 Leonxlnx. Adapted HTML, CSS and JavaScript, including the pane effect in `scene.css` and `scene.js`. | [MIT licence and copyright notice](site/assets/licencia-taste.txt) |

Both font files are embedded as WOFF2 data in [font.css](site/assets/fonts/font.css) for local use. The [demo receipt](PEDIDO.pdf) is a print of the saved pickup page and uses the same artwork and fonts. The optional browser checks use Playwright Core and axe-core outside the site. No runtime library, font service, map, analytics script or remote image is required.

## Design research

These public sites informed the order flow. Their text, photos, artwork and code are excluded from the deliverable.

- [Baluard](https://baluardbarceloneta.com/) connects its bread to the bakery. Its [sourdough baguette page](https://baluardbarceloneta.com/products/baguette-baluard-amb-massa-mare) separates ingredients from possible traces. Suelo puts the recipe allergens beside each price and repeats the shared-bakery warning at review.
- [GAIL’s](https://gails.com/) and its [menu](https://gails.com/pages/menu) informed how choices and basket totals stay together. Suelo keeps the total alongside the list on a wide screen and within reach at the bottom of a phone.
- [Syra Coffee](https://syra.coffee/) informed how to bring a visitor back to location and service details. Suelo repeats its fictional address and pickup hours at the end of each page, with a return to the menu or order.
