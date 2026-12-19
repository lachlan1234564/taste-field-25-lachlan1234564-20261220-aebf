# Morgenrot · Kochschule in Wien

[Startseite öffnen](site/index.html). Die vier HTML-Seiten sind fertig gebaut. Zum Ausprobieren genügt ein aktueller Browser. Bei einer Einbindung in einen Unterordner bleibt die Struktur von `site/` unverändert. Alle Ziele, Bilder, Schriften und Skripte werden relativ zur jeweiligen Datei geladen.

## Seiten

| Seite | Funktion |
| --- | --- |
| [Startseite](site/index.html) | Beide Kurse vergleichen, nächste Termine ansehen, Küche kennenlernen, Zutaten aufklappen und Gruppenpreise berechnen |
| [Pasta von Hand](site/pasta-von-hand.html) | Vegetarischer Kurs, 3 Stunden, 68 € pro Person |
| [Wiener Klassiker](site/wiener-klassiker.html) | Schnitzel, Erdäpfelsalat und Apfelstrudel, 4 Stunden, 82 € pro Person |
| [Alle Termine](site/termine.html) | Acht Termine im Jänner und Februar 2027, Filter für Kurs und Gruppengröße, Übergabe der Auswahl an die Kursseite |

## Zwei Plätze anfragen

1. Auf der Startseite **Kurse entdecken** und dann **Pasta von Hand** öffnen.
2. Mit **+** die Anzahl von einem auf zwei Plätze erhöhen. **Sa., 23. Jänner 2027** von 11:00 bis 14:00 Uhr wählen.
3. **Zutaten und Allergene** öffnen. Alternativ springt **Zutaten ansehen** direkt zur geöffneten Liste. Zuerst stehen dort Weizen (Gluten), Eier und Milch, dann die Zutaten für Nudelteig, Tagliatelle mit Paradeisersauce und Ravioli in Salbeibutter.
4. **Anfrage vorbereiten** öffnet die Vorschau. Erwartet werden zwei Plätze, der gewählte Samstag, 11:00–14:00 Uhr und **2 × 68 € = 136 €**. Die Zutaten lassen sich auch hier prüfen. Auf dem Telefon kann man in der Vorschau nach unten scrollen.
5. **Auswahl ändern** führt zum gewählten Termin zurück. Escape schließt die Vorschau und legt den Fokus auf **Anfrage vorbereiten**. Bei **Anfrage simulieren** erscheint die Bestätigung, dass nichts verschickt oder reserviert wurde.

**Zweiter Weg über die Termine.** Im Hauptmenü **Termine** öffnen, am Telefon zuerst **Menü** antippen. Für zwei Plätze bleiben sechs Termine wählbar. Mit dem Filter **Wiener Klassiker** bleiben drei wählbare Termine. Beim 6. Februar 2027 **Termin wählen** drücken. Die Kursseite übernimmt zwei Plätze und 11:00–15:00 Uhr. Die Vorschau zeigt **2 × 82 € = 164 €**.

**Wenn Plätze fehlen.** Am 4. Februar gibt es beim Pastakurs nur einen freien Platz. Wer diesen Termin zuerst mit einem Platz auswählt und dann auf zwei erhöht, bekommt einen Hinweis. Die Vorschau bleibt gesperrt, bis ein geeigneter Termin gewählt oder die Personenzahl wieder gesenkt wird. Der Tag wechselt dabei nicht automatisch.

## Gestaltung

Gewählt wurde der erste passende Entwurf **place / courtyard** mit **Seed 2345202355**. Zum Vergleich dienten `manifest` und `pinboard`. Die Grundlage waren ausschließlich das lokale [design-taste-frontend](.agents/skills/design-taste-frontend/SKILL.md), seine Anleitung für Orte und der [zugehörige Schreibleitfaden](.agents/skills/design-taste-frontend/references/writing.md).

Auf dem breiten Bildschirm rahmen frischer Nudelteig und der fertige Teller das Angebot ein. Am Telefon stehen die Fotos über und unter dem Titel. Die gewellten Kanten greifen den Rand von Ravioli auf. Die Schrift ist Public Sans, die Wortmarke nutzt den Schnitt `stamp`. Das Rot der Paradeiser taucht in Logo, Zeichnungen, Auswahl und Tischkaro wieder auf.

