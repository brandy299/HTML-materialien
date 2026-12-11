# Beipackzettel: GPU-Klausurtrainer Preisbildung (HS1Y)

Stand 11.12.2026 · Kurs `gpu-klausurtrainer-preisbildung` · Link: https://lernen.yannikbrand.eu/app/#/f/gpu-klausurtrainer-preisbildung

## Wofür ist das?
Digitale Fassung des Arbeitsblatts „Klausurtrainer: Preisbildung“ (GPU, HS1Y, LS 1.2). Die Schüler/innen üben die vier Klausuraufgaben am Handy, alles wird automatisch geprüft. Der Kurs **ergänzt** den Kurs „Preisbildung“ (dort wird erklärt, hier wird für die Klausur geübt). Mediaworld e. K., keine Übersetzung, kein Video.

## Aufbau
| Gruppe | Thema | Inhalt |
|---|---|---|
| Start | So nutzt du den Trainer | Überblick: Klausuraufgabe → Station, „Starte mit der schwächsten Station“ |
| Stationen | Station 1 · Grundrichtungen (A1) | Zuordnen kosten-/nachfrage-/konkurrenzorientiert: die 4 Aussagen vom Blatt + 6 weitere + Kurz-Check |
| Stationen | Station 2 · Zuschlag und Faktor (A2) | Tabelle a), Verkaufspreis Kopfhörer b), Bezugspreis Tablet c), ★ Bastians Fehler d), neue Zahlen |
| Stationen | Station 3 · Preissenkung (A3) | Ladegerät: Umsatz/Stückgewinn/Gesamtgewinn, Entscheidung, ★ Mindestmenge (67 Stück), neue Zahlen |
| Stationen | Station 4 · Preisauszeichnung (A4) | Schilder A/B/C prüfen, Grundpreise (15,00 €/l, 12,00 €/kg), neue Zahlen |
| Wiederholen | Lernkarten | 12 Karten (Begriffe und Formeln) |
| Abschluss | Abschluss-Check · mit Erklärungen | 25 Punkte, neue Zahlen, Erklär-Folien vor jeder Aufgabe, am Ende Note |

Jede Station: kurze Erklärung (mit anderen Zahlen als im Blatt) → Aufgaben wie im Blatt → Aufgabe mit neuen Zahlen → Kann-Liste (entspricht der Selbsteinschätzung auf dem Blatt). Die „Hilfen & Denkanstöße“ vom Blatt stehen als Tipps im ?-Knopf.

![Kursseite](img/gpu-klausurtrainer-preisbildung/01-kurs.png)
![Station 3](img/gpu-klausurtrainer-preisbildung/02-station-3-preissenkung.png)
![Abschluss-Check](img/gpu-klausurtrainer-preisbildung/02-abschluss-check.png)

## Lösungen der Blattaufgaben (zur Kontrolle)
- A1: Konkurrenz · Nachfrage · Kosten · Konkurrenz.
- A2: 30 % → 1,30 · 75 % → 1,75 · 1,45 → 45 % · 1,80 → 80 %; b) 49,00 €; c) 180,00 €; d) Zuschlag gehört zum Bezugspreis, rückwärts durch 1,50 teilen (nicht 50 % abziehen).
- A3: alt 1.000 € Umsatz, 8 € Stückgewinn, 400 € Gewinn; neu 1.080 €, 6 €, 360 €. Lohnt nicht. c) 400 ÷ 6 = 66,67 → 67 Stück.
- A4: A falsch (zzgl. MwSt.), B Grundpreis fehlt (9,00 €/l), C richtig. 15,00 € je Liter, 12,00 € je kg.

## Eigene Ergänzungen (bitte gegenlesen)
- Zusatzaufgaben „neue Zahlen“ und die Aufgaben des Abschluss-Checks sind neu geschrieben.
- **Punkte im Abschluss-Check sind ein Vorschlag:** A1 4 · A2 6 · A3 10 · A4 5 = 25 P. Notenschlüssel HS: 90/76/63/50/30 %. Beides lässt sich in der Kursdatei ändern.
- Das Blatt nennt keine Punkte und keinen Schlüssel.

## Technik (für Wartung)
- Datei `app/kurse/gpu-klausurtrainer-preisbildung.js`, eingetragen in `app/index.html` und `app/sw.js` (Cache v79), Einzeldatei neu gebaut.
- Geprüft: `node app/tools/check-kurse.js` 0 Fehler, 390 px ohne Überlauf und ohne JS-Fehler.
