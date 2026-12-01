# Beipackzettel: Erklärplayer mit Tempo, Szenen-Leiste und Transkript

Stand 01.12.2026 · gilt für alle Erklärvideos der App (z. B. https://lernen.yannikbrand.eu/app/#/f/gpu-preiskalkulation/bezugspreis/video)

## Wofür ist das?
Die Erklärvideos laufen live im Browser (keine mp4-Datei). Der Player hilft jetzt Schüler/innen, die langsamer lesen oder nicht gut Deutsch sprechen, und allen, die schnell zu einer bestimmten Stelle wollen. **Der Ton und die Bildschirmtexte bleiben Deutsch** (prüfungsnah). Es gibt **kein Vorlesen**.

![Video am Handy](img/erklaerplayer/handy-video.png)

## Was ist neu?

### 1. Tempo-Knopf (0,75× · 1× · 1,25×)
- In der Steuerleiste im Bild, zwischen Pause und Ton. Jeder Tipp schaltet weiter: 1× → 1,25× → 0,75× → 1× …
- Gilt für Animation **und** Musik. Ist es nicht 1×, ist der Knopf rosa.
- Die Wahl wird auf dem Gerät gemerkt (gilt für alle Videos).
- 0,75× gibt mehr Lesezeit (hilft vor allem bei Deutsch als Zweitsprache), 1,25× ist für schnelle Wiederholung.

### 2. Antippbare Szenen-Leiste (wie Instagram-Stories)
- Oben im Bild: ein Balken pro Szene. Gefüllt = gesehen, umrandet = jetzt, grau = kommt noch.
- **Balken antippen = direkt zu dieser Szene springen.** Auch vor dem Start möglich.
- Die kleinen Knöpfe „‹ Szene“ und „Szene ›“ sind entfallen (kein Platz mehr am Handy). Szene wechseln geht weiter durch Tippen links/rechts ins Bild und mit den Pfeiltasten am PC.

![Szene antippen, Tempo 0,75×](img/erklaerplayer/handy-szene-tempo.png)

### 3. Zweisprachiges Transkript
- Knopf „Text“ (Handy: ersetzt das Video, „Video ansehen“ geht zurück; Desktop: steht dauerhaft neben dem Video, laufende Szene hervorgehoben).
- Oben im Textfeld: **Deutsch · + English · + عربي**. Deutsch bleibt immer stehen, die Übersetzung steht in kleinerer Schrift darunter (Arabisch von rechts nach links).
- Voreinstellung: die Sprache, die die Schüler/innen in der App gewählt haben; die Wahl im Textfeld wird gemerkt.
- Fehlt eine Übersetzung, bleibt es bei Deutsch (mit Hinweis).
- Zum Arabischen steht im Textfeld: noch nicht von einer Fachperson gegengelesen.

![Transkript Englisch](img/erklaerplayer/handy-transkript-en.png)
![Transkript Arabisch](img/erklaerplayer/handy-transkript-ar.png)
![Desktop: Video links, Transkript rechts](img/erklaerplayer/desktop.png)

## Für Lehrkräfte / Redaktion
- Übersetzungen liegen pro Video in `app/videos/i18n/<video-id>.js` (Deutsch links, EN/AR rechts). Alle 19 vorhandenen Videos sind auf Englisch und Arabisch übersetzt.
- **Neues Video oder geänderter Text:** erst `node app/tools/render-video.js <id> --txt-only`, dann `node app/tools/texte-video.js <id>` (ergänzt neue Zeilen mit `""`), `""` übersetzen, `node app/tools/check-videos.js` (0 Fehler).
- Übersicht: `node app/tools/texte-video.js --stand`.
- Fachbegriffe stehen auf Englisch/Arabisch mit dem deutschen Begriff in Klammern, damit die Prüfungssprache erkennbar bleibt.

## Grenzen / offen
- Die **arabischen Texte sind nicht gegengelesen** (siehe `docs/ARABISCH-PRUEFLISTE.md`); die englischen auch nicht von einer Lehrkraft für Englisch.
- Das Transkript enthält den Bildschirmtext der Videos. Ein Sprechtext (Entwurf PR #97) und dezente Untertitel (PR #105) sind davon unabhängig; sie lassen sich später an derselben Stelle ergänzen.
- Das Tempo wirkt nicht auf das mp4 zum Teilen (das bleibt 1×).

## Technik (kurz)
`app/videos/lib/lv.js` (`setRate`, `goto`, `LV.i18n`) · `app/app.js` (`videoPlayer`: Tempo-Knopf, `.vid-story`, Transkript) · `app/styles.css` (`.vid-story`, `.vid-tl`, `.vid-card .tr`) · `app/i18n.js` (neue Knopftexte) · `app/tools/texte-video.js`, `check-videos.js`.
