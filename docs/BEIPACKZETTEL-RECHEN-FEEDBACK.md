# Beipackzettel: Rechen-Feedback mit Fehlerdiagnose und Profi-Modus

Stand 01.12.2026 · gilt für **alle** Rechenaufgaben (Aufgabentyp `calc`): GPU, PBP, Inwi und das Endlos-Training Rückwärtskalkulation.

## Was ist neu?
**1. Fehlerdiagnose.** Nach „Prüfen“ steht unter jeder falschen Zeile ein Satz „Tipp: …“, der den typischen Fehler benennt. Vorher stand nur der eigene Wert durchgestrichen neben der Lösung.

![Fehlerdiagnose unter falschen Zeilen](img/rechen-feedback/03-fehlerdiagnose.png)

| Die Schülerin tippt … | Der Tipp sagt … |
|---|---|
| 180 statt 18,00 | „Das Komma ist verrutscht: Dein Wert ist 10-mal zu groß.“ (bei ×100/÷100 zusätzlich: „Bei Prozent: 5 % sind 0,05.“) |
| 18 (Wert einer anderen Zeile) | „Das ist der Wert aus „Wertverlust“. Hier ist etwas anderes gefragt.“ |
| −18 statt 18 | „Der Betrag stimmt, aber das Vorzeichen nicht.“ |
| 108 statt 72 (Summe statt Differenz) | „Du hast addiert. Hier musst du abziehen.“ (und umgekehrt) |
| doppelt/halb so viel, 3-mal … | „Dein Wert ist genau 2-mal so groß. Falscher Faktor?“ |
| um 1 Cent daneben | „Fast richtig. Prüfe die Rundung (auf 2 Stellen).“ |
| sonst | „Dein Wert ist zu groß/klein. Rechne die Zeile nochmal Schritt für Schritt.“ |

Im **Endlos-Training Rückwärtskalkulation** kennt die App zusätzlich die typischen Fachfehler: Aufschlag abgezogen statt geteilt, Rabatt/Skonto geteilt statt mit dem Faktor multipliziert, Bezugskosten addiert statt abgezogen.

In **Klausuren** (Prüfungsmodus) gibt es weiterhin kein Feedback.

## Profi-Modus „Formel ausblenden“
Über dem Rechenschema liegt ein Schalter (Tippfläche ≥ 44 px). Er blendet den Rechenweg in den Zeilenbeschriftungen aus („Wertverlust (4 × 4,50 €)“ wird „Wertverlust“, „× 0,95 → Zielverkaufspreis“ wird „Zielverkaufspreis“). Die Einstellung merkt sich der Browser (`lernraum.profi`) und gilt für alle Rechenaufgaben. Der Schalter erscheint nur, wenn die Aufgabe überhaupt Formeln in den Beschriftungen hat.

![Profi-Modus aktiv](img/rechen-feedback/02-profi-modus.png)

## Für Kurs-Autoren
Eigene Fehlerfälle pro Zeile (optional): `{ label: "…", value: 72, diag: [{ value: 108, hint: "Du hast die Rabatt-Prozente addiert." }] }`. Hints sind reiner Text, Wert in der Zeileneinheit. Die allgemeine Diagnose braucht nichts.

## Technik
`diagnoseCalc()` und `calcLabel()` in `app/app.js`, Texte in `app/i18n.js` (EN/AR), Stil `.diag` / `.profi-sw` in `app/styles.css`.
