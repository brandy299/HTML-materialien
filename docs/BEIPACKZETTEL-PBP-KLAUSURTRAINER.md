# Beipackzettel: PBP-Klausur-Trainer (HS1X, Personalbeschaffung und Bewerbung)

Stand 30.11.2026 · Kurs `pbp-klausurtrainer` · Link: https://lernen.yannikbrand.eu/app/#/f/pbp-klausurtrainer

## Wofür ist das?
Schüler/innen der HS1X üben gezielt für die Klausur „Personalbeschaffung, Stellenanzeige und Bewerbung“. Der Kurs enthält **nur, was im Merkblatt und in der Probeklausur steht** (Lehrkraft Brand). Alles andere aus dem früheren PBP-Kurs „Personalbeschaffung“ ist ausgeblendet (siehe unten).

Klausurformat: **30 Punkte, 45 Minuten, keine Hilfsmittel.** Notenschlüssel Handelsschule aus dem Merkblatt: 1 ab 90 %, 2 ab 76 %, 3 ab 63 %, 4 ab 50 %, 5 ab 30 % (27 / 23 / 19 / 15 / 9 Punkte).

![Kursübersicht](img/pbp-klausurtrainer/01-kurs.png)

## Aufbau des Kurses
| Gruppe | Thema | Inhalt |
|---|---|---|
| Start | Merkblatt | Das Merkblatt in 14 Folien, dazu PDF-Downloads (Merkblatt, Probeklausur, Lösungen) |
| Start | So läuft die Klausur | Format, Operatoren, Notenschlüssel |
| Training | A1 Intern und extern | Maßnahmen zuordnen, Vor-/Nachteile, „Das Loch wandert“ (mit Erklärvideo) |
| Training | A2 Anforderungsprofil | fachlich/persönlich, Muss/Kann (Signalwörter), Einladen ja/nein (mit Erklärvideo) |
| Training | A3 Stellenanzeigen prüfen | seriöse und unseriöse Anzeige, vier Warnsignale |
| Training | A4 Intern oder extern entscheiden | Vorteile nennen, Empfehlung mit Begründung am Fall |
| Training | A5 Lebenslauf | richtig/falsch, Fehler verbessern |
| Training | A6 Anschreiben | „Finde den Fehler“, Briefteile zuordnen, zu lockere Formulierungen verbessern |
| Wiederholen | Lernkarten | 24 Karten zu allen Begriffen und Regeln |
| Probeklausur (geführt) | Probeklausur · Elektro & Technik Ruhr | Die Papier-Probeklausur 1:1 (Herr Klein, Merve), vor jeder Aufgabe eine Erklärung, ohne Timer |
| Klausur-Simulation | Klausur-Simulation | Wie die echte Klausur mit Timer, aber wechselnde Fälle |

![Merkblatt](img/pbp-klausurtrainer/02-merkblatt-folie.png)
![Training: zuordnen](img/pbp-klausurtrainer/03-training-sortieren.png)
![Training: Fehler finden](img/pbp-klausurtrainer/04-training-fehler-finden.png)

## Probeklausur mit Erklärungen
Die Aufgaben entsprechen der Papier-Probeklausur (A1 bis A6, 6 / 6 / 6 / 4 / 4 / 4 Punkte). Das Freitextfeld der Papierklausur wird durch automatisch prüfbare Aufgaben ersetzt: Zuordnen, Ankreuzen und Antwortsätze aus Bausteinen (A1 c, A2 c, A4) oder Auswahl der richtigen Verbesserung (A5 b, A6 b). „Drei Fehler nennen“ (A3 c) wird zu drei Zitaten aus der unseriösen Anzeige, die dem passenden Warnsignal zugeordnet werden.

![Erklärung vor der Aufgabe](img/pbp-klausurtrainer/08-probeklausur-erklaerung.png)

