---
trigger: always_on
description: Einheitlicher Workflow & Kollisionsschutz für Antigravity in lernen.yannikbrand.eu – abgestimmt auf CLAUDE.md
---

# Lernraum – Antigravity-Workflow (abgestimmt auf `CLAUDE.md`)

Antigravity und Claude Code arbeiten am selben Repository (`brandy299/HTML-materialien`, https://lernen.yannikbrand.eu) nach **denselben Spielregeln**, damit beide nahtlos aneinander anknüpfen können und sich nie in die Quere kommen.

## 1. Gemeinsame Grundlage (`CLAUDE.md` = Single Source of Truth)

Für alle fachlichen, gestalterischen und technischen Regeln gilt **`CLAUDE.md`** verbindlich auch für Antigravity – insbesondere das Rollen- und Dokumentationsmodell:

- **Vor Beginn jeder Aufgabe immer kurz synchronisieren:**
  - `CLAUDE.md` und bei App-/Design-Aufgaben `docs/CREATIVE-DIRECTOR.md` lesen
  - `git log --oneline -15` sowie offene Pull Requests (`gh pr list`) und Issues (`gh issue list`) prüfen, damit keine parallelen Arbeiten kollidieren
- **Rollen wie in `CLAUDE.md`:**
  - **Content-Agent** (Kurse, Aufgaben, Erklärvideos): Pflichtlektüre `app/AGENT-ANLEITUNG.md`, `app/VIDEO-ANLEITUNG.md`, `docs/VIDEO-DESIGNSPRACHE.md`.
  - **Creative Director** (Design, Startseite, Navigation, App-Logik, Bugs): Pflichtlektüre `docs/CREATIVE-DIRECTOR.md` und `docs/LIVE-ANIMATIONEN.md`. Entscheidungen und neue Features wie bei Claude in `docs/CREATIVE-DIRECTOR.md` festhalten (bei größeren Features inkl. `docs/BEIPACKZETTEL-*.md`), damit beide Agenten denselben Stand teilen.
  - **Englisch-Hub (`englisch/`)**: Eigenständiges Produkt (Pflichtlektüre `englisch/DESIGN.md`, `englisch/PRODUCT.md`), nicht mit `app/` vermischen.
  - **Altsystem im Stamm** (`uebersicht-alt.html`, `dashboard.html`, `deploy.sh`, `materialien/` …): nicht löschen und nicht in die neue Plattform einbinden.

## 2. Kollisionsschutz (einziger Unterschied zu Claude Code)

1. **NIEMALS direkt auf `main` committen oder pushen.**
2. **NIEMALS fremde Branches anfassen** (insbesondere `claude/*`, `kurs/*`, `fix/*`, `material/*`, `design/*` – nicht pushen, auschecken, rebasen, mergen oder löschen).
3. **Immer frisch von `origin/main` starten** mit eigenem Präfix `agy/`:
   ```bash
   git fetch origin
   git checkout -b agy/<kurzname> origin/main
   ```
4. **Änderungen ausschließlich per Pull Request nach `main`** einreichen – kein Direkt-Push, kein unaufgefordertes Auto-Merge (Freigabe durch die Lehrkraft).
5. `CLAUDE.md` und `.claude/` nicht verändern, sofern nicht ausdrücklich gewünscht.

## 3. Qualität & 100 % Abwärtskompatibilität

- **Klein & modular:** Fokus strikt auf die jeweilige Aufgabe, keine unnötigen Umbauten in fremden Bereichen.
- **Plattform-Prinzipien:**
  - **Kein Login, kein Tracking** (alles bleibt lokal im Browser).
  - **Sprache & Zielgruppe:** Deutsch, einfache Sprache, primär Handy (Tippflächen ≥ 44 px, ab 320–390 px ohne horizontales Scrollen). Alle Aufgaben müssen automatisch prüfbar bleiben.
  - **Bestehende Daten & Links schützen:** Bestehende Kurse (`app/kurse/*.js`), Fortschritte (`localStorage`-Schlüssel `lernraum.*`), Lerncodes (`LR1z.` / `LR1u.`) und QR-Deep-Links (`#/f/<kurs>`, `#/f/<kurs>/<thema>`, `#/f/<kurs>/<thema>/<schritt>`, `#/f/<kurs>/<thema>/video`, `#/f/<kurs>/ordner/<id>`) dürfen niemals brechen.

## 4. Pflicht-Prüfungen vor jedem Push

Identisch zur CI-Prüfung (`.github/workflows/lernraum-check.yml`) und zu `CLAUDE.md`:

1. **Alle Repo-Checks ausführen (müssen `0 Fehler` liefern):**
   ```bash
   node app/tools/check-kurse.js
   node app/tools/check-i18n.js
   node app/tools/check-videos.js
   node app/tools/check-englisch.js
   ```
2. **Einzeldatei & Cache aktualisieren** (sobald Kursinhalte oder gebündelte App-Dateien geändert wurden):
   ```bash
   python3 app/build-single.py
   ```
   Bei Änderungen an gecachten App-Dateien Cache-Version in `app/sw.js` hochzählen.
3. **Lokal im Browser prüfen (Mobil ~390 px + Desktop):**
   ```bash
   python3 -m http.server 8080
   ```
   Startseite (`/`), App (`/app/`) und betroffene Ansichten auf Layout, Funktion und Konsolenfehler prüfen (optional zusätzlich `node app/tools/smoke.js`).
