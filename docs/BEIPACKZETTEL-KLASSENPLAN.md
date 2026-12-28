# Beipackzettel: Klassenplan (28.12.2026)

Anlass: Issue #161, Paket 2. Bisher wurde die Klasse aus dem Kursnamen abgeleitet („PBP · HS1“ → HS1X und HS1Z), und „Starte mit“ nahm das erste Thema in Ladereihenfolge. HS1Z bekam so „Personalbedarf (KA 1)“ als Einstieg. Jetzt steht alles in **einer Datei**: `app/klassen.js`.

## Was sich ändert

| Was | Wirkung für Schüler/innen |
|---|---|
| Pro Klasse eine Kursliste in fester Reihenfolge. HS1X und HS1Z haben dieselben Inhalte, HS1Y hat seinen eigenen Plan (GPU + Personaleinsatz). | Wer seine Klasse wählt, sieht nur passende Kurse. Der erste Kurs ist „Starte mit“. |
| Optional `jetzt`: Thema, das gerade dran ist. | Die Startseite zeigt „**Jetzt dran:** …“ statt „Starte mit“. |
| Optional `klausuren`: Datum je Kurs. | 28 Tage vorher erscheint „Nächste KA“ mit Direktlink zum Training. Aktuell sind keine Termine eingetragen. |
| Startseite: zwei Kurse sichtbar, der Rest unter „Weitere Kurse deiner Klasse“ eingeklappt. Der Kurs von „Jetzt dran“ steht oben. | Weniger auf einmal. |
| Kurse ohne Klasse (Telephoning, Förderkurs) stehen unter „Alle Fächer“. | Der Kurs-Check erinnert daran (Hinweis). |

| HS1X (gleich bei HS1Z) | HS1Y |
|---|---|
| ![](img/klassenplan-hs1x.jpg) | ![](img/klassenplan-hs1y.jpg) |

## So pflegt die Lehrkraft den Plan

Nur `app/klassen.js` ändern, Beispiel:

```js
HS1Y: {
  kurse: ["gpu-preisbildung", "gpu-preiskalkulation"],
  jetzt: { kurs: "gpu-preiskalkulation", thema: "verkaufspreis" },
  klausuren: [{ kurs: "gpu-klausurtrainer-preisbildung", datum: "2027-01-20" }]
}
```

`node app/tools/check-kurse.js` prüft, ob alle Kurse und Themen existieren und die Termine als JJJJ-MM-TT stimmen. Ein neuer Kurs ohne Eintrag funktioniert weiter über das Kürzel im Kursnamen.

## Was gleich bleibt

Kurs-IDs, Links, QR-Codes und Fortschritt (alles lokal im Browser). Kurse werden nicht in Klassenordner verschoben, weil sich die Klassen jedes Jahr ändern.

## Offen

- Klassen für Telephoning und Förderkurs (bis dahin nur unter „Alle Fächer“).
- `jetzt` und KA-Termine je Klasse (bis dahin leer, es gilt die Reihenfolge).

## Rückgängig machen

Revert des Commits. Die alte Ableitung über das Kürzel im Kursnamen bleibt als Rückfall im Code.
