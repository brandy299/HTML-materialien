#!/usr/bin/env node
/* ============================================================
   LERNRAUM — Inhalts-Check für alle Kurse
   Aufruf:  node app/tools/check-kurse.js
   Prüft Aufbau und typische Fehler aller Kurse in app/kurse/*.js.
   Fehler (✗) blockieren den Merge, Hinweise (!) nicht.
   Läuft auch automatisch bei jedem Pull Request (GitHub Actions).
   ============================================================ */
"use strict";
/* Endlos-Trainings in app/app.js (DRILLS) – bei neuen Generatoren hier ergänzen */
const DRILLS = {
  bedarf: [],
  rueckwaerts: [],
  zeitformen: ["simple-present", "present-progressive", "simple-past", "present-perfect", "past-progressive", "will-future"]
};
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const APP = path.resolve(__dirname, "..");
const errors = [];
const warns = [];
const err = (where, msg) => errors.push(`✗ ${where}: ${msg}`);
/* Hinweise aus den Varianten der Klausur-Simulation (Variante 0…299) werden zu einer Zeile zusammengefasst */
const warnCount = new Map();
const warn = (where, msg) => {
  const line = `! ${where.replace(/Variante \d+/, "Varianten")}: ${msg}`;
  if (/Varianten/.test(line)) {
    if (warnCount.has(line)) return warnCount.set(line, warnCount.get(line) + 1);
    warnCount.set(line, 1);
  }
  warns.push(line);
};

/* ── 1. Registrierung: index.html, sw.js, Dateien ───────────── */
const indexHtml = fs.readFileSync(path.join(APP, "index.html"), "utf8");
const swJs = fs.readFileSync(path.join(APP, "sw.js"), "utf8");
const listed = [...indexHtml.matchAll(/<script src="(kurse\/[^"]+)"><\/script>/g)].map((m) => m[1]);
const onDisk = fs.readdirSync(path.join(APP, "kurse")).filter((f) => f.endsWith(".js")).map((f) => "kurse/" + f);

for (const f of onDisk) {
  if (!listed.includes(f)) err(f, "Kursdatei ist nicht in app/index.html eingetragen");
  if (!swJs.includes(`"${f}"`)) err(f, "Kursdatei fehlt in app/sw.js (Liste SHELL)");
}
for (const f of listed) if (!onDisk.includes(f)) err("app/index.html", `lädt ${f}, die Datei existiert aber nicht`);
if (listed.length && indexHtml.indexOf(listed[listed.length - 1]) > indexHtml.indexOf("vendor/qrcode.js")) {
  err("app/index.html", "Kursdateien müssen vor vendor/qrcode.js und app.js stehen");
}

/* ── 2. Kurse laden ─────────────────────────────────────────── */
const ctx = { window: {}, console };
ctx.window = ctx;
vm.createContext(ctx);
const run = (file) => {
  try { vm.runInContext(fs.readFileSync(path.join(APP, file), "utf8"), ctx, { filename: file }); return true; }
  catch (e) { err(file, "JavaScript-Fehler: " + e.message); return false; }
};
run("content.js");
run("klassen.js");
const subjectsByFile = {};
for (const f of listed) {
  const before = (ctx.LERNRAUM && ctx.LERNRAUM.subjects.length) || 0;
  if (!run(f)) continue;
  subjectsByFile[f] = ctx.LERNRAUM.subjects.slice(before);
}

/* ── 3. Inhalte prüfen ──────────────────────────────────────── */
const ID = /^[a-z0-9][a-z0-9-]*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TYPES = ["slides", "quiz", "sort", "cloze", "calc", "cards", "selfcheck", "sentence", "spot", "word", "ppt", "xls", "win", "link", "video"];
const WORDNUM = { ein: 1, eins: 1, eines: 1, einer: 1, zwei: 2, drei: 3, vier: 4, fünf: 5 };
const str = (x) => typeof x === "string" && x.trim().length > 0;
const subjectIds = new Set();

function checkHints(where, o) {
  if (o.hints !== undefined && (!Array.isArray(o.hints) || !o.hints.every(str))) err(where, "hints muss eine Liste von Texten sein");
  if (o.hint !== undefined && !str(o.hint)) err(where, "hint muss ein Text sein");
}

// Erklärvideo: Dateien in app/videos/ müssen vollständig sein (siehe app/VIDEO-ANLEITUNG.md)
function checkVideoRef(where, id) {
  if (!str(id) || !/^[a-z0-9-]+$/.test(id)) return err(where, "video muss die ID eines Videos sein (a–z, 0–9, -)");
  const dir = path.join(__dirname, "..", "videos");
  [`src/${id}.js`, `${id}.m4a`, `${id}.jpg`, `${id}-dark.jpg`, `${id}.txt`].forEach((f) => { if (!fs.existsSync(path.join(dir, f))) err(where, `video „${id}“: Datei app/videos/${f} fehlt (node app/tools/render-video.js ${id})`); });
}

