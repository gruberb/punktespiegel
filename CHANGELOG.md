# Changelog

Alle wesentlichen Änderungen an Punktespiegel werden in dieser Datei dokumentiert.

## [Unveröffentlicht]

### Geändert

- GitHub Pages liefert Vereinswappen und Spielerfotos direkt über punktespiegel.org aus. Bei fehlgeschlagenen Aktualisierungen bleiben die bisherigen Bilder erhalten.

## [1.35.0] – 2026-12-16

### Geändert

- Der Überblick gruppiert Mannschaften und Spieler in getrennten Karten und zeigt die Ligatabelle. Die Spielerwertungen für Punkte, Tore, Vorlagen und Weiße Westen gelten für die Saison bis zum gewählten Spieltag.
- „Spieltag“ zeigt die Ergebnisse, Tore, Statistiken und Ranglisten des gewählten Spieltags. Die Mannschaftswertung zeigt alle Vereine. Die Spieltagsrangliste ist gleich hoch und zeigt die Punkte ohne horizontales Scrollen.
- „Ligatabelle“ bündelt Tabellenvarianten, Form und direkte Vergleiche. „Wertungen“ enthält die Managerpunkte.
- Jede Partie öffnet sich über die gesamte Spielkachel. Eigene Pfade für Detailseiten unterstützen Direktlinks sowie Zurück und Vorwärts im Browser.

## [1.34.0] – 2026-11-06

### Geändert

- Spieler- und Mannschaftsprofile zeigen das Ergebnis aus Sicht des eigenen Vereins (eigene Tore zuerst, z. B. 0:3 bei einer Auswärtsniederlage) mit einem Marker für Sieg (S), Unentschieden (U) oder Niederlage (N). Bisher stand dort das Heimteam zuerst, was bei Auswärtsspielen leicht als Sieg gelesen wurde.
- Ergebnisse nutzen überall den Doppelpunkt (2:0) statt des Gedankenstrichs.

## [1.33.3] – 2026-10-13

### Geändert

- Die Oberfläche nutzt `@gruberb/fun-ui` 1.0.2, das den Hover-Fehler der Umschalter selbst behebt. Die lokale CSS-Korrektur entfällt.

## [1.33.2] – 2026-10-13

### Behoben

- Umschalter (z. B. Gesamt/Heim/Auswärts): Der schwarze Hintergrund der gewählten Option bleibt beim Darüberfahren erhalten.
- Tabellenart in der Formtabelle: Die Auswahl springt sofort um, die Tabelle zieht danach nach.

## [1.33.1] – 2026-10-13

### Geändert

- Die Oberfläche nutzt `@gruberb/fun-ui` 1.0.1 aus der npm-Registry statt eines Git-Commits. Keine sichtbare Änderung.

## [1.33.0] – 2026-10-12

### Geändert

- Telefone: Liga-, Saison- und Spieltagsauswahl sitzen jetzt in der Kopfleiste zwischen Logo und Menü. Der Chip zeigt den gewählten Spieltag (bzw. die Saison) mit Liga und Saison darüber; die Pfeile schalten weiter.
- Die Kopfleiste zeigt auf Telefonen nur das Logo-Zeichen. Seitenköpfe verlieren die doppelte Überzeile; Spieler- und Mannschaftsprofile beginnen direkt unter der Kopfleiste.
- Der mitlaufende Seitenkopf entfällt, da die Auswahl dauerhaft in der Kopfleiste steht.

### Behoben

- iPhone: Das Auswahlblatt öffnet nicht mehr sofort die Ligaliste. Der Titel des Blatts erhält den Fokus statt des ersten Auswahlfelds.

## [1.32.2] – 2026-10-12

### Geändert

- Überblick auf Telefonen: Die Einblick-Karten sind kompakter und lassen sich seitlich wischen; die nächste Karte ist angeschnitten sichtbar. Tabellen und Zahlen folgen direkt darunter statt nach sechs ganzen Karten.
- „Der Spieltag in Zahlen“ zeigt auf Telefonen zwei kompakte Kacheln pro Zeile.

### Behoben

- Abstand zwischen den Einblick-Karten und dem folgenden Abschnitt auf allen Bildschirmgrößen.

## [1.32.1] – 2026-10-12

### Behoben

- Der aktive Eintrag im mobilen Menü füllt die ganze Breite.
- Einheitlicher Seitenkopf auf allen Datenseiten: Liga und Saison als Überzeile, gleiche Ausrichtung der Auswahl am Titel und gleicher Abstand zum Inhalt. Der Überblick verwendet keinen abweichenden Rasterkopf mehr.
- Spielkacheln zeigen die Anstoßzeit wieder in kleiner Monoschrift und ohne Zeilenumbruch. Auf Telefonen sind die Kacheln kompakter, ohne Vereinslogos und drei pro Zeile.

## [1.32.0] – 2026-10-12

### Geändert

- Mobile Navigation: Auf Bildschirmen bis 860 px ersetzt eine schmale Kopfleiste mit Menü-Schaltfläche die untere Tab-Leiste. Das Menü öffnet sich als Seitenleiste mit allen Bereichen sowie Über Punktespiegel, Daten & Methodik, Quellen und FAQ.
- Auf Telefonen (bis 600 px) ersetzt eine einzelne Zeile aus Zurück, Auswahl-Chip und Weiter die gestapelten Auswahlfelder. Die Pfeile schalten den Spieltag (bzw. die Saison) weiter; das Chip öffnet ein Auswahlblatt für Liga, Saison und Spieltag.
- Kompakterer Seitenkopf auf Telefonen. Titel und Auswahl bleiben unter der Kopfleiste haften, blenden sich beim Abwärtsscrollen aus und beim Aufwärtsscrollen wieder ein.
- Die Fußzeile blendet auf kleinen Bildschirmen die Seitenlinks aus, da das Menü sie enthält.
- Desktop-Layout und Seitenleiste bleiben unverändert.

### Geprüft

- Neue React-Tests für Auswahlzeile, Menü und Scrollrichtung.

## [1.31.1] – 2026-10-09

### Behoben

- Einheitliche Ladeanzeige in allen Datenansichten: Profilköpfe und Tabs bleiben stehen, Inhaltsbereiche zeigen einen Spinner innerhalb ihrer bisherigen Fläche. Alte Ergebnisse sind unsichtbar und gesperrt; zusätzliche Ladebanner verschieben das Layout nicht mehr.

## [1.31.0] – 2026-10-09

### Geändert

