# Beipackzettel: Fehler-Stapel („Deine Baustellen“)

Stand 01.12.2026 · Funktion in `app/app.js` · Aufruf: https://lernen.yannikbrand.eu/app/#/fehler

## Wofür ist das?
Jede Aufgabe, die nicht gleich geklappt hat, merkt sich die App von selbst. Vor der Klassenarbeit üben Schüler/innen genau diese Aufgaben noch einmal – in einer eigenen kurzen Runde. Kein Konto, keine Punkte, keine Serien, kein Ton. Alles bleibt **nur im Browser** auf dem Handy (localStorage `lernraum.fehler`).

## So funktioniert es
1. **Falsch gelöst → im Stapel.** Beim Üben (nicht in der Klausur-Simulation, nicht im Training mit Zufallszahlen) wird jede falsche Antwort gemerkt:
   - Quiz: die einzelne Frage
   - „Finde den Fehler“ (Briefzeile): die einzelne Aufgabe
   - Zuordnen: die einzelne Karte
   - Lückentext, Rechnen, Antwortsatz: die ganze Aufgabe
2. **Karte auf der Startseite:** Sobald etwas im Stapel liegt, erscheint „Deine 3 Baustellen“. Antippen startet die Runde. Ist der Stapel leer, ist die Karte weg.

   ![Startseite mit Karte](img/fehler-stapel/2-startseite.png)
3. **Übersicht:** Die Runde zeigt zuerst, aus welchen Themen die Aufgaben stammen.

   ![Übersicht](img/fehler-stapel/3-uebersicht.png)
4. **Üben:** Nur die falsch gelösten Fragen kommen noch einmal – mit denselben Tipps und Erklärungen wie im Kurs.

   ![Aufgabe im Stapel](img/fehler-stapel/4-aufgabe.png)
5. **Richtig gelöst → raus.** Wer es jetzt richtig macht, nimmt die Aufgabe aus dem Stapel. Falsch Gebliebenes bleibt für das nächste Mal.

   ![Ergebnis](img/fehler-stapel/6-ergebnis.png)
6. Nach dem Abschluss eines Themas weist die Abschlussseite auf Baustellen aus diesem Thema hin.

## Gut zu wissen
- Löst man eine Aufgabe im Kurs später komplett richtig, verschwindet ihr Eintrag ebenfalls. Wird ein Thema zurückgesetzt, wird sein Stapelanteil gelöscht. „Alles zurücksetzen“ unter „Ich“ leert den Stapel.
- Der Stapel ist Teil der **Sicherung** (Code unter „Ich → Fortschritt sichern“) und wandert mit auf ein neues Handy.
- Ändert die Lehrkraft eine Frage, fällt die alte Baustelle automatisch heraus (Erkennung über einen Fingerabdruck der Frage).
- Oberfläche auch auf Englisch und Arabisch; Kursinhalte bleiben deutsch.

## Technik (für Wartung)
Modul `fehler` in `app/app.js` (record / groups / settle), Ansicht `viewFehler` (Route `#/fehler`), Karte `fehlerCard()`. Aufnahme in `ctx.finish` von `viewPlayer`. Ausgenommen: Klausur-Simulationen (`t.exam`), generierte Themen (`t.gen`), Training (`t.drill`). Neue Aufgabentypen: in `fehler.parts` ergänzen, sonst wird die ganze Aufgabe gemerkt.
