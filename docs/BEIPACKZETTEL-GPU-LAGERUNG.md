# Beipackzettel: Kurs „Lagerung und Pflege“ (GPU I · HS2C)

Stand 30.11.2026 · Kurs `gpu-lagerung` · Link: https://lernen.yannikbrand.eu/app/#/f/gpu-lagerung

## Wofür ist das?
Die Klasse HS2C übt zu den Arbeitsblättern AB 1–5 (Lernfeld 5, Modellunternehmen Böckler-Office GmbH) am Handy. Jedes Thema beginnt mit einem kurzen Erklärvideo (ca. 50 s, Musik, dezente Untertitel-Textfassung, kein Vorlesen). Danach folgen Folien, automatisch geprüfte Übungen und eine Kann-Liste. Freitextaufgaben der Arbeitsblätter sind zu Quiz und Antwortsatz aus Bausteinen umgebaut.

![Kursübersicht](img/gpu-lagerung/01-kurs.png)

## Themen
| Thema | Arbeitsblatt | Video | Übungen |
|---|---|---|---|
| Waren schützen | AB 1 | Was kann dem Lager schaden? | Zuordnen Gefahr/Maßnahme, Quiz, Wertverlust (4 × 4,50 €), Antwortsatz |
| Ware richtig lagern | AB 2 | Welcher Platz passt zur Ware? | Lückentext Lagerarten, Quiz, Belastung (16 × 20 kg), Antwortsätze |
| Ware pflegen und Bestände sichern | AB 3 | Was zuerst raus muss | FIFO/FEFO zuordnen, Bestand und Entnahme (42 / 30 / 12), Chargenfall |
| Lagerung und Pflege im Praxisfall | AB 4 | Was zuerst? Der Kontrollgang | Reihenfolge, Maßnahmen zuordnen, Lagerkarte (36 + 24 − 18), Arbeitsschutz |
| Warenverkehr mit Belegen | AB 5 | Jede Bewegung nur einmal buchen | Belege zuordnen, Lagerkartei (48 → 36), Richtig/Falsch, Doppelbuchung |
| Lernkarten | alle | – | 14 Karten zur Wiederholung |

![Thema mit Video](img/gpu-lagerung/02-thema-mit-video.png)

## Videos
Quellen in `app/videos/src/gpu-lager-*.js`, gerendert mit `node app/tools/render-video.js <id>`. Videos benutzen bewusst **andere Zahlen** als die Aufgaben (Briefumschläge, Toner, Kleber/Tinte, Heftklammern), damit sie keine Lösung verraten. Die Videos hängen am Thema (`video:`), nicht als Schritt.

## Lösungen der Arbeitsblätter (zur Kontrolle)
AB 1: 18,00 € Wertverlust, 16 Pakete bleiben. AB 2: 320 kg < 500 kg, Palette darf beladen werden. AB 3: Anfang 42, Ende 12; aus alt 24, aus neu 6; Charge B zuerst (MHD früher). AB 4: 36 + 24 − 18 = 42. AB 5: 72 → 54 → 66 → 36; bei Doppelbuchung 18, richtig 36.

## Eigene Ergänzungen
Zusatzfolien zur Erklärung, Lernkarten, Quizfragen „Wohin gehört die Ware?“, Abfalltrennung (zu AB 4 A3), Gefahr/Maßnahme-Extrakarten. Keine Übersetzung (nur PBP wird übersetzt).

## Technik
Dateien: `app/kurse/gpu-lagerung.js`, Eintrag in `app/index.html` und `app/sw.js` (Cache v70), `app/dist/lernraum.html` neu gebaut. Prüfung: `node app/tools/check-kurse.js` und `check-videos.js` (0 Fehler).