function checkStep(where, st, topic) {
  if (!TYPES.includes(st.type)) return err(where, `unbekannter Typ "${st.type}" (erlaubt: ${TYPES.join(", ")})`);
  if (!str(st.title)) err(where, "Schritt ohne title");
  checkHints(where, st);
  if (st.guide !== undefined) {
    if (!Array.isArray(st.guide) || !st.guide.length) err(where, "guide muss eine Liste von Folien sein");
    else st.guide.forEach((g, k) => { if (!str(g.title) || !str(g.body)) err(`${where} guide ${k + 1}`, "Erklär-Folie braucht title und body"); });
    if (topic.exam && !topic.exam.guided) warn(where, "guide wird in der echten Übungsklausur (ohne exam.guided) nicht angezeigt");
    if (st.guide && st.guide.length > 4) warn(where, "guide hat mehr als 4 Folien – lieber kürzer");
  }
  if (topic.exam && typeof st.points !== "number") err(where, "In einer Übungsklausur braucht jede Aufgabe points");

  switch (st.type) {
    case "slides":
      if (!Array.isArray(st.slides) || !st.slides.length) err(where, "slides ist leer");
      else st.slides.forEach((sl, k) => {
        if (!str(sl.title)) err(`${where} Folie ${k + 1}`, "Folie ohne title");
        /* Lesbarkeit (Zielgruppe: niedriges Leseniveau): lange Sätze melden – nur Hinweis, kein Fehler */
        {
          const plain = String(sl.body || "").replace(/<figure class="dia[\s\S]*?<\/figure>/g, " ").replace(/<\/(li|p|dd|dt|h\d|td|div)>|<br\s*\/?>/gi, ". ").replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, " ");
          const sents = plain.split(/(?<=[.!?:])\s+/).map((x) => x.trim().split(/\s+/).filter((w) => /[A-Za-zÄÖÜäöüß]/.test(w)).length).filter(Boolean);
          const long = sents.filter((n) => n > 25).length, avg = sents.length ? sents.reduce((a, b) => a + b, 0) / sents.length : 0;
          if (sents.length >= 2 && (avg > 16 || long >= 2)) warn(`${where} Folie ${k + 1}`, `Lesbarkeit: Ø ${avg.toFixed(0)} Wörter pro Satz, ${long} Sätze über 25 Wörter – Ziel: kurze Sätze (≤ 15 Wörter)`);
        }
        if (/<(svg|img|canvas)\b/i.test(String(sl.body || "").replace(/<figure class="dia[\s\S]*?<\/figure>/g, ""))) warn(`${where} Folie ${k + 1}`, "eigene Grafik – bitte die Bausteine zeitstrahl() / ablauf() / sechseck() nutzen oder ein Issue mit Label design anlegen");
      });
      break;
    case "quiz":
      if (!Array.isArray(st.questions) || !st.questions.length) { err(where, "questions ist leer"); break; }
      st.questions.forEach((q, k) => {
        const w = `${where} Frage ${k + 1}`;
        if (!str(q.q)) err(w, "Frage ohne Text (q)");
        if (!Array.isArray(q.options) || q.options.length < 2) err(w, "mindestens 2 options nötig");
        else if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) err(w, `answer ${q.answer} passt nicht zu ${q.options.length} Antworten (zählt ab 0)`);
        else if (new Set(q.options).size !== q.options.length) err(w, "doppelte Antwortmöglichkeiten");
        checkHints(w, q);
      });
      break;
    case "sort":
      if (!Array.isArray(st.categories) || st.categories.length < 2) { err(where, "mindestens 2 categories nötig"); break; }
      if (!Array.isArray(st.items) || !st.items.length) { err(where, "items ist leer"); break; }
      st.items.forEach((it, k) => {
        if (!str(it.text)) err(`${where} Karte ${k + 1}`, "Karte ohne text");
        if (!Number.isInteger(it.cat) || it.cat < 0 || it.cat >= st.categories.length) err(`${where} Karte ${k + 1}`, `cat ${it.cat} gibt es nicht (${st.categories.length} Kategorien, zählt ab 0)`);
      });
      st.categories.forEach((c, k) => { if (!st.items.some((it) => it.cat === k)) warn(where, `Kategorie „${c}“ hat keine Karte`); });
      break;
    case "cloze": {
      if (!str(st.text)) { err(where, "text fehlt"); break; }
      const gaps = [...st.text.matchAll(/\{([^}]+)\}/g)].map((m) => m[1]);
      if (!gaps.length) err(where, "Lückentext ohne {Lücken}");
      if (gaps.some((g) => g.includes("|") || g.includes("*"))) err(where, "Lücken im cloze dürfen kein | oder * enthalten (das ist die Schreibweise für sentence)");
      const dis = st.distractors || [];
      if (!Array.isArray(dis)) err(where, "distractors muss eine Liste sein");
      if (new Set([...gaps, ...dis]).size !== gaps.length + dis.length) warn(where, "ein Wort kommt in Lücken/Ablenkern doppelt vor");
      const m = (st.prompt || "").toLowerCase().match(/(\d+|ein|eins|eines|einer|zwei|drei|vier|fünf)\s+wörter?\s+passen?\s+nicht/);
      if (m) {
        const n = WORDNUM[m[1]] || parseInt(m[1], 10);
        if (n !== dis.length) err(where, `prompt sagt „${m[0]}“, es gibt aber ${dis.length} Ablenker`);
      }
      break;
    }
    case "sentence": {
      if (!str(st.text)) { err(where, "text fehlt"); break; }
      const gaps = [...st.text.matchAll(/\{([^}]+)\}/g)].map((m) => m[1]);
      if (!gaps.length) err(where, "Antwortsatz ohne {Bausteine}");
      gaps.forEach((g, k) => {
        const opts = g.split("|").map((o) => o.trim());
        const stars = opts.filter((o) => o.startsWith("*")).length;
        if (opts.length < 2) err(`${where} Baustein ${k + 1}`, `„${g}“ braucht mindestens 2 Möglichkeiten`);
        if (stars !== 1) err(`${where} Baustein ${k + 1}`, `„${g}“ braucht genau eine richtige Lösung mit * (gefunden: ${stars})`);
        if (new Set(opts.map((o) => o.replace(/^\*/, ""))).size !== opts.length) err(`${where} Baustein ${k + 1}`, `„${g}“ enthält doppelte Möglichkeiten`);
      });
      break;
    }
    case "spot":
      if (!Array.isArray(st.rounds) || !st.rounds.length) { err(where, "rounds ist leer"); break; }
      st.rounds.forEach((r, k) => {
        const w = `${where} Brief ${k + 1}`;
        if (!Array.isArray(r.lines) || r.lines.length < 3) { err(w, "lines braucht mindestens 3 Zeilen"); return; }
        r.lines.forEach((l, j) => { if (!str(typeof l === "string" ? l : l && l.t)) err(`${w} Zeile ${j + 1}`, "Zeile ohne Text (t)"); });
        if (!Number.isInteger(r.error) || r.error < 0 || r.error >= r.lines.length) err(w, `error ${r.error} passt nicht zu ${r.lines.length} Zeilen (zählt ab 0)`);
        if (!str(r.explain)) err(w, "explain fehlt (warum ist die Zeile falsch?)");
        checkHints(w, r);
      });
      break;
    case "calc":
      if (!Array.isArray(st.rows) || !st.rows.length) { err(where, "rows ist leer"); break; }
      st.rows.forEach((r, k) => {
        const w = `${where} Zeile ${k + 1}`;
        if (!str(r.label)) err(w, "Zeile ohne label");
        if (typeof r.value !== "number" || !Number.isFinite(r.value)) err(w, "value muss eine Zahl sein");
        else {
          const maxD = Math.max(2, st.decimals || 0), f = 10 ** maxD;
          if (Math.abs(Math.round(r.value * f) / f - r.value) > 1e-9) err(w, `value ${r.value}: höchstens ${maxD} Nachkommastellen (Cent-Beträge vorher runden)`);
          if (r.dec !== undefined && !(Number.isInteger(r.dec) && r.dec >= 0 && r.dec <= 3)) err(w, "dec muss 0–3 sein");
        }
      });
      if (st.decimals !== undefined && !(Number.isInteger(st.decimals) && st.decimals >= 0 && st.decimals <= 3)) err(where, "decimals muss 0–3 sein");
      if (st.rows.some((r) => !Number.isInteger(r.value)) && st.decimals === undefined && st.rows.some((r) => r.dec === undefined)) warn(where, "Kommazahlen ohne decimals: 2 – Euro-Beträge werden dann ohne feste Nachkommastellen angezeigt (12,5 statt 12,50)");
      if (!st.hints && !st.hint && !topic.exam) warn(where, "Rechenaufgabe ohne Tipps (hints)");
      break;
    case "cards":
      if (!Array.isArray(st.cards) || !st.cards.length) err(where, "cards ist leer");
      else st.cards.forEach((c, k) => { if (!str(c.front) || !str(c.back)) err(`${where} Karte ${k + 1}`, "front und back nötig"); });
      break;
    case "selfcheck":
      if (!Array.isArray(st.items) || !st.items.length || !st.items.every(str)) err(where, "items muss eine Liste von Aussagen sein");
      break;
    case "word": {
      if (!Array.isArray(st.blocks) || !st.blocks.length || !st.blocks.every((b) => str(b.text))) { err(where, "blocks muss eine Liste von Zeilen { text } sein"); break; }
      if (st.mode !== undefined && st.mode !== "guided" && st.mode !== "free") err(where, 'mode muss "guided" oder "free" sein');
      if (!Array.isArray(st.criteria) || !st.criteria.length) { err(where, "criteria ist leer"); break; }
      const nb = st.blocks.length;
      st.criteria.forEach((c, k) => {
        const w = `${where} Kriterium ${k + 1}`;
        if (!str(c.label)) err(w, "label fehlt");
        if (!Array.isArray(c.checks) || !c.checks.length) { err(w, "checks ist leer"); return; }
        c.checks.forEach((ck, j) => {
          const w2 = `${w} Check ${j + 1}`;
          if (!["font", "size", "margins", "gap", "align", "bold"].includes(ck.op)) { err(w2, `unbekannter op "${ck.op}"`); return; }
          if (ck.block !== undefined && (!Number.isInteger(ck.block) || ck.block < 0 || ck.block >= nb)) err(w2, `block ${ck.block} gibt es nicht (${nb} Zeilen)`);
          if (ck.skip !== undefined && (!Array.isArray(ck.skip) || ck.skip.some((x) => !Number.isInteger(x) || x < 0 || x >= nb))) err(w2, "skip muss eine Liste gültiger Zeilen-Nummern sein");
          if (ck.op === "font" && !str(ck.value)) err(w2, "font braucht value");
          else if (ck.op === "size" && (!Number.isInteger(ck.value) || ck.value < 6 || ck.value > 72)) err(w2, "size braucht eine ganze Zahl (6–72)");
          else if (ck.op === "size" && ck.block === undefined && ck.skip === undefined) err(w2, "size braucht block oder skip");
          else if (ck.op === "gap" && (!Number.isInteger(ck.value) || ck.value < 0 || ck.value > 4)) err(w2, "gap braucht value 0–4");
          else if (ck.op === "gap" && !Number.isInteger(ck.block)) err(w2, "gap braucht block");
          else if (ck.op === "align" && !["left", "center", "right", "justify"].includes(ck.value)) err(w2, "align braucht left/center/right/justify");
          else if (ck.op === "align" && !Number.isInteger(ck.block)) err(w2, "align braucht block");
          else if (ck.op === "bold" && !Number.isInteger(ck.block)) err(w2, "bold braucht block");
          else if (ck.op === "margins" && !(ck.value && ["top", "bottom", "left", "right"].every((m) => typeof ck.value[m] === "number"))) err(w2, "margins braucht top/bottom/left/right als Zahlen");
        });
      });
      break;
    }
    case "ppt": {
      if (st.mode !== undefined && st.mode !== "guided" && st.mode !== "free") err(where, 'mode muss "guided" oder "free" sein');
      const dk = st.deck || {};
      if (!Array.isArray(dk.slides) || !dk.slides.length) { err(where, "deck.slides ist leer"); break; }
      const LAY = ["titel", "inhalt", "nur-titel", "leer"], EL = ["title", "body", "pic"];
      const THEME = ["office", "dunkel", "gruen", "sonne"], TR = ["keine", "blende", "schieben", "wischen", "zoom"], AN = ["keine", "erscheinen", "einfliegen", "verblassen", "zoom"];
      const PICS = ["fahrrad", "diagramm", "euro", "person"];
      dk.slides.forEach((sl, k) => {
        if (sl.layout !== undefined && !LAY.includes(sl.layout)) err(`${where} Folie ${k + 1}`, `layout „${sl.layout}“ unbekannt`);
        if (sl.pic !== undefined && !PICS.includes(sl.pic)) err(`${where} Folie ${k + 1}`, `pic „${sl.pic}“ unbekannt`);
      });
      if (dk.theme !== undefined && !THEME.includes(dk.theme)) err(where, `deck.theme „${dk.theme}“ unbekannt`);
      if (!Array.isArray(st.criteria) || !st.criteria.length) { err(where, "criteria ist leer"); break; }
      st.criteria.forEach((c, k) => {
        const w = `${where} Kriterium ${k + 1}`;
        if (!str(c.label)) err(w, "label fehlt");
        if (!Array.isArray(c.checks) || !c.checks.length) { err(w, "checks ist leer"); return; }
        c.checks.forEach((ck, j) => {
          const w2 = `${w} Check ${j + 1}`;
          const needSlide = () => { if (!Number.isInteger(ck.slide) || ck.slide < 0) err(w2, `${ck.op} braucht slide (0-basiert)`); };
          switch (ck.op) {
            case "count": if (!Number.isInteger(ck.value) || ck.value < 1) err(w2, "count braucht eine ganze Zahl ≥ 1"); break;
            case "layout": needSlide(); if (!LAY.includes(ck.value)) err(w2, `layout „${ck.value}“ unbekannt`); break;
            case "text": needSlide(); if (!["title", "body"].includes(ck.el)) err(w2, 'text braucht el "title" oder "body"'); if (!str(ck.value) && !(Array.isArray(ck.value) && ck.value.length && ck.value.every(str))) err(w2, "text braucht value"); break;
            case "lines": needSlide(); if (!Number.isInteger(ck.min) || ck.min < 1) err(w2, "lines braucht min ≥ 1"); break;
            case "fmt": needSlide(); if (!EL.slice(0, 2).includes(ck.el)) err(w2, 'fmt braucht el "title" oder "body"'); if (!["size", "bold", "italic", "align"].includes(ck.prop)) err(w2, "fmt braucht prop size/bold/italic/align"); if (ck.value === undefined) err(w2, "fmt braucht value"); break;
            case "bullets": needSlide(); break;
            case "pic": needSlide(); if (ck.value !== undefined && typeof ck.value !== "boolean" && !PICS.includes(ck.value)) err(w2, "pic value muss true/false oder ein Bildname sein"); break;
            case "anim": needSlide(); if (!EL.includes(ck.el)) err(w2, "anim braucht el"); if (!AN.includes(ck.value)) err(w2, `anim „${ck.value}“ unbekannt`); break;
            case "trans": if (ck.slide !== "all") needSlide(); if (!TR.includes(ck.value)) err(w2, `trans „${ck.value}“ unbekannt`); break;
            case "theme": if (!THEME.includes(ck.value)) err(w2, `theme „${ck.value}“ unbekannt`); break;
            case "master": if (!["titleColor", "titleSize", "titleBold", "font"].includes(ck.prop)) err(w2, "master braucht prop titleColor/titleSize/titleBold/font"); break;
            case "view": if (!["master", "normal"].includes(ck.value)) err(w2, 'view braucht value "master" oder "normal"'); break;
            case "pos": if (!str(ck.title) || !Number.isInteger(ck.value) || ck.value < 1) err(w2, "pos braucht title und value (1-basiert)"); break;
            default: err(w2, `unbekannter op "${ck.op}"`);
          }
        });
      });
      break;
    }
    case "xls": {
      if (st.mode !== undefined && st.mode !== "guided" && st.mode !== "free") err(where, 'mode muss "guided" oder "free" sein');
      const sh = st.sheet || {}, COLS = sh.cols || 6, ROWS = sh.rows || 12;
      const A1 = /^([A-Z]{1,2})(\d+)$/;
      const inGrid = (a) => { const m = A1.exec(a); if (!m) return false; let c = 0; for (const ch of m[1]) c = c * 26 + ch.charCodeAt(0) - 64; return c >= 1 && c <= COLS && +m[2] >= 1 && +m[2] <= ROWS; };
      const colNo = (t) => [...t].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0);
      const cellCount = (r) => { const [x, y] = r.split(":"), a = A1.exec(x), b = A1.exec(y || x); return (Math.abs(colNo(b[1]) - colNo(a[1])) + 1) * (Math.abs(+b[2] - +a[2]) + 1); };
      const okRange = (r) => typeof r === "string" && r.split(":").length <= 2 && r.split(":").every(inGrid);
      if (!sh.cells || typeof sh.cells !== "object") { err(where, "sheet.cells fehlt"); break; }
      Object.keys(sh.cells).forEach((a) => { if (!inGrid(a)) err(where, `Zelle ${a} liegt außerhalb der Tabelle (${COLS} Spalten × ${ROWS} Zeilen)`); if (typeof sh.cells[a] !== "string") err(where, `Zelle ${a} muss Text sein (auch Zahlen als "12,5")`); });
      Object.keys(sh.fmt || {}).forEach((a) => { if (!okRange(a)) err(where, `fmt-Bereich ${a} ungültig`); });
      if (!Array.isArray(st.criteria) || !st.criteria.length) { err(where, "criteria ist leer"); break; }
      const NF = ["standard", "zahl", "euro", "prozent"], FILL = ["keine", "gelb", "gruen", "blau", "rot"], CH = ["saeule", "linie", "kreis"];
      st.criteria.forEach((c, k) => {
        const w = `${where} Kriterium ${k + 1}`;
        if (!str(c.label)) err(w, "label fehlt");
        if (!Array.isArray(c.checks) || !c.checks.length) { err(w, "checks ist leer"); return; }
        c.checks.forEach((ck, j) => {
          const w2 = `${w} Check ${j + 1}`;
          const needCell = () => { if (!okRange(ck.cell)) err(w2, `${ck.op} braucht cell (Zelle oder Bereich innerhalb der Tabelle)`); };
          switch (ck.op) {
            case "value": needCell(); if (ck.value === undefined) err(w2, "value fehlt"); else if (Array.isArray(ck.value) && okRange(ck.cell) && ck.value.length !== cellCount(ck.cell)) err(w2, "value-Liste passt nicht zur Zellenzahl"); break;
            case "text": needCell(); if (!str(ck.value)) err(w2, "text braucht value"); break;
            case "formula": needCell(); if (ck.uses !== undefined && (!Array.isArray(ck.uses) || !ck.uses.every(str))) err(w2, "uses muss eine Liste von Funktionsnamen sein"); break;
            case "formulas": if (!okRange(ck.range)) err(w2, "formulas braucht range"); break;
            case "fmt": needCell(); if (!["bold", "align", "numfmt", "dec", "fill"].includes(ck.prop)) err(w2, "fmt braucht prop bold/align/numfmt/dec/fill"); else if (ck.prop === "numfmt" && !NF.includes(ck.value)) err(w2, "numfmt unbekannt"); else if (ck.prop === "fill" && !FILL.includes(ck.value)) err(w2, "fill unbekannt"); else if (ck.prop === "align" && !["left", "center", "right"].includes(ck.value)) err(w2, "align unbekannt"); else if (ck.prop === "dec" && !Number.isInteger(ck.value)) err(w2, "dec braucht ganze Zahl"); break;
            case "chart": if (!CH.includes(ck.type)) err(w2, "chart braucht type saeule/linie/kreis"); if (ck.range !== undefined && !okRange(ck.range)) err(w2, "chart range ungültig"); break;
            case "sorted": if (!okRange(ck.range)) err(w2, "sorted braucht range"); if (!["asc", "desc"].includes(ck.dir)) err(w2, 'sorted braucht dir "asc" oder "desc"'); break;
            default: err(w2, `unbekannter op "${ck.op}"`);
          }
        });
      });
      break;
    }
    case "win": {
      if (st.mode !== undefined && st.mode !== "guided" && st.mode !== "free") err(where, 'mode muss "guided" oder "free" sein');
      const ROOTS = ["Desktop", "Dokumente", "Downloads", "Bilder"];
      Object.keys(st.fs || {}).forEach((k) => { if (!ROOTS.includes(k)) err(where, `fs-Ordner „${k}“ unbekannt (erlaubt: ${ROOTS.join(", ")})`); });
      const walk = (list, w) => (list || []).forEach((e) => { if (typeof e === "string") { if (!e.trim()) err(w, "leerer Name"); } else if (e && str(e.n)) { if (e.k !== undefined) walk(e.k, w); } else err(w, "Eintrag braucht Namen (Text oder { n, k })"); });
      Object.entries(st.fs || {}).forEach(([k, v]) => walk(v, `${where} fs.${k}`));
      if (!Array.isArray(st.criteria) || !st.criteria.length) { err(where, "criteria ist leer"); break; }
      st.criteria.forEach((c, k) => {
        const w = `${where} Kriterium ${k + 1}`;
        if (!str(c.label)) err(w, "label fehlt");
        if (!Array.isArray(c.checks) || !c.checks.length) { err(w, "checks ist leer"); return; }
        c.checks.forEach((ck, j) => {
          const w2 = `${w} Check ${j + 1}`;
          switch (ck.op) {
            case "exists": case "notExists": case "count": case "at": if (!str(ck.path ?? "")) err(w2, `${ck.op} braucht path`); if (ck.op === "count" && !Number.isInteger(ck.value)) err(w2, "count braucht value (ganze Zahl)"); break;
            case "inTrash": if (!str(ck.name)) err(w2, "inTrash braucht name"); break;
            case "atTrash": break;
            case "view": if (!["symbole", "details"].includes(ck.value)) err(w2, 'view braucht value "symbole" oder "details"'); break;
            case "sort": if (!["name", "datum", "typ", "groesse"].includes(ck.by)) err(w2, "sort braucht by name/datum/typ/groesse"); break;
            case "ext": break;
            case "search": if (!str(ck.query)) err(w2, "search braucht query"); break;
            case "clip": if (!["cut", "copy"].includes(ck.mode) || !str(ck.name)) err(w2, "clip braucht mode cut/copy und name"); break;
            case "explorer": if (!["open", "closed"].includes(ck.value)) err(w2, 'explorer braucht value "open" oder "closed"'); break;
            default: err(w2, `unbekannter op "${ck.op}"`);
          }
        });
      });
      break;
    }
    case "link":
      if (!str(st.href)) err(where, "href fehlt");
      break;
    case "video":
      checkVideoRef(where, st.video);
      break;
  }
}