- Alle Datenansichten verwenden lokale Lade- und Fehlerbereiche. Filter, Tabs und Zurück-Navigation bleiben verfügbar.
- Tabellen und Ranglisten behalten vorherige Inhalte während eines Auswahlwechsels sichtbar, kennzeichnen sie als veraltet und deaktivieren deren Navigation bis zur neuen Antwort.
- Mannschaftsprofile laden Saisonspiele und Vereinszusätze getrennt. Spieltag-Einblicke, Tabellen, Ranglisten und beste Elf blockieren sich nicht mehr gegenseitig.
- Architektur-Dokumentation beschreibt Ladegrenzen für jede Ansicht und den gemeinsamen Download-Cache.

### Geprüft

- Zusätzliche React-Tests für erhaltene DOM-Knoten, deaktivierte alte Inhalte, Identitätswechsel, Fehlererholung und unabhängige Teilansichten.

## [1.30.0] – 2026-10-09

### Hinzugefügt

- Einklappbare Desktop-Seitenleiste mit gespeicherter Auswahl und zugänglichen Icon-Links.
- Direkte Navigation über Spielernamen, Vereinsnamen, Gegner, Ergebnisquadrate, Form-Chips und Spielergebnisse zum passenden Profil oder Spielbericht.
- React-Interaktionstests für unabhängige Ladebereiche, schnelle Saisonwechsel, Navigation und Seitenleiste.

### Geändert

- Spielerprofil lädt Saisonverlauf, Saisonhistorie und Profilergänzungen unabhängig. Beim Saisonwechsel bleiben Profilkopf, Tabs und Historie sichtbar.
- Gemeinsame Entity-Links erhalten Filter und IDs auch beim Öffnen in einem neuen Tab.
- Frontend-Dokumentation beschreibt Ladegrenzen, Fehlerverhalten, Navigation und Sidebar-Zustand.

### Behoben

- Langsame oder fehlende Profil- und Archivdateien blockieren verfügbare Saisondaten nicht mehr.
- Fehlgeschlagene Saison-Downloads können bei einer späteren Auswahl erneut geladen werden.
- Klicks auf verschachtelte Team- oder Spiel-Links lösen keine zusätzliche Navigation der Elternzeile aus.

## [1.29.0] – 2026-10-09

### Hinzugefügt

- Dokumentation der React-Architektur mit Feature-Zuständigkeiten, Zustandsverantwortung, Datenflussdiagrammen und Anleitung für neue Ansichten und Abfragen.
- Automatische Prüfungen der Import-Grenzen und Importzyklen sowie Tests für Abbruch und Fehler bei Datenabfragen.

### Geändert

- Frontend nach den Prinzipien von Bulletproof React in App-Komposition, eigenständige Features, gemeinsame Komponenten und Datenmodule aufgeteilt.
- Generische UI-Bausteine wie AppShell, Tabellen, Popovers und Ladezustände verwenden die gemeinsame fun-ui-Bibliothek. Die Abhängigkeit ist auf einen veröffentlichten Git-Commit festgelegt und benötigt kein lokales Nachbarprojekt.
- Datenabfragen nutzen einen gemeinsamen React-Hook; Snapshot-Cache und bestehende Berechnungen bleiben erhalten.

### Behoben

- Abgebrochene oder überholte Abfragen überschreiben weder Daten noch Ladezustand einer neueren Auswahl.
- Direkte Spielbericht-Links behalten ihre Match-ID bei der initialen Saisonauflösung und beim Neuladen.
- Transitive Build-Abhängigkeit `source-map-js` auf die gepatchte Version aktualisiert.

## [1.28.1] – 2026-10-09

### Geändert

- Favicon, Logo, App-Icons und Vorschaubild (Open Graph) nutzen die neue Palette „Welcome home“: Aubergine statt Schwarz, Leinenpapier als Fläche, Regenbogenstreifen statt Pastellverlauf. PNG-Dateien neu gerendert.

## [1.28.0] – 2026-10-09

### Geändert

- Neue Farbpalette „Welcome home“: Leinenpapier, Aubergine als Tinte, Azurblau als Akzent sowie Salbeigrün, Kadmiumrot und Chromgelb für Siege, Niederlagen und Positionen. Die Sticker im Überblick tragen Streifen im Regenbogen-Look.

### Entfernt

- Dunkles Design und der Umschalter in der Seitenleiste. Punktespiegel gibt es nur noch im hellen Design.

## [1.27.0] – 2026-10-07

### Hinzugefügt

- Eigener Menüpunkt „Spieltag“ unter `/spieltag`: alle Ergebnisse eines Spieltags als kompakte Kacheln mit Anstoß, Logos und Ergebnis, darunter „Spieltag kompakt“. Jede Kachel öffnet den Spielbericht.

### Geändert

- Der Spielbericht zeigt die übrigen Spiele des Spieltags als umbrechende Kacheln statt als seitlich scrollende Leiste.
- Im Spielbericht beginnen Mannschaftsvergleich und Aufstellung auf gleicher Höhe; die rechte Spalte hat eine eigene Überschrift.
- Der Überblick konzentriert sich auf Spieltagskarten, Kennzahlen, Formtabelle, Verlauf und Kreuztabelle; Ergebnisse und Ranglisten stehen auf der Spieltagsseite.

## [1.26.0] – 2026-10-06

### Hinzugefügt

- Spielbericht unter `/spiel`: Ergebnis mit Tabellenplatz nach dem Spiel, Aufstellung auf dem Spielfeld mit kicker-Noten, Toren, Vorlagen, Platzverweisen und Spieler des Spiels, Einwechslungen, Mannschaftsvergleich (Ø-Note, Managerpunkte, Vorlagen, eingesetzte Spieler, Platzverweise) und alle Spielerpunkte. Eine Leiste wechselt zwischen den Spielen des Spieltags.
- Spiele des Spieltags, Kreuztabellenzellen und die Spiele im Mannschaftsprofil öffnen den Spielbericht.
- „Spieltag kompakt“ im Überblick: Spieler des Tages, Elf des Tages, Platzverweise sowie Torschützen, Scorer, Top-Torhüter und Top-Feldspieler nach Notenschnitt.
- Heim- und Auswärtstabelle als Umschalter an der Formtabelle.
- Mannschaftsprofile gliedern sich in die Reiter Spiele, Kader und Transfers; Kopf und Vereinsdaten bleiben auf jedem Reiter sichtbar.

### Geändert

- Der Überblick zeigt im Kopf nur noch den Spieltag, ohne „von 34“.
- Die Seitenleiste enthält nur noch die Hauptbereiche; Infoseiten bleiben über die Fußzeile erreichbar.
- Spiele des Spieltags klappen nicht mehr auf, sondern öffnen den Spielbericht.

