# Lernraum – die Handy-App für Schüler

Mobile Web-App, in der Schüler ihre Fächer öffnen und Themen als Lernpfad durcharbeiten:
erst eine Präsentation zum Wischen, dann kleine Aufgaben.

Startseite: **Fächer → Kurse & Materialsammlungen → Übungen**, jede Übung mit QR-Code (QR-Knöpfe für alle sichtbar; Übersicht unter `#/qr`).
Erster Kurs: **PBP · HS1 – Personalbedarf** (LF 8.1, Modellunternehmen Mediaworld e. K.),
gestaltet im Stil der Typesafe-Stilstudie: Fenster mit Titelleiste, Terminal-Rückmeldungen, Pixelwolke.

**Neue Übungen mit einem KI-Agenten erstellen:** siehe [`AGENT-ANLEITUNG.md`](AGENT-ANLEITUNG.md).
Rollen (Content-Agenten / Creative Director): [`../CLAUDE.md`](../CLAUDE.md).

- Läuft ohne Build-Schritt: reines HTML, CSS und JS.
- Erreichbar unter https://lernen.yannikbrand.eu/app/ (GitHub Pages mit eigener Domain, Datei `CNAME` im Repo-Stamm).
- Lässt sich auf dem Handy als App installieren (Safari: Teilen → „Zum Home-Bildschirm“).
- Der Fortschritt wird nur im Browser des jeweiligen Geräts gespeichert, ohne Login.

## Dateien

| Datei | Zweck |
|---|---|
| `kurse/*.js` | **Ein Kurs pro Datei** – hier entstehen neue Inhalte |
| `kurse/materialien.js` | Materialsammlungen aus `materialien/` – nur Uploads ab dem Plattformstart (`SEIT` in `tools/build-materialien.py`), erzeugt mit `tools/build-materialien.py` |
| `content.js` | Basis: Einstellungen (Schule, öffentliche Adresse, Fachnamen) und Rechen-Helfer |
| `index.html` | lädt Basis, alle Kurse, QR-Bibliothek und App – **neue Kurse hier eintragen** |
| `app.js` | Logik (Navigation, Aufgaben, Hilfe, Klausur, Training, QR-Codes) |
| `styles.css` | Design |
| `vendor/qrcode.js` | QR-Code-Generator (Kazuhiko Arase, MIT-Lizenz), lokal eingebunden |
| `tools/check-kurse.js` | Inhalts-Check aller Kurse (`node app/tools/check-kurse.js`), läuft auch als GitHub-Check „Lernraum-Check“ |
| `build-single.py` | baut alles in eine Datei `dist/lernraum.html` |
| `manifest.json`, `sw.js`, `icon*` | App-Installation & Offline |

## QR-Codes

Jede Übung, jeder Kurs und jedes Material hat einen **QR-Knopf**. Er zeigt den Code mit Link,
„Link kopieren“ und einer **Beamer-Ansicht** (Vollbild). Alle Codes auf einen Blick: `#/qr`
(Link „Für Lehrkräfte: QR-Codes“ unten auf der Startseite und im Profil).
Wer per QR kommt und die App zum ersten Mal öffnet, gibt seinen Namen ein und landet dann direkt in der Übung.

## Inhalte ergänzen

Jeder Kurs ist eine Datei in `kurse/` (`LERNRAUM.subjects.push({...})`): **Kurs → Themen → Schritte**.
Materialsammlungen entstehen aus `materialien/<Fach>/…`, aber nur für Dateien, die ab dem Plattformstart (18.09.2026) hochgeladen wurden. Ältere Materialien bleiben über `uebersicht-alt.html` erreichbar.

```js
// Fach / Kurs
{ id: "pbp", fach: "PBP", name: "Personalbedarf", course: "PBP · HS1", company: "Mediaworld e.K.",
  color: "#F386A1", description: "…",
  added: "2026-09-24",      // Pflicht: Veröffentlichung → Badge „Neu“ (14 Tage), Sortierung neueste zuerst
  updated: "2026-10-01",    // optional: Überarbeitung → Badge „Aktualisiert“ (7 Tage)
  klausur: "2026-10-15",    // optional: Klausurtermin → Countdown auf der Startseite (ab 21 Tage vorher)
  topics: [ … ] }

// Thema
{
  id: "bedarf-berechnen",          // nur a–z, 0–9, Bindestrich
  group: "Lernsituation 2.1",      // Überschrift, unter der das Thema steht
  title: "Personalbedarf berechnen",
  kicker: "LS 2.1 · Teil 1",
  minutes: 20,
  // soon: true,                   // zeigt das Thema gesperrt als „Bald verfügbar“
  steps: [ … ]
}
```

