# Seitensprung · sources and licences

## Original artwork and writing

| Material | Source | Licence or status |
| --- | --- | --- |
| Haircut, beard trim and shop interior | Original images made for this demo with OpenAI ImageGen. The files use the names `schnitt`, `bart` and `laden` in [the image folder](site/assets/images/). | Original project assets supplied with the site. No stock photography or third-party photo licence. |
| Barber portraits, finished cuts and storefront | Original ImageGen artwork made using the same fictional shop and clients as visual references. The names are `toni`, `malik`, `locken`, `kontur` and `front`. | Original project assets supplied with the site. People and premises are illustrative. |
| [Seitensprung wordmark](site/assets/images/seitensprung.webp) | Original script lettering generated with OpenAI ImageGen for this brief. All photographic scenes and the wordmark were encoded locally as WebP. Numeric filename suffixes identify smaller versions. | Original project artwork. No third-party logo or font file used for the wordmark. |
| [Scissors](site/assets/images/schere.svg), [comb](site/assets/images/kamm.svg), [favicon](site/assets/images/favicon.svg), interface symbols | SVG paths drawn in code for this project. Shared interface icons are in [the view helpers](src/ui.mjs). | Original project artwork. No external icon pack. |
| German copy and demonstration data | Shop name, city, haircut, beard trim and the two prices came from the brief. All other details were written for this demo. | Original project content. No real booking data. |

## Bundled components

- **Figtree** by the [Figtree Project Authors](https://github.com/erikdkennedy/figtree), copyright 2022. The Latin variable font comes from the supplied local skill. It is embedded in [font.css](site/assets/fonts/font.css) under the [SIL Open Font License 1.1](site/assets/fonts/OFL.txt).
- **Design Taste Frontend 2.6** by Leonxlnx, copyright 2026. The local package supplied the Proofs starting layout, page sequence and Panes effect. The layout and motion were adapted for this site. The [MIT notice](site/assets/NOTICE.txt) accompanies the runtime files. The skill, generator and working proofs stay outside the static export.

## Design references

The following public sites informed the review of how visitors move between an offer, a person, a booking choice and shop details. No images, code, descriptions, prices, bookings or customer information were taken from these sites.

- [Amir Barbershop](https://barbershopamir.de/) and its [haircut detail page](https://barbershopamir.de/leistungen/haareschneiden-koeln) were reviewed for the route from a price to a service description and appointment.
- [Barbershop Cologne](https://barbershop-cologne.de/) was reviewed for the relationship between barber introductions, haircut examples and the service menu.
- [Aram Barbershop](https://aram-barbershop.de/) was reviewed for service grouping and the placement of visit information.

The resulting site has no runtime connection to these references.
