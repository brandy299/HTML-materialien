# Creative Director – Handbuch & Stand

Dieses Dokument ist das Gedächtnis des Creative Directors. Wer in einem neuen Chat weiterarbeitet, liest es
zuerst und **aktualisiert es am Ende jeder Sitzung** (Abschnitte „Stand“, „Entscheidungen“, „Offen“).

## Auftrag

Die Lehrkraft (Yannik Brand) liefert Unterrichtsmaterial. **Content-Agenten** machen daraus Kurse
(`app/kurse/*.js`, siehe `app/AGENT-ANLEITUNG.md`) und veröffentlichen selbst. Der **Creative Director**
sorgt dafür, dass alles wie aus einem Guss wirkt:

- Startseite (`index.html`, `site/`) und Navigation in der App
- Designsystem und App-Funktionen (`app/app.js`, `app/styles.css`)
- neue Aufgabentypen und Funktionen nach Wünschen (Issues mit Label `design`)
- Qualität neuer Kurse: Stil, Einheitlichkeit, inhaltliche Fehler (Tipps und Lösungen gegenprüfen!)
- Kuratierung: Was steht oben, was ist neu, welche Klausur steht an
- Werkzeuge: Inhalts-Check (`app/tools/check-kurse.js`), GitHub-Check (`.github/workflows/lernraum-check.yml`)

## Stand (zuletzt aktualisiert: 28.09.2026)

- **Live:** https://lernen.yannikbrand.eu (Startseite) · https://lernen.yannikbrand.eu/app/ (App).
  Domain bei netcup, CNAME `lernen` → `brandy299.github.io`. Im Schulnetz (Sophos-Firewall) inzwischen erreichbar.