### Hilfe („Ich brauche Hilfe“)

Jede Aufgabe hat oben rechts einen **?-Knopf**. Er öffnet ein Fenster mit drei Reitern:

- **Tipps** – gestufte Hinweise, die Schüler einzeln aufdecken. Quelle: `hints: [...]` am Schritt
  oder `hint`/`hints` an einer Quizfrage. Ein Tipp, der mit „Lösungsweg“ beginnt, bekommt den Knopf „Lösungsweg zeigen“.
  Rechenschemata mit `...bedarf(ist, abgaenge, zugaenge, soll)` erzeugen ihre Tipps automatisch.
- **Merkkasten** – `help: \`<h3>…</h3><p class="formula">…</p><ul><li>…</li></ul>\`` am Thema
- **Begriffe** – durchsuchbares Lexikon aus allen Karteikarten des Kurses (plus optional `glossary: [...]` am Fach)

Der Tab **Hilfe** unten sammelt alle Merkkästen, das Lexikon und eine Anleitung zu den Aufgabentypen.

### Zurücksetzen

Jede Aufgabe hat oben einen **↺-Knopf**: Er setzt nur diese Aufgabe zurück (Eingaben, Bewertung, aufgedeckte Tipps)
und startet sie neu. Auf der Themenseite gibt es **„↺ Thema zurücksetzen“** (zweimal tippen), im Endlos-Training
startet ↺ die aktuelle Runde neu. In der Übungsklausur gibt es stattdessen „Neu schreiben“.

### Schritt-Typen

**Präsentation**
```js
{ type: "slides", title: "Worum geht's?", slides: [
  { kicker: "Grundbegriff", title: "Was ist ein <em>Mangel?</em>", body: "<p>…</p>" },
  { style: "dark",   kicker: "Der Fall", title: "…", body: "…" },   // dunkle Folie
  { style: "accent", kicker: "Merksatz", title: "…" },               // Folie in Fachfarbe
  { big: "1.", kicker: "…", title: "…", body: "…" }                  // große Zahl
]}
```
Im `body` funktionieren `<p>`, `<ul><li>`, `<strong>`, `<mark>`, `<p class="box">`, `<p class="formula">`,
`<p class="note">`, `<ul class="pm"><li class="m">…</li><li class="p">…</li></ul>` (Minus/Plus-Liste),
`<dl class="terms"><dt>Begriff</dt><dd>Erklärung</dd></dl>`, `schema([…])` für das Rechenschema
sowie `<div class="pair"><div><b>Titel</b>Text</div>…</div>` für Gegenüberstellungen.

**Quiz** – `answer` zählt ab 0
```js
{ type: "quiz", title: "Kurz-Check", questions: [
  { q: "Frage?", options: ["A", "B", "C"], answer: 1, explain: "Warum B richtig ist." }
]}
```

**Zuordnen** – `cat` ist die Nummer der Kategorie (ab 0)
```js
{ type: "sort", title: "…", prompt: "…", categories: ["Kategorie 1", "Kategorie 2"],
  items: [ { text: "Aussage", cat: 0 } ] }
```

**Lückentext** – Lücken in `{geschweifte Klammern}`
```js
{ type: "cloze", title: "…", text: "Zuerst hat der Käufer ein Recht auf {Nacherfüllung}.",
  distractors: ["Mahnung"] }
```