Die Startseite enthält acht Abschnitte. Auf Einstieg, Kursvergleich und nächste Termine folgen Küche, gemeinsames Kochen, Essen, Zutaten und der Preisvergleich. Beim Scrollen auf großen Bildschirmen wechseln die drei Fotos der Kochschule am selben Ort (`field`). Auf schmalen Bildschirmen oder bei reduzierter Bewegung steht jedes Bild bei seinem Text. Die Galerien (`cut`) reagieren auf Tasten, Klicks und Wischen.

## Bearbeiten und neu bauen

Befehle im Projektverzeichnis ausführen. Der HTML-Build benötigt nur Node.js mit deutscher und österreichischer Sprachunterstützung. Getestet wurde mit Node.js 24.16.0.

```sh
node source/build.mjs
```

- [source/data.mjs](source/data.mjs) enthält Kursdaten, Termine, Zutaten, Alternativtexte und Texte zur Kochschule.
- [source/build.mjs](source/build.mjs) schreibt die vier Seiten in `site/`. Änderungen an den erzeugten HTML-Dateien werden beim nächsten Lauf überschrieben.
- CSS, JavaScript und SVGs unter `site/assets/` sind direkt editierbar. Die WebP-Dateien sind bereits vorhanden. Der optionale Befehl `node .taste-skill/media.mjs` erzeugt fehlende Größen aus den lokalen PNGs mit Chrome. Für ein geändertes Motiv überschreibt z. B. `node .taste-skill/media.mjs ravioli` dessen Varianten.
- Das lokale Paket, Richtungsentwürfe, Quellen der Fotomotive und Prüfaufnahmen liegen außerhalb von `site/`. Die Website läuft unabhängig davon. [Quellen und Lizenzen](CREDITS.md) stehen separat.

Zur Auswahl der Gestaltung dienten folgende Befehle. Sie gehören nicht zum HTML-Build.

```sh
skill=.agents/skills/design-taste-frontend
node "$skill/scripts/style.mjs" place "Kochschule in Wien mit zwei Kochkursen, selbstgemachte vegetarische Pasta und Wiener Klassiker, Hände am Nudelteig und ein gemeinsamer gedeckter Tisch, Zutaten prüfen, Termin und Plätze wählen" --from auto --start --type --media photo --story --scene auto --views 8 --pool 4 --words .taste-skill/labels.json --count 3 --sheet
node "$skill/scripts/sign.mjs" Morgenrot --ink C52E1C --paper FFF7DF
```

Zur gezielten Wiederholung `--from auto` durch `--from courtyard --seed 2345202355` ersetzen und `--count 3 --sheet` weglassen. Die Website enthält die anschließend überarbeiteten Entwürfe.

## Prüfung

Die Browserprüfungen sind optional. Weder der Build noch der Aufruf der Website benötigt die Testwerkzeuge.

```sh
# Chrome und playwright-core 1.60.0, lokal bereits vorhanden
NODE_PATH="$(npm root -g)/openclaw/node_modules" node source/verify.mjs
NODE_PATH="$(npm root -g)/openclaw/node_modules" node .taste-skill/inspect-accessibility.mjs
NODE_PATH="$(npm root -g)/openclaw/node_modules" node .taste-skill/reflow.mjs 320,390,768,1024,1440

# Bei lokal auflösbarem playwright-core genügt stattdessen
node source/verify.mjs

# WebKit auf macOS mit den Command Line Tools
mkdir -p .taste-skill/checks
clang++ -std=c++17 -fobjc-arc -fno-modules -framework Cocoa -framework WebKit source/verify-webkit.mm -o .taste-skill/checks/verify-webkit
.taste-skill/checks/verify-webkit
```

[Die Chrome-Prüfung](source/verify.mjs) unterstützt auch `CHROME_PATH` für eine abweichende ausführbare Datei. Sie prüft zuerst Links, Anker, Bildvarianten, Preise und Termine. Danach lädt sie die Dateien direkt und unter einem im Browser abgefangenen Unterpfad. Der Test braucht keinen Server. [Die WebKit-Prüfung](source/verify-webkit.mm) lädt ausschließlich die lokalen Dateien.

