# Beipackzettel: „Meine Klasse“ (Startseite entschlackt)

Stand 01.12.2026 · App: https://lernen.yannikbrand.eu/app/ · Link zur Klassenwahl: `/app/#/klasse`

## Wofür ist das?
Die Startseite zeigte bisher alle Fächer auf einmal („zu viel auf einmal“). Jetzt wählt jede/r **einmal die Klasse** (HS1X, HS1Y, HS1Z, HHOF, HHU …). Danach stehen oben **nur die eigenen Kurse**, mit Fortschrittsbalken. Alle anderen Fächer sind unter **„Alle Fächer“** eingeklappt.

## So sieht es aus
**1. Erster Besuch: Klasse antippen**
![Klasse wählen](img/meine-klasse/01-klasse-waehlen.png)

**2. Danach: eigene Kurse oben, mit Balken und Prozent. Kurz vor einer Klausur ein rosa Hinweis „Nächste KA“ mit Direktlink.**
![Meine Kurse](img/meine-klasse/02-meine-kurse.png)

**3. Alle anderen Fächer: eingeklappt unter „Alle Fächer“ (Tippen klappt auf)**
![Alle Fächer zu](img/meine-klasse/03-alle-faecher-zu.png)
![Alle Fächer offen](img/meine-klasse/04-alle-faecher-offen.png)

**4. Klasse ändern:** „Klasse ändern“ auf der Startseite oder Ich → „Meine Klasse“. Dort gibt es auch „Keine Klasse – alles zeigen“.
![Klasse ändern](img/meine-klasse/05-klasse-aendern.png)

## Was passiert genau?
- Gespeichert nur lokal im Browser (`lernraum.klasse`), **kein Login**. Der Lerncode („Fortschritt sichern“) nimmt die Klasse mit.
- Wer noch keine Klasse gewählt hat, sieht wie bisher alle Fächer (aufgeklappt) plus die Klassenwahl oben.
- „Weiter mit …“ im Kopf der Startseite nimmt dann nur Kurse der eigenen Klasse.
- Die Suche („Thema suchen“) blendet Klasse und Fächer aus und durchsucht weiter alle sichtbaren Fächer.
- „Meine Fächer“ (Ich) funktioniert weiter und filtert nur die Liste unter „Alle Fächer“.

## Welche Kurse gehören zu welcher Klasse? (Lehrkraft)
Automatisch aus dem Feld `course` des Kurses: „GPU · HS1Y“ → HS1Y, „VW · HHOF/KAOA“ → HHOF und KAOA, „INWI · HHU“ → HHU.
Gilt ein Kürzel für mehrere Klassen, steht die Zuordnung in `app/content.js` → `klassenAlias`. Aktuell: **`HS1: ["HS1X", "HS1Z"]`** (die PBP-Kurse „PBP · HS1“ erscheinen in HS1X und HS1Z). Das bitte prüfen und bei Bedarf ändern.
Alternativ direkt am Kurs: `klassen: ["HS1X"]`.

## Klausur-Hinweis „Nächste KA“
Erscheint, wenn ein Kurs der Klasse ein `klausur: "JJJJ-MM-TT"` hat und die Klausur in den nächsten **28 Tagen** liegt. Der Knopf „Direkt zum Training“ führt zum Endlos-Training (`drill`), sonst zur geführten Probeklausur, sonst zur Klausur. Genau festlegen: `klausurLink: "<thema-id>"` am Kurs (z. B. für den PBP-Klausurtrainer aus PR #147).
Ohne Termin am Kurs gibt es keinen Hinweis.

## Für Entwickler/innen
`viewLanding`, `klassenOf`, `klausurHint`, `viewPickKlasse` in `app/app.js`; Stile `.klasse`, `.klausur-hint`, `.alle` in `app/styles.css`; Texte (DE/EN/AR) in `app/i18n.js`.