**Rechenschema** – Schüler tippen Zahlen über ein eigenes Zahlenfeld (mit ±-Taste)
```js
{ type: "calc", title: "A1 · Mediaworld",
  case: "<b>Ist:</b> 21 …",                // Angaben zum Fall (HTML)
  rows: [
    { label: "Ist-Personalbestand", value: 21 },
    { label: "− Abgänge", value: 2, either: true },   // either: 2 und −2 zählen als richtig
    { label: "= Zwischensumme", value: 20, sum: true },
    { label: "= Personalbedarf", value: 2, sum: true, signed: true }  // zeigt „+ 2“
  ],
  hint: "Tipp für den Hilfe-Knopf", result: "Antwortsatz nach dem Prüfen" }
```
**Kommazahlen (Euro-Beträge):** Mit `decimals: 2` am Schritt (oder Kommazahlen als `value`) erscheint im Zahlenfeld eine **Komma-Taste**.
Erlaubt sind bis zu 2 Nachkommastellen (`decimals: 3` für 3). Eingaben werden **tolerant verglichen**: `799` = `799,00`, `79,9` = `79,90`.
Angezeigt werden die Lösungen mit festen Nachkommastellen (`decimals`, oder pro Zeile `dec`). Beträge vorher selbst auf Cent runden (Rundung im Fall-Text sagen!).
```js
{ type: "calc", title: "Bezugskalkulation", decimals: 2, case: "… Runde das Skonto auf ganze Cent.",
  rows: [ { label: "Listeneinkaufspreis", value: 799 }, { label: "− Rabatt (10 %)", value: 79.9 }, { label: "= Zieleinkaufspreis", value: 719.1, sum: true } ] }
```
Für den Personalbedarf gibt es die Abkürzung `bedarfRows(ist, abgaenge, zugaenge, soll)`
(mit `{ split: true }` zusätzlich Ersatz- und Neubedarf, mit `{ klausur: true }` Klausur-Begriffe).

**Kann-Liste** (Selbsteinschätzung ○ ◐ ●) – **seit 12.12.2026 aus allen Kursen entfernt, nicht mehr verwenden**
```js
{ type: "selfcheck", title: "Kann-Liste", items: ["Ich kann …", "Ich kann …"] }
```

**Karteikarten** – ein Thema, das nur aus Karteikarten besteht, erscheint unten als Tab „Lernkarten“
```js
{ type: "cards", title: "…", cards: [ { front: "Begriff", back: "Erklärung" } ] }
```

**Antwortsatz aus Bausteinen** – für deuten, erklären, Stellung nehmen; wird vollständig automatisch geprüft
```js
{ type: "sentence", title: "Antwortsatz bauen", case: "Aufgabenstellung (HTML, optional)",
  text: "Das Ergebnis ist {*positiv|negativ}. Mediaworld muss {*2|20} Personen {*einstellen|entlassen}.",
  explain: "wird nach dem Prüfen angezeigt" }
```
In `{…}` stehen die Bausteine, getrennt durch `|`. Der richtige Baustein beginnt mit `*`. Die Reihenfolge wird in der App gemischt.

**Ordner** – viele Themen übersichtlich bündeln (z. B. die gesamte Klausurvorbereitung). Im Kurs steht eine Karte; die Themen liegen im Ordner (`#/f/<kurs>/ordner/<id>`), der Zurück-Knopf führt wieder dorthin.
```js
folders: [{ id: "klausur", group: "Klausurvorbereitung", kicker: "Ordner · Klausur", title: "Klausurvorbereitung", description: "…" }],
topics: [ { id: "mini-klausur-1", folder: "klausur", group: "Mini-Klausuren", … } ]   // group = Zwischenüberschrift im Ordner
```
Die Karte steht an der Stelle des ersten Themas im Ordner. Enthält ein einziger Ordner **alle** Themen des Kurses, zeigt die App die Themen direkt (keine Extra-Karte). Themen-IDs und gespeicherter Fortschritt bleiben unverändert. Ordner-Texte (`title`, `group`, `kicker`, `description`) sind übersetzbar.

**Finde den Fehler** – ein Briefausschnitt, eine Zeile ist falsch; Tippen genügt, wird automatisch geprüft (handytauglich)
```js
{ type: "spot", title: "Finde den Fehler", prompt: "optional",
  rounds: [
    { lines: [ "Sattel & Co. KG", { t: "Betreff: Anfrage.", bold: true, gap: 2 }, { t: "12.10.2026", right: true } ],
      error: 1,                       // Nummer der falschen Zeile, zählt ab 0
      explain: "Der Betreff steht ohne „Betreff“ und ohne Punkt.", hint: "optional" } ] }
```
Zeilen sind Text oder `{ t, bold, right, small, gap }` (`gap` = Leerzeilen davor). Pro Runde genau ein Fehler; `explain` ist Pflicht.

