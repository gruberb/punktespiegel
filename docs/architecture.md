# Architektur

Die [Frontend-Architektur](frontend-architecture.md) beschreibt die React-Module,
Import-Grenzen, Zustandsverantwortung und den Datenfluss vom Klick zur Darstellung.

Punktespiegel ist eine statische Datenanwendung. Die Build-Pipeline sammelt und normalisiert öffentliche kicker-Daten; die ausgelieferte React-Anwendung liest nur versionierte JSON-Verträge aus demselben Website-Artefakt. Im Produktionsbetrieb laufen weder Rust noch PostgreSQL noch eine API.

## Systemkontext

```mermaid
flowchart LR
  S["GitHub Actions · täglich 11:00 UTC"] --> G["Rust-Datencompiler"]
  G -->|"HTTPS"| K["Öffentliche kicker-Daten"]
  G --> C["catalog.json"]
  G --> J["Eine JSON-Datei je Liga-Saison"]
  C --> B["Vite-Build"]
  J --> B
  B --> P["GitHub Pages oder statisches Nginx"]
  U["Browser"] -->|"HTML, JS, gewählte Saisondatei"| P
  U --> R["React-Auswertungen im Browser"]
```

## Komponenten

| Komponente | Verantwortung |
| --- | --- |
| `punktespiegel-data` | Quellverträge prüfen, historische Kaderzuordnung rekonstruieren und statische Snapshots schreiben |
| Saisonartefakte | Normalisierte Teams, Spieler, Spieltage, Spiele und Punkteaktionen einer Liga-Saison |
| Spieltagstexte | Kandidaten-Fakten je Spieltag, optional von Claude ausgewählt und formuliert, gegen die Fakten geprüft (`data/insights`) |
| `catalog.json` | Kleine Einstiegdatei mit Liga-, Saison-, Aktualitäts- und Mannschaftszugehörigkeitsmetadaten |
| React/Vite | Filter, Navigation, Tabellen, Detailseiten und sämtliche Aggregationen |
| GitHub Pages/Nginx | Unveränderte statische Dateien ausliefern |

Die Hauptansichten besitzen feste Pfade wie `/ligatabelle`, `/wertungen`, `/spieler`, `/mannschaften` und `/spieltag`. Detailseiten verwenden `/spiel/<id>`, `/spieler/<id>` und `/mannschaften/<id>`. Alte Links mit ID-Parametern und `/tabelle` bleiben gültig. Die Spieleransicht verwendet eine gemeinsame Liste mit Suche, Positions- und Vereinsfilter; „Saison“ und „Historie“ wechseln nur die angezeigten Statistikspalten. Historische Spalten sind über `?columns=history` direkt erreichbar. Sobald Spieltage importiert sind, sortieren beide Ansichten standardmäßig nach Saisonpunkten, davor nach Vorsaisonpunkten. Der Produktionsbuild schreibt statische HTML-Einstiegspunkte, damit direkte Aufrufe auch auf GitHub Pages ohne Laufzeit-Router funktionieren. Liga, Saison, Spieltag und Unteransichten bleiben als Query-Parameter erhalten. Frühere Links mit `?view=...` sowie die eingestellten Pfade `/historie`, `/fantasy-team` und `/topspieler` werden beim Öffnen automatisch auf Wertungen, Mannschaften beziehungsweise die historischen Spielerspalten umgeleitet.

## Datenvertrag

Jede Datei unter `frontend/public/data/seasons` enthält:

- Saison- und Spieltagsmetadaten,
- die in dieser Saison teilnehmenden Vereine,
- normalisierte Spielermetadaten einschließlich Position und Marktwert,
- alle Ligaspiele mit Ergebnis und Termin,
- pro Spieler und Spiel die Gesamtpunkte sowie Noten-, Tor-, Vorlagen-, Karten-, Startelf-, Zu-null-, SdS- und Joker-Anteile.

`schemaVersion` schützt den Browser vor inkompatiblen Artefakten. Der Generator lädt vorhandene abgeschlossene Saisons nur, wenn sie denselben Vertrag verwenden; andernfalls verlangt er ausdrücklich `--refresh-all`.

Der Katalog enthält außerdem je Liga-Saison die IDs der teilnehmenden Vereine sowie einen kompakten Spielerindex. Damit können Mannschafts- und Spielerprofile beim Saisonwechsel automatisch die damalige Liga wählen, ohne zunächst mehrere große Saisondateien laden zu müssen. Bei einem ligenübergreifenden Transfer innerhalb derselben Saison bleibt ein direkter Einstieg in die gewählte Liga erhalten; beim Wechsel aus einer anderen Saison wird der aktive beziehungsweise einsatzstärkste Saisonabschnitt gewählt.

