# Beipackzettel: QR-Code pro Klasse (28.12.2026)

Anlass: Issue #161, Paket 3. Schüler/innen sollen nicht erst die Klasse suchen müssen. Ein Scan reicht.

## Was passiert beim Scannen

Der Link heißt `…/app/#/k/HS1Y` (Klassenkürzel am Ende).

1. Die App speichert die Klasse (`lernraum.klasse`, nur im Browser) und zeigt kurz „Deine Klasse ist HS1Y“.
2. Danach öffnet sich die Startseite der Klasse mit **„Starte mit“ bzw. „Jetzt dran“** und dem Knopf „Starten“.
3. Wer noch keinen Namen eingegeben hat, sieht zuerst das Willkommen und danach direkt die Klassen-Startseite.
4. Ein unbekanntes Kürzel ändert nichts, man landet auf der normalen Startseite.

**Datenschutz:** Der Link enthält nur das Klassenkürzel. Es werden keine Personendaten übertragen oder gespeichert, der Fortschritt bleibt lokal.

## Wo finden Lehrkräfte die Codes

Startseite, ganz unten: „Für Lehrkräfte: QR-Codes“ (oder `#/qr`). Oben steht jetzt der Abschnitt **Klassen**.

| QR-Seite | Druckblatt (Bildschirm) |
|---|---|
| ![](img/klassen-qr-liste.jpg) | ![](img/klassen-qr-bildschirm.jpg) |

- Ein Tipp auf den QR-Knopf einer Klasse öffnet den Code, mit „Beamer-Ansicht“ groß für die Wand.
- „Druckblatt: alle Klassen auf einer Seite“ zeigt alle Klassen mit großem QR-Code. „Drucken“ öffnet den Druckdialog. Das Blatt druckt in **Graustufen auf einer A4-Seite**.

![Druckvorschau A4](img/klassen-qr-druckblatt.jpg)

Die Klassenliste kommt aus `app/klassen.js` und den Kursen. Neue Klasse in `klassen.js` eintragen, dann erscheint sie hier automatisch.

## Rückgängig machen

Revert des Commits. Die Änderung betrifft `app/app.js` (Route `#/k/…`, QR-Seite, Druckblatt) und `app/styles.css` (Druckformat).