**Word-Simulation** – ein Dokument (z. B. einen Brief) wie in Word formatieren; wird automatisch geprüft.
Der Schritt öffnet als **eigene Simulator-Umgebung** im Word-Look (Vollbild; Ribbon mit Tabs, Lineale,
A4-Seite, Statusleiste mit Zoom) – bewusst außerhalb des Lernraum-Designs.
Bedienung wie am Rechner: Zeilen antippen, an den blauen **Griffen** die Markierung ziehen; Leerzeilen mit
**Enter** (löschen: **⌫**); Kürzel **Strg+A/B/R** (Tastaturleiste unten, am PC die echten Tasten). Pro Aufgabe
zeigt eine **Sprechblase** an der Zeile das Ziel, passende Schaltflächen pulsieren, nach ~12 s Untätigkeit
zeigt eine **Geisterhand** den nächsten Klick. Kurztext der Sprechblase: `task.kurz` am Prüfpunkt.
```js
{ type: "word", title: "Brief formatieren – geführt", mode: "guided", file: "Brief_Rohtext.docx",
  intro: "…",                        // optional: kurzer Einleitungstext
  start: { font: "Arial", size: 10 }, // Ausgangszustand (optional; Ränder: start.margins)
  blocks: [ { text: "Fly Bike Werke GmbH · Rostocker Str. 334 · 26121 Oldenburg" }, … ],
  criteria: [
    { label: "Grundschrift: alles Calibri 11", hint: "…",
      checks: [ { op: "font", value: "Calibri" }, { op: "size", value: 11, skip: [0] } ],
      task: { wo: "Start → Gruppe Schriftart", was: "Alles markieren, Calibri und 11 wählen.", probe: "…", kurz: "Strg+A → Calibri 11" } },
    { label: "Rücksendeangabe klein: Zeile 1 auf 8 pt",
      checks: [ { op: "size", value: 8, block: 0 } ] },
    { label: "Seitenränder: 4,5 / 2 / 2,5 / 2 cm",
      checks: [ { op: "margins", value: { top: 4.5, bottom: 2, left: 2.5, right: 2 } } ] },
    { label: "Datum rechtsbündig", checks: [ { op: "align", block: 5, value: "right" } ] },
    { label: "Betreff fett", checks: [ { op: "bold", block: 6 } ] },
    { label: "Leerzeile vor der PLZ", checks: [ { op: "gap", block: 3, value: 1 } ] }
  ] }
```
- `mode: "guided"` (Standard): jeder Prüfpunkt ist eine Aufgabe mit `task: { wo, was, probe }`; „Probe“ prüft nur die aktuelle Aufgabe, dann geht es weiter.
- `mode: "free"`: keine Anleitung – eine Live-Checkliste prüft alle Punkte, am Ende steht das Ergebnis.
- **Checks** je Prüfpunkt (`checks` ist eine Liste):
  - `{ op: "font", value: "Calibri" }` – alle Zeilen
  - `{ op: "size", value: 11, skip: [0] }` – alle außer Zeile 1; oder `{ op: "size", value: 8, block: 0 }`
  - `{ op: "margins", value: { top: 4.5, bottom: 2, left: 2.5, right: 2 } }`
  - `{ op: "gap", block: 3, value: 1 }` – Leerzeilen nach Zeile 3 (0–4)
  - `{ op: "align", block: 5, value: "right" }` – `left` · `center` · `right` · `justify`
  - `{ op: "bold", block: 6 }`
- Bedienung wie in Word: Zeile antippen (am PC Strg+A für alles), dann in der Leiste formatieren – **Start** (Schriftart, Schriftgrad, Fett, Ausrichtung, ¶ Leerzeilen) und **Layout** (Seitenränder). Am PC zusätzlich Strg+B für fett.