Die Darstellung berechnet daraus deterministisch:

- kumulierte und einzelne Spieltagsranglisten,
- Mannschaftspunkte insgesamt und je Position,
- historische Toplisten,
- Spieler- und Mannschaftsdetailseiten,
- die punktstärkste reguläre Elf für Saison oder Spieltag,
- nach Position gruppierte Vereinskader und eine mögliche Elf, die vor Saisonbeginn aus dem Bundesliga-Rollensnapshot und danach aus den häufigsten tatsächlichen Startelfeinsätzen abgeleitet wird.

## Spieltagstexte

`data/insights/<saison-id>.json` enthält je gespieltem Spieltag bis zu sechs Karten (Titel, Frage, Ergebnis, Detail, eine Darstellung aus letzten Ergebnissen, Punkten je Spieltag oder Ausgängen je Spiel) und bis zu vier Kennzahlen (Wert, Kontext, Satz). Karten und Kennzahlen nennen ihren Verein oder Spieler samt kicker-Bild, damit die Oberfläche Logos und Porträts zeigt und auf Profile verlinkt. Alle Zahlen berechnet der Generator; ein Sprachmodell darf nur auswählen und umformulieren, und jede Formulierung wird vor der Veröffentlichung gegen die Fakten geprüft. Auch ohne diese Datei berechnet die Übersicht die Platzierungen, Form und Top-5-Listen aus der Saisondatei.

## Nachrichten

Der Datencompiler liest serverseitig im täglichen Build die offiziellen kicker-RSS-Feeds und den kicker-Feedkatalog. Weitere konfigurierte RSS-Anbieter sind standardmäßig deaktiviert und werden erst nach einer expliziten, anbieterspezifischen Rechtefreigabe berücksichtigt. Eine statische `news.json` enthält höchstens 15 aktuelle Links je Spieler und Verein, jeweils mit Datum, Quelle, Überschrift, direkter Ziel-URL und der Art des Bezugs. Ein exakter Spielerfund wird als `player`, ein Artikel aus dem offiziellen Vereinsfeed nur als `team` gespeichert. So kann die Oberfläche Vereinsnachrichten als Kontext anbieten, ohne zu behaupten, der Spieler werde im Artikel erwähnt.

Spielertreffer erfordern den vollständigen Namen oder einen durch den aktuellen Verein abgesicherten Nachnamen. Die frühere globale Nachnamensuche wurde entfernt, weil Wörter wie „Young“, „Sommer“ oder „Glück“ und gleichnamige Spieler falsche Zuordnungen erzeugen konnten. Doppelte Ziel-URLs werden vor der Ausgabe zusammengeführt. Der Browser kommuniziert nicht direkt mit den Quellen und zeigt weder Artikeltexte noch Bilder an.

`news.json` protokolliert zusätzlich den Abrufstatus jedes Feeds. Damit kann die Oberfläche einen erfolgreichen Abruf ohne Treffer von einem fehlgeschlagenen Nachrichtenstand unterscheiden. Jeder Lauf ersetzt den vorherigen RSS-Stand vollständig; sind alle Quellen ausgefallen, wird ein frisches, leeres Artefakt mit Fehlerstatus veröffentlicht. Damit bleiben verschwundene kicker-RSS-Inhalte nicht als eigenes Archiv erhalten. Ein optionaler NewsAPI-Schlüssel bleibt ein Actions-Secret und wird nur zusammen mit einer ausdrücklichen Produktions- und Publisherfreigabe für die öffentliche Ausgabe verwendet. Die geschützten kicker-Spielerseiten werden nicht automatisiert ausgelesen. Für verifizierte stabile Slugs führt das Profil direkt zum Spielerarchiv; andernfalls wird ausdrücklich eine auf kicker beschränkte Websuche verlinkt, statt eine möglicherweise falsche Archiv-URL zu erraten.

Bei kicker werden nur die im offiziellen RSS-Angebot vorgesehenen Felder dargestellt: Überschrift, Datum und direkter Link mit sichtbarer Quellenangabe. Punktespiegel speichert kein dauerhaftes Artikelarchiv. Eine weitergehende oder kommerzielle Syndizierung setzt eine separate Freigabe des Anbieters voraus.

Für die aktuelle Bundesliga ergänzt `current-role-signals.json` einen lokal erzeugten LigaInsider-Snapshot: Topelf/Alternativen, direkte Spieler- und Vereinslinks sowie aktuelle Vereinsthemen. `current-availability-signals.json` trennt davon den aktuellen medizinischen Status. LigaInsider liefert Verletzungen, Aufbautraining, Sperren und Nichtberücksichtigung für die Bundesliga; die öffentlichen Transfermarkt-Ausfalllisten decken die 2. Bundesliga und 3. Liga ab. Beide Stände werden als statische Dateien geladen und mit `npm run generate:role-signals` aktualisiert.

