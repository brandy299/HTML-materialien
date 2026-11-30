#!/usr/bin/env node
/* ============================================================
   LERNRAUM — Test für den Klausur-Generator (VW Klausur-Simulation)
   Aufruf:  node app/tools/test-klausur-gen.js [Anzahl Varianten, Standard 3000]
   Rechnet jede Variante unabhängig aus den Zahlen im Aufgabentext nach
   (Summe, Abgabenquote, SV-Anteil), prüft Punkte (6/7/8/4 = 25), eindeutige
   Lösungen und dass derselbe Startwert immer dieselbe Klausur ergibt.
   ============================================================ */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const APP = path.resolve(__dirname, "..");
const N = +process.argv[2] || 3000;
const ctx = { console };
ctx.window = ctx;
vm.createContext(ctx);
["content.js", "kurse/vw-klausurtrainer.js"].forEach((f) => vm.runInContext(fs.readFileSync(path.join(APP, f), "utf8"), ctx, { filename: f }));
const topic = ctx.LERNRAUM.subjects.find((s) => s.id === "vw-klausurtrainer").topics.find((t) => typeof t.gen === "function");
if (!topic) { console.error("✗ Kein Thema mit gen gefunden"); process.exit(1); }

let bad = 0;
const fail = (seed, msg) => { if (bad++ < 20) console.error(`✗ Variante ${seed}: ${msg}`); };
const eur = (x) => Math.round(parseFloat(x.replace(/\./g, "").replace(",", ".")) * 100);   // "2.800,00" → Cent
const base = topic.gen(0);
const sigs = new Set();

for (let seed = 0; seed < N; seed++) {
  const g = topic.gen(seed), again = topic.gen(seed);
  if (JSON.stringify(g) !== JSON.stringify(again)) fail(seed, "gleicher Startwert ergibt nicht dieselbe Klausur");
  if (g.steps.length !== base.steps.length) fail(seed, "andere Anzahl Aufgaben");
  const pts = g.steps.map((s) => s.points);
  if (pts.join() !== base.steps.map((s) => s.points).join()) fail(seed, "andere Punkte " + pts);
  if (pts.reduce((a, b) => a + b, 0) !== 25) fail(seed, "Summe ≠ 25");
  const area = (a) => g.steps.filter((s) => s.title.startsWith(a)).reduce((x, s) => x + s.points, 0);
  if (`${area("A1")}/${area("A2")}/${area("A3")}/${area("A4")}` !== "6/7/8/4") fail(seed, "Punkte je Aufgabe ≠ 6/7/8/4");

  /* A2 nachrechnen: nur aus dem Text */
  const calc = g.steps.find((s) => s.type === "calc"), c = calc.case.replace(/<[^>]+>/g, "");
  const money = (label) => eur(c.match(new RegExp(label + " ([\\d.]+,\\d\\d) €"))[1]);
  const brutto = eur(c.match(/Bruttoarbeitsentgelt beträgt ([\d.]+,\d\d) €/)[1]);
  const lst = money("Lohnsteuer"), sv = ["Krankenversicherung", "Pflegeversicherung", "Rentenversicherung", "Arbeitslosenversicherung"].map(money);
  const netto = eur(c.match(/Nettoarbeitsentgelt: ([\d.]+,\d\d) €/)[1]);
  const svSum = sv.reduce((a, b) => a + b, 0), abz = svSum + lst;
  if (brutto - abz !== netto) fail(seed, "Netto passt nicht zu Brutto − Abzüge");
  const want = [svSum / 100, Math.round(abz / brutto * 10000) / 100, Math.round(svSum / abz * 10000) / 100];
  calc.rows.forEach((r, k) => { if (Math.abs(r.value - want[k]) > 1e-9) fail(seed, `A2 Zeile ${k + 1}: ${r.value} statt ${want[k]}`); });
  const frac = (svSum / abz * 10000) % 1;
  if (Math.abs(frac - .5) < .1) fail(seed, "SV-Anteil liegt knapp an der Rundungsgrenze");
  if (brutto % 10000 !== 0) fail(seed, "Brutto kein voller Hunderter");

  /* Lösungen eindeutig: Quiz genau eine richtige Antwort, Sortieren vollständig, Sätze genau ein * je Baustein */
  g.steps.forEach((s) => {
    if (s.type === "quiz") s.questions.forEach((q) => { if (!(q.answer >= 0 && q.answer < q.options.length)) fail(seed, `${s.title}: answer ungültig`); if (new Set(q.options).size !== q.options.length) fail(seed, `${s.title}: doppelte Optionen`); });
    if (s.type === "sort") { const used = new Set(s.items.map((i) => i.cat)); s.categories.forEach((_, k) => { if (!used.has(k)) fail(seed, `${s.title}: Kategorie ${k} leer`); }); }
    if (s.type === "sentence") [...s.text.matchAll(/\{([^}]+)\}/g)].forEach((m) => { if (m[1].split("|").filter((o) => o.startsWith("*")).length !== 1) fail(seed, `${s.title}: Baustein „${m[1]}“`); });
    if (s.type === "cloze") { const n = [...s.text.matchAll(/\{([^}]+)\}/g)].length; if (n !== 6 || s.distractors.length !== 2) fail(seed, `${s.title}: Lücken/Ablenker`); }
  });
  /* A1 b: genau 4 Ziele, 2 Kennzahlen übrig */
  const sort = g.steps.find((s) => s.type === "sort");
  if (sort.categories.length !== 5 || sort.items.length !== 6 || sort.items.filter((i) => i.cat === 4).length !== 2) fail(seed, "A1 b: 4 Ziele + 2 übrig erwartet");
  if (/NaN|undefined/.test(JSON.stringify(g))) fail(seed, "NaN/undefined im Text");
  sigs.add(JSON.stringify(g.steps.map((s) => s.title + (s.case || "") + (s.text || ""))));
}
const orig = base.steps.find((s) => s.type === "calc");
if (orig.rows.map((r) => r.value).join() !== "602,31.5,68.25") fail(0, "Original weicht von der Papier-Klausur ab: " + orig.rows.map((r) => r.value));
console.log(`${N} Varianten geprüft · ${sigs.size} verschiedene · ${bad} Fehler`);
process.exit(bad ? 1 : 0);