**PowerPoint-Simulation** – eine Präsentation bauen wie in PowerPoint; **handytauglich** (Ribbon seitwärts wischbar, Tippflächen ≥ 44 px, Folienleiste unten, am PC links). Code: `app/sim-ppt.js`, Stil: orangefarbene PowerPoint-Umgebung. Automatisch geprüft, `mode: "guided"` (Aufgabe für Aufgabe mit Pulsieren der passenden Knöpfe) oder `"free"` (Live-Checkliste).
Bedienung: Folie in der Leiste wählen, Feld antippen = markieren, nochmal antippen = Text eingeben. Reiter: Start (Neue Folie, Layout, Duplizieren, Löschen, ▲▼ verschieben, F/K, Größe, Liste, Ausrichtung), Einfügen (Bild), Entwurf (4 Designs), Übergänge, Animationen, Bildschirmpräsentation (Abspielen), Ansicht → Folienmaster (Titelfarbe/-größe/Fett/Schriftart für alle Folien).
```js
{ type: "ppt", title: "Folien bauen", mode: "guided", file: "Vorstellung.pptx", intro: "…",
  deck: { theme: "office", slides: [ { layout: "titel", title: "", body: [] } ] },   // Ausgangszustand
  criteria: [
    { label: "Titel „Fly Bike Werke GmbH“", hint: "…",
      checks: [ { op: "text", slide: 0, el: "title", value: "Fly Bike Werke GmbH" } ],
      task: { wo: "…", was: "…", probe: "…" } } ] }
```
- Layouts: `titel` · `inhalt` · `nur-titel` · `leer`. Designs: `office` · `dunkel` · `gruen` · `sonne`. Bilder: `fahrrad` · `diagramm` · `euro` · `person`. Übergänge: `blende` · `schieben` · `wischen` · `zoom` · `keine`. Animationen: `erscheinen` · `einfliegen` · `verblassen` · `zoom` · `keine`.
- **Folien zählen ab 0.** Checks (`slide` fehlt nur bei `count`, `theme`, `master`, `view`, `pos`):
  `{ op: "count", value: 3 }` · `{ op: "layout", slide: 1, value: "inhalt" }` · `{ op: "text", slide: 0, el: "title"|"body", value: "…" }` (Text ohne Groß-/Kleinschreibung und Schlusspunkt; `body`: Text oder Liste von Zeilen) ·
  `{ op: "lines", slide: 1, min: 3 }` · `{ op: "fmt", slide: 1, el: "title", prop: "bold"|"italic"|"size"|"align", value: … }` · `{ op: "bullets", slide: 1 }` · `{ op: "pic", slide: 1, value: "fahrrad" }` ·
  `{ op: "anim", slide: 1, el: "body", value: "einfliegen" }` · `{ op: "trans", slide: 0 | "all", value: "schieben" }` · `{ op: "theme", value: "gruen" }` ·
  `{ op: "master", prop: "titleColor"|"titleSize"|"titleBold"|"font", value: … }` (Blau = `"#1f4e9c"`) · `{ op: "view", value: "master"|"normal" }` · `{ op: "pos", title: "…", value: 2 }` (Folie mit diesem Titel steht an Position 2).
- Schreibe Aufgaben so, dass der **Zielwert eindeutig im Text steht** (Titel, Größe, Name des Designs).

