# Beipackzettel: UI-Audit und Polier-Paket (12.12.2026)

Anlass: Auftrag von yb, die Plattform am Handy zu prüfen, ohne etwas umzubauen, und danach die Vorschläge umzusetzen. Alles ist **nachverfolgbar und einzeln rückgängig machbar**: ein Pull Request, ein Commit pro Maßnahme.

Begleitende Dokumente: Bericht „Lernraum: UI-Audit mit Didaktik-Bezug“ (Artifact im Projekt) und `docs/DIDAKTIK.md` (Warum diese Plattform, warum diese Designentscheidungen).

## Was sich ändert (Commits in Reihenfolge)

| # | Änderung | Wirkung für Schüler/innen |
|---|---|---|
| 1 | Touch-Ziele auf 44 px (Zurück, Aufgabe zurücksetzen, „Auto“, Fußzeile der Startseite, „Installieren“). Richtig-Grün abgedunkelt. | Weniger Fehltipps, bessere Lesbarkeit von grünem Text. |
| 2 | Hilfe-Seite: Merkkästen nach Kurs gruppiert, Kurse der eigenen Klasse zuerst, Rest unter „Weitere Kurse“. Begriffe erscheinen erst nach Eingabe. Seite war 35 px zu breit. | Seite von 26.285 px auf 3.818 px, kein Seitwärtswischen mehr. |
| 3 | Startseite ohne Klasse: „Alle Fächer“ eingeklappt. Kurzbeschreibungen in Grotesk statt Mono. | Neue sehen zuerst „Starte mit“, Klassenwahl und Suche. Seite von 4.557 px auf 996 px. |
| 4 | Zahlenfeld: aktives Rechenfeld bleibt immer über dem Zahlenfeld sichtbar. | Kein Hin- und Herscrollen mehr beim Rechnen. |
| 5 | Abschluss-Bildschirm nennt die schwächste Aufgabe. | „Wie geht es weiter?“ statt nur Prozentzahl. |
| 6 | Rückmeldung (richtig/falsch) wird für Screenreader angesagt. | Barrierefreiheit. Für alle anderen unsichtbar. |
| 8 | **Kann-Listen komplett entfernt** (52 Stück in 11 Kursen, jeweils letzter Schritt eines Themas; Wunsch yb). Hilfe erklärt sie nicht mehr, Agent-Anleitung und README sagen „nicht mehr verwenden“. | Ein Schritt weniger pro Thema. Alter Fortschritt bleibt gültig: Einträge über die Schrittzahl hinaus zählen nicht mehr mit (getestet mit altem 7/7-Stand → zeigt 6/6). |

| 9 | **Klassenwahl im Willkommensbildschirm** (optional, unter dem Namen). | Wer wählt, sieht auf der Startseite sofort nur die eigenen Kurse. |
| 10 | **Heute wiederholen:** Themen, die du geschafft hast, kommen nach 1, 3 und 7 Tagen mit je 3 Fragen zurück (Quiz, Fehler finden, Zuordnen). Karte oben auf der Startseite, Runde unter `#/wdh`. Nur lokal gespeichert (`lernraum.wdh`), ohne Punkte. Falsche Antworten landen dabei **nicht** im Fehler-Stapel. | Verteiltes Wiederholen ohne Konto. Bereits abgeschlossene Themen werden beim ersten Öffnen der Startseite eingetragen (Abschlusszeit = letzte Aktivität) und sind dann gegebenenfalls sofort dran, höchstens einmal pro Tag und Thema. |
| 11 | **Lesbarkeits-Hinweis** im Kurs-Check (`check-kurse.js`) und **Fading-/Lesbarkeitsregel** in `app/AGENT-ANLEITUNG.md`. | Der Check meldet Folien mit Ø über 16 Wörtern pro Satz. Aktuell meldet er **keine** Folie, die Kurse sind nach diesem Maß schon kurz-satzig. |
| 12 | **Englisch-Hub:** Antwort-Chips mindestens 44 px breit. | Weniger Fehltipps. |

Bewusst **nicht** geändert: Quiz mit Antwort wählen und dann Prüfen (doppelte Bestätigung bleibt, Entscheidung yb 12.12.2026).

## Vorher und nachher (Handy, 390 px)

**Hilfe-Seite**

| vorher | nachher |
|---|---|
| ![Hilfe vorher](img/ui-audit-hilfe-vorher.jpg) | ![Hilfe nachher](img/ui-audit-hilfe-nachher.jpg) |

**Startseite ohne Klasse** (vorher: lange Liste aller Kurse, hier der Anfang; nachher: komplette Seite)

| vorher | nachher |
|---|---|
| ![Start vorher](img/ui-audit-start-vorher.jpg) | ![Start nachher](img/ui-audit-start-nachher.jpg) |

**Rechnen mit Zahlenfeld** (letztes Feld aktiv)

| vorher | nachher |
|---|---|
| ![Rechnen vorher](img/ui-audit-rechnen-vorher.jpg) | ![Rechnen nachher](img/ui-audit-rechnen-nachher.jpg) |

**Abschluss mit Hinweis**

![Abschluss nachher](img/ui-audit-abschluss-nachher.jpg)

## So nimmst du eine Änderung zurück

Jede Maßnahme ist ein eigener Commit. Einen einzelnen zurücknehmen:

1. Auf GitHub im Pull Request den Reiter „Commits“ öffnen und den Commit „UI-Audit n: …“ suchen.
2. Lokal: `git revert <Commit-ID>` und pushen. Nach dem Merge geht das genauso auf `main`.
3. Danach `python3 app/build-single.py`, damit die Einzeldatei zum Stand passt.

Der ganze Pull Request lässt sich auf GitHub mit „Revert“ zurücknehmen.

## Prüfung vor dem Push

- `node app/tools/check-kurse.js`: 0 Fehler.
- `node app/tools/check-i18n.js`: 0 Fehler (neue Texte auf Englisch und Arabisch ergänzt; die arabischen Sätze sind maschinennah und sollten gegengelesen werden).
- Handybreite 390 px, kein seitliches Scrollen, Hilfe/Start/Rechnen/Abschluss von Hand geprüft (Playwright-Skripte).

## Neu in Bildern

| Willkommen mit Klasse | Karte „Heute wiederholen“ | Abschluss einer Runde |
|---|---|---|
| ![Willkommen](img/ui-audit-willkommen-klasse.jpg) | ![Karte](img/ui-audit-wdh-start.jpg) | ![Ende](img/ui-audit-wdh-ende.jpg) |

## Offen aus dem Audit (nicht in diesem PR)

- Bestehende Rechenthemen nach der Fading-Regel umbauen (braucht ggf. vorbelegte Rechenfelder, Issue `design`).
- Englisch-Hub: Sprungnavigation (Seite ist 77.838 px lang).
- Fehler in „Heute wiederholen“ auch in den Fehler-Stapel übernehmen.
- Live-Quiz (eigenes Repo): Platzhalter im Raumcode-Feld, weißer Streifen unter der Kartenleiste.