## [1.25.0] – 2026-10-01

### Hinzugefügt

- Drei weitere Spieltagskarten: „Form“ (meiste Punkte der letzten fünf Spieltage), „Torjäger“ (meiste Saisontore) und „Wert“ (Punkte pro Million Euro Marktwert, ab der Hälfte der bisherigen Spieltage). Der Überblick zeigt sechs Karten in zwei Reihen.
- Listenkarten zeigen über den letzten fünf Spieltagen eine Saisonzeile, etwa Bilanz und „vorn seit ST 3“ oder Punkteschnitt und besten Spieltag. Die Karten bleiben so über die ganze Saison gleich hoch.
- Die Felder „Ausgang je Spiel“ zeigen beim Überfahren oder Fokussieren die Partie mit beiden Vereinen und dem Ergebnis.

### Behoben

- Das Aufklappen eines Spiels unter „Spiele des Spieltags“ verschiebt keine Anstoßzeiten mehr in die andere Spalte; die Trennlinie bleibt stehen.
- Geänderte Kartenauswahl baut zwischengespeicherte Spieltage neu auf.

## [1.24.0] – 2026-10-01

### Hinzugefügt

- Spieltagskarten im Überblick: Drei Karten (etwa Tabellenspitze, punktbester Spieler, Tore des Spieltags) mit Frage, Ergebnis, letzten Ergebnissen beziehungsweise Punkten je Spieltag sowie vier Kennzahlen unter „Der Spieltag in Zahlen“. Karten und Kennzahlen zeigen Vereinslogos und Spielerporträts und öffnen das jeweilige Profil.
- Der Datencompiler erzeugt die Spieltagskarten in `data/insights`. Alle Zahlen werden aus den kicker-Daten berechnet. Mit dem optionalen Secret `ANTHROPIC_API_KEY` wählt Claude die Karten aus und formuliert Frage und Satz; jede Zahl und jeder Vereins- oder Spielername wird gegen die berechneten Werte geprüft, sonst gilt ein fester Vorlagentext. Neue Optionen: `--insights-only`, `--insights-model`, `--insights-effort`, `--insights-model-budget`.
- Die Formtabelle zeigt beim Überfahren oder Fokussieren eines Formfelds Spieltag, Gegner und Ergebnis.
- Die Kreuztabelle zeigt beim Überfahren oder Fokussieren einer Zelle Spieltag, Datum, beide Vereine und das Ergebnis und hebt Heim- und Auswärtsteam hervor.

### Geändert

- Neues Erscheinungsbild für alle Ansichten, Profile und Infoseiten: Seitenleiste statt Kopfzeile, Papier- und Tintentöne mit Haarlinien, Archivo und IBM Plex Mono als selbst gehostete Schriften, quadratische Bedienelemente und schwarze Ergebnisfelder. Hell und Dunkel bleiben wählbar.
- Neues Logo, Favicon, App-Symbole und Vorschaubild. `scripts/render-brand-assets.sh` erzeugt die PNG-Dateien aus den SVG-Quellen.
- Die Überblickseite beginnt mit dem Spieltag als Titel; die Spiele des Spieltags stehen in zwei Spalten, die Kreuztabelle nutzt die volle Breite.
- Die Formtabelle verzichtet auf die zusätzliche Punktsumme neben den letzten fünf Spielen.
- Die Fußzeile enthält nur noch Links.

### Entfernt

- Die Acorn-Designtokens und die Noto-Sans-Schriftdateien.

## [1.23.0] – 2026-09-14

### Entfernt

- Das gesamte lokale Empfehlungssystem: Classic-/Interactive-Prognosen, Kaderoptimierung, Winterläufe, Baseline, Audits, generierte Empfehlungen, Modellkonfiguration und Python-Modellabhängigkeiten. Der eigenständige Rollen- und Ausfallimport für die Website bleibt erhalten und benötigt nur die Python-Standardbibliothek.
- Der ungenutzte LigaInsider-Leistungsbenchmark samt Import und statischer Datei.

## [1.22.0] – 2026-09-14

### Geändert

- Spieler und Topspieler sind in einer gemeinsamen Spieleransicht zusammengeführt. „Saison“ und „Historie“ wechseln die Statistikspalten und behalten Suche sowie Positions- und Vereinsfilter bei; frühere Topspieler-Links öffnen die historischen Spalten.
- Sobald eine Saison Wertungen enthält, sortiert die Spieleransicht standardmäßig nach Saisonpunkten; davor nach Vorsaisonpunkten. Historische Durchschnittswerte und Preis-Leistung bleiben getrennt von aktuellen Saisonwerten erkennbar.
- Spielerprofile öffnen zuerst „Punkte & Spiele“; „Profil & Karriere“ steht an zweiter Stelle.
- Der primäre tägliche Datenimport startet um 11:00 UTC. Der zusätzliche Lauf um 14:45 Uhr deutscher Zeit bleibt bestehen.
- Der lokale Empfehlungsgenerator berücksichtigt historische Classic-Kaderregeln, realisierte Spieltage und die Stärke der Interactive-Bank; Wintertransfers sind optional. Ein historischer Interactive-Optimierungs-Audit ergänzt die Bundesliga-Auswertung.

### Entfernt

- Veraltete Layout-Styles, ungenutzte Typen und Funktionen sowie doppelte Modell-Voreinstellungen. Die Konfiguration verwendet die mitgelieferte `defaults.json` mit optionalen lokalen Überschreibungen.

### Bekannte Einschränkungen

- Die gespeicherten Empfehlungen für die 2. Bundesliga und 3. Liga reichen noch bis Spieltag 1, während die Saisondateien bereits Spieltag 2 enthalten. Vier lokale Aktualitätsprüfungen schlagen deshalb fehl; Empfehlungen werden nicht mit der Website ausgeliefert.

## [1.21.2] – 2026-08-31

### Behoben

- Leere, vom Anbieter vorab angelegte Spielerwertungen markieren einen Spieltag nicht mehr als bereits importiert. Ergebnisse ohne veröffentlichte Noten und Managerpunkte bleiben dadurch als noch ausstehend erkennbar.
- Der tägliche Pages-Datenlauf verwendet dokumentiert die deutsche Zeitzone und erhält um 14:45 Uhr deutscher Zeit einen zweiten Ausführungszeitpunkt als Absicherung gegen stark verspätete oder ausgelassene GitHub-Zeitpläne.

## [1.21.1] – 2026-08-24

### Behoben

- Die App startet mit der Bundesliga und zeigt beim Öffnen sowie nach einem Ligawechsel automatisch den neuesten bereits gespielten Spieltag. Hat die aktuelle Bundesliga- oder Zweitligasaison noch nicht begonnen, wird stattdessen der letzte Spieltag der Vorsaison angezeigt.

