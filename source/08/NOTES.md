# Werkraum · Graz

## Öffnen und bearbeiten

[Startseite](site/index.html) direkt im Browser öffnen. Der Ordner `site/` enthält die vollständige statische Website. Alle Pfade sind relativ. Zum Testen in einem Unterordner bleibt die Struktur unterhalb von `site/` unverändert. Es gibt keine Installationsschritte, Serverfunktionen oder externen Dienste.

Die Texte und Projektdaten stehen in `src/data.mjs`. Die Vorlagen für Startseite, Projekt und Studio liegen in `src/home.mjs`, `src/project.mjs` und `src/studio.mjs`. `src/parts.mjs` enthält die gemeinsamen Elemente. `src/plans.mjs` und `src/elevations.mjs` erzeugen die Vergleichszeichnungen und Ansichten. CSS, JavaScript, Schriften und Bilder lassen sich direkt unter `site/assets/` bearbeiten. Das folgende Kommando schreibt nur die fünf HTML-Dateien und die drei Ansichten neu.

```sh
node src/build.mjs
```

Der Aufbau benötigt Node.js ab Version 22, keine zusätzlichen Pakete. Sämtliche Befehle hier beginnen im Arbeitsverzeichnis. Quellen, Bildnachweise und Lizenzen stehen in [CREDITS.md](CREDITS.md).

## Richtung und Entwurf

Gewählt wurde **Cameo**, fotografisches Portfolio, Seed **360702944**. Die beiden weiteren Varianten im Vergleich waren Courtyard und Salon. Der erste Entwurf ließ das Licht im Lesesaal und die Blickachse zum Fenster frei. Der Titel steht direkt unter dem Bild. Auf dem Telefon erhalten die drei Projekte eigene Hochformate und die Pfeile wandern neben die Bildunterschrift. In flachen Querformaten liegen Bild und Bedienung nebeneinander.

Die Startseite führt über acht Abschnitte von der Bildauswahl zu zwei Blicken in die Bibliothek, zum Hof, zum Holzhaus, ins Projektverzeichnis, ins Studio und zur Anfrage. Die beiden Ansichten der Bibliothek wechseln beim Scrollen am selben Ort. Auf schmalen Bildschirmen und bei reduzierter Bewegung stehen beide untereinander.

Beim Vergleich mit der Projektliste und der Stadtbücherei von Innauer Matt war der Wechsel vom Bild zur konkreten Aufgabe entscheidend. Deshalb steht auf jeder Projektseite der Rückweg zu allen Arbeiten direkt vor dem Titel. Auf die Einstiegsansicht folgen die Rolle des Büros und der schaltbare Plan. Die weiteren Referenzen stehen bei den Bildnachweisen.

Es kam ausschließlich die mitgelieferte lokale Anleitung `.agents/skills/design-taste-frontend/SKILL.md` samt `references/writing.md` und den zugehörigen Werkzeugen zum Einsatz. Die erste Auswahl umfasste elf Motive. Für die mobile Galerie kamen drei Hochformate hinzu. Arbeitsdateien und Originalbilder liegen in `.taste-skill/`, außerhalb der Website.

```sh
skill=.agents/skills/design-taste-frontend/scripts
brief='Architekturbüro in Graz, gebaute Räume, Umbau einer Bibliothek, städtischer Innenhof und Holzhaus, großformatige Architekturfotografie, Grundrisse vergleichen, Projekt anfragen'
node "$skill/style.mjs" portfolio "$brief" --media photo --from auto --start --type --story --scene auto --views 11 --pool 3 --words .taste-skill/labels.json --count 3 --sheet
node "$skill/style.mjs" portfolio "$brief" --media photo --from cameo --seed 360702944 --start --type --story --scene auto --views 11 --pool 3 --words .taste-skill/labels.json
node "$skill/gallery.mjs" .taste-skill/galerie.json .taste-skill/originals/bibliothek-lesesaal.png .taste-skill/originals/hof-linde.png .taste-skill/originals/haus-wiese.png --layout index
node "$skill/look.mjs" --assets .taste-skill/originals --name alle-bilder
```

Die erste Stilauswahl kann bei einer Wiederholung andere Varianten ziehen. Der zweite Aufruf setzt die Richtung und den Seed fest. Beim Kontrolllauf stimmten die Reihenfolge der Abschnitte und die Schriftdatei mit dem ausgewählten Entwurf überein. Beide Aufrufe erzeugen private Vorlagen. Die ausgearbeitete Website lässt sich allein aus den bereitliegenden Dateien mit `node src/build.mjs` aktualisieren.

## Seiten