**Excel-Simulation** – Tabellenkalkulation wie in Excel; **handytauglich** (Tippflächen ≥ 44 px, Formelleiste mit Sondertasten, Bereich per Griff ziehen). Code: `app/sim-xls.js` (mit eigener Formel-Maschine: deutsche Funktionsnamen, `;` als Trenner, Dezimalkomma). `mode: "guided"` oder `"free"`.
Bedienung: Zelle antippen = markieren, nochmal antippen (oder Formelleiste) = eingeben, ✓/Enter bestätigt; in Formeln Zellen antippen statt tippen; F4 $ macht Bezüge absolut. Reiter: Start (Kopieren/Einfügen, Fett, Füllfarbe, Ausrichtung, Zahlenformat, Dezimalstellen, AutoSumme, Ausfüllen), Einfügen (Diagramm Säule/Linie/Kreis), Formeln (fx), Daten (Sortieren).
Funktionen: SUMME, MITTELWERT, MIN, MAX, ANZAHL, ANZAHL2, PRODUKT, RUNDEN, AUFRUNDEN, ABRUNDEN, BETRAG, WENN, WENNFEHLER, UND, ODER, NICHT, VERKETTEN, ZÄHLENWENN, SUMMEWENN, SVERWEIS.
```js
{ type: "xls", title: "Umsatz berechnen", mode: "guided", file: "Umsatz.xlsx", intro: "…",
  sheet: { cols: 4, rows: 9, wideA: true,                       // Spalten A–D, 9 Zeilen; wideA = erste Spalte breiter
           cells: { A1: "Artikel", B1: "Menge", B2: "12", C2: "1899" },   // alles als Text, Zahlen mit Dezimalkomma ("12,5")
           fmt: { "A1:D1": { bold: true }, "C2:C5": { numfmt: "euro" } } }, // bold · align · numfmt (standard|zahl|euro|prozent) · dec · fill (gelb|gruen|blau|rot)
  criteria: [ { label: "D2: Menge · Preis", hint: "…",
                checks: [ { op: "formula", cell: "D2", refs: ["B2", "C2"] }, { op: "value", cell: "D2", value: 22788 } ],
                task: { wo: "…", was: "…", probe: "…" } } ] }
```
Checks: `{ op: "value", cell: "D2" | "D2:D5", value: 22788 | [..], tol? }` (berechneter Wert; Text ohne Groß-/Kleinschreibung) · `{ op: "text", cell, value }` (angezeigter Text) · `{ op: "formula", cell, uses?: ["SUMME"], refs?: ["B2:B7"], abs?: true }` (Formel muss mit = beginnen) · `{ op: "formulas", range }` (alle Zellen sind Formeln) · `{ op: "fmt", cell, prop: "bold"|"align"|"numfmt"|"dec"|"fill", value }` · `{ op: "chart", type: "saeule"|"linie"|"kreis", range?: "A1:B6" }` · `{ op: "sorted", range: "B2:B6", dir: "asc"|"desc", col?: 0 }`.
Aufgaben so schreiben, dass der **Zielwert eindeutig im Text steht**. Immer Formel **und** Wert prüfen (sonst reicht eine eingetippte Zahl).

**Windows-Simulation** – Desktop mit Startmenü, Taskleiste und **Datei-Explorer** (Ordner anlegen, umbenennen, kopieren, verschieben, löschen, Papierkorb, Ansicht, Sortieren, Dateiendungen, Suche); **handytauglich**. Code: `app/sim-win.js`. Doppelklick = zweimal schnell tippen.
```js
{ type: "win", title: "Ordner anlegen", mode: "guided", start: "desktop" /* optional: Explorer zu Beginn geschlossen */, intro: "…",
  fs: { Desktop: ["Info.txt"], Dokumente: [ { n: "Fly Bike", k: [ "Preisliste.xlsx", { n: "Rechnungen", k: [] } ] } ], Downloads: [], Bilder: [] },
  criteria: [ { label: "Ordner „Rechnungen“ anlegen", hint: "…", checks: [ { op: "exists", path: "Dokumente/Fly Bike/Rechnungen", type: "folder" } ], task: { wo: "…", was: "…", probe: "…" } } ] }
```
Ordner im `fs`: `Desktop`, `Dokumente`, `Downloads`, `Bilder` (Datei = Text, Ordner = `{ n, k: [...] }`, optional `s` Größe in KB und `d` Datum JJJJ-MM-TT). Dateiendungen sind anfangs ausgeblendet (wie in Windows 11).
Checks: `{ op: "exists"|"notExists", path, type? }` · `{ op: "count", path, value }` · `{ op: "inTrash", name }` · `{ op: "at", path }` (aktueller Ordner) · `{ op: "atTrash" }` · `{ op: "view", value: "symbole"|"details" }` · `{ op: "sort", by: "name"|"datum"|"typ"|"groesse", dir? }` · `{ op: "ext" }` (Endungen sichtbar) · `{ op: "search", query }` · `{ op: "clip", mode: "cut"|"copy", name }` · `{ op: "explorer", value: "open"|"closed" }`.

### Übungsklausur

Ein Thema mit `exam` wird zur Klausur: Timer, keine Rückmeldung und keine Hilfe während des Schreibens,
am Ende Punkte, Note, Erwartungshorizont je Aufgabe und Empfehlungen zum Wiederholen.
```js
{ id: "uebungsklausur-1", title: "Übungsklausur Personalbedarf", exam: {
    minutes: 45, tools: "Taschenrechner",
    grading: [[92, "1", "sehr gut"], [81, "2", "gut"], …]   // Notenschlüssel: ab Prozent
  },
  steps: [ { type: "quiz", title: "A1 · …", points: 6, review: "fachbegriffe", … } ] }
```
`points` = Punkte der Aufgabe (anteilig nach richtigen Teilen), `review` = Thema, das bei weniger als 75 % empfohlen wird.