## [1.21.0] – 2026-08-19

### Hinzugefügt

- Die Spielerübersicht zeigt eine sortierbare Spalte „Punkte Vorsaison“. Sie folgt Spielern auch über einen Ligawechsel hinweg und entfällt vollständig, wenn für die gewählte Saison noch kein Vorjahresarchiv existiert.

### Geändert

- Saisonpunkte tragen jetzt die kompakte Saison im Spaltentitel, etwa „Punkte 25/26“, statt eines Spieltag-Zwischenstands.
- Saisons mit Wertungen sortieren Spieler standardmäßig nach Punkten. Vor dem ersten Spieltag gilt die Fußballreihenfolge Torwart, Abwehr, Mittelfeld und Sturm; innerhalb einer Position sowie bei gleichen Punktzahlen wird alphabetisch sortiert. Mannschaftsprofile verwenden dieselben Regeln innerhalb ihrer Positionsgruppen.

## [1.20.0] – 2026-08-19

### Geändert

- Die Spielerübersicht ist jetzt saisonbasiert wie die Mannschaftsübersicht: Sie zeigt immer die kumulierten Punkte bis zum letzten importierten Spieltag und verzichtet auf den separaten Spieltagfilter sowie den Umschalter „Bis/Nur Spieltag“.
- Spieler-URLs enthalten keinen wirkungslosen Spieltagparameter mehr. Der kompaktere Tabellenaufbau schafft besonders auf kleineren Bildschirmen mehr Platz für Namen und Saisonwerte.

### Behoben

- Vor dem ersten Spieltag zeigt die Spielerübersicht den vollständigen Saisonkader mit Nullwerten, statt alle Spieler ohne vorhandene Wertung auszublenden.

## [1.19.0] – 2026-08-19

### Hinzugefügt

- „Leistungsdaten nach Verein“ schlüsselt die Transfermarkt-Karriere jetzt nach Verein, Saison und Wettbewerb auf; Einsätze, Tore und Vorlagen bleiben mit einer verlässlichen Gesamtsumme vergleichbar.

### Geändert

- Die bisherige Tabellen-, Form- und Spieltagsansicht ist jetzt der „Überblick“. Die bisherigen Ranglisten und Wertungskarten stehen unter dem eindeutiger benannten Navigationsziel „Tabellen“.

### Behoben

- „Im Verein seit“ bleibt in historischen Spieler- und Mannschaftsprofilen sichtbar, wenn der Spieler damals bereits beim selben Verein war. Die angezeigte Dauer wird am Ende der gewählten Saison statt immer am heutigen Datum berechnet.

## [1.18.0] – 2026-08-18

### Hinzugefügt

- Vereins- und Spielerprofile sind für alle Liga-Saisons von 2022/23 bis 2026/27 saisoniert hinterlegt. Der wiederaufnehmbare Backfill behält die bisherigen Dateinamen als Alias der aktuellen Saison bei.
- Spielerprofile trennen Profil, Nachrichten und Vereinslaufbahn in einem eigenen Tab von den archivierten Saisonpunkten und einzelnen Spieleinsätzen.

### Geändert

- Die mobile Navigation nutzt nach dem Wegfall des Fantasy-Bereichs die verfügbare Breite wieder gleichmäßig für ihre fünf Ziele.

### Behoben

- Historische Saisonwechsel laden jetzt die zugehörigen Kader-, Transfer-, Bio- und Karriere-Snapshots statt nur die kicker-Wertungen. Archivierte Altersangaben werden auf das Saisonende bezogen; fehlende stabile Biografiefelder können aus dem aktuellen Spielerprofil ergänzt werden.
- Fehlende Rückennummern verschieben Portrait und Spielernamen in Kadertabellen nicht mehr. Die Archiv-Gesamtsumme bleibt im dunklen Design dunkel, und Profilkennzahlen passen auf Mobilgeräten ohne horizontale Bildlaufleiste in drei gleich breite Spalten.

## [1.17.0] – 2026-08-18

### Hinzugefügt

- Mannschaftsprofile sind zum digitalen Saisonheft ausgebaut: Trainer, Kapitän, gesamter Kader nach Position, Alter, Nationalität, Größe, Vereinszugehörigkeit, Vertragslaufzeit und Transfermarkt-Marktwert stehen neben den kicker-Punkten. Eine mögliche Startelf nutzt vor Saisonbeginn den LigaInsider-Rollensnapshot und wird nach dem Anpfiff aus den häufigsten tatsächlichen Startelfeinsätzen abgeleitet.
- Zu- und Abgänge der aktuellen Saison erscheinen je Verein mit abgebendem beziehungsweise aufnehmendem Club und der veröffentlichten Ablöse, Leihe oder Ablösefreiheit.
- Spielerprofile zeigen Geburtsdatum, Alter, Nationalität, Größe, Fuß, Rückennummer, Vertragslaufzeit, Zeit im Verein und Transfermarkt-Marktwert. Karrierewerte listen alle erfassten Vereine mit Einsätzen, Toren und Vorlagen sowie einer Gesamtsumme.
- `scripts/fetch-club-profiles.py` erzeugt die statischen Vereins- und Spieler-Snapshots für alle drei Ligen. Der Import ist rate-limitiert, wiederaufnehmbar gecacht, meldet offene kicker-/Transfermarkt-Zuordnungen und unterstützt feste Korrekturen über `config/transfermarkt-overrides.json`.

### Geändert

- Texte, Metadaten, Manifest und Social Preview richten Punktespiegel als Statistik- und Profilangebot statt als Fantasy-Kaderprodukt aus. Die Topspieler-Seite bleibt als Form- und Marktwertanalyse erhalten.
- Der Empfehlungsgenerator bleibt vollständig als lokales Werkzeug unter `recommender/` erhalten. Seine Artefakte liegen jetzt unter `recommendations/`; das v1-Vergleichsmodell und seine Tests sind aus dem Frontend nach `scripts/` verschoben.

### Entfernt

- Die Seite „Fantasy Team“ samt Navigation, Kader-/Spieltagansichten, Mannschaftsmeldungen und URL-Zustand wurde aus der Website entfernt. Der alte Pfad `/fantasy-team` führt kompatibel zu den Mannschaften.
- Torschützen und Vorlagengeber werden in der Spieltagsübersicht nicht mehr anhand lokaler Empfehlungskader hervorgehoben. Empfehlungstypen, Loader, CSS und ausgelieferte Empfehlungssnapshots sind aus dem Frontend entfernt.

