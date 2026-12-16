# Betrieb und Datenpflege

## Lokale Entwicklung

Für UI-Arbeit reichen die mitgelieferten Snapshots:

```bash
npm ci
npm run dev
```

Für einen produktionsnahen statischen Server:

```bash
docker compose up --build
```

Es werden keine Umgebungsvariablen, Secrets oder Datenbankcontainer benötigt.

## Datencompiler

Laufende Saison aktualisieren und abgeschlossene Artefakte wiederverwenden:

```bash
cargo run --locked -p punktespiegel-data
```

Alle Ligen und Jahre neu von der Quelle laden:

```bash
cargo run --locked -p punktespiegel-data -- --refresh-all
```

Nützliche Optionen:

```text
--start-year 2022
--end-year 2026
--leagues 0001,0002,0003
--output frontend/public/data
--concurrency 8
```

Ein vollständiger Lauf ist für Erstaufbau oder historische Korrekturen gedacht. Der tägliche Lauf ruft nur die aktuelle und gegebenenfalls eine noch unvollständige Vorsaison ab.

## Rollen und Ausfälle

Die Website nutzt statische Bundesliga-Rollen und medizinische Ausfallsignale aller drei Ligen. Der Import benötigt nur Python 3 und wird separat gestartet:

```bash
npm run generate:role-signals
```

Er aktualisiert `current-role-signals.json` und `current-availability-signals.json` aus LigaInsider beziehungsweise Transfermarkt. Die erzeugten Snapshots werden zusammen mit einer Änderung eingecheckt.

## Vereins- und Spielerprofile

Die Transfermarkt-Profile werden separat und deutlich seltener als die kicker-Wertungen aktualisiert:

```bash
npm run generate:club-profiles
npm run generate:club-profiles:backfill
```

Der normale Lauf erzeugt `frontend/public/data/club-profiles/{liga}-{jahr}.json` und `frontend/public/data/player-careers/{liga}-{jahr}.json` für die neueste Saison und hält die bisherigen `{liga}.json`-Aliasdateien kompatibel. Der Backfill erzeugt alle im Katalog geführten Saisons. Er verwendet einen identifizierbaren User-Agent, wartet standardmäßig 0,8 Sekunden zwischen gestarteten Netzwerkanfragen und legt Antworten in `.cache/transfermarkt/` ab. Abgebrochene Läufe können deshalb ohne erneutes Laden der bereits vorhandenen Seiten fortgesetzt werden. Mit `--season 2025`, `--all-seasons`, `--leagues 0001`, `--skip-careers`, `--career-workers 4` oder `--delay 1.2` lässt sich der Umfang steuern.

Historische Transfermarkt-Kaderseiten liefern einzelne stabile Biografiefelder nicht immer erneut aus. Der Backfill übernimmt dann Geburtsdatum, Nationalität, Größe und Fuß aus dem aktuellen Snapshot desselben Transfermarkt-Spielers. Eintrittsdatum und vorheriger Verein werden nur ergänzt, wenn der Spieler im aktuellen und historischen Snapshot beim selben Transfermarkt-Verein steht. Das Alter wird am Ende der gewählten Saison berechnet; aktuelle Trainer werden bewusst nicht rückwirkend als historische Trainer ausgegeben. Karriereartefakte enthalten neben Vereinssummen auch Zeilen je Saison und Wettbewerb.

Nicht zugeordnete Vereine und Spieler werden auf stderr ausgegeben und bleiben als `unmatchedSquad` im Vereinsartefakt nachvollziehbar. Eindeutige manuelle Korrekturen gehören nach `config/transfermarkt-overrides.json`; die Website rät keine Zuordnung. Wegen der Last und der nicht garantierten privaten Endpunkte läuft dieser Import nicht im täglichen GitHub-Pages-Workflow. Die erzeugten, geprüften Snapshots werden gemeinsam mit einer Release-Änderung eingecheckt.

## CI

`.github/workflows/ci.yml` prüft bei Push, Pull Request und manuellem Start:

- Rust-Formatierung, Clippy und Tests,
- TypeScript-Typen, Parser-Tests und den Vite-Produktionsbuild,
- Compose-Konfiguration und den statischen Nginx-Build.

Lokal entsprechen dem:

```bash
cargo fmt --all --check
cargo clippy --workspace --all-targets --locked -- -D warnings
cargo test --workspace --all-targets --locked
cargo run --locked -p punktespiegel-data -- --validate-only
npm ci
npm run typecheck
npm run test:club-profiles
npm run build
docker compose config --quiet
docker compose build web
```

## Täglicher Pages-Build

`.github/workflows/pages.yml` läuft täglich um **11:00 UTC**. Ein zweiter Lauf um **14:45 Uhr deutscher Zeit** dient als Absicherung, falls der erste Zeitplan unter hoher GitHub-Last verspätet oder gar nicht ausgelöst wird. Zusätzlich läuft der Workflow bei jedem Push auf `main`. Die täglichen Läufe decken sowohl die üblichen Montagswertungen als auch Donnerstagswertungen nach englischen Wochen ab. Sie lassen sich unter **Actions → Daten aktualisieren und Pages bauen → Run workflow** wiederholen.

