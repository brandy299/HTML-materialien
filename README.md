# Lernraum (`lernen.yannikbrand.eu`)

Mobile Lernplattform für den Unterricht am Berufskolleg NRW – mit interaktiven Kursen, Erklärvideos, Übungsklausuren, Endlos-Training, Office-Simulatoren und QR-Codes.

- **Website:** https://lernen.yannikbrand.eu/
- **Handy-App:** https://lernen.yannikbrand.eu/app/
- **Englisch-Hub (eigenständiges Produkt):** https://lernen.yannikbrand.eu/englisch/
- **Live-Quiz (eigenes Repo `brandy299/lernraum-quiz`):** https://quiz.yannikbrand.eu/ *(Weiterleitung unter `/quiz/`)*

Kein Login, kein Tracking, kein Build-Schritt – reines HTML, CSS und JavaScript über GitHub Pages aus `main` (`CNAME`). Alle Fortschritte bleiben lokal im Browser und lassen sich per **Lerncode** (`LR1z.` / `LR1u.`) sichern und auf ein anderes Gerät mitnehmen.

---

## Ordnerstruktur

| Pfad | Zweck |
|---|---|
| `index.html`, `site/` | Startseite der Lernplattform (liest alle Kurse automatisch aus `app/index.html`) |
| `app/` | Haupt-App ([`app/README.md`](app/README.md)): Kurse (`kurse/*.js`), App-Logik (`app.js`), Design (`styles.css`), Übersetzungen (`i18n.js`, `uebersetzungen/`), Simulatoren (`sim-ppt.js`, `sim-xls.js`, `sim-win.js`), Erklärvideos (`videos/`), Prüfwerkzeuge (`tools/`) |
| `app/dist/lernraum.html` | Offline-Einzeldatei für gesperrte Schulnetze (erzeugt via `python3 app/build-single.py`) |
| `englisch/` | Eigenständiger Englisch-Hub („A Field Guide to Everyday English“, siehe `englisch/DESIGN.md` & `englisch/PRODUCT.md`) |
| `quiz/` | Weiterleitung zu https://quiz.yannikbrand.eu/ |
| `docs/` | Architektur, Creative-Director-Stand (`docs/CREATIVE-DIRECTOR.md`), Beipackzettel, Video-Designsprache, Rollback |
| `timer.html`, `phrase-trainer/` | Eigenständige Unterrichts-Werkzeuge |
| `materialien/`, `uebersicht-alt.html` | Materialien (teilweise aus Kursen verlinkt) und alte Materialübersicht (`/uebersicht-alt.html`) |

---

## Lokal starten & prüfen

```bash
# Lokaler Webserver (Startseite: http://localhost:8080/ · App: http://localhost:8080/app/)
python3 -m http.server 8080

# Alle automatischen Prüfungen (identisch zum GitHub-Check „Lernraum-Check“)
node app/tools/check-kurse.js
node app/tools/check-i18n.js
node app/tools/check-videos.js
node app/tools/check-englisch.js

# Offline-Einzeldatei nach Inhalts-/App-Änderungen neu bauen
python3 app/build-single.py
```

---

## Mitarbeit & KI-Workflows

- **Gemeinsame Spielregeln (Single Source of Truth):** [`CLAUDE.md`](CLAUDE.md)
- **Antigravity-Workflow & Kollisionsschutz:** [`.agents/rules/lernraum-workflow.md`](.agents/rules/lernraum-workflow.md)
- **Neue Kurse & Aufgaben erstellen:** [`app/AGENT-ANLEITUNG.md`](app/AGENT-ANLEITUNG.md)
- **Erklärvideos erstellen:** [`app/VIDEO-ANLEITUNG.md`](app/VIDEO-ANLEITUNG.md) & [`docs/VIDEO-DESIGNSPRACHE.md`](docs/VIDEO-DESIGNSPRACHE.md)
- **Design & App-Entscheidungen:** [`docs/CREATIVE-DIRECTOR.md`](docs/CREATIVE-DIRECTOR.md)

---

## Altsystem (Archiv)

Die ältere Materialübersicht bleibt unter https://lernen.yannikbrand.eu/uebersicht-alt.html erreichbar. Einzelne ältere Skripte im Stamm (`deploy.sh`, `delete.sh`, `verwalten.sh`, `update_index.py`) und HTML-Dateien gehören zum früheren Upload-System und werden nicht in die neue Plattform eingebunden.