## [1.16.0] – 2026-08-17

### Geändert

- Der Empfehlungsgenerator ist vom 3768-zeiligen Einzelskript in das Python-Paket `recommender/` mit klar getrennten Modulen umgebaut (Daten, Features, Prognose, Baseline-Ensemble, Optimierung, Artefakte, Validierung, Winterlauf, CLI). Die erzeugten Artefakte sind byte-identisch zur vorherigen Version; der Umbau wurde über den deterministischen Lauf (feste Seeds) gegen die eingecheckten Artefakte verifiziert.
- Liga-Regeln liegen jetzt als Konfiguration unter `config/recommender/` mit je einer Datei für Bundesliga, 2. Bundesliga und 3. Liga (Budgets, Ligastufe, Winterrunde, Transferlimits inklusive der ab 2026 geltenden vier Interactive-Transfers) sowie `defaults.json` für spielweite Kaderregeln und Modell-Voreinstellungen. Alle Felder sind dort dokumentiert.
- Der Generator läuft eigenständig: `uv run --frozen python -m recommender` mit `--data-dir`, `--config-dir`, `--recommendation-output-dir` und wiederholbarem `--league`-Filter; das Training nutzt weiterhin die Historie aller Saisons, sodass gefilterte Läufe dieselben Artefakte erzeugen wie vollständige.

### Entfernt

- `scripts/generate-interactive-v2.py` (ersetzt durch das Paket) und `scripts/generate-manager-recommendations.ts`: Der v1-Artefaktschreiber überschrieb im Sammelbefehl kurzzeitig die ausgelieferten Empfehlungen mit für die App unlesbaren modelVersion-1-Dateien, bevor der v2-Lauf sie erneut ersetzte. Das v1-Modell selbst bleibt als Ensemble-Baseline über `scripts/backtest-manager-baseline.ts` eingebunden.

## [1.15.0] – 2026-08-17

### Behoben

- Fantasy Team: „Punkte je Spieltag", die aktuellen Punkte der Kaderspieler und die Summe der erreichten Startelfpunkte werden jetzt im Browser aus den täglich importierten Saisondaten berechnet. Bisher stammten sie aus dem Empfehlungs-Artefakt, das der tägliche Datenlauf nicht neu erzeugt, wodurch neue Spieltage dort erst mit einer manuellen Neuberechnung der Kader auftauchten. Die Aufstellungen je Spieltag kommen weiterhin aus der Empfehlung; nur die erzielten Punkte werden live ergänzt.

## [1.14.0] – 2026-08-16

### Geändert

- Spiele des Spieltags: Torschützen und Vorlagengeber erscheinen als Portraitkarten mit Nachname und einer Mengen-Markierung bei Mehrfachtreffern (etwa „2ד). Spieler aus den Fantasy-Kadern (Classic oder Interactive) der laufenden Saison tragen einen violetten Rahmen samt Hinweis im Tooltip. Ein Spielverlauf mit Zwischenständen je Treffer ist mit der Quelldatenlage nicht möglich, da kicker nur Summen je Spieler liefert, keine Torreihenfolge.

## [1.13.0] – 2026-08-16

### Hinzugefügt

- Tabelle: Das neue Modul „Spiele des Spieltags" eröffnet die Seite mit allen Partien des gewählten Spieltags, gruppiert nach Anstoßzeit. Beendete Partien lassen sich aufklappen und zeigen Torschützen und Vorlagengeber je Team; Spieler- und Vereinsnamen führen direkt zu den Profilen.

### Geändert

- Die Tabelle ist neu geordnet: Spiele des Spieltags, Formtabelle, Platzierung je Spieltag, Kreuztabelle.

## [1.12.0] – 2026-08-16

### Hinzugefügt

- Topspieler: Die neue Spalte „Diese Saison" zeigt die bereits erzielten Punkte der laufenden Saison bis zum letzten importierten Spieltag, inklusive der neuen Sortierung „Punkte diese Saison". Einordnung, Schnitt und Trend basieren weiterhin auf abgeschlossenen Saisons.
- Überblick: Ein Umschalter „Gesamt / Nur Spieltag" samt Spieltag-Stepper blättert durch alle bereits gespielten Spieltage. Mannschaftswertung, Ranglisten, Positions- und Wertungstabellen sowie die Beste Elf folgen der Auswahl.

### Geändert

- Die Kreuztabelle zeigt alle Teams ohne innere Bildlaufleiste; Termin-Hinweise offener Paarungen nennen jetzt das Jahr, damit Rückrundenspiele nicht wie Vorsaison-Daten wirken.
- Fantasy-Team-Spieltage: Beendete Partien, deren kicker-Benotung noch aussteht, zeigen keine irreführenden 0-Punkte-Abzeichen mehr; die Punkte erscheinen, sobald der nächste Datenlauf die Benotung importiert.
- Die Betriebsdokumentation nennt die tatsächliche Laufzeit des täglichen Datenlaufs (12:15 UTC; der Zeitzonen-Schlüssel im GitHub-Cron wird ignoriert) und den zusätzlichen Lauf bei jedem Push.

## [1.11.0] – 2026-08-16

### Hinzugefügt

- Neue Seite „Tabelle" unter `/tabelle` für Bundesliga, 2. Bundesliga und 3. Liga: die echte Ligatabelle zu jedem Spieltag, berechnet aus den bereits ausgelieferten Saisondaten. Der Platzierungsverlauf zeichnet den Weg jedes Teams durch die Tabelle mit ligaspezifischen Auf- und Abstiegszonen; bis zu drei Teams lassen sich per Antippen hervorheben, Tabellenführer und stärkster Kletterer sind vorausgewählt. Die Formtabelle ergänzt Trendpfeile gegenüber dem Stand vor fünf Spieltagen, die letzten fünf Ergebnisse als beschriftete Chips samt Punktausbeute und eine Saison-Sparkline je Team. Die Kreuztabelle zeigt alle bisher gespielten Paarungen mit Ergebnis und die offenen mit Termin. Saison- und Spieltagswahl decken auch alle archivierten Saisons ab.
- Untere Tab-Navigation auf Mobilgeräten: Auf schmalen Bildschirmen ersetzt eine App-artige Leiste mit Symbolen die horizontal scrollende Pillen-Navigation, der Kopfbereich schrumpft auf eine Zeile.
- Spieler-Ansicht mit Zeitraum-Umschalter: „Bis Spieltag N" zeigt wie bisher kumulierte Werte, „Nur Spieltag N" zeigt Punkte, Note, Tore und Vorlagen des einzelnen Spieltags; alle Spalten bleiben sortierbar.
- Der Überblick enthält die „Beste Elf" als eigene Karte mit Umschalter zwischen Saisonelf und Spieltagself.

