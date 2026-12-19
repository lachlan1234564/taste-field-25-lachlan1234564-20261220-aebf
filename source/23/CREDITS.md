# Quellen und Lizenzen für Morgenrot

## Was in der Website steckt

| Bestandteil | Herkunft und Nutzung |
| --- | --- |
| Texte, Gerichte, Termine und Verfügbarkeiten | Für diese Demo verfasst. Name, Ort Wien, zwei Preispunkte und der vegetarische Kurs stammen aus dem Briefing. Die weiteren Angaben sind fiktiv. |
| Acht Fotomotive in `site/assets/images/` | Eigens für dieses Projekt mit der Bildgenerierung von OpenAI erstellt. Es wurden keine Stockfotos übernommen. Die Motive sind Illustrationen einer erfundenen Kochschule und gehören zur Demo. Es gibt keine separate Stocklizenz oder fremde Fotografenangabe. |
| Zeichnungen und Symbole | Topf mit Sonne, Paradeiser, Favicon und gewellte Ränder in `site/assets/art/` sowie die eingebetteten Symbole in `source/build.mjs` wurden für Morgenrot als SVG gezeichnet. Für die Verwendung und Bearbeitung mit dem Projekt bestimmt. |
| Logo, Layout und Menü | Grundlage ist das mitgelieferte `design-taste-frontend` 2.6, Copyright © 2026 Leonxlnx, [MIT-Lizenz](site/assets/LICENSE.txt). Die Wortmarke `morgenrot.svg` verwendet den Schnitt `stamp` aus `sign.mjs`. Die Gestaltung und Teile von CSS und JavaScript basieren auf den lokalen Vorlagen `courtyard`, `field`, `cut` und der Menüsteuerung. |
| Schrift | [Public Sans](https://github.com/uswds/public-sans), Copyright © 2015 The Public Sans Project Authors, [SIL Open Font License 1.1](site/assets/fonts/OFL.txt). Variable lateinische Schrift aus dem lokalen Paket, als WOFF2 in `site/assets/fonts/font.css` eingebettet. |

Die beiden Lizenztexte liegen den ausgelieferten Dateien bei. Sie sollten auch bei einer Weitergabe der Website erhalten bleiben. In der Website laufen keine fremden Dienste. Die Prüfwerkzeuge werden nicht mit der Website geladen.

## Bildmotive

Die Originale liegen unter `.taste-skill/media/`. Die Website verwendet daraus erzeugte lokale WebP-Dateien in zwei oder drei Auflösungen je Motiv.

| Dateistamm | Motiv |
| --- | --- |
| `werkbank` | Eine Hand hebt frische Bandnudeln vom Brett. |
| `tisch` | Tagliatelle mit Paradeisersauce auf einer Gabel |
| `ravioli` | Ravioli mit Salbei und Teigrad |
| `schnitzel` | Wiener Schnitzel mit Erdäpfelsalat |
| `strudel` | Apfelstrudel mit Staubzucker |
| `kueche` | Die Küche mit dem großen Holztisch |
| `kurs` | Die Gruppe beim Ausrollen von Nudelteig |
| `mittag` | Die Gäste reichen Ravioli am Tisch weiter. |

## Redaktionelle und gestalterische Referenzen

Drei Wiener Angebote dienten zum Vergleich der Informationswege. Von diesen Seiten stammen weder Texte noch Bilder, Code oder Kursdaten.

- [Pastaheld – Kochkurs in Wien](https://pastaheld.at/kochkurs-wien/) und [Pasta Basic](https://pastaheld.at/pasta-kochkurs/) zeigen den Ablauf, den Preis pro Person und was zum Kurs gehört. Bei Morgenrot steht der Preis schon bei der Kursauswahl. Auf der Kursseite stehen die enthaltenen Leistungen beim Foto.
- Bei [A modo mio – Workshops](https://a-modo-mio.at/workshops/) führt die Auswahl verfügbarer Workshops zur [Terminübersicht](https://a-modo-mio.at/work-shop/termine/). Dort unterscheidet sich ein ausgebuchter Eintrag von einem wählbaren. Bei Morgenrot hängt die Wählbarkeit zusätzlich von der Gruppengröße ab. Ein Termin mit einem freien Platz bleibt für zwei Personen sichtbar und erklärt die Einschränkung.
- [Julian Kutos – Kochschule Wien](https://www.juliankutos.com/kochschule-wien/) stellt Kurstitel, Datum, Uhrzeit und Angaben zur Kochschule zusammen. Morgenrot bündelt diese Angaben zusammen mit dem Gesamtpreis und den Zutaten in der Vorschau.
