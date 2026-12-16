# Punktespiegel

Punktespiegel zeigt, wie sich Mannschaften und Spieler von Spieltag zu Spieltag
entwickeln. Die App verbindet Ergebnisse und Spielerdaten mit Noten und Punkten
aus dem kicker-Managerspiel für die Bundesliga (`0001`), die 2. Bundesliga
(`0002`) und die 3. Liga (`0003`).

Schreibe UI-Texte, Fehlermeldungen, ARIA-Beschriftungen und Changelog-Einträge
auf Deutsch. Verwende englische Bezeichner im Code.

## Lokal starten

Führe alle Befehle im Repository-Stamm aus. Verwende Node.js 24 wie in der CI.
Installiere die Abhängigkeiten mit `npm ci` und starte Vite mit `npm run dev`.
Für die lokale Entwicklung unter <http://localhost:5173> reichen die
eingecheckten Daten in `frontend/public/data/`.

## Ansichten und Gestaltung

| Ansicht | Zweck und Darstellung |
| --- | --- |
| Überblick (`/`) | Wie steht die Liga nach dem gewählten Spieltag da? Zeige kurze Karten zur Tabellenspitze, zum Tabellenende, zu den Plätzen für Europa, Aufstieg und Abstieg sowie zu Form und Spielern. |
| Spieltag (`/spieltag`) | Was ist an genau diesem Spieltag passiert? Zeige Ergebnisse, beste Elf, Spieler- und Mannschaftswertung, Platzverweise, Torschützen, Scorer und Noten ausschließlich für diese Runde. Jede Spielkachel öffnet als ein einziger Button den Spielbericht, auch beim Klick auf das Vereinslogo. |
| Ligatabelle (`/ligatabelle`) | Wie hat sich die Liga entwickelt? Hier stehen die vollständige Gesamt-, Heim- und Auswärtstabelle, der Platzierungsverlauf und die Kreuztabelle. |
| Wertungen (`/wertungen`) | Wer punktet im kicker-Managerspiel? Vergleiche Spieler, Positionen, Mannschaften und beste Elf. Zeige den aktiven Zeitraum „Gesamt“ oder „Nur Spieltag“. |
| Spieler (`/spieler`) | Spieler suchen, nach Position und Verein filtern, Saison und Historie vergleichen. Das Profil zeigt Einsätze, Noten, Punkte und Karriere. |
| Mannschaften (`/mannschaften`) | Vereine und Positionsgruppen vergleichen. Das Profil zeigt Spiele, Kader und Transfers. |
| Spielbericht (`/spiel/<id>`) | Eine Partie mit Ergebnis, Aufstellungen und Einzelwertungen beider Vereine. |

- Gruppiere die Karten im Überblick nach „Mannschaften“ und „Spieler“.
  Zeige in allen drei Ligen zuerst „Spitze“, „Keller“, „Hochform“,
  „Formtief“, „Angriff“ und „Abwehr“, danach die vier Spielerkarten.
  „Angriff“ zeigt die meisten Tore, „Abwehr“ die wenigsten Gegentore.
  Kennzeichne Europapokalplätze in „Spitze“ und der Ligatabelle.
  Der gewählte Spieltag bestimmt im Überblick nur den Stichtag.
  Einzelne Spieltagswerte wie „Bester“, „Tore“ und „Der Spieltag in Zahlen“
  gehören ausschließlich in die Ansicht „Spieltag“.
- Verwende `InsightTile` aus `frontend/src/components/insights.tsx`. Behalte das durchgehende
  Karoraster (`fui-grid-paper`), die feinen Trennlinien, Überschriften in
  Versalien, Monospace-Werte, Sticker und Fadenkreuze bei. Auf breiten
  Bildschirmen stehen drei Mannschaftskarten und zwei oder vier
  Spielerkarten pro Zeile. Auf dem Telefon lässt sich jede Gruppe
  horizontal durchblättern.
- Zeige unter der Überschrift und dem Zeitraum direkt bis zu fünf Zeilen
  mit Wappen, bei Spielern zusätzlich mit Porträt. Lass „Frage“, „Ergebnis“,
  die Einzelbilanz und den Verlauf des Spitzenreiters weg.