### Geändert

- Spielertabellen zeigen auf Telefonen nur noch den Nachnamen in leicht verkleinerter Schrift; zusammen mit schmaleren Namensspalten und reduzierten Mindestbreiten sind Punkte- und Wertspalten ohne langes horizontales Scrollen sichtbar.
- Die Seite „Historie" wurde aufgelöst: Tabellenstände und Spieltagsdaten liegen jetzt in der Tabelle beziehungsweise der Spieler-Ansicht, die Beste Elf im Überblick. Der Pfad `/historie` leitet dauerhaft auf `/tabelle` weiter; Navigation, Fußzeile, Sitemap und kanonische URLs verwenden die neue Seite.

## [1.10.0] – 2026-08-15

### Hinzugefügt

- Die Hauptnavigation verwendet feste, direkt teilbare Pfade wie `/spieler`, `/mannschaften`, `/historie`, `/topspieler` und `/fantasy-team`.
- Der Produktionsbuild erzeugt statische Einstiegspunkte und eine 404-Fallbackseite, damit diese Pfade auch auf GitHub Pages direkt geladen werden können.

### Geändert

- Das Fantasy Team speichert die gewählte Ansicht und den ausgewählten Spieltag in der URL und stellt beide Werte nach dem Öffnen eines Spielerprofils wieder her.
- Frühere Links mit `?view=...` werden automatisch auf die entsprechenden festen Pfade normalisiert; Sitemap und kanonische URLs verwenden die neue Struktur.

## [1.9.0] – 2026-08-14

### Hinzugefügt

- Das Fantasy Team besitzt jetzt getrennte Ansichten für Kaderübersicht und Spieltage. Die Spieltagsansicht lässt sich über alle Runden durchblättern, gruppiert Partien nach Anstoßzeit und ordnet sämtliche Classic- beziehungsweise Interactive-Kaderspieler ihrem tatsächlichen Vereinsspiel zu.
- Bereits verfügbare Spieltagspunkte erscheinen direkt an den Spielerporträts; standardmäßig öffnet sich der nächste anstehende Spieltag.

### Geändert

- Spieler- und Mannschaftstabellen verwenden auf Mobilgeräten kürzere Spaltenüberschriften, kleinere Zeilen, kompaktere Bilder sowie dichtere Such- und Filterelemente.

### Behoben

- Die Spieler- und Mannschaftsranglisten übernehmen auf schmalen Bildschirmen nicht mehr die übergroßen Desktop-Abmessungen und verursachen keinen seitenweiten horizontalen Überlauf mehr.

## [1.8.1] – 2026-08-14

### Geändert

- Die Medienbeobachtung zeigt ungefähr vier Meldungen und hält weitere Einträge in einer kompakten, intern scrollbaren Liste bereit.
- Redundante kicker-Quellennamen sowie Hinweise auf erfolgreich verfügbare Vereinsfeeds und den ergänzenden Vereinskontext wurden entfernt; relevante Fehler- und Verfügbarkeitshinweise bleiben sichtbar.

## [1.8.0] – 2026-08-14

### Hinzugefügt

- Bis zu 15 aktuelle, direkt verlinkte Meldungen je Spieler mit Datum, Quelle, Überschrift und einer klaren Kennzeichnung als Spielerbezug oder Vereinsumfeld.
- Kaderweite Nachrichtenübersicht im Fantasy Team, die direkte Spielernennungen und Vereinsmeldungen URL-genau zusammenführt.
- Offizielle kicker-Vereinsfeeds aus dem OPML-Katalog, Feedstatus je Quelle und Verein sowie sichtbare Hinweise für veraltete, fehlgeschlagene oder nicht verfügbare Feeds.
- Ausführlicher Recherchebericht zu kicker-Schutzmaßnahmen, RSS-Nutzungsbedingungen, vorhandenen Nachrichtenquellen und empfohlenem Ausbaupfad.

### Geändert

- Der Nachrichtencompiler verwendet einen versionierten v2-Datenvertrag, kontextbezogene Namens- und Vereinszuordnung, eine rollierende 14-Tage-Sicht und maximal 15 eindeutige Links.
- Nicht-kicker-Quellen und NewsAPI sind standardmäßig deaktiviert und erfordern eine explizite anbieterspezifische Veröffentlichungsfreigabe.
- Verifizierte kicker-Spielerarchive werden über stabile Spieler-IDs verlinkt; unbekannte Slugs verwenden eine klar bezeichnete, auf kicker beschränkte Suche.
- Kanonische URLs, Social-Media-Metadaten, Sitemap und Dokumentation verwenden `punktespiegel.org`.
- Interaktive Elemente zeigen konsistente Zeiger-Cursor; das Suchfeld verwendet ein CSS-gezeichnetes Suchsymbol.

### Behoben

- Globale Nachnamensuche ordnet allgemeine Wörter und gleichnamige Spieler nicht mehr fälschlich zu; bekannte Fälle wie Young, Sommer, Glück, Pauli und Fernandes sind regressionsgetestet.
- Ein fehlgeschlagener Nachrichtenlauf behält keine veralteten kicker-Inhalte mehr als vermeintlich aktuellen Stand.
- Build-Validierung prüft Nachrichten-IDs, Beziehungen, Vereinszuordnung sowie die Übereinstimmung von Ziel-URL, Domain und sichtbarer Quellenangabe.

### Sicherheit

- Geschützte kicker-Spielerseiten und interne APIs werden nicht automatisiert ausgelesen; dargestellt werden nur freigegebene RSS-Metadaten und direkte externe Links ohne Bilder oder Artikeltexte.

## [1.7.0] – 2026-08-14

### Hinzugefügt

- Eigene, direkt verlinkbare Seiten für „Über Punktespiegel“, Daten und Methodik, Quellen sowie häufige Fragen.
- Kompakte, websiteweite Fußzeile mit sieben internen Navigationslinks, Datenhinweis, GitHub- und Sitemap-Verweis.
- Separate Sitemap-Einträge und individuelle Metadaten für alle neuen Informationsseiten.

### Geändert

- Der große SEO-Daten-Hub wurde aus dem Überblick entfernt, damit die Startseite wieder auf Ranglisten und Wertungen fokussiert bleibt.
- Strukturierte FAQ-Daten werden nur noch auf der sichtbaren FAQ-Seite ausgegeben und entsprechen dort allen dargestellten Fragen.
- Der kompakte Mannschaftsfilter verwendet für Sturm jetzt analog zu GES, TW, ABW und MIT die Abkürzung ST.