for (const [file, subjects] of Object.entries(subjectsByFile)) {
  if (file === "kurse/materialien.js") continue;
  if (!subjects.length) warn(file, "Datei fügt keinen Kurs hinzu (LERNRAUM.subjects.push fehlt?)");
  for (const s of subjects) {
    const W = `${file} [${s.id}]`;
    if (!str(s.id) || !ID.test(s.id)) err(W, "id fehlt oder enthält ungültige Zeichen (nur a–z, 0–9, -)");
    if (subjectIds.has(s.id)) err(W, "Kurs-id ist doppelt");
    subjectIds.add(s.id);
    for (const k of ["fach", "name", "course", "description"]) if (!str(s[k])) err(W, `Pflichtfeld ${k} fehlt`);
    if (!str(s.added) || !DATE.test(s.added)) err(W, `Pflichtfeld added fehlt (Datum der Veröffentlichung, z. B. "${new Date().toISOString().slice(0, 10)}")`);
    if (s.updated !== undefined && !DATE.test(s.updated)) err(W, "updated muss ein Datum JJJJ-MM-TT sein");
    if (s.klausur !== undefined && !DATE.test(s.klausur)) err(W, "klausur muss ein Datum JJJJ-MM-TT sein");
    if (s.fach && ctx.LERNRAUM.faecher && !ctx.LERNRAUM.faecher[s.fach]) warn(W, `Fachname für „${s.fach}“ fehlt in app/content.js → faecher`);
    if (!Array.isArray(s.topics) || !s.topics.length) { err(W, "topics ist leer"); continue; }
    const fids = new Set();
    if (s.folders !== undefined && !Array.isArray(s.folders)) err(W, "folders muss eine Liste sein");
    (s.folders || []).forEach((f) => {
      if (!str(f.id) || !ID.test(f.id) || f.id === "ordner") err(`${W} Ordner`, "Ordner-id fehlt oder ungültig");
      else if (fids.has(f.id)) err(`${W} Ordner ${f.id}`, "Ordner-id ist doppelt");
      fids.add(f.id);
      if (!str(f.title)) err(`${W} Ordner ${f.id}`, "Ordner ohne title");
      if (!s.topics.some((t) => t.folder === f.id)) warn(`${W} Ordner ${f.id}`, "kein Thema liegt in diesem Ordner");
    });
    s.topics.forEach((t) => { if (t.folder !== undefined && !fids.has(t.folder)) err(`${W} Thema ${t.id}`, `folder „${t.folder}“ steht nicht in folders`); });
    const tids = new Set();
    s.topics.forEach((t) => {
      const WT = `${W} Thema ${t.id}`;
      if (!str(t.id) || !ID.test(t.id)) err(WT, "Thema-id fehlt oder ungültig");
      if (tids.has(t.id)) err(WT, "Thema-id ist doppelt");
      tids.add(t.id);
      if (!str(t.title)) err(WT, "Thema ohne title");
      if (t.drill) {
        if (!DRILLS[t.drill]) err(WT, `drill „${t.drill}“ gibt es nicht (vorhanden: ${Object.keys(DRILLS).join(", ")})`);
        else if (t.tenses) {
          const bad = [].concat(t.tenses).filter((x) => !DRILLS.zeitformen.includes(x));
          if (bad.length) err(WT, `tenses unbekannt: ${bad.join(", ")} (möglich: ${DRILLS.zeitformen.join(", ")})`);
          if ([].concat(t.tenses).length < 2) err(WT, "tenses braucht mindestens 2 Zeitformen");
        }
        return;
      }
      if (t.soon) return;
      if (!Array.isArray(t.steps) || !t.steps.length) return err(WT, "steps ist leer");
      if (t.video !== undefined) {
        checkVideoRef(`${WT} video`, t.video);
        if (t.exam) err(WT, "video ist in einer Übungsklausur nicht erlaubt");
        if (t.videoMinutes !== undefined && !Number.isInteger(t.videoMinutes)) err(WT, "videoMinutes muss eine ganze Zahl sein");
      }
      if (!t.help && !t.exam && !t.steps.every((x) => x.type === "cards")) warn(WT, "kein Merkkasten (help) für den ?-Knopf");
      t.steps.forEach((st, k) => checkStep(`${WT} Schritt ${k + 1}`, st, t));
      if (t.gen !== undefined) {
        /* Generierte Klausur: viele Varianten durchspielen. Aufbau und Punkte müssen immer gleich sein (ausführlich: node app/tools/test-klausur-gen.js) */
        if (typeof t.gen !== "function") err(WT, "gen muss eine Funktion gen(seed) → { steps, situation } sein");
        else if (!t.exam) err(WT, "gen gibt es nur zusammen mit exam");
        else {
          const sig = (steps) => steps.map((x) => `${x.type}:${x.points}`).join(",");
          for (let seed = 0; seed < 300; seed++) {
            const before = errors.length;
            let g;
            try { g = t.gen(seed); } catch (e) { err(WT, `gen(${seed}) wirft einen Fehler: ${e.message}`); break; }
            if (!g || !Array.isArray(g.steps) || !g.steps.length) { err(WT, `gen(${seed}) liefert keine steps`); break; }
            if (sig(g.steps) !== sig(t.steps)) err(`${WT} Variante ${seed}`, "Aufgaben oder Punkte weichen von der Grundvariante ab");
            g.steps.forEach((st, k) => checkStep(`${WT} Variante ${seed} Schritt ${k + 1}`, st, t));
            if (errors.length > before) break;
          }
        }
      }
      if (t.exam) {
        if (!Number.isInteger(t.exam.minutes)) err(WT, "exam.minutes fehlt");
        if (t.exam.guided !== undefined && typeof t.exam.guided !== "boolean") err(WT, "exam.guided muss true/false sein");
        if (t.exam.situation !== undefined && !str(t.exam.situation)) err(WT, "exam.situation muss ein Text sein");
        if (t.exam.guided && !t.steps.some((x) => x.guide)) warn(WT, "exam.guided ohne einen einzigen guide – dann besser eine normale Übungsklausur");
        t.steps.forEach((st, k) => { if (st.review && !s.topics.some((x) => x.id === st.review)) err(`${WT} Schritt ${k + 1}`, `review „${st.review}“ verweist auf kein Thema`); });
      }
    });
  }
}

