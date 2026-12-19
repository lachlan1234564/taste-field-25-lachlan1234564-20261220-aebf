# Low Tide credits

## Artwork

All illustrations and scenes were made for Low Tide. The site uses no stock images, embedded maps, third-party icons or external media services.

- OpenAI image generation produced the photographic interpretations of Stackpole Head, Barafundle Bay, the limestone arch and the portrait coast view. The local WebP files use the names `headland`, `bay`, `arch` and `coast-mobile`, including smaller versions for responsive layouts.
- The quay, oystercatcher, lily ponds and day pack were made in a second set of generated scenes. The boots, jacket, bottle and sandwich are generated pen-and-ink equipment illustrations. All are local files in [site/assets/images](site/assets/images/). The images are illustrative and do not document actual conditions on a walk.
- [source/art.mjs](source/art.mjs) contains original vector drawings of the Low Tide mark, birds, underline and interface icons. [source/map.mjs](source/map.mjs) draws the two schematic routes with SVG paths. No map tiles, coordinates or third-party cartographic artwork were used. [source/build.mjs](source/build.mjs) produces the favicon and paper edge.

These are original project assets. No separate stock licence applies. This file does not grant a public licence to the project.

## Type and design materials

[Instrument Sans](https://github.com/Instrument/instrument-sans) is copyright 2022 The Instrument Sans Project Authors. The normal Latin variable face, weights 400–700, comes from the supplied skill’s copy of `@fontsource-variable/instrument-sans` 5.3.1. The [SIL Open Font License 1.1](site/assets/fonts/OFL.txt) accompanies the local font.

The supplied Design Taste Frontend 2.6 skill, its bundled writing guide and the Diptych layout study informed this implementation. The MIT notice for the supplied materials is reproduced below.

## Sources for the guide

The distances and per-person prices come from the brief. The dates, times, itinerary variations and party limit are demonstration data. Low Tide has no affiliation with these organisations. Their pages were read for context. No text, photographs, logos or map files were imported from them.

- The [National Trust’s Stackpole wildlife walk](https://www.nationaltrust.org.uk/visit/wales/stackpole-estate/stackpole-wildlife-walk) informed the order of the coastal and inland landmarks, descriptions of the ground, the quay facilities and the meeting address. Its published itinerary has a different length from the sample walks.
- The [Pembrokeshire Coast National Park’s Coast Path FAQ](https://www.pembrokeshirecoast.wales/coast-path/coast-path-faq/) informed the packing essentials and the reminders to check local conditions.
- The [RSPB’s oystercatcher guide](https://www.rspb.org.uk/birds-and-wildlife/oystercatcher) was the reference for the bill colour and coastal habitat.
- [Wales Coast Path](https://www.walescoastpath.gov.uk/?lang=en) and [Visit Pembrokeshire](https://www.visitpembrokeshire.com/) were references for how a visitor gets from a place or view to practical planning information and back to the walks.

## Development tools

The optional checks use [Playwright Core 1.56.1](https://github.com/microsoft/playwright/tree/v1.56.1) under Apache 2.0 and [axe-core 4.10.3](https://github.com/dequelabs/axe-core/tree/v4.10.3) under MPL 2.0. [Sharp 0.34.5](https://github.com/lovell/sharp/tree/v0.34.5), under Apache 2.0, was used during image preparation. These tools are absent from the delivered site and the static build needs none of them.

## Supplied design skill licence

MIT License

Copyright (c) 2026 Leonxlnx

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