### Behoben

- Die Mannschaftswertung nutzt die volle Höhe der benachbarten aktuellen Rangliste und zeigt elf vollständig ausgerichtete Einträge vor dem internen Scrollen.

## [1.6.0] – 2026-08-14

### Hinzugefügt

- Suchmaschinenoptimierte Seitentitel und Beschreibungen, kanonische URLs, Social-Media-Vorschauen, strukturierte WebSite-, WebApplication- und FAQ-Daten sowie Sitemap und robots.txt.
- Sichtbarer Daten-Hub mit internen Links, FAQ und weiterführenden Quellen zu kicker Manager Interactive und Classic, LigaInsider, Transfermarkt und Sportschau.
- Neues violettes Punktespiegel-Favicon, aktualisierte App-Icons und eine eigene Social-Media-Vorschaugrafik im Acorn-Stil.

### Geändert

- Die Startseite positioniert Punktespiegel klarer als aktuelle und historische Noten- und Punktedatenbank für Bundesliga, 2. Bundesliga und 3. Liga.

## [1.5.1] – 2026-08-14

### Geändert

- Helles Design ist für neue Besucher jetzt die Voreinstellung; eine bereits gespeicherte Auswahl bleibt erhalten.

### Behoben

- Auswahlmenüs verwenden in beiden Designs explizite Vorder- und Hintergrundfarben, damit Optionen auch im nativen Browser-Menü lesbar bleiben.

## [1.5.0] – 2026-08-14

### Hinzugefügt

- Persistentes helles und dunkles Farbschema mit direktem Umschalter in der Navigation.
- Wiederverwendbare Tabellen-, Seitenkopf- und Pfeilauswahl-Komponenten für einheitliche Größen, Abstände, Filter und responsive Darstellung.

### Geändert

- Vollständige Acorn-Neugestaltung für Desktop und Mobilgeräte mit größeren Spielerfotos, Vereinslogos, Punktwerten, Überschriften und Bedienelementen.
- Überblick und Historie verwenden konsolidierte, filterbare Tabellen mit begrenzten Ansichten und internem Scrollen; die Mannschaftswertung zeigt elf vollständige Vereine auf gleicher Höhe wie die aktuelle Rangliste.
- Mannschaftsprofile zeigen den Kader als einspaltige Tabelle, das Fantasy Team nutzt eine lesbarere Formation, Ersatzbank und Spieltagsauswertung, und „Top Players“ heißt nun „Topspieler“.
- Liga-, Saison-, Spieltags-, Positions- und Sortierauswahlen in den Seitenköpfen lassen sich einheitlich über Pfeile oder das Auswahlfeld bedienen.

### Behoben

- Abgeschnittene Mannschaftsansichten, kollidierende mobile Tabellenspalten, unlesbare Hover-Zustände und uneinheitliche Punktewerte im Saisonverlauf.

## [1.4.3] – 2026-08-12

### Hinzugefügt

- Echter Classic-Winterlauf, der den gekauften Septemberkader samt Starter-/Reserveslots sperrt, den aktuellen Saisonstand bis zum Cutoff einspielt und nur die drei legalen Wechsel für die verbleibenden Spieltage optimiert.
- Szenariobasierte Classic-Rekursentscheidung: Ein gemeinsamer Septemberkader wird gegen mehrere mögliche Winterzustände bewertet, ohne heute eine feste Transferliste vorzugeben.
- Rolling-Origin-Classic-Prüfung mit identischem Winterfenster für Challenger und v1-Vergleich sowie Solverstatus, MIP-Lücke und expliziten Kaderinvarianten in den Artefakten.

### Geändert

- Automatische Reserven verwenden `1 - product(1 - pDNP)`, behalten negative erwartete Punkte und verhindern kostenlose Starter-/Reserve-Umsortierungen im Winter.
- Classic-Punkte kombinieren den stabilen Saisonprior mit spieltagsspezifischen CatBoost-Residuen; Ligawechselmerkmale bleiben innerhalb einer Saison semantisch stabil.
- Interactive verwendet die saisonabhängigen Transferregeln mit vier Wechseln für 2026/27 und keinen harten 50-Prozent-Einsatzfilter.
- Alle sechs Kaderempfehlungen wurden lokal neu berechnet und als statische Dateien eingecheckt. CI und Pages trainieren oder optimieren weiterhin kein Modell.

### Sicherheit

- Historische Validierung wird ausdrücklich als experimentell gekennzeichnet, solange keine archivierten Entscheidungszeit-Snapshots für Preise, Vereinszuordnung und Marktwählbarkeit vorliegen.

## [1.4.2] – 2026-08-12

### Entfernt

- Winterwechsel-Plan und spieltagsspezifische Prognose-Aufstellungen aus der Fantasy-Team-Oberfläche; die zugrunde liegenden statischen Modelldaten bleiben unverändert erhalten.

## [1.4.1] – 2026-08-12

### Behoben

- CI und GitHub Pages validieren und veröffentlichen nun ausschließlich die eingecheckten statischen Kaderempfehlungen, statt das Offline-Modell während Build oder Deployment erneut zu trainieren.

## [1.4.0] – 2026-08-12

### Hinzugefügt

- Interactive-v2 mit chronologischem DNP-/Einwechsel-/Startelf-Modell, positions- und rollenabhängigen CatBoost-Punkteprognosen, Quantilen und empirischen Priors für neue Spieler.
- Zweistufiges Mehrspieltags-MILP in HiGHS, das September- und Winterkader mit höchstens drei positionsgleichen Wechseln über die beste zulässige Elf jedes Spieltags statt über eine feste Startelf und einen pauschalen Reservefaktor bewertet.
- Zeitlich getrennter Vorsaison-Holdout mit Rollen-Kalibrierung, Punktefehlern, Intervallabdeckung und realisierten Punkten des optimierten Kaders im Artefakt.
- Champion-/Challenger-Gate je Liga: Ein neuer Punkteforecast wird nur produktiv, wenn er nach vorheriger Gewichtswahl auch den unangetasteten späteren Holdout besteht.
- Classic-v2 mit exakter historischer Aktivierung einer positionsgebundenen Reserve, probabilistischer Reservebewertung und einem zweistufigen September-/Winterkader unter Budget-, Positions- und Drei-pro-Verein-Regeln.
- UI-Ansicht der geplanten Formation und Elf je Spieltag einschließlich Startwahrscheinlichkeit und P10–P90.

### Geändert