| Seite | Aufgabe |
| --- | --- |
| [Startseite](site/index.html) | Motive wechseln, Arbeiten lesen oder direkt zu [Alle Projekte](site/index.html#projekte) springen |
| [Bibliothek Geidorf](site/bibliothek-geidorf.html) | Drei quer stehende Regalreihen mit der neuen Bücherwand und dem Lesetisch an drei Fenstern vergleichen |
| [Innenhof Lend](site/innenhof-lend.html) | Den Wechsel von vier Stellplätzen zum bepflanzten Hof mit Linde und Bank nachvollziehen |
| [Haus am Hang](site/haus-am-hang.html) | Im Schnitt sehen, wie die um zwei Meter zurückgesetzte Glasfront eine Loggia schafft |
| [Studio](site/studio.html) | Arbeitsweise und Modell ansehen und eine [Projektanfrage](site/studio.html#anfrage) entwerfen |

## Ablauf und erwartetes Ergebnis

1. Auf der Startseite mit den Pfeilen, den Vorschaubildern oder durch Wischen ein Projekt wählen. Bild, Titel, Projektdaten, Zähler und Zeichnung bei der Anfrage gehören zur gleichen Arbeit. Ein Klick auf Bild oder Titel öffnet die zugehörige Seite. Zurück im Browser bleibt die Auswahl erhalten.
2. **Bibliothek Geidorf** öffnen und **Grundrisse vergleichen** wählen. Zwischen **Bestand** und **Umbau** wechseln. Die Wände bleiben stehen. Regale, Tisch und die Erläuterung ändern sich. Die Radiotasten lassen sich auch mit den Pfeiltasten bedienen.
3. Ein Bild groß öffnen. Mit den Pfeilen oder durch Wischen blättern. **Schließen** oder Escape gibt den Fokus an das ursprüngliche Bild zurück. Die Lupe im Detailbild reagiert auch auf die Pfeiltasten und Escape.
4. **Projektanfrage vorbereiten** wählen. Das Studio zeigt unter **Projektanfrage** die passende Referenz und Art des Vorhabens. Beim direkten Einstieg ohne Projekt bleibt die Wahl offen. Eine bewusst eingestellte Art bleibt erhalten, wenn danach eine andere Referenz gewählt wird.
5. **Beispiel einfügen** ergänzt nur leere Textfelder. Alternativ fiktive Angaben eintragen. **Entwurf erstellen** prüft Beschreibung, Namen und E-Mail-Adresse. Bei Fehlern landet der Fokus im ersten betroffenen Feld. Andernfalls erscheinen Betreff und Nachricht mit der gewählten Referenz.
6. **Bearbeiten** erhält die Eingaben. **Text kopieren** kopiert den Entwurf auf ausdrücklichen Klick oder bietet ihn markiert zum manuellen Kopieren an. **Löschen** verlangt eine Bestätigung. **Abbrechen** behält den Text, **Alles löschen** leert Entwurf und Eingaben.

## Prüfung

Die Prüfungen verwenden die mitgelieferten Browserwerkzeuge und einen lokal installierten Chrome, Chromium oder Edge. Bei abweichendem Installationsort lässt sich `CHROME_PATH` setzen. Die Tests öffnen nur lokale Dateien oder kurzzeitig einen Server an der Loopback-Adresse. Für die Website selbst werden die Prüfwerkzeuge nicht benötigt.

```sh
node checks/verify.mjs
node checks/reflow.mjs
sh checks/review.sh
```

- `verify.mjs` kontrolliert die 58 Dateien samt Links, Sprungzielen und Bildgrößen. Es durchläuft die Aufgaben unter `/demo/architektur/graz/` bei 1440 × 900 und 390 × 844 sowie direkt als lokale Dateien bei 1280 × 720 und 375 × 667. Dazu gehören Touchgesten, Tastatur, schnelle Richtungswechsel, ein simulierter Bildfehler, Browserverlauf und die Anfrage. Die Zwischenablage wird im Test nachgebildet. Unerwartete Netzaufrufe und Konsolenfehler führen zum Abbruch.
- `reflow.mjs` prüft 88 Kombinationen je Seite, insgesamt 440. Die Bildschirmbreiten reichen von 280 bis 4250 Pixeln, die Browsergrundschrift von 16 bis 32 Pixeln. Zusätzlich werden die Seiten ohne JavaScript bei 375 und 1440 Pixeln geöffnet.
- `review.sh` prüft alle fünf Seiten mit `look.mjs --kind portfolio --full` und die Abläufe in `checks/gallery.json`, `checks/plan.json` und `checks/draft.json`. Die Bildschirmansichten und Berichte landen in `.taste-skill/look/werkraum-*/`.

Alle vier Durchläufe der Funktionsprüfung und alle 440 Layoutprüfungen bestanden. Die lokalen Links und Sprungziele waren vollständig. Es gab keine unerwarteten Netzaufrufe oder Konsolenfehler. Der Test ohne JavaScript bestand auf allen fünf Seiten.

Bei der Sichtprüfung gelangen sowohl bei 1440 als auch bei 390 Pixeln alle 33 Schritte. Beim ersten Durchlauf reagierte Chrome beim Schließen eines Testfensters nicht rechtzeitig. Die vollständige Wiederholung lief anschließend durch. Die Hinweise `depth` auf den Unterseiten und `scattered-copy` auf den Projektseiten wurden anhand der Seitenansichten geprüft. Die acht Abschnitte gehören zur Startseite. Die Unterseiten bleiben kürzer, damit Planvergleich und Anfrage leicht zu erreichen sind. Ort, Fläche, Fertigstellung und Rolle stehen als beschriftete Angaben direkt unter dem Projektbild.

## Grenzen

Büro, Aufträge und Daten sind fiktiv. Die Bilder sind eigens erstellte KI-Visualisierungen. Die Pläne erklären die Entscheidungen schematisch und sind keine Bauunterlagen. Die Ansichten wurden in Chromium mit simulierten Bildschirmgrößen und Touch-Eingaben getestet. Ein physisches Telefon und andere Browser-Engines waren nicht Teil der Prüfung.

Die Anfrage bleibt im offenen Dokument. Kein Versand, keine dauerhafte Speicherung durch die Website, kein Tracking. Nur die Kennung der gewählten öffentlichen Beispielarbeit kann in Verlauf oder Adresse stehen. Ohne JavaScript funktionieren die Seitenlinks, das Verzeichnis, die Planumschaltung in aktuellen Browsern und die direkten Bildlinks. Eine kopierbare Textvorlage ersetzt dann den interaktiven Entwurf.