## Vereins- und Spielerprofile

`club-profiles/{liga}-{jahr}.json` ergänzt jede archivierte Saison um Transfermarkt-Kaderdaten, Kapitän sowie Zu- und Abgänge samt veröffentlichter Ablöse; der aktuelle Snapshot enthält zusätzlich den heutigen Trainer. `player-careers/{liga}-{jahr}.json` enthält je zugeordnetem Spieler sowohl Gesamtsummen nach Verein als auch Karriereeinsätze, Tore und Vorlagen nach Verein, Saison und Wettbewerb. Die Zuordnung verbindet stabile kicker-IDs mit Transfermarkt-IDs über normalisierte Namen innerhalb desselben Vereins; mehrdeutige Fälle bleiben sichtbar und können über `config/transfermarkt-overrides.json` korrigiert werden. Die bisherigen `{liga}.json`-Dateien bleiben als Alias für die aktuelle Saison bestehen.

Der Import läuft nicht im täglichen Pages-Build. Er ist ein bewusst rate-limitierter, lokal gestarteter Snapshot mit Dateicache, weil die Profilwerte langsamer wechseln und Transfermarkt keine öffentliche API garantiert. Fehlt eine einzelne Liga-Saison, bleiben die kicker-basierten Punkte- und Saisonprofile vollständig nutzbar; nur die externen Profilblöcke werden dann nicht angezeigt.

## Sharding und Übertragung

Die Daten sind nach Liga-Saison statt nach der gesamten Historie geshardet. Ein Seitenaufruf lädt zunächst den Katalog mit dem Profilindex und anschließend genau die ausgewählte Saison. Der Katalog ist unkomprimiert ungefähr 590 KB und per HTTP-Gzip etwa 66 KB groß. Die Saisondateien sind unkomprimiert ungefähr 4–5 MB groß, werden durch HTTP-Gzip wegen der wiederholten Feldnamen aber typischerweise auf etwa 180–250 KB reduziert. Ein Wechsel innerhalb derselben Saison nutzt den Browsercache.

Noch feinere Spieler- oder Spieltagsshards würden die Zahl der Netzwerkanfragen und die Komplexität der Navigation erhöhen, ohne für diesen Datenumfang einen messbaren Vorteil zu bringen.

## Aktualisierungsmodell

Abgeschlossene Spieltage sind fachlich unveränderliche Snapshots. Der tägliche Standardlauf:

1. übernimmt vollständig abgeschlossene Saisons aus dem Repository,
2. lädt die laufende Saison für jede unterstützte Liga,
3. lädt nur Spieltage, deren Endzeit bereits erreicht ist,
4. schreibt die Saisondatei atomar in den Build-Arbeitsbereich,
5. baut und veröffentlicht ein einziges konsistentes Pages-Artefakt.

Eine unvollständige Vorsaison wird nach dem Saisonwechsel weiter aktualisiert, bis alle Spieltage vorhanden sind. Korrekturen an älteren Saisons werden über einen manuellen `--refresh-all`-Lauf bewusst und überprüfbar eingespielt.

## Konsistenz und Fehlerverhalten

- Ein fehlgeschlagener Datenbuild erreicht den Deployment-Job nicht; das vorige Pages-Artefakt bleibt aktiv.
- Quelldaten werden vor dem Schreiben des Katalogs vollständig deserialisiert und normalisiert.
- `null` in numerischen kicker-Feldern wird ausschließlich dort als `0` interpretiert, wo der Quellvertrag dies zulässt.
- Historische Vereinszugehörigkeiten werden aus den tatsächlichen Spieleinsätzen rekonstruiert, weil ältere Saisonstammdaten aktuelle Kader enthalten können.
- Stabile Quell-IDs verbinden Spieler, Vereine, Spiele und Wertungen; Namen dienen nie als Schlüssel.

## Grenzen

- Neue Filter oder Auswertungen müssen mit den Feldern des statischen Vertrags auskommen oder einen neuen Datenbuild erhalten.
- Auf sehr alten Geräten kostet die erstmalige JSON-Dekompression und Aggregation einer Saison etwas CPU und Speicher.
- GitHub Pages liefert Spielerfotos aus dem kicker-Managerspiel und Vereinswappen von Transfermarkt über `/media/` aus. Der Bildcache behält bei Abruffehlern die zuletzt geprüfte Datei.
- Es gibt keine serverseitige Volltextsuche oder nutzerspezifische Zustände. Das entspricht dem öffentlichen Dashboard-Zweck.