## Die Klausur-Simulation mit wechselnden Fällen
- **Original** (Nr. 0) = die Probeklausur der Lehrkraft.
- **Neue Variante** würfelt Nummer 1–9999. Es ändern sich Betrieb und Ort (5 Betriebe), Filialleitung, Bewerber/in, die Maßnahmen und Aussagen in A1, Anforderungen in A2 (auch ob ein Muss oder nur ein Kann fehlt), Anzeigen in A3 (welche Seite seriös ist, welche Fehler), Fall in A4 (extern oder intern ist richtig), Aussagen und Fehler im Lebenslauf (A5), Briefteile und lockere Formulierungen (A6). Aufbau und Punkte bleiben immer gleich (30 Punkte).
- **Gleiche Nummer = gleiche Klausur.** Für eine ganze Klasse: Nummer ansagen, alle tippen sie bei „Nr.“ ein und „Laden“.
- Nach dem Start ist die Variante gesperrt. Nach dem Ergebnis: „Neue Variante schreiben“.

![Einleitung mit Variante](img/pbp-klausurtrainer/05-einleitung-variante.png)
![Aufgabe A3 mit Anzeigen](img/pbp-klausurtrainer/06-aufgabe-a3.png)
![Aufgabe A4](img/pbp-klausurtrainer/07-aufgabe-a4.png)
![Aufgabe A6](img/pbp-klausurtrainer/07-aufgabe-a6.png)
![Ergebnis](img/pbp-klausurtrainer/09-ergebnis.png)

## Was wurde ausgeblendet (nichts gelöscht)
- **Kurs „Personalbeschaffung“ (`pbp-bewerbung`)**: 18 Themen zu Stellenanzeige & Profil, Azubi-Anzeige, Ausbildungsmarkt, Stärkenprofil, Bewerbung & Auswahl, Zeugnisse, Vorstellungsgespräch, Leistungsabfrage usw. Datei jetzt in `app/kurse-archiv/pbp-bewerbung.js`, arabische Übersetzung daneben (`pbp-bewerbung.ar.js`). **Wiederherstellen:** beide Dateien zurückschieben (`app/kurse/` bzw. `app/uebersetzungen/`), Zeilen in `app/index.html` und `app/sw.js` ergänzen, `python3 app/build-single.py`.
- Folgen für Schüler/innen: Alte Links und QR-Codes auf Themen dieses Kurses führen nicht mehr zum Thema. Die **Leistungsabfrage Personalbeschaffung** (Online-Abgabe) liegt ebenfalls im ausgeblendeten Kurs.
- **Nicht angefasst** (yb entscheidet): Kurs „Personalbedarf“ (`pbp`, Rechnen, anderes Klausurthema) und Extra-Kurs „Lebenslauf schreiben“ (`pbp-lebenslauf`, Word-Simulation, geht über das Merkblatt hinaus).

## Offen
- **Arabisch:** Der Klausur-Trainer ist noch nicht übersetzt (ca. 250 Texte). Die Übersetzung des alten Kurses ist mit archiviert.
- Der Notenschlüssel stammt aus dem Merkblatt (90/76/63/50/30). Der Schlüssel 87/73/59/45/18 aus der Leistungsabfrage gilt für die HS1X-Klausur nicht.
- Das Erklärvideo „Der Code der Stellenanzeige“ wurde bewusst nicht eingebunden: Es nennt 6 statt der 5 Bausteine aus dem Merkblatt.

## Technik (für Wartung)
- Datei: `app/kurse/pbp-klausurtrainer.js`. Daten (Betriebe, Aussagen, Fehler) stehen oben im Objekt `PBK`, der Generator heißt `pbkKlausur(seed)` (fester Zufallsgenerator, jede Nummer reproduzierbar, Startwert 0 = Original).
- Neue Aussagen oder Betriebe: in `PBK` ergänzen, `node app/tools/check-kurse.js` (prüft 300 Varianten mit) und `python3 app/build-single.py`.
- Test: 3000 Varianten rechnen Punkte (6/6/6/4/4/4), eindeutige Antworten, passende Muss/Kann- und Intern/Extern-Lösungen und Anzeigen-Zitate nach. Zusätzlich im Handy-Browser (390 px) Original und Varianten komplett durchgespielt.
- Downloads: `app/downloads/PBP-HS1X-Merkblatt.pdf`, `PBP-HS1X-Probeklausur.pdf`, `PBP-HS1X-Probeklausur-Loesungen.pdf` (Originale der Lehrkraft, Schülerfassung).