- Verwende für „Punkte“, „Torjäger“, „Vorlagen“ und „Weiße Weste“ die
  Saisonwertungen aus `Dashboard.leaderboards` bis zum Stichtag.
  „Weiße Weste“ zählt Spiele ohne Gegentor für Torhüter.
- Zeige unter den Karten die vollständige Ligatabelle mit `CompactTable`.
  Form, Verlauf und die Umschaltung zwischen Gesamt, Heim und Auswärts
  bleiben in der Ansicht „Ligatabelle“.
- Sortiere die fünf formstärksten und die fünf formschwächsten Vereine nach
  Ligapunkten aus den letzten fünf gespielten Partien. Zeige rechts S/U/N
  mit `FormEntryChip`. Mauszeiger und Tastaturfokus zeigen das Ergebnis.
  Verwende die Platzbereiche aus `zones.ts` als Momentaufnahme der Tabelle.
- Verwende auf dem Spieltag `FixtureTiles` für Partien und `RankList` für
  kurze Listen. Teile `OverviewPlayerTable` und `TeamRanking` mit den
  Wertungen. Zeige in der Mannschaftswertung auf dem Spieltag alle
  Vereine ohne interne Scrollleiste (`TeamRanking expanded`). Vereine
  ohne Wertung stehen als „Offen“ unter den gewerteten Vereinen.
  Die Spieltagsrangliste übernimmt die Höhe der Mannschaftswertung.
  Halte die Punktespalte ohne horizontales Scrollen sichtbar.
  Nutze für die Ligatabelle die vorhandene `DataTable` mit
  Umschalter für Gesamt, Heim und Auswärts. Behalte in Profilen die
  vorhandenen Tabs und die getrennten Ladebereiche bei.
- Prüfe neue Karten auch ohne optionale Spieltagstexte, mit langen Namen,
  bei einem frühen Spieltag und in allen drei Ligen.

## Fußball und Wertungen

- Berechne die Platzierungen im Überblick (`/`) aus den Ergebnissen
  (`standings.ts`). Ein 0:0 zählt als Unentschieden. Fehlt eine der beiden
  Torzahlen, bleibt das Spiel ungewertet.
- Die Ranglisten (`/wertungen`) verwenden `score.totalPoints` aus dem
  Managerspiel (`scoring.ts`). Ordne jede Wertung über `matchId` und
  `playerId` zu. Schreibe die Punkte dem Verein aus `score.teamId` gut.
  Nach einem Wechsel kann `player.teamId` einen anderen Verein bezeichnen.
- „Gesamt“ summiert bis einschließlich des gewählten Spieltags.
  „Nur Spieltag“ berücksichtigt genau diesen Spieltag. Lies `roundCount`
  aus der Saisondatei. Die 3. Liga hat mehr Spieltage als die Bundesliga.
- Vor der ersten Wertung bleibt `latestRound` bei 0, auch wenn die Auswahl
  bereits Spieltag 1 zeigt. Nutze die Funktionen in `rounds.ts`.
- Ein benoteter Einsatz kann null Punkte ergeben. Eine vollständig leere
  Wertungszeile zählt dagegen nicht als Einsatz. Halte
  `score_counts_as_appearance` in Rust und `scoreCountsAsAppearance` in
  TypeScript synchron. Teste beide Fälle bei Änderungen an dieser Logik.

## Daten importieren

- Die Website läuft statisch auf GitHub Pages oder Nginx. Der Rust-Generator
  in `generator/src/main.rs` lädt öffentliche kicker-Daten und schreibt
  `catalog.json` sowie eine Datei je Liga und Saison unter `seasons/`.
  Lade im Browser nur die für die Ansicht benötigten Dateien.
- Korrigiere Importfehler im Generator oder im zuständigen Python-Skript.
  Bearbeite generierte JSON-Dateien nicht von Hand. Teste mit lokalen Daten.
  Ein Generatorlauf ohne Optionen ruft externe Daten ab und ersetzt Dateien.
  Verwende zum Prüfen vorhandener Daten `--validate-only`.
