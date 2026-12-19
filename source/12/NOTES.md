# Haus Ufer

Die fertige Website beginnt bei [site/index.html](site/index.html). Alle sechs Seiten sind statisch und verwenden relative Pfade. Der Ordner `site/` kann als Ganzes in einem Unterverzeichnis liegen. Die Startseite funktioniert auch als lokale Datei. Zur Nutzung sind weder Installation noch Build nötig.

## Gestaltung

Der erste Entwurf mit Seed `73829` ergab **Salon** in der fotografischen Richtung. Die Eröffnung verbindet den schmalen Seitenindex mit einer tief hängenden Aufnahme des Hofs. Ein kleineres Hochformat steht auf derselben Achse wie der Titel. Am Telefon stehen Hochformat und Titel nebeneinander, das Hofbild folgt in voller Breite. Die Schrift ist Figtree, mit 400 für die Titel und 480 für die Navigation.

Für die Seitenfolge habe ich die drei lokalen Vergleichsentwürfe Horizon, Courtyard und Diptych bis zum Seitenende betrachtet. Die Preise bleiben in einer gemeinsamen Liste, wie im Vergleichsentwurf Horizon. Aus der Trennung von Preis und Anfrage in Courtyard wurde ein direkter Übergang vom berechneten Betrag zum Entwurf. Die zwei zusammengehörenden Aufnahmen in Diptych gaben den Anstoß für das Bildpaar Küche und Garten.

Die acht inhaltlichen Abschnitte sind Einstieg, Zimmervergleich, stufenloser Zugang, Reisedaten und Kosten, Frühstück, Fußweg zur Fähre, Fragen vor der Anreise und die Übersicht zur Anfrage. Beim Scrollen setzt sich die Zimmeraufnahme aus drei Ausschnitten zusammen. Die Fotos von Küche und Garten stehen auf einer gemeinsamen Fläche. Am Schluss fällt angedeutetes Fensterlicht auf die Auswahl. Bei reduzierter Bewegung bleiben die Bilder stehen.

## Seiten

- [Startseite](site/index.html) mit Galerie, Zimmervergleich, Preisrechner und Fragen für den Aufenthalt
- [Zimmer Garten](site/garten.html) für zwei Personen, stufenlos, 118 € pro Nacht
- [Zimmer See](site/see.html) für zwei Personen, 146 € pro Nacht
- [Zimmer Dach](site/dach.html) für eine Person, 92 € pro Nacht
- [Anfrage](site/anfrage.html) mit änderbaren Reisedaten, Optionen und kopierbarem Text
- [Bildnachweise](site/bildnachweise.html) mit Hinweisen zur tatsächlichen Herkunft der Fotos

Die Quellen und Lizenzen stehen in [CREDITS.md](CREDITS.md). Für die getrennte Weitergabe des Website-Ordners liegt eine Fassung mit angepassten Pfaden in [site/CREDITS.md](site/CREDITS.md).

## Beispiel für einen Aufenthalt

1. Auf der Startseite „Zimmer ansehen“ aufrufen. Im Vergleich „Garten“ wählen und „Garten ansehen“ öffnen.
2. Als Anreise `27.03.2032` und als Abreise `30.03.2032` eingeben oder die Kalender öffnen. Das entspricht drei Nächten. Die Umstellung auf Sommerzeit verändert die Anzahl der Nächte nicht.
3. Für Garten werden **354 € für zwei Personen** angezeigt. Das Frühstück ist eingerechnet. Über „Alle Zimmer“ bleiben die Daten erhalten. Für denselben Zeitraum kosten See 438 € für zwei und Dach 276 € für eine Person.
4. „Anfrage vorbereiten“ öffnen. Optional nach der Frühstückszeit, der Anreisezeit oder dem Weg zur Fähre fragen. Name und eigene Nachricht können leer bleiben.
5. „Entwurf erstellen“ zeigt den Text mit Zimmer, Zeitraum, Belegung und Gesamtpreis. Über „Angaben ändern“ etwa auf Dach und eine Nacht wechseln. Der neue Entwurf nennt 92 € und eine Person. „Text kopieren“ kopiert nur nach Betätigung. Bei gesperrter Zwischenablage wird der Text zur manuellen Übernahme markiert.

Gleiches oder früheres Abreisedatum, vergangene Anreisen und nicht existierende Kalendertage ergeben keinen Gesamtpreis und keinen Entwurf. Maßgeblich ist das Datum in Gmunden. Der Kalender lässt sich mit den Pfeiltasten, Bild auf/ab, Eingabe und Escape bedienen. Die Startgalerie und die Großansicht unterstützen Pfeiltasten und Wischen.

## Dateien und Befehle

Alle Befehle laufen vom Projektordner aus. Die fertigen HTML-Dateien wurden mit Node.js und ohne Paketinstallation erstellt. Für die Erzeugung der Vorschaubilder und die Browserprüfungen werden Node.js 22 oder neuer und lokales Chrome, Edge oder Chromium benötigt. Der Entwurf und das Prüfmaterial liegen in `.taste-skill/` außerhalb der Website. Die mitgelieferte lokale Anleitung und der Schreibstil aus `.agents/skills/design-taste-frontend/references/writing.md` wurden verwendet.