### Probeklausur mit Erklärungen (`exam.guided`) und `guide`

Eine **geführte Probeklausur** wird wie die Übungsklausur bewertet (Punkte, Note, Erwartungshorizont), hat aber **keinen Timer**,
zeigt nach jeder Aufgabe die Rückmeldung, erlaubt Hilfe – und zeigt **vor jeder Aufgabe Erklär-Folien** (`guide`).
Die Folien sind wischbar; danach startet die Aufgabe im selben Fenster. Über den ?-Knopf (Reiter „Erklärung“) kann man sie später noch einmal lesen.
Jedes Thema hat wie jede Klausur einen eigenen Link/QR-Code: `…/app/#/f/<kurs-id>/<thema-id>`.
```js
{ id: "probeklausur-2", title: "Probeklausur … – mit Erklärungen", kicker: "Probeklausur · mit Erklärungen", minutes: 60,
  exam: { guided: true, minutes: 60, tools: "Taschenrechner",
          situation: `<p>Ausgangssituation für alle Aufgaben (HTML, optional)</p>`,
          grading: [[92, "1", "sehr gut"], …] },
  help: `Merkkasten …`,
  steps: [ {
    type: "quiz", title: "A1 · …", points: 5, review: "fachbegriffe",   // points Pflicht, review = Wiederholungs-Thema
    guide: [                                                            // 2–3 Folien (max. 4), wie bei slides
      { kicker: "Aufgabe 1 · …", title: "…", body: `<p>…</p>${ablauf([…])}` },
      { style: "accent", kicker: "Merke", title: "…", body: `<p>…</p>` } ],
    questions: [ … ] } ] }
```
`guide` funktioniert an jedem Schritt-Typ (quiz, sort, cloze, calc, sentence …). Aufbau einer guten Erklärung:
**1. Worum geht's (mit Beispiel und anderen Zahlen als in der Aufgabe) · 2. So gehst du vor · 3. Typische Fallen.**
Die Erklärung darf das Wissen erklären, aber nicht die Lösung der Aufgabe verraten.

### Endlos-Training (Zufallsaufgaben)

Ein Thema mit `drill: "bedarf"` erzeugt unbegrenzt neue Personalbedarf-Aufgaben (Rechenschema + Antwortsatz)
in drei Stufen: 1 Zahlen · 2 Fall mit Namen · 3 Profi mit Ablenkern, Ersatz-/Neubedarf und negativen Ergebnissen.
Firmen, Namen und Ereignisse stehen in `DRILL_DATA` in `app.js` und lassen sich dort erweitern.
```js
{ id: "training-personalbedarf", title: "Endlos-Training", kicker: "Zufallsaufgaben",
  drill: "bedarf", description: "…", steps: [], help: "Merkkasten …" }
```

**Endlos-Training Rückwärtskalkulation (GPU):** `drill: "rueckwaerts"` erzeugt Rückwärtsrechnungen (Rechenschema `calc` + Antwortsatz)
in drei Stufen: 1 Nachlässe (Liste → Barverkaufspreis), 2 bis zum Bezugspreis, 3 bis zum Listeneinkaufspreis. Jede Stufe geht **in ganzen Cent auf**
(der Generator sucht Zahlen ohne Rundungsstreit). Artikel: Mediaworld e. K. Beispiel: `{ id: "training-rueckwaerts", group: "Training", title: "Endlos-Training Rückwärtskalkulation",
kicker: "Zufallsaufgaben", drill: "rueckwaerts", description: "…", steps: [], help: "Merkkasten …" }`.

**Endlos-Training Zeitformen (Englisch):** `drill: "zeitformen"` erzeugt Zufallsaufgaben (Quiz mit 4 Sätzen + Mini-Story)
in drei Stufen: 1 Signalwörter · 2 Fragen & Verneinung · 3 Profi mit Fehlerformen und Zustandsverben.
Welche Zeitformen vorkommen, bestimmt `tenses` (mindestens 2). Möglich: `simple-present`, `present-progressive`,
`simple-past`, `present-perfect`, `past-progressive`, `will-future`. Paare, die im Englischen beide richtig sein können
(simple past/past progressive, will-future/present progressive), werden nie gegeneinander abgefragt.
```js
{ id: "training-zeitformen", title: "Endlos-Training Zeitformen", kicker: "Zufallsaufgaben", drill: "zeitformen",
  tenses: ["simple-present", "present-progressive", "simple-past"], description: "…", steps: [], help: "Merkkasten …" }
```

