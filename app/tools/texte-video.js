#!/usr/bin/env node
/* Übersetzung des Transkripts eines Erklärvideos anlegen oder aktualisieren.
   Aufruf:  node app/tools/texte-video.js <video-id>      → app/videos/i18n/<video-id>.js
            node app/tools/texte-video.js --alle          → alle Videos
            node app/tools/texte-video.js --stand         → Übersicht (wie viele Zeilen übersetzt sind)
   Grundlage ist die Textfassung <video-id>.txt (erst rendern: node app/tools/render-video.js <id> --txt-only).
   Vorhandene Übersetzungen bleiben erhalten, neue Zeilen kommen mit "" dazu (leer = die App zeigt nur Deutsch).
   Der Ton der Videos bleibt Deutsch; die Übersetzung erscheint nur im Transkript (Text-Ansicht). */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const DIR = path.join(__dirname, "..", "videos"), OUT = path.join(DIR, "i18n");
const LANGS = ["en", "ar"];
const norm = (s) => s.replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

/* Zeilen eines Videos aus der .txt: erste Zeile = Titel, danach Szenenblöcke (erste Zeile = Beschriftung) */
function lines(id) {
  const f = path.join(DIR, id + ".txt");
  if (!fs.existsSync(f)) return null;
  const out = [];
  fs.readFileSync(f, "utf8").split("\n").forEach((l) => { l = norm(l); if (l && !/^=+$/.test(l) && !out.includes(l)) out.push(l); });
  return out;
}
function old(id) {
  const f = path.join(OUT, id + ".js");
  if (!fs.existsSync(f)) return {};
  const ctx = { LV: { i18n(i, d) { ctx.res = d; } } }; vm.createContext(ctx);
  try { vm.runInContext(fs.readFileSync(f, "utf8"), ctx); } catch (e) { return {}; }
  return ctx.res || {};
}
const ids = () => fs.readdirSync(path.join(DIR, "src")).filter((f) => f.endsWith(".js")).map((f) => f.slice(0, -3));
const J = JSON.stringify;

if (process.argv[2] === "--stand") {
  ids().forEach((id) => {
    const ls = lines(id) || [], o = old(id);
    console.log(`${id.padEnd(28)} ${String(ls.length).padStart(3)} Zeilen · ` + LANGS.map((l) => `${l}: ${ls.filter((x) => (o[l] || {})[x]).length}`).join(" · "));
  });
  process.exit(0);
}
const arg = process.argv[2];
const todo = arg === "--alle" ? ids() : arg ? [arg] : [];
if (!todo.length) { console.log("Aufruf: node app/tools/texte-video.js <video-id> | --alle | --stand"); process.exit(1); }
fs.mkdirSync(OUT, { recursive: true });
todo.forEach((id) => {
  const ls = lines(id);
  if (!ls) { console.log(`${id}: ${id}.txt fehlt (erst rendern: node app/tools/render-video.js ${id} --txt-only)`); return; }
  const o = old(id);
  const block = (l) => `  ${l}: {\n${ls.map((x) => `    ${J(x)}: ${J((o[l] || {})[x] || "")}`).join(",\n")}\n  }`;
  fs.writeFileSync(path.join(OUT, id + ".js"), `/* Transkript-Übersetzung · ${id}
   Links der deutsche Text (NICHT ändern), rechts die Übersetzung; "" = noch nicht übersetzt.
   Erzeugt mit: node app/tools/texte-video.js ${id}  (erneut ausführen, wenn sich der Text des Videos ändert) */
LV.i18n(${J(id)}, {
${LANGS.map(block).join(",\n")}
});
`);
  console.log(`${id}: ${ls.length} Zeilen`);
});