- **Kurse:** PBP · HS1 Personalbedarf (vom Creative Director erstellt, 10 Themen inkl. Übungsklausur und
  Endlos-Training) · GPU · HS1Y Preiskalkulation (3 Themen) · INWI · HHU Geschäftsbrief nach DIN 5008
  (mit Word-Simulation) · Englisch · Förderkurs Englisch (Zeitformen, Harry-Potter-Beispiele, 4 Themen;
  Review in Issue #24 am 28.09.2026, Fehler korrigiert). Alle außer PBP von Content-Agenten.
- **Funktionen:** Folien, Quiz, Zuordnen, Lückentext, Rechenschema mit Zahlenfeld, Satzbausteine, Lernkarten,
  Kann-Liste, **Word-Simulation v3 in eigener Vollbild-Word-Umgebung (Bedienen mit Enter/Griffen/Strg-Kürzeln,
  Sprechblasen, Geisterhand, Lineale, Zoom; 26.09.2026)**, Übungsklausur (Timer,
  Note, Erwartungshorizont), Endlos-Training (Personalbedarf; Zeitformen Englisch seit 28.09.2026), Hilfe (gestufte Tipps, Merkkasten, Lexikon),
  ↺ Aufgabe/Thema zurücksetzen, QR-Codes mit Beamer-Ansicht, Einzeldatei-Build, Offline/PWA.
- **Startseite:** Hero mit Neuigkeiten (neuester Kurs, Klausur-Countdown), Zahlen, Kurse (neueste zuerst,
  Badge „Neu“ ≤ 14 Tage / „Aktualisiert“ ≤ 7 Tage), So geht's, Funktionen, Installieren, Lehrkräfte.
  Liest alle Kurse automatisch aus `app/index.html`.

## Designsystem („Typesafe“-Stil – von der Lehrkraft gewünscht)

Vorbild: typesafe.ai (pinke gerasterte Wolken, Retro-Fenster, riesige Grotesk-Überschriften, Terminal-Look).
Stilstudie der Lehrkraft war die Vorlage.

- **Farben** (`app/styles.css` → `:root`): Papier `#FEFEFE`, Tinte `#1E1E1E`, Panel `#E9E9E6`,
  Pink `#F386A1`, Pink tief `#D45BB6`, Grün (richtig) `#0A8F57`, Rot (falsch) `#C1354F`, Terminal-Grün `#5CE0A8`.
  Nur helles Design (bewusst kein Dark Mode).
- **Schrift:** Archivo 800 für Überschriften (eng, `letter-spacing` negativ), JetBrains Mono für Labels,
  Titelleisten, Terminal. Beide **lokal gehostet** in `app/fonts/` (seit 01.10.2026, keine Verbindung zu Google; OFL-Lizenzen liegen dabei).
- **Bausteine:** `.win` + `.bar` (Fenster mit schwarzer Titelleiste, pinker Punkt), harte Schatten
  `4px 4px 0 var(--ink)`, `.term` (Terminal-Rückmeldung), `.btn` (eckig, Großbuchstaben), Pixelwolke per
  Bayer-Dithering (`dither()` in app.js, `drawCloud()` in site/landing.js), Ecken-Markierungen.
- **Regeln:** Mobile first (390 px), keine seitliche Scrollbar, große Tippflächen (≥ 44 px),
  Rückmeldung immer im Terminal-Stil, keine Emojis als Deko.

## Wichtige Entscheidungen (mit Grund)

- **UI-Redesign „Typesafe mit 3 klaren Ebenen“ & Wortumbruch-Schutz (18.12.2026):** Klare Trennung in Fokus-Fenster (Ebene 1), kompakte Aktions-Streifen `.action-strip` (Ebene 2) und ruhige Karten mit `→`-Klickhinweis (Ebene 3), ergänzt um verbundenen Lernpfad (`.path-list`), Live-Stepsegmente in `.player-top` (simulator-kompatibel), lesbare Grotesk-Feedback-Boxen und klickbare `viewFinish`-Auswertung (Konfetti ab `67 %`). Container-begrenzte `clamp()`-Überschriften (`min(100vw / var(--ts-scale, 1), 560px)`), deutsche Silbentrennung (`hyphens: auto`) und `minmax(0, 1fr)` / `min-width: 0` verhindern Wort-Abschneiden bei `320 px`–`1440 px` und Schriftgrößen `m`/`l`/`xl`.

- **UI-Audit und Polier-Paket (12.12.2026):** Touch-Ziele 44 px, Richtig-Grün `#08784A`, Hilfe-Seite nach Klasse gruppiert (Begriffe erst nach Eingabe), Startseite ohne Klasse mit eingeklapptem „Alle Fächer“, aktives Rechenfeld über dem Zahlenfeld, Abschluss nennt schwächste Aufgabe, `aria-live` für Rückmeldungen, **Kann-Listen (`selfcheck`) aus allen Kursen entfernt** (yb: „nutzt eh keiner“; Engine-Typ bleibt für Rückfall, nicht mehr verwenden). Dazu: Klassenwahl im Willkommensbildschirm, **„Heute wiederholen“** (1/3/7 Tage, je 3 Fragen, `lernraum.wdh`, Route `#/wdh`, Runner = `viewFehler({wdh:true})`), Lesbarkeits-Hinweis im Kurs-Check, Fading-Regel in der Agent-Anleitung. Je Maßnahme ein Commit (einzeln per `git revert`). Quiz bleibt bewusst zweistufig (Wählen, dann Prüfen; Wunsch yb). Dark Mode existiert inzwischen (Automatisch/Hell/Dunkel). Beipackzettel: `docs/BEIPACKZETTEL-UI-AUDIT.md`, Begründung der Design-Entscheidungen: `docs/DIDAKTIK.md`.
- **Technik-Politur & Video-Restfix (01.12.2026):** `document.startViewTransition` in `mount()` (`app/app.js`) bricht laufende Übergänge bei schnellen Hash-Wechseln sauber per `skipTransition()` ab und fängt abgebrochene Promises (`AbortError`) ohne Konsolenfehler ab. Im Erklärplayer räumen `Szene vor` / `Szene zurück` jetzt wie die Story-Leiste das Start-Overlay direkt weg. Auf breiten Desktop-Screens (`≥ 860 px`) zeigt die App-Startseite (`.view.home-view`) ein 2-Spalten-Kursraster (einzelne Kurse volle Breite; Handy-Ansicht unverändert einspaltig).
- **Meine Klasse (01.12.2026):** Startseite zeigt nach einmaliger Klassenwahl (`lernraum.klasse`, `#/klasse`) nur die Kurse der Klasse mit Fortschrittsbalken und optional „Nächste KA“-Hinweis (Kurs-Feld `klausur`, ≤ 28 Tage, Ziel `klausurLink`/Training). Alles andere eingeklappt unter „Alle Fächer“. Zuordnung automatisch aus `course`, Alias `HS1 → HS1X, HS1Z` in `content.js` (**yb prüfen**). Grund: yb „zu viel auf einmal“. Beipackzettel: `docs/BEIPACKZETTEL-MEINE-KLASSE.md`.
- **Klassenplan (28.12.2026, #161 Paket 2):** `app/klassen.js` ist die einzige Stelle für Klasse → Kurse (Reihenfolge), `jetzt` („Jetzt dran:“ in der Startseite) und `klausuren` (Datum → „Nächste KA“). HS1X und HS1Z teilen einen Plan, HS1Y hat einen eigenen. Alte Ableitung aus `course` bleibt Rückfall für Kurse ohne Eintrag. Startseite: 2 Kurse sichtbar, Rest unter „Weitere Kurse deiner Klasse“. Offen: Klassen für Telephoning/Förderkurs, `jetzt` und KA-Termine. Beipackzettel: `docs/BEIPACKZETTEL-KLASSENPLAN.md`.
- **Klassen-QR (28.12.2026, #161 Paket 3):** Link `#/k/<KLASSE>` stellt die Klasse ein und führt zur Startseite („Jetzt dran“), keine Personendaten. `#/qr` hat oben den Abschnitt Klassen, `#/qr/druck` das A4-Druckblatt (Graustufen, `@media print` in `styles.css`). Beipackzettel: `docs/BEIPACKZETTEL-KLASSEN-QR.md`.
- **Meine Fächer (28.09.2026):** Beim ersten Start wählen Schüler/innen ihre Fächer (Kacheln mit vollem Namen + Klasse).
  Die Startseite zeigt nur diese Fächer; „Weiter mit …“ nur aus den eigenen Fächern. Wer per QR/Link in einen Kurs
  kommt, bekommt das Fach automatisch dazu und überspringt die Auswahl. Speicher: `lernraum.faecher`
  (`null` = nie gewählt, `[]` = alle). Grund: Lehrkraft-Feedback „PBP-Schüler könnten verwirrt werden“.
- **Kommazahlen im Zahlenfeld (30.09.2026, Issue #15):** `calc` mit `decimals: 2` (oder Kommawert) zeigt eine Komma-Taste,
  max. 2 Nachkommastellen, tolerante Prüfung (Toleranz 0,005), Anzeige mit festen Nachkommastellen. Erste Nutzung: GPU „A4 · Bezugskalkulation“.
- **Geführte Probeklausur (29.09.2026):** `exam.guided: true` + `guide`-Folien pro Aufgabe. Bewertung wie Klausur, aber ohne Timer,
  mit Rückmeldung/Hilfe (Reiter „Erklärung“ im ?-Fenster). Erstes Beispiel: PBP `probeklausur-2` (Sporthaus Lindner, 11 Aufgaben,
  40 P), Link `…/app/#/f/pbp/probeklausur-2`. Steht vor der zeitlich begrenzten Übungsklausur 1 (erst üben, dann Klausur).
  Wunsch der Lehrkraft: „gute, aufschlussreiche Erklärungen vor den Aufgaben“, „separat verlinkbar“.
- **Sprachen der Oberfläche (28.09.2026):** Deutsch, Englisch, Arabisch – umschaltbar beim ersten Start, unter „Ich“ und
  **mitten in einer Aufgabe im Hilfe-Fenster (?)**. Der Wechsel lädt nicht neu: Eingaben bleiben erhalten, `retranslate()` schreibt alle sichtbaren
  Oberflächentexte der Aufgabe um (Textknoten, die exakt einem i18n-Text entsprechen; Kursinhalte werden übersprungen).
  Mischtexte deshalb immer als eigenen Knoten bauen: `<span>${tr("…")}</span>`. In der Übungsklausur gibt es keinen Wechsel (keine Hilfe).
  Übersetzt werden nur Knöpfe, Anleitungen („So geht's“), Rückmeldungen und Tipps-Rahmen; **Kursinhalte bleiben deutsch**
  (Prüfungssprache). Texte in `app/i18n.js`, deutscher Text = Schlüssel. Jeder neue Oberflächentext in `app.js` muss durch
  `tr("…")` laufen und in beiden Sprachen stehen – `node app/tools/check-i18n.js` prüft das (auch im GitHub-Check).
  Arabisch: Layout bleibt links→rechts (Inhalte sind deutsch), keine Sperrung, Systemschrift für arabische Zeichen.
  Die arabischen Texte sind maschinennah formuliert – **von einer muttersprachlichen Person gegenlesen lassen** (offen).
- **Benotete Leistungsabfrage (Prototyp, 15.10.2026):** `exam.graded: true` an einer Klausur: vor dem Start Kürzel (Pseudonym) + Klassen-PIN, am Ende ein Ergebnis-Code `LA1.<Daten>.<HMAC mit PIN>`.
  `app/lehrer.html` (nicht verlinkt) liest die Codes lokal ein (Tabelle, Note, CSV, Duplikate, falsche Prüfsumme). Nichts wird übertragen. Prüfsumme schützt nicht vor gezielter Fälschung – nur unter Aufsicht einsetzen.
  Erster Test: „Leistungsabfrage Personalbeschaffung“ (`pbp-bewerbung`). Offen: Aufgaben pro Person mischen, Übersetzungen, Abstimmung mit Schulleitung/Datenschutz, QR-Code statt Text.
- **Live-Quiz (19.11.2026, umgezogen):** eigenes Repo `brandy299/lernraum-quiz`, Adresse https://quiz.yannikbrand.eu/ (hier nur Weiterleitung `quiz/index.html`; kein Code mehr im Lernraum-Repo). Ursprünglich `/quiz/` (eigenständige Seite im Lernraum-Design, `quiz/`), Lehrkraft legt Raum an (Fragen aus Kursen oder selbst), Schüler/innen treten per 5-stelligem Code/QR mit Spitzname bei, Lehrkraft sieht Fortschritt je Person live (Beamer-Ansicht, Namen ausblendbar). Backend: Supabase-Funktionen `supabase/quiz.sql` (Abfrage alle 2 s, Auswertung serverseitig, Räume 24 h, Lehrer-PIN). Ohne `quiz/config.js` Demo-Modus (localStorage). Keine Subdomain, weil GitHub Pages pro Repo nur eine Domain erlaubt. Einrichtung und Datenschutz: `docs/LIVE-QUIZ.md`. Offen: yb richtet Supabase ein, trägt URL/Key ein.
- **Lerncode + Startbildschirm (01.10.2026):** `#/sichern` (Profil → „Fortschritt sichern“, auch auf dem Willkommensbildschirm): Code `LR1z.…` = alle
  `lernraum.*`-Werte, komprimiert (deflate-raw), als Text kopieren oder als Datei speichern; Einlesen **führt zusammen** (je Thema der neuere Stand, Schritte vereinigt,
  Training mit mehr Runden), stellt Name/Fächer/Sprache wieder her. Nur `lernraum.*`-Schlüssel werden gelesen/geschrieben. Hinweiskarte „App auf den Startbildschirm“
  (nur Handy, https, nicht installiert, nach erstem Lernfortschritt, „Später“ = 14 Tage Ruhe; im Profil immer). Grund: Safari kann Browserdaten nach ca. 7 Tagen ohne Besuch löschen; installierte Apps nicht.
- **Übersetzungen laden bei Bedarf (01.10.2026):** `app/index.html` enthält `<link rel="x-lernraum-i18n" lang="ar" href="uebersetzungen/…">`; `loadLang()` in app.js lädt die Dateien erst,
  wenn die Sprache gewählt ist (Deutsch-Schüler sparen ca. 340 KB). Einzeldatei bettet sie fest ein. Offline: wurde die Sprache einmal geladen, liegt sie im Service-Worker-Cache.
- **Übersetzte Kursinhalte (28.09.2026):** Pro Kurs und Sprache `app/uebersetzungen/<kurs-id>.<en|ar>.js`, Schlüssel = deutscher
  Text. Welche Felder übersetzbar sind, legt `mapTexts()` in `content.js` fest (App und Werkzeuge nutzen dieselbe Funktion).
  Nicht übersetzt: Übungsklausur, Word-Simulation, Endlos-Training, Links. Fachbegriffe und Lösungswörter bleiben deutsch
  (Prüfungssprache), Übersetzung in Klammern. Werkzeug: `node app/tools/texte.js <kurs> <sprache>` bzw. `--stand`.
  Sprachwechsel mitten in einer übersetzten Aufgabe startet die Aufgabe neu (Inhalt ändert sich), sonst bleibt sie stehen.
- **Grafiken nur als Bausteine (28.09.2026):** `zeitstrahl()` und `ablauf()` in `content.js`, Stil in `styles.css`
  (`.dia-*`). Content-Agenten zeichnen keine eigenen SVGs/Bilder (Check warnt). Neue Diagrammtypen baut der Creative Director.

- **Keine Freitext-Aufgaben**, alles automatisch prüfbar – Niveau der Schüler/innen (Wunsch der Lehrkraft).
  Für deuten/erklären/Stellung nehmen: Satzbausteine (`sentence`).
- **Kein Backend/Supabase, kein Login** – bewusst, vorerst. Fortschritt nur im localStorage.
- **Nur neue Inhalte** auf der Plattform. Alte Materialien (vor 18.09.2026) nicht einbinden;
  alte Übersicht liegt unter `uebersicht-alt.html`.
- **Content-Agenten mergen selbst** nach grünem Check. Branch `kurs/<id>`, nur Kursdateien.
- **Übungsklausur** ohne ↺ und ohne Hilfe. Notenschlüssel 92/81/67/50/30 % (von der Lehrkraft nicht bestätigt).
- **Zahlenfeld** nur ganze Zahlen – deshalb hat „Der Bezugspreis“ (GPU) keine Rechenaufgabe.
- **Weihnachtsgeschäft** als „extern“ eingeordnet (PBP) – von der Lehrkraft nicht bestätigt.
- **Word-Simulation als eigener Schritt-Typ `word` (26.09.2026):** Kurse sind nur Daten – Interaktion gehört in
  die Engine. v1 kann Schriftart/-grad, Fett, Ausrichtung, Leerzeilen und Seitenränder; Startzustand Arial 10,
  Zielwerte wie das Word-Arbeitsblatt (DIN 5008). Bewusst keine echte Word-Datei: Handy-taugliche Klick-Übung,
  der echte Transfer bleibt das Formatieren am PC. Geführt (Aufgabe für Aufgabe) und frei (Live-Checkliste).
- **Simulator-Umgebung v2 (26.09.2026):** Der `word`-Schritt öffnet als eigene Vollbild-Umgebung im Word-Look
  (Ribbon mit Tabs, Lineal, A4-Seite, Statusleiste, blaue Auswahl) und verlässt bewusst die Typesafe-Sprache –
  Wunsch der Lehrkraft („eher zum Word-Simulator passend“). Die Engine-Schnittstelle bleibt unverändert; pro
  Aufgabe leuchtet die betroffene Zeile auf, die passenden Bedienelemente pulsieren. Zonen-Schaubild für
  Kurs-Folien als Baustein `.brief-mock` ergänzt (erster Einsatz: INWI-Kurs-Update).
- **Simulator v3 – Bediengefühl + Word-Treue (26.09.2026):** Nach Lehrkraft-Feedback („Klicks statt Bedienen“,
  „zu wenig Word-Detail“): Tastaturleiste mit **Enter/⌫/Strg+A/B/R** (am PC die echten Tasten, Enter fügt
  Leerzeilen ein wie in Word), **Markieren per Zieh-Griffen**, Sprechblase direkt an der Zielzeile,
  **Geisterhand** nach 12 s Untätigkeit, ¶-Schalter, angedeutete (deaktivierte) Word-Befehle, waagerechtes und
  senkrechtes Lineal, Statusleiste mit Wörtern, Auswahl und **Zoom** (80–175 %), Fehl-Rückmeldung mit Tipp.
  Kursdaten unverändert; Sprechblasen-Kurztexte über `task.kurz`.

## Offen / Ideen

- [ ] **Scroll-Story (Prototyp, 27.11.2026):** `app/labor/preisbildung-story.html` – nicht verlinkt, `noindex`. Grafik bleibt stehen, Textkarten scrollen darüber, jede Karte setzt einen Zustand (Zoom auf der Preisachse, Gewinn als Fläche Preis × Menge, Zähler für Umsatz/Gewinn, 2 automatisch geprüfte Mini-Fragen). Inhalte aus `gpu-preisbildung` (AB 17/19, CINEMA 43). Idee aus dem Skill „scroll-craft“ (Muster pin/count/reveal), aber eigener kleiner Code im Typesafe-Stil, ohne Fotos/KI-Videos. Bewegung reduzieren: Zustände ohne Übergang. Entscheidung der Lehrkraft offen: als Schritt-Typ `story` für alle Kurse ausbauen?
- [ ] Arabisch von Muttersprachler/in prüfen lassen (Prüfliste: `docs/ARABISCH-PRUEFLISTE.md`; Blindtest per Rückübersetzung am 30.09.2026 ohne Bedeutungsfehler; die Lehrkraft kennt keine Muttersprachler/in – Idee: arabischsprachige Schüler/innen die Liste bestätigen lassen): Oberfläche (`app/i18n.js`) und Kursinhalte (`app/uebersetzungen/*.ar.js`,
      Stand 29.09.2026: PBP 590/606 (inkl. Probeklausur 2); früher 28.09.: PBP 405/421, GPU 179/205, INWI 197/209, Englisch 266/485 – Rest bewusst deutsch/englisch).
      Unsichere Begriffe u. a.: Fortschreibung, Zieleinkaufspreis, Selbstkosten, hochrechnen, Rücksendeangabe, rechts-/linksbündig.
- [ ] Englische Übersetzung der Kursinhalte (gleiches Verfahren: `node app/tools/texte.js <kurs> en`).
- [ ] Optional: Fachbegriffe (Lernkarten) zusätzlich auf Englisch/Arabisch als Verständnishilfe – bräuchte Übersetzungen pro Kurs.
- [ ] Weitere Diagrammtypen bei Bedarf: Verzweigung/Baum (Ersatz-/Neubedarf), Balken (Ist/Soll). `sechseck()` gibt es seit 29.09.2026.
- [ ] three.js-Studie (29.09.2026, Artifact „Lernraum in 3D“): A 3D-Pixelwolke Startseite, B Sechseck zum Drehen, C Abschluss-Belohnung.
      Empfehlung: gezielt (Startseite, erklärende Inhalte, Abschluss), nicht in Aufgaben; three.js lokal in app/vendor, 2D-Rückfall.
      Entscheidung der Lehrkraft steht aus.
- Entscheidung 29.09.2026: **Arabische Kursinhalte nur für PBP** (Pflicht, im Check hinterlegt: `PFLICHT` in check-kurse.js).
  GPU/INWI/Förderkurs haben aus der Anfangsphase arabische Dateien – werden nicht weiter gepflegt; keine neuen Kurse übersetzen.
- [ ] Feld `color`/`glyph` der Kurse wird von der App aktuell nicht genutzt (Design bewusst einheitlich pink).

- [x] Kommazahlen im Zahlenfeld (#15) – erledigt 30.09.2026.
- [ ] **Impressum** – Pflicht bei eigener Domain; Angaben muss die Lehrkraft liefern. Im Footer verlinken.
- [x] Google Fonts lokal eingebunden (01.10.2026). Rücksprung-Anleitung: `docs/ROLLBACK.md`.
- [ ] Übungspaket 3 (PBP) wurde nie geliefert.
- [ ] **PBP Teil 2 „Bewerbung & Auswahl“ (LS 2.3, 19.10.2026)** ohne Arbeitsblatt nach Standard-Lehrplan gebaut (Ordner `auswahl` in `pbp-bewerbung`: Bewerbungsmappe, Vorauswahl A/B/C, Zeugnissprache/Zufriedenheitsformel, Vorstellungsgespräch + AGG/„Recht zur Lüge“, gewichtete Bewertungstabelle, Zusage/Absage + Datenschutz, Lernkarten). Lehrkraft soll Inhalte gegen den eigenen Unterricht prüfen; Arabisch (320 neue Texte) im Prüfbogen Teil 2.
- [ ] Endlos-Training gibt es für Personalbedarf und Zeitformen. Weitere Generatoren denkbar (z. B. Bezugskalkulation mit zufälligen Preisen – Kommazahlen gibt es jetzt).
- [ ] Englisch: Wenn der Content-Agent Present Perfect / Past Progressive / will-Future liefert, diese in `tenses` des Trainings aufnehmen (der Agent darf das selbst).
- [ ] Word-Simulation: zweiter Fall als Transfer (z. B. Kunststoffwerke-Brief), Blocksatz-Aufgabe und
      „Speichern unter“ mit Dateinamen-Regel; Prüfungsmodus (Zeit/Punkte/Note) als mögliche Stufe 3.
- [ ] Referenz-Screenshots von Word 2016 (Schul-PC) können Symbole und Dialoge weiter schärfen.
- [ ] Optional: Branch-Schutz für `main` in den GitHub-Einstellungen (Lernraum-Check als Pflicht) –
      muss die Lehrkraft selbst in GitHub aktivieren.

## Arbeitsweise

1. Zu Beginn: dieses Dokument lesen, `git log --oneline -15`, offene Issues mit Label `design` und offene PRs ansehen.
2. Neue Kurse seit dem letzten Stand durchsehen (`git log -- app/kurse`), `node app/tools/check-kurse.js` laufen lassen,
   stichprobenartig Tipps/Lösungen gegenprüfen, Kurs in der App durchklicken.
3. Änderungen über eigenen Branch + PR, vorher testen (Playwright/Chromium ist in Claude-Code-Umgebungen vorhanden),
   dann selbst mergen. Die Lehrkraft möchte die Ergebnisse sehen, nicht jeden Zwischenschritt freigeben.
4. Am Ende: „Stand“, „Entscheidungen“, „Offen“ hier aktualisieren und mitcommitten.

## Startprompt für einen neuen Chat

```
Du bist Creative Director für meine Lern-Website Lernraum im Repo brandy299/HTML-materialien
(live: https://lernen.yannikbrand.eu). Lies zuerst CLAUDE.md und docs/CREATIVE-DIRECTOR.md,
schau dir die offenen Issues mit Label "design" und neue Kurse seit dem letzten Stand an
und sag mir kurz, was ansteht. Dann: [DEIN AUFTRAG]
```

## Darstellung: Dark Mode und Textgröße (01.10.2026)

- `app/theme.js` (zuerst im `<head>`) setzt `data-theme` (light/dark) und `data-ts` (m/l/xl) am `<html>`. Gespeichert in `lernraum.theme` (auto/light/dark) und `lernraum.textsize`.
- Dark Mode = Tinte und Papier tauschen die Rollen (Variablen in `styles.css`, Block „Dark Mode“). Rosa-Flächen nutzen `--pink-fill` (im Dunkeln dunkler, damit Schrift lesbar bleibt), Terminals/Footer `--term-bg`. Neue Farben immer als Variable anlegen, nie `#fff`/`#000` für Oberflächen.
- Pixelwolken (Canvas/Shader) haben dunkle Paletten und zeichnen bei `lernraum-theme` neu.
- Textgröße über `zoom` auf `body` (1,12 / 1,25); untere Leiste bleibt normal groß.
- Schalter: Profil → Darstellung; Startseite: Knopf in der Navigation.

## Erklärvideos (Stand 02.10.2026: in der App eingebunden)

- **Idee:** Videos im Plattform-Stil (9:16, 20–60 s) als Einstieg in ein Thema; danach kommen die geprüften Übungen. Ein Video ersetzt nie eine Aufgabe.
- **Wiedergabe live, nicht als mp4:** Die App führt die Animation mit dem Baukasten aus (`app/videos/lib/lv.js`, `lv.css`, Quelle `app/videos/src/<id>.js`, wird erst bei Bedarf geladen) und spielt die Musik (`<id>.m4a`, ca. 0,2–0,4 MB). Vorteile: Dark Mode, scharf, wenige KB, Textfassung, später EN/AR. Das mp4 ist nur zum Teilen. Der Baukasten ist eine Komponente: `LV.create(def, host, {audio, maxH})` → `play/pause/seek/nextScene/prevScene/setMuted/info/on/destroy`.
- **Einbindung:** Feld `video` (+ `videoTitle`, `videoMinutes`) **am Thema**, nicht als Schritt, damit Schritt-Nummern und gespeicherter Fortschritt unverändert bleiben (Fortschritt `p.video = true`). Route `#/f/<kurs>/<thema>/video`. Karte oben im Thema (Vorschaubild hell/dunkel), „Starten“ führt zuerst zum Video, solange das Thema nicht begonnen wurde. Der Schritt-Typ `video` (in `steps`) existiert zusätzlich für neue Themen ohne Fortschritt.
- **Bedienung:** Tippen ins Bild: links Szene zurück, rechts Szene vor, Mitte Pause. Tasten darunter (zurück, Start/Pause, vor, Ton, Text). Textmodus (bei „weniger Bewegung“ automatisch); am Desktop steht der Text dauerhaft neben dem Video, die laufende Szene ist hervorgehoben. Als „angesehen“ zählt ab ca. 90 %. Der Ton startet nur nach Tipp (iPhone). Ohne Ton/Ladefehler: Hinweis bzw. Rückfall mit „Weiter“.
- **Größe/Vollbild (04.10.2026):** Bühne ca. 17 % größer, Steuerung als Leiste über dem Bild (blendet beim Abspielen aus). Vollbild-Taste (oder F, Esc beendet); die Bühne wird dafür in den `body` gesetzt, weil der Player-Container eine Transformation hat. Geplant: weitere INWI-Videos („Typische Fehler“ als Fehlerjagd, „Abstände und Schrift“).
- **Word-Simulation (Beschluss 04.10.2026):** Auf dem Handy (< 700 px) zeigt der Schritt `word` nur einen Hinweis „Das übst du am PC“ + Weiter (Fortschritt/Schritt-Nummern unverändert); Tablet/PC behalten den Simulator. Am Handy übernehmen das Video `inwi-word-formatieren` und geprüfte Kurzaufgaben (Klickwege, Werte, „Finde den Fehler“). `step.phone = true` erzwingt den Simulator. Neuer Schritt-Typ **`spot`** („Finde den Fehler“: Briefausschnitt, falsche Zeile antippen, Erklärung danach; `app/README.md`) – im Thema `fehlercheck` (INWI Teil 3) nach dem Quiz A6; dadurch rücken dort die Schritte danach um eins (neuer Kurs, kaum Fortschritt betroffen).
- **Ordner (04.10.2026):** Kursfeld `folders` + Themenfeld `folder` bündeln Themen hinter einer Karte (`#/f/<kurs>/ordner/<id>`, `viewFolder`, `backOf(s,t)` für Zurück/„Zur Übersicht“). PBP: Ordner „Klausurvorbereitung“ mit Übungsblättern, Endlos-Training, Mini-Klausuren, Probe- und Übungsklausur; Hauptseite zeigt nur LS 2.1, den Ordner und die Lernkarten. Zurücknehmen: `folder:`-Zeilen in `app/kurse/pbp-personalbedarf.js` entfernen.
- **Bedienung intuitiver B (06.10.2026, Issue #70):** Bestätigen statt Sofort-Absenden: bei `spot` und `sort` markiert der Tipp nur die Auswahl (änderbar), abgesendet wird mit dem Dock-Knopf **„Prüfen“** (Klausur: „Antwort speichern“); `sort` ohne Zeit-Automatik („Weiter“ von Hand, Zähler = gewählte Kategorie). Folien haben sichtbare ‹ › -Knöpfe + Pfeiltasten (Wisch-Hinweis bleibt). Video: Knöpfe „‹ Szene“ / „Szene ›“ + einmaliger Hinweis (`vidhint`). Word-Simulation: Ziehgriffe 24 px, Taste „Alles markieren (Strg+A)“. Nicht Teil davon: C (ehrlicher Fortschritt), D (Onboarding).
- **Kurs-Illustrationen (12.10.2026):** Jeder Kurs hat ein SVG im Typesafe-Stil (`app/art/<kurs-id>.svg`, Quellen `app/art/src/make.py` + Bausteine `lib.py`: Fenster mit Titelleiste, harte Schatten, Pink/Mint). Sie erscheinen auf der Kurskarte (`artImg(x)`) und groß auf der Kursseite (`artImg(s,"big")`) – auf fester heller Fläche, damit der Dunkelmodus gleich aussieht; nicht in der Einzeldatei/`file:`. **Neuer Kurs:** Motiv in `make.py` ergänzen, `python3 app/art/src/make.py`, Kurs-ID in der Liste `ART` in `app/app.js` eintragen (Content-Agenten legen dafür ein Issue mit Label `design` an). Die OpenAI-Bild-API ist nur für Highlights gedacht (Startseite/Abschluss), Stil dann wie `ts`-Probe: flache Flächen, schwarze Konturen, harter Schatten, keine Schrift.
- **Rauchtest `app/tools/smoke.js` (12.10.2026):** öffnet Startseite, Profil, jeden Kurs, jedes Thema, jedes Erklärvideo und die erste/letzte Aufgabe im Handy-Browser und meldet JavaScript-Fehler (`NODE_PATH=<playwright> node app/tools/smoke.js`, Server auf :8080). **Vor jedem Push mit App-Änderungen laufen lassen.** Anlass: Bündel A hatte per Textersetzung versehentlich auch die Videoansicht verändert (`i is not defined`) – alle Videos waren kurz kaputt.
- **Bündel D (12.10.2026):** Onboarding + Gastmodus + Lehrkraft-Modus. Willkommen-Seite mit drei kurzen Hinweisen („Kurze Aufgaben · Videos und Lernkarten · Alles auf deinem Handy“) und **„Ohne Namen weitermachen“** (Name „Gast“, `lernraum.guest`; im Profil „Namen festlegen“). **Lehrkraft-Modus:** war kurz eingebaut (QR-Knöpfe nur für Lehrkräfte), **am 14.10.2026 auf Wunsch der Lehrkraft wieder abgeschaltet**: QR-Knöpfe, -Links und die Übersicht `#/qr` sind für alle sichtbar (`isTeacher = () => true` in `app/app.js`; `#/lehrer` führt nur noch zur QR-Übersicht).
- **Große Motive (12.10.2026):** `app/art/hero-phone.webp` (Startseite), `finish-rocket.webp` (Abschluss eines Themas), `finish-trophy.webp` (Klausurergebnis Note 1–3): KI-Bilder (OpenAI `gpt-image-1-mini`, low) im Typesafe-Stil, gerahmt wie ein Plakat (`.big-art`), je ~25 KB. Neue Motive nur sparsam, Prompt-Stil: flache Flächen, schwarze Konturen, harter Schatten, Pink/Mint, keine Schrift, keine Gesichter.
- **Endlos-Training Rückwärtskalkulation (13.10.2026):** `drill: "rueckwaerts"` (`makeRueckwaertsRound` in `app/app.js`, Eintrag in `DRILLS` und in `check-kurse.js`), Thema `training-rueckwaerts` im GPU-Kurs. Der Generator rechnet in **Cent** und sucht Zahlen, bei denen jede Stufe aufgeht (Stufe 3 wählt die Bezugskosten passend). Getestet mit 4.500 Zufallsrunden (0 Fehler) und per UI (alle Zeilen 3/3, 5/5, 8/8 richtig).
- **Bündel C (12.10.2026):** Ehrlicher Fortschritt. Prozent erst ab 5 bewerteten Antworten (`hitText`), davor „c von n richtig“. Profil: „Aufgaben geübt“ zählt nur bewertete Schritte (`GRADED`: quiz, sort, cloze, calc, sentence, spot, word), Folien/Videos nicht; neuer Block „Training“ mit Runden/Stufe/Serie je Endlos-Training. Abschluss-Bildschirm ohne bewertete Aufgaben: „✓“ statt „100 %“. Gespeicherte Daten unverändert.
- **Bündel A (12.10.2026):** Brotkrumen `crumbs(s,t)` (Kurs › Ordner, antippbar) in Themen- und Ordneransicht; im Player ein „‹“-Knopf (vorherige Aufgabe, nicht in der Klausur); Klausur zeigt nach jeder Antwort „✓ Gespeichert“. Bewusst **nicht** gebaut: Tab-Leiste im Thema (würde mit dem Dock-Knopf kollidieren; Brotkrumen + Zurück lösen das Orientierungsproblem).
- **Englisch-Hub (12.10.2026): eigenständiges Produkt.** `englisch/` hat bewusst **nichts mit der Lernraum-App zu tun** und eine **eigene Designsprache** (`englisch/DESIGN.md`, `PRODUCT.md`; cozy-britischer Naturführer, Creme/Waldgrün, IM Fell English + Be Vietnam Pro, gestochene Tafeln). Nicht in App oder Startseite verlinken/einbinden, Typesafe-Regeln gelten dort nicht. **Pflicht: Handy** (Regeln in `DESIGN.md` „Handy-Regeln“). Inhalte als Daten (`UNITS`), Prüfung `app/tools/check-englisch.js` (auch in der CI). Stand: 12.10. **Mehr Material:** Tafeln IV–VI (Food & Drink, Home & Town, Shopping & Prices; je Schema, 12 Vokabeln mit Vietnamesisch, 5 Übungen, PDF-Blätter aus `app/tools/render-englisch-pdf.js`); Tafel-Bilder IV–VI fehlen noch (Prompts als `platePrompt`), Vietnamesisch bitte gegenlesen lassen. Fixes (Lücken im Satz, Tippflächen ≥ 44 px, klebende Reiter-Leiste, Wortliste am Rand beim Zuordnen, `lang`-Auszeichnung, Quiz mit „Mark it“, dynamische Navigation).
- **Werkzeuge:** `node app/tools/render-video.js <id>` (`--sheet` Vorschaubogen, `--txt-only`, `--audio-only`, `--poster-only`, `--hq`), `app/tools/video-music.py` (selbst erzeugte, rechtefreie Musik), `app/tools/check-videos.js` (CI: mp4 ≤ 4 MB, m4a ≤ 1 MB, ≤ 90 s, 9:16, alle Dateien) und Prüfung in `check-kurse.js`. Service Worker lässt m4a/mp4/Range-Anfragen in Ruhe. Einzeldatei (`dist/lernraum.html`) zeigt statt des Videos einen Hinweis.
- **Agenten:** `docs/LIVE-ANIMATIONEN.md` (Technik: womit und wie die Live-Animationen gebaut sind), `app/VIDEO-ANLEITUNG.md`, `docs/VIDEO-DESIGNSPRACHE.md`, `app/AGENT-ANLEITUNG.md` (Feld am Thema). CI erlaubt Content-Branches `app/videos/src/*.js` und `app/videos/<id>.mp4|m4a|jpg|txt`.
- **Videos:** `pbp-bedarf-berechnen` (LS 2.1 Teil 1, Rechenschema mit „Zwischensumme“; Brutto/Netto/Fortschreibung erst ab Übungsblatt 1), `pbp-ersatz-neubedarf` (LS 2.1 Teil 2, Falle „ursprünglicher Ist“), `pbp-ausbildungsbedarf` (Übungsblatt „Ausbildungsbedarf“, vom Content-Agent gebaut, CD-Review in Issue #67: Kurztest auf 3 Ausbildungsjahre; 18 ÷ 3 = 6), `pbp-stellenplan-kennzahlen` (Übungsblatt 2: zählen vs. rechnen, Nullen streichen; Mediaworld 3 300 000 ÷ 150 000), `inwi-neun-zonen` (INWI Teil 1, Baustein `LV.page`: A4-Brief mit Kamerafahrt durch die neun Zonen; Modellunternehmen Fly Bike Werke GmbH, anderer Brief als in den Aufgaben), `gpu-bezugspreis` (GPU AB 4: Rabatt zuerst, Skonto vom Zieleinkaufspreis; Soundbar 400 € → 370 €), `gpu-verkaufspreis` (GPU AB 5: Gemeinkosten 25 %, Gewinn von den Selbstkosten, Nachlässe hochrechnen, Falle „draufschlagen“; Bezugspreis 360 € → 625 €), `inwi-fehlerjagd` (INWI Teil 3: Brief mit sechs Fehlern, `LV.page` mit `left:[3]` und nummerierten Marken), `inwi-word-formatieren` (INWI Teil 2, Baustein `LV.word`: Menüband mit Zeiger, Brief wird in 8 Schritten formatiert), `englisch-present-perfect` (Zeitstrahl, Kästen, Schlagwörter; noch keinem Thema zugeordnet). **Modellunternehmen bleibt Mediaworld** (Beschluss 02.10.2026): „Mediaworld, ein Jahr später“ (Ist 23, Abgänge 4, Zugang 1, Soll 25), andere Zahlen als in den Aufgaben A1–A8.
- **Ungetestet:** echte Geräte (iPhone/Android), Ton (nur technisch geprüft), Leistung auf alten Handys (Wiedergabe ist auf ca. 30 Bilder/s begrenzt). Bei Problemen: `video:` am Thema entfernen schaltet das Video ab, der Rest bleibt.
- **Offen:** Texte der Videos auf Englisch/Arabisch (Textfassung vorhanden, Übersetzung fehlt); weitere Videos (z. B. „Bedarf decken“); Hosting-Limits prüfen; Zähler „Video angesehen“ im Fortschritts-Lerncode ist enthalten (Teil von `lernraum.progress`).

- **VW Klausur-Simulation (30.11.2026):** Themenfeld `gen` (Funktion `gen(seed)` → `{steps, situation}`) für Klausuren mit wechselnden Zahlen; Startwert im Fortschritt (`useGen`, `newVariant` in `app/app.js`), Variante wählbar in der Klausur-Einleitung, Ausgangssituation einklappbar im Spieler. Generator `vwkKlausur` in `app/kurse/vw-klausurtrainer.js`; Tests `app/tools/test-klausur-gen.js`; Beipackzettel `docs/BEIPACKZETTEL-VW-KLAUSURTRAINER.md`.
- **PBP Klausur-Trainer HS1X (30.11.2026):** neuer Kurs `pbp-klausurtrainer` (nur Merkblatt + Probeklausur der Lehrkraft: A1–A6, 30 P., 45 Min., Notenschlüssel HS 90/76/63/50/30): Merkblatt, Training A1–A6, Lernkarten, geführte Probeklausur, Klausur-Simulation mit Generator `pbkKlausur(seed)` (nutzt `gen` wie VW). Der alte Kurs `pbp-bewerbung` (Stellenanzeige & Profil, Bewerbung & Auswahl, Leistungsabfrage) liegt jetzt in `app/kurse-archiv/` samt arabischer Übersetzung; Wiederherstellung: Datei zurückschieben, Zeilen in `app/index.html`/`app/sw.js` ergänzen. Beipackzettel `docs/BEIPACKZETTEL-PBP-KLAUSURTRAINER.md`.
