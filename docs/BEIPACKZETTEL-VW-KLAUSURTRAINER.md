# Beipackzettel: VW-Klausurtrainer (Magisches Sechseck und Sozialpolitik)

Stand 30.11.2026 · Kurs `vw-klausurtrainer` · Link: https://lernen.yannikbrand.eu/app/#/f/vw-klausurtrainer

## Wofür ist das?
Schüler/innen der HHOF/KAOA üben für die Klausur zu Magischem Sechseck und Sozialpolitik. Die **Klausur-Simulation** baut die Papier-Übungsklausur nach (A1–A4, 25 Punkte, 45 Minuten), aber mit **wechselnden Zahlen**. Lösungen und Erwartungshorizont passen immer zu den gezeigten Zahlen.

## Aufbau des Kurses (Ordner „Klausur-Trainer“)
| Gruppe | Thema | Inhalt |
|---|---|---|
| Start | Merkblatt | Das Merkblatt in elf Folien, dazu PDF-Downloads (Merkblatt, Übungsklausur mit Lösungen) |
| Start | So läuft die Klausur | Format, Operatoren, Notenschlüssel |
| Training | A1 bis A4 | Üben je Aufgabenteil |
| Wiederholen | Lernkarten | Begriffe und Formeln |
| Probeklausuren (geführt) | Probeklausur 1 (Logistikzentrum), 2 (Nahverkehr) | Mit Erklärung vor jeder Aufgabe, ohne Timer |
| Klausur-Simulation | Klausur-Simulation | Echte Klausur: Timer, keine Hilfe, Note und Erwartungshorizont am Ende |

![Ordner](img/vw-klausurtrainer/01-ordner.png)
![Merkblatt](img/vw-klausurtrainer/02-merkblatt.png)

## Die Klausur-Simulation
- **Original** (Variante 0) = die Papier-Übungsklausur: Herr Yilmaz, 2.800 €, 18 Mio. €.
- **Neue Variante** würfelt Nummer 1–9999. Es ändern sich Name, Brutto, Lohnsteuersatz, KV-/PV-Satz, Kosten des Nahverkehrs, welche vier Ziele in A1 b) abgefragt werden, welche Aussage (A/B) für Leistung oder Bedürfnis steht, der Kompromiss und Anordnung der Antworten. Punkte bleiben immer 6 / 7 / 8 / 4.
- **Gleiche Nummer = gleiche Klausur.** Für eine ganze Klasse: eine Nummer ansagen, alle tippen sie bei „Nr.“ ein und „Laden“.
- Nach dem Start ist die Variante gesperrt. Nach dem Ergebnis: „Nochmal mit neuen Zahlen“.
- Antwortsätze und Stellungnahme (A4) werden aus Bausteinen gebaut, geprüft wird der Aufbau. Freitext gibt es nicht (alles automatisch prüfbar).

![Einleitung mit Variante](img/vw-klausurtrainer/03-einleitung-variante.png)
![Aufgabe A2](img/vw-klausurtrainer/04-aufgabe-a2.png)
![Ergebnis](img/vw-klausurtrainer/05-ergebnis.png)

## Notenschlüssel
HH/KA: 1 ab 87 %, 2 ab 74 %, 3 ab 61 %, 4 ab 48 %, 5 ab 24 %. Bei 25 Punkten: 22 / 19 / 16 / 12 / 6.

## Technik (für Wartung)
- Generator: `vwkKlausur(seed)` in `app/kurse/vw-klausurtrainer.js`. Startwert 0 = Original. Zufall ist ein fester Zufallsgenerator (mulberry32), deshalb ist jede Nummer reproduzierbar.
- App: Themenfeld `gen` (Funktion), Startwert liegt im Fortschritt (`seed`), Einbindung in `app/app.js` (`useGen`).
- Prüfung: `node app/tools/test-klausur-gen.js` rechnet 3000 Varianten aus dem Aufgabentext nach (Summe, Abgabenquote, SV-Anteil, Netto, Punkte, eindeutige Lösungen). `check-kurse.js` prüft 300 Varianten mit.
- Neue Fälle (z. B. ein anderer Text als Nahverkehr) = Daten in `VWK_GEN` bzw. weitere Fall-Texte im Generator ergänzen.

## Aufräumen im VW-Bereich (30.11.2026)
- Kursname einheitlich „VW · HHOF/KAOA“, Gruppen im Klausur-Ordner klar benannt (Start, Training, Wiederholen, Probeklausuren, Klausur-Simulation). Themen-IDs unverändert, Fortschritt bleibt erhalten.
- Probeklausur 2 (Nahverkehr, vorher PR #138) und Lena-Werte/Poster (PR #142/#143) sind in diesem PR enthalten.
- Nichts gelöscht. Offene Vorschläge: Lernkarten der beiden VW-Kurse zusammenlegen, Kurs „Sechseck + Sozialpolitik“ und Klausur-Trainer zu einem Kurs mit zwei Ordnern vereinen (würde Themen-IDs ändern, deshalb erst nach Rückfrage).