/* ── 4. Übersetzungen (app/uebersetzungen/<kurs-id>.<sprache>.js) ── */
/* Pflicht-Übersetzungen (Entscheidung der Lehrkraft 29.09.2026): nur PBP auf Arabisch */
const PFLICHT = { pbp: ["ar"] };
const trListed = [...indexHtml.matchAll(/<link rel="x-lernraum-i18n"[^>]*href="(uebersetzungen\/[^"]+)">/g)].map((m) => m[1]);
const trDir = path.join(APP, "uebersetzungen");
const trDisk = fs.existsSync(trDir) ? fs.readdirSync(trDir).filter((f) => f.endsWith(".js")).map((f) => "uebersetzungen/" + f) : [];
for (const f of trDisk) {
  if (!trListed.includes(f)) err(f, "Übersetzung ist nicht in app/index.html eingetragen (node app/tools/texte.js <kurs> <sprache> trägt sie ein)");
  if (!/^uebersetzungen\/[a-z0-9-]+\.(en|ar)\.js$/.test(f)) err(f, "Dateiname muss <kurs-id>.<en|ar>.js sein");
}
const tagsOf = (x) => (String(x).match(/<\/?[a-z][a-z0-9]*/gi) || []).map((t) => t.toLowerCase()).sort().join(",");
const gapsOf = (x) => [...String(x).matchAll(/\{([^}]*)\}/g)].map((m) => m[1]);
const trStats = [];
for (const [id, langs] of Object.entries(PFLICHT)) langs.forEach((l) => {
  if (!trListed.includes(`uebersetzungen/${id}.${l}.js`)) warn("app/uebersetzungen", `Pflicht-Übersetzung ${id}.${l}.js fehlt`);
});
for (const f of trListed) {
  const before = ctx.LERNRAUM.translations.length;
  if (!run(f)) continue;
  ctx.LERNRAUM.translations.slice(before).forEach((T) => {
    const W = `${f}`;
    const s = ctx.LERNRAUM.subjects.find((x) => x.id === T.course);
    if (!s) return err(W, `Kurs „${T.course}“ gibt es nicht`);
    if (!["en", "ar"].includes(T.lang)) return err(W, `Sprache „${T.lang}“ nicht vorgesehen (en, ar)`);
    if (!T.strings || typeof T.strings !== "object") return err(W, "strings fehlt");
    const texts = new Set(); ctx.mapTexts(s, (x) => { texts.add(x); return x; });
    let done = 0;
    for (const [de, x] of Object.entries(T.strings)) {
      if (typeof x !== "string") { err(W, `Übersetzung muss Text sein: ${de.slice(0, 60)}`); continue; }
      if (!x.trim()) continue;
      if (!texts.has(de)) { warn(W, `veraltet (steht so nicht mehr im Kurs): ${de.slice(0, 60)}`); continue; }
      done++;
      const w = `${W} „${de.replace(/\s+/g, " ").slice(0, 50)}…“`;
      const g1 = gapsOf(de), g2 = gapsOf(x);
      if (g1.length !== g2.length) err(w, `Lücken/Bausteine {…}: Deutsch ${g1.length}, Übersetzung ${g2.length} – muss gleich sein`);
      else g2.forEach((g, i) => {
        if (g1[i].includes("*") || g1[i].includes("|")) {
          const opts = g.split("|");
          if (opts.filter((o) => o.startsWith("*")).length !== 1) err(w, `Baustein ${i + 1}: genau eine Option braucht * (richtig)`);
          if (opts.length < 2) err(w, `Baustein ${i + 1}: mindestens 2 Optionen`);
        }
      });
      if (tagsOf(de) !== tagsOf(x)) warn(w, "HTML-Tags weichen vom Deutschen ab (<strong>, <mark>, <p> … bitte übernehmen)");
      if (/\$\{/.test(x)) err(w, "enthält ${…} – Diagramme/Schemata werden automatisch übernommen, bitte das fertige HTML aus dem Deutschen kopieren");
    }
    trStats.push(`${T.course} ${T.lang}: ${done}/${texts.size} Texte übersetzt`);
    if ((PFLICHT[T.course] || []).includes(T.lang)) {
      const neu = [...texts].filter((x) => !(x in T.strings));
      if (neu.length) warn(W, `${neu.length} neue Kurstexte fehlen in der Pflicht-Übersetzung – node app/tools/texte.js ${T.course} ${T.lang} ausführen und übersetzen`);
    }
  });
}

/* ── 4a. Klassenplan (app/klassen.js) ───────────────────────── */
{
  const plan = ctx.LERNRAUM_KLASSEN || {};
  const subj = new Map(Object.values(subjectsByFile).flat().map((x) => [x.id, x]));
  const inPlan = new Set();
  Object.entries(plan).forEach(([k, p]) => {
    const w = `klassen.js ${k}`;
    if (!/^[A-ZÄÖÜ0-9]{2,6}$/.test(k)) err(w, "Klassenname: Großbuchstaben und Ziffern, z. B. HS1X");
    if (!Array.isArray(p.kurse) || !p.kurse.length) return err(w, "kurse muss eine Liste von Kurs-IDs sein");
    if (new Set(p.kurse).size !== p.kurse.length) err(w, "ein Kurs steht doppelt in kurse");
    p.kurse.forEach((id) => { inPlan.add(id); if (!subj.has(id)) err(w, `Kurs „${id}“ gibt es nicht`); });
    if (p.jetzt) {
      const s = subj.get(p.jetzt.kurs), t = s && s.topics.find((x) => x.id === p.jetzt.thema);
      if (!p.kurse.includes(p.jetzt.kurs)) err(w, "jetzt.kurs steht nicht in kurse");
      else if (!t) err(w, `jetzt: Thema „${p.jetzt.thema}“ gibt es in „${p.jetzt.kurs}“ nicht`);
    }
    (p.klausuren || []).forEach((e) => {
      if (!p.kurse.includes(e.kurs)) err(w, `klausuren: Kurs „${e.kurs}“ steht nicht in kurse`);
      if (!DATE.test(e.datum || "") || isNaN(new Date(e.datum))) err(w, `klausuren: datum „${e.datum}“ muss JJJJ-MM-TT sein`);
      const s = subj.get(e.kurs);
      if (e.thema && s && !s.topics.some((x) => x.id === e.thema)) err(w, `klausuren: Thema „${e.thema}“ gibt es nicht`);
    });
  });
  subj.forEach((s, id) => { if (!s.materials && !inPlan.has(id)) warn(`Kurs ${id}`, "steht in keiner Klasse in app/klassen.js (erscheint nur unter „Alle Fächer“ bzw. über das Kürzel im Kursnamen)"); });
}

/* ── 4b. Quiz: Antwortmuster (richtige Antwort erratbar?) ─────
   Die App mischt die Antworten beim Anzeigen. Trotzdem soll die richtige Antwort nicht
   auffällig oft die längste sein – sonst rät man sie am Umfang. */
{
  const perCourse = {};
  const collect = (o, course) => {
    if (!o || typeof o !== "object") return;
    if (o.type === "quiz" && Array.isArray(o.questions)) {
      o.questions.forEach((q) => {
        if (!Array.isArray(q.options) || q.options.length < 3 || !Number.isInteger(q.answer) || !q.options[q.answer]) return;
        const len = q.options.map((x) => String(x).length), right = len[q.answer], max = Math.max(...len);
        const c = (perCourse[course] = perCourse[course] || { n: 0, longest: 0 });
        c.n++;
        if (right === max && len.filter((x) => x === max).length === 1 && right >= 1.25 * [...len].sort((a, b) => b - a)[1]) c.longest++;
      });
    }
    for (const k in o) collect(o[k], course);
  };
  Object.values(subjectsByFile).flat().forEach((s) => (s.topics || []).forEach((t) => collect(t.steps, s.id)));
  Object.entries(perCourse).forEach(([course, c]) => {
    if (c.n >= 8 && c.longest / c.n > 0.5) warn(course, `Quiz: bei ${c.longest} von ${c.n} Fragen ist die richtige Antwort deutlich die längste – Ablenker angleichen (Antworten ähnlich lang formulieren)`);
  });
}

/* ── 5. Ausgabe ─────────────────────────────────────────────── */
const total = Object.values(subjectsByFile).flat().filter((s) => !s.materials).length;
warns.forEach((w) => console.log(warnCount.get(w) > 1 ? `${w} (in ${warnCount.get(w)} Varianten)` : w));
errors.forEach((e) => console.log(e));
trStats.forEach((x) => console.log("· " + x));
console.log(`\n${total} Kurse geprüft · ${errors.length} Fehler · ${warns.length} Hinweise`);
if (errors.length) { console.log("→ Bitte Fehler beheben, dann erneut prüfen."); process.exit(1); }
console.log("→ Alles in Ordnung.");
