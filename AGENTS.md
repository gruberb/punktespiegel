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

## Fußball und Wertungen

- Berechne die Ligatabelle im Überblick (`/`) aus den Ergebnissen
  (`standings.ts`). Ein 0:0 zählt als Unentschieden. Fehlt eine der beiden
  Torzahlen, bleibt das Spiel ungewertet.
- Die Ranglisten (`/tabelle`) verwenden `score.totalPoints` aus dem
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
  Direktlinks müssen Filter und Detail-IDs beim Neuladen behalten.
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