### Erste Stilauswahl und Sichtung der Quellen

```sh
node .agents/skills/design-taste-frontend/scripts/style.mjs place "hotel by a lake with three rooms and direct booking enquiries" --from auto --start --type --story --media photo --scene auto --views 6 --seed 73829
node .agents/skills/design-taste-frontend/scripts/look.mjs --assets inputs
```

Die drei Vergleichsentwürfe stammen aus demselben lokalen Werkzeug und verwenden denselben Seed.

```sh
for layout in horizon courtyard diptych; do
  node .agents/skills/design-taste-frontend/scripts/story.mjs place "$layout" --task stay --seed 73829
done
```

Die Inhalte stehen in [src/data.mjs](src/data.mjs), die Seiten und gemeinsamen Bestandteile in [src/build.mjs](src/build.mjs) und [src/parts.mjs](src/parts.mjs). CSS, JavaScript und Zeichnungen unter `site/assets/` sind direkt editierbare Quelldateien. Nur `data.js` und die HTML-Dateien werden von `build.mjs` überschrieben. [src/photos.mjs](src/photos.mjs) erstellt die WebP-Vorschauen in vier Größen und kopiert die bereitgestellten JPEGs unverändert.

```sh
node src/photos.mjs
node src/build.mjs
```

Die folgenden Prüfungen laufen lokal. Der Test mit `--hosted` und die Layoutprüfung verwenden vorübergehend eine Loopback-Adresse mit `/site/` im Pfad. Sie schließen den Server und den Testbrowser am Ende. Für die Kopierfunktion verwenden die Tests eine lokale Nachbildung der Zwischenablage.

```sh
node .agents/skills/design-taste-frontend/scripts/look.mjs site/index.html --kind place --full --edges --name wall
node .agents/skills/design-taste-frontend/scripts/look.mjs site/index.html --kind place --task checks/zimmer.json --full --quick --name choice
node .agents/skills/design-taste-frontend/scripts/look.mjs site/anfrage.html --kind place --task checks/entwurf.json --full --quick --name draft
node checks/stay.mjs --shots
node checks/stay.mjs --hosted
node checks/changes.mjs
node checks/changes.mjs --hosted
node checks/layout.mjs
```

### Prüfergebnisse

- Die beiden Bedienfolgen von `look.mjs` liefen mit 1440 und 390 Pixeln vollständig durch. Es waren 16 Schritte für die Auswahl und 13 für den Entwurf.
- Die Layoutprüfung kontrollierte alle sechs Seiten mit je 27 Kombinationen aus Breite, Höhe und Standardschrift. Nach der Anpassung der Umbrüche bestanden alle 162 Prüfungen. Die 120 internen Linkvorkommen einschließlich Sprungzielen wurden kontrolliert.
- Die Pfade ab lokaler Datei und ab einem Unterordner wurden jeweils mit der vollständigen Bedienfolge geprüft. Hinzu kamen Korrekturen am Datum, ein Schaltjahr, die Zeitumstellung, der Jahreswechsel, das Neuladen, die Zurücktaste und der Betrieb bei gesperrtem Tabspeicher.
- Das Gestaltungswerkzeug zählt die nebeneinander stehenden Abschnitte zu Frühstück und Fähre am Desktop als eine Fläche. Sie bleiben bewusst zusammen. Auf der Anfrageseite wurden die kurzen Beschriftungen der Formularelemente als einzelne Textgruppen erkannt. Sie stehen beim jeweiligen Feld.

## Grenzen der Demonstration

- Die Beispielpreise gelten für die jeweils genannte Zimmerbelegung. Es liegen keine weiteren Preise für andere Belegungen, Zuschläge, Verfügbarkeiten, Stornobedingungen oder Ankunftszeiten vor.
- Die Seite stellt keine Verfügbarkeit fest. Sie erstellt ausschließlich einen lokalen Entwurf und verschickt keine Anfrage. Es gibt keine Buchung, Zahlung oder Analysefunktion.
- Zimmer, Reisetage und ausgewählte Standardfragen werden in relativen Links und für den aktuellen Tab vorgehalten. Name und Freitext werden von der Anwendung weder in Links noch in den Browserspeicher geschrieben. Nach einem Seitenwechsel können diese persönlichen Eingaben verloren gehen.
- Die Fotos von R.List zeigen das Gästehaus Oberjäger in Lackenbach. Für Garten und See dienen zwei Zimmeraufnahmen als Beispiele. Für Dach ist die Gartenseite mit dem Dach abgebildet. Eine dritte Innenaufnahme oder ein Blick auf den See lagen nicht vor. Der Dampfer ist eine Illustration.
- Die interaktiven Funktionen benötigen JavaScript und einen aktuellen Browser. Geprüft wurde in lokalem Chrome einschließlich Touch-Emulation und vergrößerter Standardschrift. Die Tests ersetzen keine Prüfung auf physischer Mobilhardware.