- Ändere den Saisonvertrag gemeinsam in Rust und in
  `frontend/src/lib/data/contracts.ts`. Bei inkompatiblen Änderungen passe
  `SCHEMA_VERSION` und die Prüfung in `snapshots.ts` an. Plane dafür einen
  vollständigen Neuaufbau mit `--refresh-all` ein. Validiere anschließend
  Katalog und Saisondateien zusammen.
- Die Python-Skripte unter `scripts/` ergänzen Profile, Rollen und Ausfälle.
  Behalte Cache und Abrufpausen beim Transfermarkt-Import bei. Lass unklare
  Zuordnungen offen. Hinterlege belegte Korrekturen in
  `config/transfermarkt-overrides.json`.
- Halte API-Schlüssel aus dem Frontend und den veröffentlichten Dateien
  heraus. Beachte für Nachrichten die Quellenfreigaben und die Vorgaben
  zur Verlinkung in [Betrieb und Datenpflege](docs/operations.md).

## Frontend ändern

Die Struktur unter `frontend/src/` beschreibt die
[Frontend-Architektur](docs/frontend-architecture.md).

- `app/` verbindet die Ansichten in `features/`. Features importieren weder
  andere Features noch `app/`. Gemeinsame Komponenten gehören nach
  `components/`, Berechnungen nach `lib/data/`. Nutze vorhandene Bausteine
  aus `@gruberb/fun-ui` und Formatierer aus `utils/`.
- Lade Daten über `lib/data/snapshots.ts` und stelle die berechneten Modelle
  über `lib/data/api.ts` bereit. Verwende in Ansichten `useResource` mit
  `AbortSignal`. Nach einem Filterwechsel darf eine ältere Anfrage weder
  Daten noch Fehler für die neue Auswahl anzeigen.
- Zeige Fehler bei fehlendem Katalog oder fehlender Saison auf Deutsch.
  Tabellen bleiben auch ohne optionale Spieltagstexte oder Profile nutzbar.
- Ergänze neue Pfade in `lib/navigation/routes.ts`, den Routentests und als
  statische Einstiegspunkte in `frontend/vite.config.ts`. Bestehende
  Direktlinks einschließlich `/tabelle` und der alten ID-Parameter bleiben gültig.
  Verwende Pfade wie `/spieler/<id>` und `/mannschaften/<id>`. Liga, Saison
  und Spieltag bleiben URL-Parameter. Nutzeraktionen erzeugen mit `pushState`
  einen Verlaufseintrag. Nutze `replaceState` für Korrekturen und prüfe
  Neuladen, Browser-Zurück, Vorwärts und den Zurück-Button der App.
- Mache in Tabellen und Diagrammen erkennbar, welche Liga, Saison und
  welcher Zeitraum ausgewählt sind. Unterscheide Ligapunkte, Managerpunkte
  und Noten auch auf kleinen Bildschirmen.
- Zeige Ergebnisse mit Doppelpunkt. Stehen beide Vereine im Spielplan,
  gilt Heim:Gast. Steht im Profil nur der Gegner, zeigt `teamResult` die
  eigenen Tore zuerst. Kennzeichne Sieg, Unentschieden und Niederlage auch
  ohne Farbe und für Screenreader verständlich.

## Änderungen prüfen

Ergänze bei Verhaltensänderungen einen Test im betroffenen Modul oder direkt
daneben. Prüfe je nach Änderung die passenden Schritte aus der [CI](.github/workflows/ci.yml).

| Bereich | Befehle im Repository-Stamm |
| --- | --- |
| React und TypeScript | `npm run typecheck`, `npm test --workspace frontend`, `npm run build` |
| Rust | `cargo fmt --all --check`, `cargo clippy --workspace --all-targets --locked -- -D warnings`, `cargo test --workspace --all-targets --locked` |
| Generator und Saisondateien | `cargo run --locked -p punktespiegel-data -- --validate-only` |
| Transfermarkt-Profile | `npm run test:club-profiles` |
| Container | `docker compose config --quiet`, `docker compose build web` |

Prüfe geänderte Ansichten auf schmalen und breiten Bildschirmen sowie per
Tastatur. Teste den Wechsel von Liga und Saison, den direkten Aufruf einer
Detailseite und die Rückkehr zur Liste. Berichte, welche Prüfungen liefen,
welche fehlschlugen und was offenblieb.