Der Workflow:

1. checkt das Repository aus,
2. aktualisiert die laufenden Saisondateien,
3. validiert den statischen Datenvertrag,
4. baut React mit den eingecheckten Profil-Snapshots,
5. stellt den Bildcache wieder her und aktualisiert Wappen und Spielerfotos,
6. lädt `frontend/dist` als Pages-Artefakt hoch,
7. ersetzt die Website nur nach einem vollständig erfolgreichen Build.

Es gibt kein `DATABASE_URL`-Secret; optional sind nur `NEWS_API_KEY` und `ANTHROPIC_API_KEY`. Der Workflow schreibt auch nicht zurück in den Branch und bläht deshalb die Git-Historie nicht täglich auf.

### Wappen und Spielerfotos

Nach dem Vite-Build stellt GitHub Actions `frontend/dist/media` aus dem letzten
Cache wieder her. `scripts/cache_media.py` lädt fehlende und mindestens sieben
Tage alte Bilder. Die Vereinsprofile liefern Transfermarkt-IDs für die Wappen.
Die öffentlichen Saisondateien des kicker-Managerspiels liefern Porträtadressen.
Maßgeblich ist das neueste verfügbare Foto des Spielers beim jeweiligen Verein.
Pro Lauf stehen dafür 15 Minuten und fünf parallele Abrufe zur Verfügung.
HTTP 403 oder 429 stoppt weitere Abrufe beim betroffenen Anbieter für diesen Lauf.

Das Skript dekodiert jedes Bild und ersetzt die WebP-Datei erst nach
erfolgreicher Konvertierung. Die Vereins-ID im Dateinamen trennt Fotos
desselben Spielers bei verschiedenen Vereinen. Nur die Kopien der Saison-
und Spieltagsdaten in `frontend/dist` erhalten lokale Pfade unter `/media/`.
Fehlt ein Bild beim ersten Abruf, zeigt die Oberfläche ein Kürzel.
Auch bei vollständig leerem Bildcache werden aktuelle Ergebnisse veröffentlicht.

Bei einem leeren Actions-Cache liest das Skript den veröffentlichten
Bildindex unter `https://punktespiegel.org/media/index.json`. Scheitert
ein Abruf beim kicker, übernimmt es das bisher veröffentlichte Bild.
Kann es ein zuvor veröffentlichtes Bild nicht wiederherstellen,
bricht der Build vor dem Upload ab. Die letzte Veröffentlichung bleibt online.

### Nachrichtenabgleich

Der gleiche tägliche Lauf aktualisiert `data/news.json`. Ohne weitere Einrichtung liest er ausschließlich die offiziellen Liga- und Team-RSS-Feeds von kicker und ordnet den kicker-Feedkatalog den Vereinen der aktuellen drei Ligen zu. Sportschau, Bundesliga.com, Sky Sports, ESPN, BBC Sport und The Guardian bleiben als mögliche Quellen konfiguriert, werden aber nicht öffentlich ausgegeben, solange keine anbieterspezifische Wiederverwendungsfreigabe dokumentiert ist. Der eingecheckte Rollensnapshot liefert unabhängig davon direkte LigaInsider-Links und aktuelle Mannschaftsthemen; er wird bei Bedarf mit `npm run generate:role-signals` aktualisiert.

Freigegebene zusätzliche RSS-Anbieter werden kommasepariert über `NEWS_APPROVED_RSS_SOURCES` aktiviert; akzeptiert werden die dokumentierten Feed-IDs, Quellnamen oder Domains. `NEWS_API_KEY` allein aktiviert keine öffentliche Ausgabe. Dafür muss zusätzlich `NEWS_API_PUBLISHING_APPROVED=true` gesetzt und jeder zugelassene Publisher in `NEWS_APPROVED_RSS_SOURCES` aufgeführt sein. Diese Schalter sind keine Rechteerteilung, sondern setzen eine zuvor dokumentierte Freigabe und einen produktionsgeeigneten NewsAPI-Tarif voraus.

Der Generator durchsucht Überschrift und Kurzbeschreibung der letzten 14 Tage. Spieler werden nur über ihren vollständigen Namen oder einen zusätzlich durch den aktuellen Verein abgesicherten Nachnamen zugeordnet; Teamfeed-Artikel bleiben als Vereinskontext gekennzeichnet. Gespeichert und angezeigt werden höchstens 15 eindeutige Links je Spieler oder Verein mit Datum, Quelle, Überschrift und Ziel-URL. Artikeltexte und Bilder werden nicht kopiert.

Jeder Abruf erhält in `feeds` einen Status (`ok`, `error` oder `unmapped`) samt Abrufzeit und Zahl der gelesenen beziehungsweise akzeptierten Einträge. Ein einzelner ausgefallener Feed stoppt den Lauf nicht. Jeder Lauf ersetzt den vorherigen RSS-Stand vollständig. Sind alle Quellen nicht erreichbar, schreibt der Generator ein frisches, leeres Nachrichtenartefakt mit Fehlerstatus, damit alte kicker-Inhalte nicht archiviert oder als aktuell ausgeliefert werden. Für einen separaten lokalen Abgleich genügt `cargo run --locked -p punktespiegel-data -- --news-only`.

