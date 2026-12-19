# Silt · Sources and licences

## Artwork, text and sample records

The six [original image plates](source/plates/) were created for this exhibition with OpenAI image generation. The river, collection, notebook and measurements are fictional. The images are digital illustrations, including the ones with a photographic appearance. No third-party photographs, museum objects, maps or satellite data are embedded in the site.

| Local file in [site/assets/images](site/assets/images/) | Use |
| --- | --- |
| `channel.webp` | *Braided channels*, the river seen from above. Crops also appear in the opening and footer. |
| `bank.webp` | *The cut bank*, a section through deposited layers. |
| `grains.webp` | *Individual grains*, sand spread on a dark ground. |
| `formation.webp` | Ink drawing of a river bend and its deposits. |
| `tray.webp` | A single plate of six specimen dishes. CSS frames the chosen dish at every size. |
| `notebook.webp` | Three field sketches on one sheet, showing the channel, bank and hand lens. |

The `-small.webp` files are smaller encodings of the three studies. The plates, exhibition writing, field entries, sample values and observations were made for Silt. They have no separate stock-asset licence.

The [Silt mark](site/assets/silt.svg), interface icons in [parts.mjs](source/parts.mjs) and stippled [grain-size drawings](site/assets/grain-key.svg) are original project graphics. [grain-key.mjs](source/grain-key.mjs) draws the four textures. They illustrate texture at different magnifications. They do not share a physical scale.

## Type and code

- **Public Sans** by The Public Sans Project Authors, copyright 2015. [Upstream project](https://github.com/uswds/public-sans). The supplied variable Latin font is embedded in [font.css](site/assets/type/font.css) under the [SIL Open Font License 1.1](site/assets/type/OFL.txt). The measurement labels use a local system monospace font.
- **Taste Skill 2.6** by Leonxlnx, copyright 2026. The supplied local design skill provided the Mosaic starting layout, menu, body sequence, chapter and collection examples. The menu and chapter scripts and styles are included with adaptations. The opening, body and scene styles and interactions were adapted for Silt. The [MIT notice](site/assets/LICENSE.txt) travels with the site.
- The exhibition templates, viewer, comparison logic, local reading positions and build scripts were written for this project. They require no runtime libraries.
- Development tools used outside the site include [Sharp](https://sharp.pixelplumbing.com/) for WebP encoding and [Playwright](https://playwright.dev/) for browser checks, both Apache-2.0, and [axe-core](https://github.com/dequelabs/axe-core) for automated accessibility checks, MPL-2.0. The optional test dependencies are listed in [checks/package.json](checks/package.json).

## Background reading

The information below informed general descriptions. The individual samples and ratios come from [the local demonstration records](site/assets/collection.js).

- The grain-size key uses the Wentworth groups described in the USGS [sediment nomenclature discussion](https://pubs.usgs.gov/of/2003/of03-001/htmldocs/nomenclature.htm) and the [Wentworth grain-size table](https://pubs.usgs.gov/of/2006/1081/images/table5.html). The short labels round the boundaries to thousandths of a millimetre.
- The explanations of fine sediment and cloudy water draw on the USGS Water Science School articles [Sediment and Suspended Sediment](https://www.usgs.gov/water-science-school/science/sediment-and-suspended-sediment) and [Turbidity and Water](https://www.usgs.gov/water-science-school/science/turbidity-and-water).
- The description of a possible source of rust colour draws on the USGS explanation of [iron oxide coatings on sand](https://www.usgs.gov/media/images/iron-oxide-coatings-oxic-parts-aquifer-give-sand-a-red-hue).
- NASA Earth Observatory’s [Iceland’s Raging Rivers](https://science.nasa.gov/earth/earth-observatory/icelands-raging-rivers-145408/) informed the discussion of branches, gravel bars and water colour. Silt depicts an invented river.

## Exhibition references

The [Rijksmuseum collection](https://www.rijksmuseum.nl/en/collection), [MoMA collection](https://www.moma.org/collection/) and the USGS gallery [Earth As Art 6](https://www.usgs.gov/centers/eros/earth-art-6) were studied for their handling of collections, individual works and image interpretation. In Silt, the opening crops lead to full studies with marked observations. Each study connects to two dishes and a field entry. The return link restores the place where the visitor left the work. No assets or templates were copied from these references.
