# Beipackzettel: Quiz-Antworten werden gemischt (24.12.2026)

Anlass: Issue #161, Paket 1. In den Quiz-Fragen stand die richtige Antwort in 82 % der Fälle auf A oder B und in 47 % war sie die längste. Man konnte raten, ohne zu lernen.

## Was sich ändert

| Was | Wirkung |
|---|---|
| Quiz-Antworten stehen bei jeder Anzeige in neuer Reihenfolge. | Die Position verrät nichts mehr. Wer eine Frage nochmal übt, sieht eine andere Reihenfolge. |
| „Richtig ist B.“ nennt den Buchstaben, der gerade angezeigt wird. | Rückmeldung passt zur Anzeige. |
| Antworten wie „Keine davon“ oder „Alle genannten“ bleiben automatisch ganz unten. | Sie ergeben nur dort einen Sinn. |
| Ausnahme: `fixed: true` an einer Frage lässt die Reihenfolge fest. | Für Fragen, die sich auf die Reihenfolge beziehen. |
| Kurs-Check (`node app/tools/check-kurse.js`) meldet, wenn die richtige Antwort in einem Kurs bei mehr als der Hälfte der Fragen deutlich die längste ist. | Zurzeit betroffen: `pbp-klausurtrainer`, `pbp-klausurtrainer-hs1z`, `pbp-personaleinsatz`, `gpu-klausurtrainer-preisbildung`. Das ist Paket 6. |
| Der Check fasst Hinweise aus den Varianten der Klausur-Simulation zusammen. | 677 Hinweise werden zu 83, echte Hinweise gehen nicht mehr unter. |

Gleiche Frage, zwei Aufrufe (Handy, 390 px):

| 1. Aufruf | 2. Aufruf |
|---|---|
| ![](img/quiz-mischen-1.jpg) | ![](img/quiz-mischen-2.jpg) |

## Was gleich bleibt

Auswertung, Punkte, Fehler-Stapel, „Heute wiederholen“, Übungsklausur und Übersetzungen arbeiten mit der Nummer der Antwort im Kurs, nicht mit der Position. Kursdateien müssen nicht geändert werden.

## Für Kurs-Autor/innen

- Nie schreiben „Antwort A“ oder „die erste Option“.
- Ablenker ähnlich lang wie die richtige Antwort formulieren.

## Rückgängig machen

Der Commit betrifft nur `app/app.js` (Funktion `quiz`) und `app/tools/check-kurse.js`. Revert genügt.