Die kicker-Spielerarchive und internen APIs werden nicht gescrapt. Der Browser verlinkt bekannte stabile Archiv-Slugs direkt; bei nicht verifizierten Slugs bietet er eine klar bezeichnete, auf kicker beschränkte Suche an. Für kicker-RSS-Treffer müssen die sichtbare Quellenangabe und der direkte, ungeframte Link erhalten bleiben; Bilder werden nicht übernommen. Vor einer kommerziellen oder weitergehenden systematischen Nutzung ist eine Syndizierungsfreigabe einzuholen.

### Spieltagstexte

Nach den Nachrichten schreibt derselbe Lauf je Liga-Saison `data/insights/<saison-id>.json`. Für jeden gespielten Spieltag berechnet der Generator Kandidaten (Tabellenführer, Formtabelle, Torjäger, Punkte pro Million Marktwert, punktbester Spieler, Tore des Spieltags, höchster Sieg, torreichstes Spiel, größter Sprung und Absturz, Mehrfachtorschützen, Serien, ungeschlagene und sieglose Teams, Zu-null-Spiele) samt festen deutschen Vorlagentexten. Die Ansicht „Spieltag“ zeigt die Torkarte und bis zu vier Kennzahlen. Fehlt die Torkarte, berechnet der Browser sie aus den abgeschlossenen Partien.

Ist das Secret `ANTHROPIC_API_KEY` gesetzt, wählt Claude die Karten aus und formuliert Frage und Satz über strukturierte Ausgabe. Jeder Modelltext wird gegen die Fakten seines Kandidaten geprüft: Jede Zahl muss in den Fakten stehen, jeder genannte Verein oder Spieler muss zum Kandidaten gehören, Zahlwörter, Markdown, Ausrufezeichen und überlange Texte werden verworfen. Ein verworfener Text behält die Vorlage. Ohne Schlüssel erscheinen ausschließlich Vorlagentexte.

Einträge sind über einen Hash der Fakten zwischengespeichert. Das Modell wird nur für neue oder geänderte Spieltage gefragt, höchstens dreimal je Spieltag und höchstens `--insights-model-budget` Mal je Lauf (Standard 6, neueste Spieltage zuerst). Der Pages-Workflow sichert `data/insights` deshalb mit `actions/cache` zwischen den Läufen; die Dateien sind nicht eingecheckt. Weitere Optionen: `--insights-model` (Standard `claude-opus-5-5`), `--insights-effort` (Standard `low`) und `--insights-only`, das nur die Texte aus vorhandenen Saisondateien neu baut:

```bash
ANTHROPIC_API_KEY=… cargo run --locked -p punktespiegel-data -- --insights-only
```

## GitHub Pages aktivieren

1. Repository **Settings → Pages** öffnen.
2. Unter **Build and deployment** die Quelle **GitHub Actions** wählen.
3. Den Workflow einmal manuell starten.
4. Die in der `github-pages`-Umgebung angezeigte URL prüfen.

Vite erzeugt Asset- und Datenpfade relativ zur Domainwurzel. Das unterstützt feste Einstiegspfade wie `/spieler` und `/mannschaften` auf `punktespiegel.org` und im lokalen Nginx-Container. Eine Veröffentlichung unter einem Unterpfad wie `/punktespiegel/` benötigt dagegen einen entsprechend angepassten Vite-`base` und passende Routeneinstiegspunkte.

## Saisonwechsel

Der tägliche Generator erkennt eine noch nicht vollständige Vorsaison anhand `latestRound < roundCount` und schließt sie weiter ab. Sobald sie vollständig ist, sollte einmal manuell mit `--refresh-all` gebaut und der aktualisierte Snapshot in den Branch übernommen werden. Danach wird diese Saison in allen täglichen Läufen unverändert wiederverwendet.

## Fehlerdiagnose

Typische Fehler stehen direkt im Actions-Schritt **Statische Daten aktualisieren**:

- HTTP-Fehler: Quelle vorübergehend nicht erreichbar; Workflow später erneut starten.
- Vertragsfehler: Quellformat hat sich geändert; Rust-Struktur und `schemaVersion` anpassen.
- unvollständige beste Elf: Für den ausgewählten Spieltag gibt es noch nicht genug gewertete Spieler; kein Pipelinefehler.
- unvollständiger Profil-Snapshot: Zuordnungsausgabe des lokalen Transfermarkt-Laufs prüfen, eindeutige Fälle als Override festlegen und den gecachten Lauf wiederholen.
- fehlende Bilder: externer Mediendienst oder einzelne Bild-ID; Wertungsdaten bleiben intakt.

Ein fehlgeschlagener Lauf verändert die veröffentlichte Website nicht. Für ein Rollback genügt es, einen früheren Commit erneut über den Pages-Workflow zu bauen.