```sh
look=.agents/skills/design-taste-frontend/scripts/look.mjs
node "$look" --assets .taste-skill/media --name original
node "$look" site/index.html --kind place --full --edges --name handoff-home
node "$look" site/pasta-von-hand.html --kind place --full --task .taste-skill/pasta-task.json --name handoff-pasta
node "$look" site/wiener-klassiker.html --kind place --full --task .taste-skill/wien-task.json --name handoff-wien
node "$look" site/termine.html --kind place --full --task .taste-skill/dates-task.json --name handoff-dates
```

| Prüfung | Ergebnis |
| --- | --- |
| Chrome, 1440 × 900 und 390 × 844 mit simuliertem Unterpfad, 1024 × 768 und 320 × 720 direkt von der Festplatte | Beide Wege bestanden. Die Prüfungen umfassten Maus, Tasten, Touch-Emulation, Zurück, Neuladen, zu wenige Plätze, fehlerhafte Parameter, Bildwechsel und einen simulierten Bildfehler. Keine unerwarteten Anfragen oder Browserfehler. |
| WebKit bei 320, 390, 768 und 1440 Pixel Breite | Alle vier Seiten und beide Kursvorschauen bestanden. Die Bilder konnten geladen und dekodiert werden. |
| Tastatur und zugängliche Namen | In Chrome enthalten die Kurslinks auch Preis, Dauer und Ernährungsform als Beschreibung. Terminlinks geben Uhrzeit und freie Plätze an. Beim Schließen der Vorschau bleibt ein bereits weiterbewegter Fokus erhalten. |
| Lokaler Aufgabenlauf bei je 1440 und 390 Pixel Breite | Pastakurs 18/18, Wiener Klassiker 18/18, Termine 11/11. Damit wurden je Breite alle 47 Schritte ausgeführt. |
| Gestaltung und Lesbarkeit | Bei 320, 390, 768, 1024 und 1440 Pixel Breite geprüft, auch mit vergrößerter Standardschrift. Zusätzlich helle und dunkle Systemeinstellung, reduzierte Bewegung und statische Ansicht ohne JavaScript geprüft. |

Der erneute Build ergab vier bytegleiche HTML-Dateien. Die fertige Website enthält 46 Dateien mit insgesamt rund 4,6 MB. Die Prüfprotokolle liegen unter `.taste-skill/checks/` und die Ansichten unter `.taste-skill/look/handoff-*/`.

Das lokale Prüfwerkzeug markiert die drei zusammenhängenden Kochschulbilder als wiederholte Aufteilung (`repeated-split`). Die Folge nutzt beim Scrollen eine gemeinsame Bildfläche. Auf den Unterseiten markiert es die kürzere Seitenlänge und die Gruppen aus Datum, Uhrzeit, Preis und freien Plätzen (`depth`, `scattered-copy`). Die Terminwahl bleibt dort kompakt und die Angaben sind dem jeweiligen Termin zugeordnet.

## Grenzen der Demo

- Kurse, Gruppengröße von höchstens acht Personen, Uhrzeiten, freie Plätze und Standort in Wien-Neubau sind Beispieldaten. Verfügbarkeiten ändern sich durch die Simulation nicht. Die Zutatenangaben gehören zu den Beispielgerichten.
- Es gibt keinen Versand, keine Reservierung, keine Zahlung und kein Tracking. Es werden keine Kontaktdaten abgefragt. Kursfilter, Termin und Platzanzahl können in der lokalen Seitenadresse stehen.
- Für Preisberechnung, Filter und Anfragevorschau ist JavaScript nötig. Ohne JavaScript bleiben die Kursinformationen, Termine, Preise pro Person und aufklappbaren Zutatenlisten zugänglich.
- Die Prüfung lief in Chrome und macOS-WebKit bei verschiedenen Bildschirmgrößen. Touch wurde in Chrome emuliert. Physische Mobilgeräte und eigenständige Screenreader wurden nicht getestet.