- Classic-v1 bleibt als unverändertes Vergleichsmodell und ligaweiser Rückfall erhalten; Classic- und Interactive-Artefakte verwenden Schema- und Modellversion 2.
- Normale Frontend-Builds verwenden vorhandene Empfehlungen. Nur der explizite Generierungsschritt trainiert das Offline-Modell erneut.

## [1.3.0] – 2026-08-11

### Hinzugefügt

- Build-Schritt für sechs statische Kaderempfehlungen: Bundesliga, 2. Bundesliga und 3. Liga jeweils für Classic und Interactive.
- Regressionstests für Budget, Formation, Positionsquoten, Vereinslimit und die veröffentlichten Empfehlungen aller sechs Kombinationen.

### Geändert

- Der Kaderplaner verwendet nun eine exakte dynamische Optimierung über den vollständigen kaufbaren Spielerpool statt einer begrenzten heuristischen Suche.
- Kaderempfehlungen werden nach dem Datenimport einmalig in CI oder lokal berechnet und anschließend als kleine, versionierte JSON-Artefakte geladen.
- Frontend-Tests sind jetzt Teil des regulären CI-Laufs.

## [1.2.2] – 2026-08-11

### Geändert

- Die Fantasy-Team-Startelf wird positionsweise in vier vollbreiten Zeilen statt in einem unausgewogenen 2×2-Raster dargestellt.

## [1.2.1] – 2026-08-11

### Geändert

- „Top Players“ verwendet nun ausschließlich den kaufbaren Spielerpool der neuesten Saison und ordnet ihn mit abgeschlossenen Leistungen vor dem Saisonstart ein.
- Der Spielerpool lässt sich nach Vorsaison, Saisonschnitt, Preis-Leistung, Trend und Marktwert sortieren; Spieler ohne importierte Historie bleiben sichtbar.

## [1.2.0] – 2026-08-11

### Hinzugefügt

- Neuer Bereich „Top Players“ mit den 15 punktstärksten Spielern je Position, Saisonschnitt, Erfahrung, jüngstem Trend und transparenten Hinweisen für Ligawechsler oder fehlende Historie.

### Geändert

- Die eigenständige „Beste Elf“ wurde mit dem bestehenden Spieltagsarchiv in der Historie zusammengeführt.
- Das Fantasy Team verwendet ein deutlich kompakteres Positionsraster und dichtere Spielerkarten.

## [1.1.0] – 2026-08-11

### Hinzugefügt

- Datenbasierte Fantasy-Team-Empfehlungen für Classic und Interactive in allen drei Ligen, einschließlich Vereins-, Positions-, Formations- und Budgetregeln.
- Ligastufen-Korrektur für Aufsteiger, Prognosekonfidenz sowie Gegenüberstellung von projizierten und tatsächlich erzielten Punkten.
- Kompakte Spieltagsauswertung der empfohlenen Startelf mit Positionssummen und aufklappbaren Einzelwerten.
- Automatische Nachrichtenübersicht in Spielerprofilen aus öffentlichen Fußball-RSS-Feeds und optional NewsAPI.
- Saisonübergreifende Mannschafts- und Spielerprofile mit damaligem Verein, Einsätzen, benoteten Spielen und automatischer Liga-Auswahl.
- Vollständige Spielernamen, kontextbezogene kicker-Links, historische Marktwerte und Punkte-pro-Million-Auswertungen.
- Automatische Vorauswahl des neuesten Spieltags, für den tatsächlich Daten vorliegen.
- Datenschutzfreundliche Seitenaufrufmessung mit Plausible Analytics.
- Lokal ausgelieferte Noto-Sans-Variable-Font für Oberfläche, Überschriften und Zahlen.

### Geändert

- Startelf und Ersatzbank werden im Fantasy Team gemeinsam dargestellt; die Spieltagsauswertung folgt darunter.
- Spielerprofile zeigen Nachrichten vor der nun vollbreiten Saisonübersicht.

### Entfernt

- Unbelegte Prognose-, P10–P90- und Verfügbarkeitswerte aus Spielerpool und Datenvertrag.

## [1.0.0] – 2026-08-10

### Hinzugefügt

- Statisches React-Dashboard für Bundesliga, 2. Bundesliga und 3. Liga.
- Saison-, Spieltags-, Spieler-, Mannschafts- und Best-Elf-Auswertungen.
- Verlinkte Spieler- und Mannschaftsprofile mit detaillierter Punkteaufschlüsselung.
- Rust-Datencompiler für öffentliche kicker-Daten und Wertungen der kicker Manager-Liga.
- Statische, nach Liga und Saison getrennte JSON-Snapshots ohne Laufzeitdatenbank.
- Automatische GitHub-Pages-Bereitstellung und tägliche Datenaktualisierung um 12:15 Uhr deutscher Zeit.
- Responsive Gestaltung, Web-App-Manifest sowie App- und Website-Icons.

### Geändert

- Der Überblick verwendet automatisch die neueste Saison mit veröffentlichten Spieltagsdaten.
- Alle öffentlichen Assets verwenden GitHub-Pages-kompatible relative Pfade.

[1.0.0]: https://github.com/gruberb/punktespiegel/releases/tag/v1.0.0
[1.1.0]: https://github.com/gruberb/punktespiegel/releases/tag/v1.1.0
[1.2.0]: https://github.com/gruberb/punktespiegel/releases/tag/v1.2.0
[1.2.1]: https://github.com/gruberb/punktespiegel/releases/tag/v1.2.1
[1.2.2]: https://github.com/gruberb/punktespiegel/releases/tag/v1.2.2
[1.3.0]: https://github.com/gruberb/punktespiegel/releases/tag/v1.3.0
[1.4.0]: https://github.com/gruberb/punktespiegel/releases/tag/v1.4.0
[1.4.1]: https://github.com/gruberb/punktespiegel/releases/tag/v1.4.1
[1.4.2]: https://github.com/gruberb/punktespiegel/releases/tag/v1.4.2
[1.4.3]: https://github.com/gruberb/punktespiegel/releases/tag/v1.4.3
[1.5.0]: https://github.com/gruberb/punktespiegel/releases/tag/v1.5.0
[1.5.1]: https://github.com/gruberb/punktespiegel/releases/tag/v1.5.1
[1.6.0]: https://github.com/gruberb/punktespiegel/releases/tag/v1.6.0
[1.7.0]: https://github.com/gruberb/punktespiegel/releases/tag/v1.7.0
[1.8.0]: https://github.com/gruberb/punktespiegel/releases/tag/v1.8.0
[1.8.1]: https://github.com/gruberb/punktespiegel/releases/tag/v1.8.1

[1.29.0]: https://github.com/gruberb/punktespiegel/releases/tag/v1.29.0