### Grafiken in Folien und Merkkästen

Grafiken nur über die eingebauten Bausteine – sie sind im Lernraum-Design gezeichnet und funktionieren auf dem Handy.
Einfach im `body` einer Folie oder im `help`-Text mit `${…}` einsetzen. Keine eigenen SVGs oder Bilder.

**Zeitstrahl** – Zeitformen, Abläufe über die Zeit. `at`, `from`, `to` = Position 0–100 (50 = jetzt).
```js
body: `${zeitstrahl([
  { at: 14, label: "yesterday", text: "He took points." },
  { at: 50, label: "just", text: "He has just taken points.", hi: true, from: 36, to: 50 },
  { at: 20, label: "every Saturday", text: "He plays.", also: [8, 32, 68] }   // also = Wiederholung
], { title: "optional", axis: ["Vergangenheit", "jetzt", "Zukunft"] })}`
```
**Ablauf / Rechenkette** – Kalkulation, Schemata, Prozessschritte. `text` = Kasten, `op` = Rechenschritt dazwischen.
```js
body: `${ablauf([
  { text: "Listeneinkaufspreis", value: "1.000,00 €" },
  { op: "− Rabatt", value: "10 %", note: "vom Listeneinkaufspreis" },
  { text: "Zieleinkaufspreis", value: "900,00 €", sub: true },   // sub = Zwischenergebnis (grau)
  { op: "+ Bezugskosten", value: "30,00 €" },
  { text: "Bezugspreis", value: "930,00 €", hi: true }            // hi = Ergebnis (pink)
], { title: "optional" })}`
```
**Sechseck** – sechs Ziele (z. B. Magisches Sechseck) mit Harmonie-/Konfliktlinien. Genau 6 Einträge, im Uhrzeigersinn ab oben.
```js
body: `${sechseck(["Vollbeschäftigung", { text: "Preisstabilität", sub: "Inflation ≈ 2 %", hi: true }, "…", "…", "…", "…"], {
  center: "Wirtschafts-\npolitik", lines: [{ from: 0, to: 1, kind: "konflikt" }, { from: 3, to: 0, kind: "harmonie" }] })}`
```
`kind`: `harmonie` (grün), `konflikt` (rot gestrichelt), `neutral` (grau gepunktet). Lange Wörter werden an Wortfugen getrennt.

**Verweis auf einen anderen Kurs** – Schritt `link` mit `href: "#/f/<kurs-id>"` (oder `…/<thema-id>`) öffnet den Kurs direkt in der App.

Kurze Texte (Karten max. ca. 30 Zeichen). Fehlt ein Diagrammtyp: Issue mit Label `design`.

**Vorhandenes Material verlinken**
```js
{ type: "link", title: "…", text: "…", href: "../materialien/GP/…/datei.html" }
```

## Sprachen der Oberfläche

Schüler/innen können die Bedienung auf **Deutsch, Englisch oder Arabisch** stellen (beim ersten Start oben rechts, unter „Ich“ oder mitten in einer Aufgabe im Hilfe-Fenster „?“ – Eingaben bleiben dabei erhalten).
Übersetzt werden Knöpfe, Anleitungen und Rückmeldungen – die Kursinhalte bleiben deutsch. Texte: `i18n.js`.
Neue Oberflächentexte in `app.js` immer mit `tr("Deutscher Text")` schreiben und in `i18n.js` ergänzen;
`node app/tools/check-i18n.js` zeigt fehlende Übersetzungen.

## Einzeldatei für gesperrte Schulnetze

Manche Schulnetze sperren `github.io`. Dann die komplette App als **eine HTML-Datei** bauen und über
Moodle/Logineo, IServ, Teams oder per Mail verteilen:

```bash
python3 app/build-single.py   # → app/dist/lernraum.html
```

Nach jeder Inhaltsänderung neu bauen und neu hochladen. Links zu alten Materialien auf github.io
funktionieren im gesperrten Netz weiterhin nicht.

## Lokal testen

```bash
python3 -m http.server 8080
# → http://localhost:8080/app/
```
