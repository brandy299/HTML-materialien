/* ============================================================
   LERNRAUM — App
   Hash-Router, Fortschritt im localStorage, Aufgaben-Player.
   ============================================================ */
(() => {
  "use strict";

  const DATA = window.LERNRAUM;
  const $app = document.getElementById("app");
  const $tabbar = document.getElementById("tabbar");
  // Startseite = Fächer-Übersicht. Nur mit `single: true` in content.js startet die App direkt im einzigen Kurs.
  const SINGLE = DATA.single && DATA.subjects.length === 1 ? DATA.subjects[0] : null;

  /* ── Speicher ───────────────────────────────────────────── */
  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem("lernraum." + key); return v ? JSON.parse(v) : fallback; }
      catch { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem("lernraum." + key, JSON.stringify(value)); } catch { /* privater Modus */ }
    }
  };

  const progress = {
    all() { return store.get("progress", {}); },
    of(s, t) { return this.all()[s + "/" + t] || { done: {}, last: 0 }; },
    save(s, t, p) { const all = this.all(); all[s + "/" + t] = { ...p, ts: Date.now() }; store.set("progress", all); },
    complete(s, t, i, score) { const p = this.of(s, t); p.done = { ...p.done, [i]: score || true }; p.last = i; this.save(s, t, p); },
    touch(s, t, i) { const p = this.of(s, t); p.last = i; this.save(s, t, p); },
    uncomplete(s, t, i) { const p = this.of(s, t); if (p.done) delete p.done[i]; this.save(s, t, p); },
    count(s, t) { return Object.keys(this.of(s.id, t.id).done).filter((k) => +k < t.steps.length).length; },   // alte Einträge (z. B. entfernte Kann-Liste) zählen nicht mit
    ratio(s, t) { return t.steps.length ? this.count(s, t) / t.steps.length : 0; },
    score(s, t) {
      let c = 0, n = 0;
      Object.values(this.of(s.id, t.id).done).forEach((v) => { if (v && typeof v === "object") { c += v.c; n += v.t; } });
      return { c, n };
    },
    resetTopic(s, t) { const all = this.all(); delete all[s.id + "/" + t.id]; store.set("progress", all); fehler.clearTopic(s.id, t.id); },
    reset() { store.set("progress", {}); store.set("self", {}); store.set("fehler", {}); store.set("wdh", {}); }
  };

  /* ── Fehler-Stapel ──────────────────────────────────────────
     Jede falsch gelöste Aufgabe (Quiz-Frage, Briefzeile, Sortierkarte – bei Lückentext, Rechnen, Antwortsatz die ganze Aufgabe)
     merkt sich der Browser. Nur lokal, ohne Punkte und ohne Serien. Richtig gelöst im Stapel = raus.
     Eintrag je Aufgabe: { sid, tid, i, fps: [Fingerabdruck der Frage …] | whole: true, ts } */
  const fehler = {
    all() { return store.get("fehler", {}); },
    key: (sid, tid, i) => `${sid}/${tid}/${i}`,
    fp(o) { const x = JSON.stringify(o); let a = 5381; for (let k = 0; k < x.length; k++) a = ((a << 5) + a + x.charCodeAt(k)) | 0; return (a >>> 0).toString(36); },
    /* Teilaufgaben, die einzeln wiederholt werden können */
    parts(step) { return step.type === "quiz" ? step.questions : step.type === "spot" ? step.rounds : step.type === "sort" ? step.items : null; },
    withParts(step, list) { return step.type === "quiz" ? { ...step, questions: list } : step.type === "spot" ? { ...step, rounds: list } : { ...step, items: list }; },
    /* aus einem Ergebnis die falschen Teilaufgaben bestimmen */
    wrongOf(step, list, score) {
      if (!score || typeof score !== "object" || !(score.c < score.t)) return [];
      if (step.type === "sort") return list.filter((it) => (score.wrong || []).includes(it.text));
      return (score.wrong || []).map((n) => list[n - 1]).filter(Boolean);
    },
    /* Ergebnis einer Aufgabe merken (ersetzt den alten Eintrag dieser Aufgabe) */
    record(s, t, i, step, score) {
      if (t.exam || t.gen || t.drill || !score || typeof score !== "object") return;
      const all = this.all(), k = this.key(s.id, t.id, i);
      const list = this.parts(step);
      if (score.c >= score.t) delete all[k];
      else if (list) { const w = this.wrongOf(step, list, score); if (w.length) all[k] = { sid: s.id, tid: t.id, i, fps: w.map((x) => this.fp(x)), ts: Date.now() }; else delete all[k]; }
      else all[k] = { sid: s.id, tid: t.id, i, whole: true, ts: Date.now() };
      store.set("fehler", all);
    },
    /* Einträge, die es im Kurs noch gibt, als Gruppen: { e, s, t, step, play, n } */
    groups() {
      const out = [];
      for (const e of Object.values(this.all())) {
        const s = findSubject(e.sid), t = s && findTopic(s, e.tid), step = t && t.steps[e.i];
        if (!step) continue;
        const list = this.parts(step);
        if (e.whole || !list) { out.push({ e, s, t, step, play: step, n: 1 }); continue; }
        const mine = list.filter((x) => e.fps.includes(this.fp(x)));
        if (mine.length) out.push({ e, s, t, step, play: this.withParts(step, mine), n: mine.length, parts: mine });
      }
      return out.sort((a, b) => b.e.ts - a.e.ts);
    },
    count() { return this.groups().reduce((a, g) => a + g.n, 0); },
    countTopic(sid, tid) { return this.groups().filter((g) => g.e.sid === sid && g.e.tid === tid).reduce((a, g) => a + g.n, 0); },
    /* Ergebnis eines Durchgangs im Stapel: richtig gelöste Teile entfernen */
    settle(g, score) {
      const all = this.all(), k = this.key(g.e.sid, g.e.tid, g.e.i);
      if (!all[k]) return;
      if (!score || typeof score !== "object" || score.c >= score.t) delete all[k];
      else if (g.parts) {
        const w = this.wrongOf(g.play, g.parts, score);
        if (w.length) all[k] = { ...all[k], fps: w.map((x) => this.fp(x)), ts: Date.now() }; else delete all[k];
      }
      store.set("fehler", all);
    },
    clearTopic(sid, tid) { const all = this.all(); Object.keys(all).filter((k) => k.startsWith(`${sid}/${tid}/`)).forEach((k) => delete all[k]); store.set("fehler", all); }
  };

  /* ── Heute wiederholen (feste Abstände 1 / 3 / 7 Tage) ─────
     Wer ein Thema geschafft hat (alle Schritte erledigt), bekommt es nach 1, 3 und 7 Tagen mit je 3 Fragen zurück
     (nur Quiz, Fehler finden, Zuordnen – automatisch prüfbar). Nur lokal im Browser (`lernraum.wdh`), ohne Punkte.
     Eintrag je Thema: { t0: Zeitpunkt des Abschlusses, stage: 0..3, last: Datum der letzten Runde } */
  const wdh = {
    DAYS: [1, 3, 7], PER_TOPIC: 3,
    all() { return store.get("wdh", {}); },
    day: (ts) => { const d = new Date(ts); d.setHours(0, 0, 0, 0); return d.getTime(); },
    eligible(t) { return t.steps.length && !t.exam && !t.gen && !t.drill && t.steps.some((st) => fehler.parts(st)); },
    /* neu abgeschlossene Themen eintragen (Abschlusszeit = letzte Aktivität) */
    sync() {
      const all = this.all(); let dirty = false;
      for (const s of allSubjects()) for (const t of s.topics || []) {
        const k = s.id + "/" + t.id;
        if (all[k] || !this.eligible(t) || progress.ratio(s, t) < 1) continue;
        all[k] = { t0: progress.of(s.id, t.id).ts || Date.now(), stage: 0, last: 0 }; dirty = true;
      }
      if (dirty) store.set("wdh", all);
      return all;
    },
    due(e, now = Date.now()) { return e.stage < this.DAYS.length && now >= e.t0 + this.DAYS[e.stage] * 864e5 && this.day(e.last || 0) !== this.day(now); },
    /* fällige Themen als Gruppen im Format des Fehler-Stapels: { s, t, step, play, n } */
    groups() {
      const all = this.sync(), kl = myKlasse(), mine = kl ? new Set(klasseCourses(kl).map((x) => x.id)) : null, out = [];
      for (const [k, e] of Object.entries(all)) {
        if (!this.due(e)) continue;
        const [sid, tid] = k.split("/"), s = findSubject(sid), t = s && findTopic(s, tid);
        if (!t || (mine && !mine.has(sid))) continue;
        const pool = t.steps.filter((st) => fehler.parts(st)).flatMap((st) => fehler.parts(st).map((x) => ({ st, x })));
        const pick = shuffle(pool).slice(0, this.PER_TOPIC);
        if (!pick.length) continue;
        const step = pick[0].st, parts = pick.filter((q) => q.st === step).map((q) => q.x);
        out.push({ k, s, t, step, play: fehler.withParts(step, parts), n: parts.length, parts });
      }
      return out;
    },
    count() { return this.groups().length; },
    /* Runde abgeschlossen: nächste Stufe */
    done(gs) { const all = this.all(); gs.forEach((g) => { if (all[g.k]) { all[g.k].stage += 1; all[g.k].last = Date.now(); } }); store.set("wdh", all); }
  };

  /* ── Sprache (nur Bedienoberfläche – Inhalte bleiben deutsch) ── */
  const LANGS = { de: "Deutsch", en: "English", ar: "العربية" };
  let LANG = "de", I18N = {}, labelsReady = false;
  const tr = (de, v) => { let x = I18N[de] ?? de; if (v) x = x.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? ""); return x; };
  /* Sprache wechseln ohne Neuladen: Texte, die danach gebaut werden, kommen in der neuen Sprache */
  function applyLang(l) {
    LANG = LANGS[l] ? l : "de";
    I18N = ((window.LERNRAUM_I18N || {})[LANG]) || {};
    document.documentElement.lang = LANG;
    document.documentElement.classList.toggle("lang-ar", LANG === "ar");
    if (labelsReady) {
      Object.assign(HOWTO, HOWTO_DE, I18N.howto || {});
      Object.keys(STEP_LABEL_DE).forEach((k) => { STEP_LABEL[k] = tr(STEP_LABEL_DE[k]); });
      $tabbar.querySelectorAll("a > span").forEach((sp) => { sp.dataset.de = sp.dataset.de || sp.textContent.trim(); sp.textContent = tr(sp.dataset.de); });
    }
  }
  /* then = was danach passiert; ohne Angabe wird die aktuelle Seite neu aufgebaut */
  /* Übersetzungen der Kursinhalte (app/uebersetzungen/*.js) werden erst geladen, wenn die Sprache gebraucht wird */
  const langLoaded = {};
  function loadLang(l) {
    if (l === "de") return Promise.resolve();
    if (langLoaded[l]) return langLoaded[l];
    const links = [...document.querySelectorAll(`link[rel="x-lernraum-i18n"][lang="${l}"]`)];
    return (langLoaded[l] = Promise.all(links.map((a) => new Promise((res) => {
      const sc = document.createElement("script");
      sc.src = a.getAttribute("href");
      sc.onload = sc.onerror = res;     // fehlt die Datei oder ist offline: die App zeigt dann Deutsch
      document.head.append(sc);
    }))));
  }
  function setLang(l, then) {
    if (l === LANG) return;
    const prev = LANG;
    loadLang(l).then(() => {
      store.set("lang", l);
      applyLang(l);
      toast("› " + LANGS[l]);
      then ? then(prev) : render();
    });
  }
  /* Bereits angezeigte Oberflächentexte in die neue Sprache umschreiben – ohne die Aufgabe neu aufzubauen.
     Erkannt werden ganze Textknoten (und aria-label/title/placeholder), die exakt einem Text aus i18n.js
     in irgendeiner Sprache entsprechen; Zahlen in {Platzhaltern} werden übernommen. Kursinhalte bleiben unberührt. */
  let trIndex = null;
  function buildTrIndex() {
    const all = window.LERNRAUM_I18N || {};
    const keys = new Set(Object.values(all).flatMap((d) => Object.keys(d).filter((k) => k !== "howto")));
    const rx = (tpl) => {
      const names = [];
      const src = tpl.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\\?\{(\w+)\\?\}/g, (_, n) => { names.push(n); return "(.+?)"; });
      return { re: new RegExp("^" + src + "$"), names };
    };
    trIndex = [];
    keys.forEach((k) => {
      const forms = new Set([k, ...Object.values(all).map((d) => d[k]).filter(Boolean)]);
      forms.forEach((f) => trIndex.push({ key: k, ...rx(f), plain: !/\{\w+\}/.test(f), f }));
    });
    trIndex.sort((a, b) => (b.plain - a.plain) || b.f.length - a.f.length);
  }
  function retranslateText(txt) {
    const t = txt.trim();
    if (!t || /^[\d\s/·.:%+−-]*$/.test(t)) return null;
    for (const e of trIndex) {
      const m = t.match(e.re);
      if (!m) continue;
      const v = {}; e.names.forEach((n, i) => { v[n] = m[i + 1]; });
      const out = tr(e.key, v);
      return out === t ? null : txt.replace(t, out);
    }
    return null;
  }
  const SKIP = ".s-body, .s-title, .s-kicker, .s-big, .q-text, .options, .cloze, .bank, .merk, .case .body, .sort-card .txt, .flash .txt, .kann li, .picks, .lead, .h1, .display";
  function retranslate(root) {
    if (!root) return;
    if (!trIndex) buildTrIndex();
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.parentElement && n.parentElement.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT)
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((n) => { const x = retranslateText(n.nodeValue); if (x !== null) n.nodeValue = x; });
    root.querySelectorAll("[aria-label], [title], [placeholder]").forEach((el) => ["aria-label", "title", "placeholder"].forEach((a) => {
      if (!el.hasAttribute(a)) return;
      const x = retranslateText(el.getAttribute(a)); if (x !== null) el.setAttribute(a, x);
    }));
  }
  const langSwitch = (extra = "") => `<div class="lang-sw ${extra}" role="group" aria-label="Sprache / Language / اللغة">${Object.entries({ de: "DE", en: "EN", ar: "عربي" })
    .map(([k, lbl]) => `<button type="button" data-lang="${k}" aria-pressed="${k === LANG}" lang="${k}">${lbl}</button>`).join("")}</div>`;
  const bindLang = (v, then) => v.querySelectorAll("[data-lang]").forEach((b) => { b.onclick = () => setLang(b.dataset.lang, then); });
  applyLang(store.get("lang", "de"));   // Texte der Oberfläche (i18n.js) sind immer da; Kursübersetzungen kommen per loadLang()

  /* ── Helfer ─────────────────────────────────────────────── */
  const h = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  /* Wie esc(), lässt aber <b>…</b> als Fettdruck stehen (Fragetexte) */
  const escB = (s) => esc(s).replace(/&lt;(\/?)b&gt;/g, "<$1b>");
  const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const buzz = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch { /* egal */ } };
  /* Kursinhalte in der gewählten Sprache (app/uebersetzungen/*.js); fehlt ein Text, bleibt das Deutsche */
  const trCache = {};
  const contentDict = (id, l = LANG) => {
    if (l === "de") return null;
    const k = id + "/" + l;
    if (!(k in trCache)) {
      const d = Object.assign({}, ...(DATA.translations || []).filter((t) => t.course === id && t.lang === l).map((t) => t.strings));
      trCache[k] = Object.values(d).some((x) => x) ? d : null;
    }
    return trCache[k];
  };
  const locCache = {};
  const Lsub = (s) => {
    const d = s && contentDict(s.id);
    if (!d) return s;
    const k = s.id + "/" + LANG;
    return locCache[k] || (locCache[k] = mapTexts(s, (x) => d[x] || x));
  };
  const allSubjects = () => DATA.subjects.map(Lsub);
  /* Arabische Kursinhalte: Jeder Textblock mit arabischen Zeichen wird rechts→links gesetzt –
     auch wenn er mit einem deutschen Namen oder Fachbegriff beginnt („Florian Peek يتقاعد …“). */
  const RTL_BLOCKS = ".s-title, .s-kicker, .s-body p, .s-body li, .s-body dt, .s-body dd, .s-body td, .q-text, .option > span:last-child, .lead, .player-body .hint, .sort-card .txt, .bin, .cloze, .flash .txt, .kann li button > span:last-child, .case .body, .merk p, .merk li, .merk h3, .merk dd, .merk dt, .tip > span:last-child, .topic-win .title, .topic-win .meta, .display, .h1, .list-row span, .dt-card span, .df-node > span:first-child, .df-note, .howto, .term .ln, .pick";
  const ARABIC = /[\u0600-\u06FF]/;
  function markRtl(root) {
    if (LANG !== "ar" || !root || !root.querySelectorAll) return;
    const els = [...root.querySelectorAll(RTL_BLOCKS)];
    if (root.matches && root.matches(RTL_BLOCKS)) els.push(root);
    els.forEach((el) => { if (ARABIC.test(el.textContent)) el.setAttribute("dir", "rtl"); else if (el.getAttribute("dir") === "rtl") el.removeAttribute("dir"); });
  }
  new MutationObserver((ms) => {
    if (LANG !== "ar") return;
    const seen = new Set();
    ms.forEach((m) => {
      const t = m.type === "characterData" ? m.target.parentElement : m.target;
      if (t && !seen.has(t)) { seen.add(t); markRtl(t.closest && (t.closest(RTL_BLOCKS) || t)); }
    });
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
  const findSubject = (id) => Lsub(DATA.subjects.find((s) => s.id === id));
  /* Generierte Klausur (Thema-Feld gen): gen(seed) liefert { steps, situation }. Der Startwert steht im Fortschritt (p.seed, 0 = Original),
     so bleiben die Aufgaben nach dem Neuladen gleich. Anzahl und Punkte der Aufgaben sind in jeder Variante gleich. */
  function useGen(s, t) {
    if (!t || typeof t.gen !== "function") return t;
    const seed = progress.of(s.id, t.id).seed || 0;
    if (t._seed !== seed) { const g = t.gen(seed); t.steps = g.steps; if (t.exam) t.exam.situation = g.situation; t._seed = seed; }
    return t;
  }
  const newVariant = (s, t, seed) => { progress.resetTopic(s, t); progress.save(s.id, t.id, { done: {}, last: 0, seed }); };
  const findTopic = (s, id) => useGen(s, s && s.topics.find((t) => t.id === id));
  const firstName = () => store.get("name", "");
  /* QR-Knöpfe sind für alle sichtbar (Entscheidung der Lehrkraft, 14.10.2026: Schüler/innen dürfen sie sehen).
     Der Lehrkraft-Modus aus Bündel D ist damit abgeschaltet; die Funktion bleibt, falls er später wieder gewünscht wird. */
  const isTeacher = () => true;
  /* Zahlen: Dezimalkomma, optional feste Nachkommastellen d (z. B. 2 für Euro-Beträge) */
  const fmtNum = (v, d) => (d != null ? Math.abs(v).toFixed(d) : String(Math.abs(v))).replace(".", ",");
  const num = (v, d) => (v < 0 ? "− " : "") + fmtNum(v, d);
  const signed = (v, d) => (v > 0 ? "+ " + fmtNum(v, d) : num(v, d));

  /* Rechen-Feedback: typische Fehler erkennen und in einem Satz erklären.
     Reihenfolge: eigene Fehlerfälle der Aufgabe (row.diag) → Wert einer anderen Zeile → Vorzeichen → Komma →
     Plus/Minus vertauscht → falscher Faktor → Rundung → zu groß/zu klein. Gibt null zurück, wenn nichts passt. */
  function diagnoseCalc(x, k, rows, dec) {
    const r = rows[k], v = r.value, near = (a, b, t = 0.015) => Math.abs(a - b) <= t;
    if (!Number.isFinite(x)) return null;
    for (const d of r.diag || []) if (near(x, d.value)) return d.hint;
    const other = rows.findIndex((o, j) => j !== k && near(x, o.value) && !near(o.value, v));
    if (other >= 0) return tr("Das ist der Wert aus „{z}“. Hier ist etwas anderes gefragt.", { z: calcLabel(rows[other], true) });
    if (v !== 0 && near(x, -v) && !near(x, v)) return tr("Der Betrag stimmt, aber das Vorzeichen nicht. Positiv oder negativ?");
    if (v !== 0 && x !== 0 && Math.sign(x) === Math.sign(v)) {
      const e = Math.log10(Math.abs(x / v)), n = Math.round(e);
      if (n !== 0 && Math.abs(e - n) < 0.002) {
        const t = tr(n > 0 ? "zu groß" : "zu klein"), f = Math.pow(10, Math.abs(n)).toLocaleString("de-DE");
        return tr("Das Komma ist verrutscht: Dein Wert ist {f}-mal {t}.", { f, t }) + (Math.abs(n) === 2 ? " " + tr("Bei Prozent: 5 % sind 0,05.") : "");
      }
    }
    for (let a = 0; a < rows.length; a++) for (let b = 0; b < rows.length; b++) {
      if (a === b || a === k || b === k) continue;
      const A = rows[a].value, B = rows[b].value;
      if (near(A - B, v) && near(A + B, x)) return tr("Du hast addiert. Hier musst du abziehen.");
      if (near(A + B, v) && near(A - B, x)) return tr("Du hast abgezogen. Hier musst du addieren.");
    }
    if (v !== 0 && x !== 0 && Math.sign(x) === Math.sign(v)) {
      const q = x / v, inv = v / x;
      for (const [rat, w] of [[q, "so groß"], [inv, "so klein"]]) {
        const n = Math.round(rat);
        if (n >= 2 && n <= 12 && Math.abs(rat - n) / n < 0.005) return tr("Dein Wert ist genau {n}-mal {w}. Falscher Faktor?", { n, w: tr(w) });
      }
    }
    if (Math.abs(x - v) <= (dec > 0 ? 0.02 : 1.0001)) return tr("Fast richtig. Prüfe die Rundung (auf {d} Stellen).", { d: dec });
    if (v !== 0 && Math.sign(x) === Math.sign(v)) return tr(Math.abs(x) > Math.abs(v) ? "Dein Wert ist zu groß. Rechne die Zeile nochmal Schritt für Schritt." : "Dein Wert ist zu klein. Rechne die Zeile nochmal Schritt für Schritt.");
    return null;
  }
  /* Beschriftung der Rechenzeile. Profi-Modus („Formel ausblenden“): Rechenweg in Klammern und vor dem Pfeil weglassen. */
  function calcLabel(r, profi) {
    if (!profi) return r.label;
    let t = r.label.includes("→") ? r.label.split("→").slice(1).join("→") : r.label;
    t = t.replace(/\s*\([^)]*[×÷+−*\/=][^)]*\)/g, "").trim();
    return t || r.label;
  }
  const hasFormula = (r) => calcLabel(r, true) !== r.label;
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cardsTopic = () => {
    for (const s of allSubjects()) for (const t of s.topics) if (t.steps.length && t.steps.every((x) => x.type === "cards")) return { s, t };
    return null;
  };

  let cleanup = null;

  const ICON = {
    back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
    close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    arrow: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    link: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5H5V6h5"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M7 4.5l12 7.5-12 7.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>',
    prev: '<svg viewBox="0 0 24 24"><path d="M19 5l-9 7 9 7zM5.5 5v14"/></svg>',
    next: '<svg viewBox="0 0 24 24"><path d="M5 5l9 7-9 7zM18.5 5v14"/></svg>',
    sound: '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4zM17 8.5a5 5 0 0 1 0 7"/></svg>',
    mute: '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4zM17 9l5 6M22 9l-5 6"/></svg>',
    text: '<svg viewBox="0 0 24 24"><path d="M5 6h14M5 11h14M5 16h9"/></svg>',
    expand: '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
    shrink: '<svg viewBox="0 0 24 24"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>',
    help: '<svg viewBox="0 0 24 24"><path d="M9 9a3 3 0 1 1 4.5 2.6c-.9.5-1.5 1.2-1.5 2.2V15M12 18.5v.5"/></svg>',
    qr: '<svg viewBox="0 0 24 24"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v2h-2zM14 18h2v2h-2zM18 18h2v2h-2zM6.5 6.5h1v1h-1zM16.5 6.5h1v1h-1zM6.5 16.5h1v1h-1z"/></svg>',
    ext: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5H5V6h5"/></svg>',
    reset: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v5h5"/></svg>',
    del: '<svg viewBox="0 0 24 24"><path d="M9 6h11v12H9l-6-6zM12 9l5 6M17 9l-5 6"/></svg>'
  };
  const STEP_ICO = {
    slides: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="14"/><path d="M8 21h8M12 18v3"/></svg>',
    quiz: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 0 1 4.5 1.5c0 1.5-2 2-2 3.2M12 17.2v.3"/></svg>',
    sort: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="8" height="16"/><rect x="13" y="4" width="8" height="16"/></svg>',
    cloze: '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h7M14 12h6M4 17h12"/></svg>',
    sentence: '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h7M14 12h6M4 17h12"/></svg>',
    calc: '<svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18"/><path d="M8 7h8M8 12h2M14 12h2M8 16h2M14 16h2"/></svg>',
    cards: '<svg viewBox="0 0 24 24"><rect x="7" y="3" width="13" height="15"/><path d="M4 7v14h12"/></svg>',
    spot: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/></svg>',
    video: ICON.play,
    word: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="13"/><path d="M8 20h8M12 17v3"/></svg>',
    ppt: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="13"/><path d="M8 20h8M12 17v3"/></svg>',
    xls: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="13"/><path d="M8 20h8M12 17v3"/></svg>',
    win: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="13"/><path d="M8 20h8M12 17v3"/></svg>',
    link: ICON.link
  };
  const stepIcon = (type) => `<span class="path-ico" aria-hidden="true">${STEP_ICO[type] || ICON.arrow}</span>`;
  const HOWTO = {
    slides: "Tippe auf ‹ › oder wische nach links, um weiterzublättern. Lies jede Folie in Ruhe – die Aufgaben danach bauen darauf auf.",
    quiz: "Tippe eine Antwort an und dann auf „Prüfen“. Genau eine Antwort ist richtig.",
    sort: "Lies die Karte, tippe auf die Kategorie, zu der sie gehört, und dann auf „Prüfen“.",
    cloze: "Tippe zuerst eine Lücke an und dann das passende Wort unten. Einige Wörter passen nirgends.",
    calc: "Tippe ein Feld an und gib die Zahl über das Zahlenfeld ein. Mit ± machst du eine Zahl negativ, mit ↓ springst du ins nächste Feld.",
    cards: "Überlege dir die Antwort, dann tippe zum Umdrehen. Ehrlich bleiben: „Nochmal“ legt die Karte nach hinten.",
    link: "Das Material öffnet sich in einem neuen Tab. Komm danach zurück und tippe auf „Erledigt“.",
    video: "Tippe auf Start. Mit „Szene“ links und rechts springst du eine Szene zurück oder vor (oder tippe links/rechts ins Bild), in die Mitte für Pause. „Text“ zeigt alles zum Lesen.",
    sentence: "Tippe eine Lücke an und wähle unten den passenden Baustein. So entsteht Schritt für Schritt ein vollständiger Antwortsatz.",
    spot: "Lies den Briefausschnitt, tippe auf die Zeile mit dem Fehler und dann auf „Prüfen“. Danach siehst du, warum.",
    word: "Tippe eine Zeile an – an den blauen Griffen ziehst du die Markierung größer. Formatiere mit der Leiste, Leerzeilen setzt du mit Enter (löschen: ⌫), Kürzel: Strg+A/B/R. Mit „Probe“ prüfst du die Aufgabe.",
    ppt: "Tippe auf ein Feld der Folie, um es zu markieren (ein zweites Tippen ändert den Text). Oben wechselst du zwischen den Reitern und tippst die Knöpfe an. Mit „Probe“ prüfst du die Aufgabe.",
    xls: "Tippe eine Zelle an. Tippe sie nochmal an (oder die Formelleiste), um etwas einzugeben; mit ✓ oder Enter bestätigst du. Bei Formeln kannst du Zellen antippen statt Namen zu tippen. Mit „Probe“ prüfst du die Aufgabe.",
    win: "Tippe eine Datei oder einen Ordner an, um sie zu markieren; zweimal schnell tippen öffnet. Oben in der Leiste findest du Neu, Kopieren, Umbenennen, Löschen und mehr. Mit „Probe“ prüfst du die Aufgabe."
  };
  const HOWTO_DE = { ...HOWTO };
  const STEP_LABEL_DE = { slides: "Präsentation", quiz: "Quiz", sort: "Zuordnen", cloze: "Lückentext", calc: "Rechnen", cards: "Lernkarten", selfcheck: "Kann-Liste", link: "Material", sentence: "Antwortsatz", word: "Word üben", ppt: "PowerPoint üben", xls: "Excel üben", win: "Windows üben", spot: "Fehler finden", video: "Erklärvideo" };
  const STEP_LABEL = {};
  labelsReady = true;
  applyLang(LANG);

  function stepMeta(st) {
    switch (st.type) {
      case "slides": return tr("{n} Folien", { n: st.slides.length });
      case "quiz": return tr(st.questions.length === 1 ? "{n} Frage" : "{n} Fragen", { n: st.questions.length });
      case "sort": return tr("{n} Karten", { n: st.items.length });
      case "cloze": return tr("{n} Lücken", { n: (st.text.match(/\{/g) || []).length });
      case "calc": return tr("{n} Felder", { n: st.rows.length });
      case "cards": return tr("{n} Karten", { n: st.cards.length });
      case "selfcheck": return tr("{n} Aussagen", { n: st.items.length });
      case "sentence": return tr("{n} Bausteine", { n: (st.text.match(/\{/g) || []).length });
      case "spot": return tr(st.rounds.length === 1 ? "{n} Brief" : "{n} Briefe", { n: st.rounds.length });
      case "video": return tr("ca. {m} min", { m: st.minutes || 1 });
      case "word": return st.mode === "free" ? st.criteria.length + " Prüfpunkte" : st.criteria.length + " Aufgaben";
      case "ppt": return st.mode === "free" ? st.criteria.length + " Prüfpunkte" : st.criteria.length + " Aufgaben";
      case "xls": return st.mode === "free" ? st.criteria.length + " Prüfpunkte" : st.criteria.length + " Aufgaben";
      case "win": return st.mode === "free" ? st.criteria.length + " Prüfpunkte" : st.criteria.length + " Aufgaben";
      default: return tr("öffnet sich neu");
    }
  }
  /* Ehrliche Trefferquote: Prozent erst ab 5 bewerteten Antworten, davor „c von n“ (1 von 1 ist keine 100 %) */
  const hitText = (c, n) => (n >= 5 ? tr("{p} % richtig", { p: Math.round((c / n) * 100) }) : tr("{c} von {n} richtig", { c, n }));
  const GRADED = ["quiz", "sort", "cloze", "calc", "sentence", "spot", "word", "ppt", "xls", "win"];
  const scoreText = (v) => (v && typeof v === "object" ? `${v.c}/${v.t}` : v ? "✓" : "");

  function toast(msg) {
    const t = h(`<div class="toast">${esc(msg)}</div>`);
    document.body.append(t);
    setTimeout(() => t.remove(), 2200);
  }

  /* Rückmeldung (richtig/falsch) zusätzlich für Screenreader ansagen: unsichtbarer, dauerhafter Live-Bereich */
  function announce(text) {
    let r = document.getElementById("live");
    if (!r) { r = document.createElement("div"); r.id = "live"; r.className = "sr-only"; r.setAttribute("aria-live", "polite"); r.setAttribute("role", "status"); document.body.append(r); }
    r.textContent = "";
    setTimeout(() => { r.textContent = text; }, 60);
  }
  function term(lines) {
    const html = lines.map(([cls, txt]) => `<span class="ln ${cls}">${txt}</span>`).join("");
    const hasOk = /class="ok"/.test(html), hasNo = /class="no"/.test(html);
    const isFb = lines[0] && /^\$\s*(prüfe|tipp|level-check)/.test(String(lines[0][1]));
    const st = (hasOk && !hasNo ? " is-ok" : hasNo && !hasOk ? " is-no" : "") + (isFb ? " is-fb" : "");
    const el = h(`<div class="term${st}">${html}</div>`);
    if (!/auswertung/.test(String(lines[0] && lines[0][1]))) announce(el.textContent.replace(/\$\s*[^\n›]*›?/, "").trim() || el.textContent);
    return el;
  }

  function blocks(s, t) {
    const done = progress.of(s.id, t.id).done;
    return `<div class="blocks">${t.steps.map((_, i) => {
      const d = done[i];
      const cls = d && typeof d === "object" && d.t > 0 && d.c < d.t ? "warn" : d ? "on" : "";
      return `<i class="${cls}"></i>`;
    }).join("")}</div>`;
  }

  /* Gerasterte Pixelwolke (Bayer 8×8), angelehnt an die Typesafe-Stilstudie */
  function dither(canvas, seed = 1) {
    const W = 96, H = 120, g = canvas.getContext("2d");
    canvas.width = W; canvas.height = H;
    const dark = document.documentElement.dataset.theme === "dark";
    const pal = dark ? [[20, 20, 20], [46, 27, 36], [86, 38, 58], [140, 58, 94], [178, 74, 150], [200, 84, 168]]
      : [[254, 254, 254], [251, 219, 229], [248, 176, 201], [243, 134, 161], [221, 109, 181], [212, 91, 182]];
    const B = [[0, 32, 8, 40, 2, 34, 10, 42], [48, 16, 56, 24, 50, 18, 58, 26], [12, 44, 4, 36, 14, 46, 6, 38], [60, 28, 52, 20, 62, 30, 54, 22],
      [3, 35, 11, 43, 1, 33, 9, 41], [51, 19, 59, 27, 49, 17, 57, 25], [15, 47, 7, 39, 13, 45, 5, 37], [63, 31, 55, 23, 61, 29, 53, 21]];
    const blobs = seed === 1
      ? [{ x: .05, y: .25, r: .55, a: 1 }, { x: .95, y: .15, r: .6, a: 1 }, { x: .9, y: .7, r: .45, a: .8 }, { x: .1, y: .8, r: .5, a: .7 }, { x: .5, y: .02, r: .3, a: .5 }]
      : [{ x: .2, y: .1, r: .5, a: 1 }, { x: .8, y: .3, r: .55, a: 1 }, { x: .5, y: .6, r: .4, a: .6 }];
    const img = g.createImageData(W, H), L = pal.length;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let d = 0;
      for (const b of blobs) { const dx = x / W - b.x, dy = (y / H - b.y) * 1.25, dd = Math.sqrt(dx * dx + dy * dy) / b.r; d += b.a * Math.max(0, 1 - dd * dd); }
      d += .08 * Math.sin(x * .31) * Math.cos(y * .27);
      d = Math.min(1, Math.max(0, d / 1.6));
      const lvl = Math.min(L - 1, Math.max(0, Math.round(d * (L - 1) + (B[y & 7][x & 7] / 64 - .5))));
      const c = pal[lvl], i = (y * W + x) * 4;
      img.data[i] = c[0]; img.data[i + 1] = c[1]; img.data[i + 2] = c[2]; img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  }

  /* ── Übungsklausur ─────────────────────────────────────────── */
  const GRADING = [[92, "1", "sehr gut"], [81, "2", "gut"], [67, "3", "befriedigend"], [50, "4", "ausreichend"], [30, "5", "mangelhaft"], [0, "6", "ungenügend"]];
  const examPoints = (t) => t.steps.reduce((a, st) => a + (st.points || 0), 0);
  const stepPoints = (st, d) => (d && typeof d === "object" && d.t ? Math.round((st.points || 0) * d.c / d.t * 2) / 2 : 0);
  const fmtP = (x) => String(x).replace(".", ",");
  const clock = (sec) => { const a = Math.abs(Math.round(sec)); return (sec < 0 ? "+" : "") + String(Math.floor(a / 60)).padStart(2, "0") + ":" + String(a % 60).padStart(2, "0"); };
  function examRemaining(s, t) {
    const p = progress.of(s.id, t.id);
    if (!p.examStart) return t.exam.minutes * 60;
    const end = p.examEnd || Date.now();
    return t.exam.minutes * 60 - (end - p.examStart) / 1000;
  }
  function grade(pct, t) {
    return (t.exam.grading || GRADING).find(([min]) => pct >= min) || GRADING[GRADING.length - 1];
  }

  /* Benotete Leistungsabfrage (exam.graded): Pseudonym + Klassen-PIN vor dem Start, am Ende ein Ergebnis-Code für die Lehrkraft.
     Code = "LA1." + Daten (Base64url) + "." + Prüfsumme (HMAC-SHA256 mit der Klassen-PIN, 10 Hex-Zeichen). Es wird nichts übertragen;
     app/lehrer.html liest die Codes lokal ein. Die Prüfsumme schützt vor Tippfehlern und Zufall, nicht vor gezielter Fälschung. */
  async function examCode(s, t, p, got, total, used) {
    const data = { v: 1, a: p.alias, t: s.id + "/" + t.id, p: got, m: total, s: Math.round(used), d: new Date(p.examEnd || Date.now()).toISOString().slice(0, 10), n: Math.random().toString(36).slice(2, 6) };
    const body = bytesToB64u(new TextEncoder().encode(JSON.stringify(data)));
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(String(p.pin || "")), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(body)));
    return `LA1.${body}.${[...sig.slice(0, 5)].map((b) => b.toString(16).padStart(2, "0")).join("")}`;
  }

  /* Erwartungshorizont je Aufgabe */
  function solutionHTML(st) {
    switch (st.type) {
      case "quiz": return `<ol class="sol-list">${st.questions.map((q) => `<li>${escB(q.q)}<br><b>→ ${esc(q.options[q.answer])}</b></li>`).join("")}</ol>`;
      case "sort": return st.categories.map((c, k) => `<p><b>${esc(c)}:</b> ${st.items.filter((it) => it.cat === k).map((it) => esc(it.text)).join(" · ")}</p>`).join("");
      case "cloze": return `<p>${esc(st.text).replace(/\{([^}]+)\}/g, (_, w) => `<mark>${w}</mark>`)}</p>`;
      case "calc": return `<table class="scheme">${st.rows.map((r) => `<tr class="${r.sum ? "sum" : ""}"><td>${esc(r.label)}</td><td>${r.signed ? signed(r.value, r.dec ?? st.decimals) : num(r.value, r.dec ?? st.decimals)}</td></tr>`).join("")}</table>` + (st.result ? `<p class="note">${esc(st.result)}</p>` : "");
      case "sentence": return `<p>${sentenceParts(st.text).map((x) => (typeof x === "string" ? esc(x) : `<mark>${esc(x.right)}</mark>`)).join("")}</p>`;
      case "spot": return `<ol class="sol-list">${st.rounds.map((r) => { const l = r.lines[r.error]; return `<li>${esc(typeof l === "string" ? l : l.t)}<br><b>→ ${esc(r.explain || "")}</b></li>`; }).join("")}</ol>`;
      default: return "";
    }
  }
  function mistakesHTML(st, d) {
    if (!d || typeof d !== "object" || !d.wrong || !d.wrong.length) return "";
    const w = d.wrong;
    const txt = st.type === "quiz" ? "Falsch beantwortet: Frage " + w.join(", ")
      : st.type === "sort" ? "Falsch zugeordnet: " + w.map(esc).join(" · ")
      : st.type === "cloze" ? "Falsche Lücken, richtig wäre: " + w.map(esc).join(", ")
      : st.type === "calc" ? "Fehler in: " + w.map(esc).join(" · ")
      : st.type === "spot" ? "Fehler nicht gefunden: Brief " + w.join(", ")
      : st.type === "sentence" ? "Falsche Bausteine, richtig wäre: " + w.map(esc).join(", ") : "";
    return txt ? `<p class="sol-wrong">${txt}</p>` : "";
  }

  /* Satzbausteine: „Das Ergebnis ist {*positiv|negativ}.“ – * markiert den richtigen Baustein */
  function sentenceParts(text) {
    const out = [];
    let last = 0;
    text.replace(/\{([^}]+)\}/g, (m, inner, pos) => {
      if (pos > last) out.push(text.slice(last, pos));
      const opts = inner.split("|").map((o) => o.trim());
      const right = (opts.find((o) => o.startsWith("*")) || opts[0]).replace(/^\*/, "");
      out.push({ right, options: opts.map((o) => o.replace(/^\*/, "")) });
      last = pos + m.length;
    });
    if (last < text.length) out.push(text.slice(last));
    return out;
  }

  /* ── Router ─────────────────────────────────────────────── */
  const routes = [
    [/^#?\/?$/, viewHome, "home"],
    [/^#\/profil$/, viewProfile, "profil"],
    [/^#\/faecher$/, () => viewPickFach(false), "home"],
    [/^#\/klasse$/, viewPickKlasse, "home"],
    [/^#\/hilfe$/, viewHelp, "hilfe"],
    [/^#\/fehler$/, viewFehler, null],
    [/^#\/wdh$/, () => viewFehler({ wdh: true }), null],
    [/^#\/sichern$/, () => viewBackup(), "profil"],
    [/^#\/qr$/, viewQR, null],
    [/^#\/qr\/druck$/, viewQRPrint, null],
    [/^#\/f\/([\w-]+)$/, viewSubject, "home"],
    [/^#\/f\/([\w-]+)\/ordner\/([\w-]+)$/, viewFolder, "home"],
    [/^#\/f\/([\w-]+)\/([\w-]+)$/, viewTopic, null],
    [/^#\/f\/([\w-]+)\/([\w-]+)\/fertig$/, viewFinish, null],
    [/^#\/lehrer$/, viewLehrer, null],
    [/^#\/f\/([\w-]+)\/([\w-]+)\/video$/, viewTopicVideo, null],
    [/^#\/f\/([\w-]+)\/([\w-]+)\/(\d+)$/, viewPlayer, null]
  ];

  function render() {
    if (cleanup) { cleanup(); cleanup = null; }
    let hash = location.hash || "#/";
    /* Klassen-Link (QR-Code, #/k/HS1X): stellt die Klasse ein und führt zur Startseite mit „Jetzt dran“ */
    const km = hash.match(/^#\/k\/([^/]+)$/);
    if (km) {
      let k = ""; try { k = decodeURIComponent(km[1]).toUpperCase(); } catch { /* ungültiger Link */ }
      history.replaceState(null, "", location.pathname + location.search + "#/");
      hash = "#/";
      if (allKlassen().includes(k)) { store.set("klasse", k); setTimeout(() => toast("› " + tr("Deine Klasse ist {k}", { k })), 400); }
    }
    if (!firstName() && hash !== "#/sichern" && hash !== "#/lehrer") return mount(viewWelcome(), null);
    // Wer per Link/QR in einen Kurs kommt, bekommt dessen Fach automatisch zu „Meine Fächer“
    const deep = hash.match(/^#\/f\/([\w-]+)/), ds = deep && findSubject(deep[1]);
    if (ds && !ds.materials) addFach(ds.fach || ds.name);
    /* Kein Pflichtschritt mehr: ohne Auswahl (faecher = null) zeigt die Startseite alle Fächer; Auswahl jederzeit über „Meine Fächer“ */
    for (const [re, fn, tab] of routes) {
      const m = hash.match(re);
      if (m) return mount(fn(...m.slice(1)), tab);
    }
    location.hash = "#/";
  }

  let activeVT = null;
  function mount(node, tab) {
    const swap = () => {
      $app.replaceChildren(node);
      if (!node.classList.contains("finish")) document.querySelectorAll(".confetti").forEach((c) => c.remove());
      window.scrollTo(0, 0);
      $tabbar.classList.toggle("hidden", !tab);
      $tabbar.querySelectorAll("a").forEach((a) => a.classList.toggle("active", a.dataset.tab === tab));
    };
    if (document.startViewTransition && !reduced()) {
      if (activeVT && activeVT.skipTransition) { try { activeVT.skipTransition(); } catch { /* egal */ } }
      try {
        const vt = document.startViewTransition(swap);
        activeVT = vt;
        if (vt.ready) vt.ready.catch(() => {});
        if (vt.updateCallbackDone) vt.updateCallbackDone.catch(() => {});
        if (vt.finished) vt.finished.catch(() => {}).finally(() => { if (activeVT === vt) activeVT = null; });
      } catch {
        activeVT = null;
        swap();
      }
    } else swap();
  }

  window.addEventListener("hashchange", render);

  /* ── Willkommen ─────────────────────────────────────────── */
  function viewWelcome() {
    const s = SINGLE;
    const v = h(`<main class="view no-tabbar">
      <section class="hero">
        <canvas aria-hidden="true"></canvas>
        <div class="topstrip"><span class="tag-box"><span class="sq"></span>${esc(s ? s.course || s.name : "Lernraum")}</span>${langSwitch()}</div>
        <h1 class="display">${s ? esc(s.name).replace("bedarf", "&shy;bedarf") + "." : "Lernraum."}</h1>
      </section>
      <p class="intro-tag">${tr("Lernen, wann es dir passt.")}</p>
      <p class="intro-line"><span>${tr("Kurze Aufgaben")}</span> · <span>${tr("Videos und Lernkarten")}</span> · <span>${tr("Alles auf deinem Handy")}</span></p>
      <form style="margin-top:24px">
        <label class="field" for="n"><span>${tr("Wie heißt du?")}</span>
          <input class="input" id="n" name="n" autocomplete="given-name" placeholder="${tr("Vorname")}" maxlength="24" required></label>
        ${!s && allKlassen().length ? `<div class="field" style="margin-top:18px"><span>${tr("In welcher Klasse bist du?")}</span><div id="wk" style="margin-top:8px"></div><p class="hint" style="margin-top:8px">${tr("Einmal tippen: Danach siehst du oben nur deine Kurse.")}</p></div>` : ""}
        <button class="btn block" style="margin-top:14px" type="submit">${tr("Los geht's")} ${ICON.arrow}</button>
        <button class="btn ghost block" style="margin-top:10px" type="button" id="guest">${tr("Ohne Namen weitermachen")}</button>
        <p class="hint">${LANG !== "de" ? tr("Die Aufgaben bleiben auf Deutsch – wie in deiner Prüfung.") : tr("Den Namen kannst du später unter „Ich“ ändern.")}</p>
      </form>
      <a class="u-link" href="#/sichern" style="display:inline-block;margin-top:18px">${tr("Schon benutzt? Lerncode einlesen")} →</a>
    </main>`);
    dither(v.querySelector("canvas"));
    bindLang(v);
    /* Klasse schon im Willkommensbildschirm wählen (optional): danach zeigt die Startseite sofort nur die eigenen Kurse */
    const wk = v.querySelector("#wk");
    if (wk) { const draw = () => wk.replaceChildren(klassePicker(draw)); draw(); }
    v.querySelector("form").addEventListener("submit", (e) => {
      e.preventDefault();
      const n = e.target.n.value.trim();
      if (n) { store.set("name", n.slice(0, 24)); store.set("guest", false); render(); }
    });
    v.querySelector("#guest").onclick = () => { store.set("name", tr("Gast")); store.set("guest", true); render(); };
    return v;
  }

  /* Lehrkraft-Modus ein/aus (Link für Lehrkräfte: …/app/#/lehrer) */
  function viewLehrer() {
    location.hash = "#/qr";   // alter Link …/app/#/lehrer führt weiter zur QR-Übersicht
    return h("<div></div>");
  }

  /* ── Start ──────────────────────────────────────────────── */
  function nextStepIndex(s, t) {
    const done = progress.of(s.id, t.id).done;
    const i = t.steps.findIndex((_, k) => !done[k]);
    return i === -1 ? 0 : i;
  }

  function resumeTarget(subjects) {
    const all = progress.all();
    let best = null;
    for (const s of subjects) for (const t of s.topics) {
      const p = all[s.id + "/" + t.id];
      if (!p || !t.steps.length || progress.ratio(s, t) >= 1) continue;
      if (!best || p.ts > best.ts) best = { s, t, ts: p.ts };
    }
    if (best) return best;
    for (const s of subjects) for (const t of s.topics) if (t.steps.length && progress.ratio(s, t) < 1) return { s, t, fresh: true };
    return null;
  }

  function topicWin(s, t) {
    const arrow = `<span class="card-arrow" aria-hidden="true">${ICON.arrow}</span>`;
    if (t.drill) {
      const ds = drillStats(t);
      return h(`<a class="win topic-win drill-win" href="#/f/${s.id}/${t.id}">
        <div class="bar"><span class="d"></span>${esc(t.kicker || "Training")}<span class="r">${tr("∞ Aufgaben")}</span></div>
        <div class="body">
          <span class="card-head-row"><span class="title">${esc(t.title)}</span>${arrow}</span>
          <span class="meta">${ds.rounds ? tr("{a} gelöst · {b} perfekt · Serie {c}", { a: ds.rounds, b: ds.perfect, c: ds.streak }) : esc(t.description || tr("Immer neue Aufgaben – üben, bis es sitzt."))}</span>
        </div>
      </a>`);
    }
    if (t.soon || !t.steps.length) {
      return h(`<div class="win topic-win locked"><div class="bar"><span class="d"></span>${esc(t.kicker || "")}<span class="r">${tr("bald")}</span></div>
        <div class="body"><span class="title">${esc(t.title)}</span></div></div>`);
    }
    const n = progress.count(s, t), total = t.steps.length, sc = progress.score(s, t);
    const done = n >= total;
    if (t.exam) {
      const pts = t.steps.reduce((a, st, k) => a + stepPoints(st, progress.of(s.id, t.id).done[k]), 0);
      const gd = !!t.exam.guided, nTasks = t.steps.filter((x) => x.points).length;
      return h(`<a class="win topic-win exam-win ${done ? "done" : ""}" href="#/f/${s.id}/${t.id}">
        <div class="bar"><span class="d"></span>${esc(t.kicker || "Übungsklausur")}<span class="r">${gd ? "" : t.exam.minutes + " min · "}${examPoints(t)} P</span></div>
        <div class="body">
          <span class="card-head-row"><span class="title">${esc(t.title)}</span>${arrow}</span>
          ${blocks(s, t)}
          <span class="meta">${done ? `Ergebnis: ${fmtP(pts)} von ${examPoints(t)} Punkten · Note ${grade(pts / examPoints(t) * 100, t)[1]}` : n ? `${n}/${total} Aufgaben · läuft` : gd ? `${nTasks} Aufgaben, vor jeder eine Erklärung · Rückmeldung sofort · Note am Ende` : "Wie in der echten Klausur: Timer, keine Hilfe, Note am Ende"}</span>
        </div>
      </a>`);
    }
    return h(`<a class="win topic-win ${done ? "done" : ""}" href="#/f/${s.id}/${t.id}">
      <div class="bar"><span class="d"></span>${esc(t.kicker || "")}<span class="r">${done ? tr("✓ erledigt") : tr("ca. {m} min", { m: t.minutes || 10 })}</span></div>
      <div class="body">
        <span class="card-head-row"><span class="title">${esc(t.title)}</span>${arrow}</span>
        ${blocks(s, t)}
        <span class="meta">${tr("{a}/{b} Schritte", { a: n, b: total })}${sc.n ? " · " + hitText(sc.c, sc.n) : ""}</span>
      </div>
    </a>`);
  }

  /* Ordner: Kurs-Feld folders:[{id,title,group?,description?}], Thema-Feld folder:"<id>".
     Im Kurs erscheint pro Ordner eine Karte; die Themen stehen im Ordner (#/f/<kurs>/ordner/<id>). */
  const folderOf = (s, id) => (s.folders || []).find((f) => f.id === id);
  /* Ein einziger Ordner, der alle Themen des Kurses enthält, wäre nur ein zusätzlicher Klick: dann stehen die Themen direkt im Kurs. */
  const folderShown = (s, id) => { const f = folderOf(s, id); return f && !((s.folders || []).length === 1 && s.topics.every((t) => t.folder === f.id)) ? f : null; };
  const backOf = (s, t) => (SINGLE ? "#/" : t && t.folder && folderShown(s, t.folder) ? `#/f/${s.id}/ordner/${t.folder}` : `#/f/${s.id}`);
  /* Brotkrumen: Kurs › Ordner – jede Stufe antippbar (Einzeldatei: nur Text) */
  function crumbs(s, t, last) {
    const part = (label, href) => href ? `<a href="${href}">${esc(label)}</a>` : `<span>${esc(label)}</span>`;
    const out = [part(s.course || s.fach || s.name, SINGLE ? "" : `#/f/${s.id}`)];
    const f = t && t.folder && folderShown(s, t.folder) && folderOf(s, t.folder);
    if (f) out.push(part(f.title, SINGLE ? "" : `#/f/${s.id}/ordner/${f.id}`));
    if (last) out.push(part(last, ""));
    return `<nav class="tag-box crumbs" aria-label="${tr("Pfad")}"><span class="sq"></span>${out.join('<i aria-hidden="true">›</i>')}</nav>`;
  }
  function folderWin(s, f) {
    const tops = s.topics.filter((t) => t.folder === f.id && t.steps.length);
    const done = tops.filter((t) => progress.ratio(s, t) >= 1).length;
    return h(`<a class="win topic-win folder-win" href="#/f/${s.id}/ordner/${f.id}">
      <div class="bar"><span class="d"></span>${esc(f.kicker || tr("Ordner"))}<span class="r">${tr("{a}/{b} Themen", { a: done, b: tops.length })}</span></div>
      <div class="body"><span class="card-head-row"><span class="title">${esc(f.title)}</span><span class="card-arrow" aria-hidden="true">${ICON.arrow}</span></span>
        <div class="blocks">${tops.map((t) => `<i class="${progress.ratio(s, t) >= 1 ? "on" : ""}"></i>`).join("")}</div>
        ${f.description ? `<span class="meta">${esc(f.description)}</span>` : ""}</div>
    </a>`);
  }
  function topicList(s, folderId) {
    const frag = document.createDocumentFragment();
    let group = null, list = null;
    const seen = new Set();
    s.topics.forEach((t) => {
      if (folderId) { if (t.folder !== folderId) return; }
      else if (t.folder && folderShown(s, t.folder)) {
        const f = folderOf(s, t.folder);
        if (seen.has(f.id)) return;
        seen.add(f.id);
        if (f.group) frag.append(h(`<p class="section-head">${esc(f.group)}</p>`));
        const box = h(`<div class="topics"></div>`);
        if (!f.group) box.style.marginTop = "16px";
        box.append(folderWin(s, f));
        frag.append(box);
        list = null;
        return;
      }
      if (!list || t.group !== group) {
        group = t.group;
        if (group) frag.append(h(`<p class="section-head">${esc(group)}</p>`));
        list = h(`<div class="topics"></div>`);
        if (!group) list.style.marginTop = "16px";
        frag.append(list);
      }
      list.append(topicWin(s, t));
    });
    return frag;
  }
  /* Überschrift passt sich langen Wörtern container-sicher an (kein Überlauf auf Desktop/XL) */
  const fitDisplay = (txt) => {
    const L = Math.max(0, ...String(txt).replace(/&shy;|\u00ad/g, "").split(/[\s-]+/).map((w) => w.length));
    return L > 9 ? `font-size:clamp(26px,calc(min(100vw / var(--ts-scale,1),560px) * ${(1.38 / L).toFixed(4)}),56px);` : "";
  };
  /* Themen-Überschrift: lange Wörter container-sicher skalieren + Silbentrennung per CSS */
  const titleFit = (txt, base) => {
    const L = Math.max(0, ...String(txt).replace(/&shy;|\u00ad/g, "").split(/[\s-]+/).map((w) => w.length));
    return `font-size:clamp(24px,min(${base},calc(min(100vw / var(--ts-scale,1),560px) * ${(1.65 / Math.max(L, 1)).toFixed(4)})),56px);`;
  };
  function viewFolder(sid, fid) {
    const s = findSubject(sid), f = s && folderOf(s, fid);
    if (!s || !f) { location.hash = SINGLE ? "#/" : `#/f/${sid}`; return h("<div></div>"); }
    const back = SINGLE ? "#/" : `#/f/${s.id}`;
    const v = h(`<main class="view">
      <div class="topstrip"><a class="icon-btn" href="${back}" aria-label="${tr("Zurück")}">${ICON.back}</a>
        ${crumbs(s)}</div>
      <h1 class="display" style="margin-top:24px;${fitDisplay(f.title)}">${esc(f.title).replace(/([a-zäöüß]{4,})(vorbereitung|bedarf|klausur|training|blätter)/gi, "$1&shy;$2")}<small>${esc(f.description || "")}</small></h1>
      <div id="list"></div>
    </main>`);
    v.querySelector("#list").append(topicList(s, fid));
    return v;
  }

  const fachName = (f) => (DATA.faecher && DATA.faecher[f]) || f;
  /* Meine Fächer: null = noch nie gewählt, [] = alle anzeigen */
  const myFaecher = () => { const m = store.get("faecher", null); return Array.isArray(m) ? m : null; };
  function addFach(f) { const m = myFaecher(); if (!m) store.set("faecher", [f]); else if (m.length && !m.includes(f)) store.set("faecher", [...m, f]); }
  const hasCourse = (f) => allSubjects().some((x) => (x.fach || x.name) === f && !x.materials);
  const allFachs = () => [...new Set(allSubjects().map((x) => x.fach || x.name))]
    .sort((a, b) => (hasCourse(b) - hasCourse(a)) || a.localeCompare(b, "de"));
  const shownFachs = () => { const m = myFaecher(); const all = allFachs(); const f = m && m.length ? all.filter((x) => m.includes(x)) : all; return f.length ? f : all; };
  /* Klasse = letzter Teil von course („PBP · HS1“ → „HS1“) */
  const fachClasses = (f) => [...new Set(allSubjects().filter((x) => (x.fach || x.name) === f && !x.materials && x.course)
    .map((x) => x.course.split("·").pop().trim()))];

  function viewPickFach(first) {
    const all = allFachs();
    const sel = new Set(myFaecher() || []);
    const v = h(`<main class="view ${first ? "no-tabbar" : ""}">
      <div class="topstrip">${first ? `<span class="tag-box"><span class="sq"></span>Lernraum</span>` : `<a class="icon-btn" href="#/" aria-label="Zurück">${ICON.back}</a><span class="tag-box"><span class="sq"></span>${tr("Meine Fächer")}</span>`}${langSwitch()}</div>
      <h1 class="display" style="margin-top:24px">${first ? tr("Hallo {n}.", { n: esc(firstName()) }) : tr("Meine Fächer.")}<small>${tr("Welche Fächer hast du? Tippe alle an, die zu dir gehören. Du siehst dann nur noch deine Fächer – ändern kannst du das jederzeit unter „Ich“.")}</small></h1>
      <div class="topics fach-pick" role="group" aria-label="${tr("Fächer auswählen")}"></div>
      <button class="btn block" id="save" style="margin-top:22px"></button>
      <p class="hint" id="pickHint"></p>
    </main>`);
    const box = v.querySelector(".fach-pick"), save = v.querySelector("#save"), hint = v.querySelector("#pickHint");
    const update = () => {
      save.innerHTML = sel.size ? `${tr(sel.size === 1 ? "Fertig · {n} Fach" : "Fertig · {n} Fächer", { n: sel.size })} ${ICON.arrow}` : `${tr("Alle Fächer anzeigen")} ${ICON.arrow}`;
      hint.textContent = sel.size ? "" : tr("Du hast nichts gewählt – dann siehst du alle Fächer.");
    };
    all.forEach((f) => {
      const subs = allSubjects().filter((x) => (x.fach || x.name) === f);
      const nCourses = subs.filter((x) => !x.materials).length, cls = fachClasses(f);
      const b = h(`<button class="win topic-win pick-win" aria-pressed="${sel.has(f)}">
        <div class="bar"><span class="d"></span>${esc(f)}<span class="r"></span></div>
        <div class="body"><span class="title">${esc(fachName(f))}</span>
          <span class="meta">${nCourses ? tr(nCourses === 1 ? "{n} Kurs" : "{n} Kurse", { n: nCourses }) : tr("Materialien")}${cls.length ? " · " + tr("Klasse") + " " + esc(cls.join(", ")) : ""}</span></div>
      </button>`);
      const paint = () => { const on = sel.has(f); b.setAttribute("aria-pressed", on); b.classList.toggle("done", on); b.querySelector(".r").textContent = on ? tr("✓ mein Fach") : tr("antippen"); };
      b.onclick = () => { sel.has(f) ? sel.delete(f) : sel.add(f); buzz(8); paint(); update(); };
      paint();
      box.append(b);
    });
    update();
    bindLang(v);
    save.onclick = () => {
      store.set("faecher", all.filter((f) => sel.has(f)));
      toast("› " + tr(sel.size ? "Deine Fächer sind gespeichert" : "Du siehst alle Fächer"));
      if (location.hash === "#/" || !location.hash) render(); else location.hash = "#/";
    };
    return v;
  }
  const courseTopics = (x) => x.topics.filter((t) => t.steps.length || t.drill);

  /* ── Meine Klasse: eigene Kurse oben, Rest unter „Alle Fächer“ ──
     Klasse = Kürzel im Kursnamen („GPU · HS1Y“ → HS1Y, „VW · HHOF/KAOA“ → HHOF und KAOA).
     DATA.klassenAlias: Kürzel → Klassen, wenn ein Kurs für mehrere Klassen gilt (HS1 → HS1X, HS1Z).
     Zusätzlich möglich: `klassen: ["HS1X"]` direkt am Kurs. Speicher: lernraum.klasse (Text oder null). */
  /* Klassenplan (app/klassen.js): Kurse je Klasse in fester Reihenfolge. Rückfall für Kurse ohne Eintrag: Kürzel im Kursnamen. */
  const PLAN = window.LERNRAUM_KLASSEN || {};
  const planned = (id) => Object.values(PLAN).some((p) => (p.kurse || []).includes(id));
  const klassenOf = (x) => {
    if (x.materials) return [];
    const fromPlan = Object.keys(PLAN).filter((k) => (PLAN[k].kurse || []).includes(x.id));
    if (planned(x.id)) return fromPlan;
    const alias = DATA.klassenAlias || {};
    const out = [...(x.klassen || [])];
    String(x.course || "").split(/[·\/]/).map((z) => z.trim()).forEach((z) => {
      if (z === x.fach || (DATA.faecher && DATA.faecher[z]) || !/^[A-ZÄÖÜ]{2,5}\d?[A-Z]?$/.test(z) || !(/\d/.test(z) || z.length >= 3)) return;
      out.push(...(alias[z] || [z]));
    });
    return [...new Set(out)];
  };
  const allKlassen = () => [...new Set(allSubjects().flatMap(klassenOf))].sort((a, b) => a.localeCompare(b, "de"));
  const myKlasse = () => { const k = store.get("klasse", null); return typeof k === "string" && allKlassen().includes(k) ? k : null; };
  const klasseCourses = (k) => {
    const mine = allSubjects().filter((x) => klassenOf(x).includes(k));
    const order = (PLAN[k] && PLAN[k].kurse) || [];
    const pos = (x) => { const i = order.indexOf(x.id); return i < 0 ? 999 : i; };
    return mine.sort((a, b) => pos(a) - pos(b));
  };
  /* „Jetzt dran“: Vorgabe der Lehrkraft (klassen.js → jetzt), sonst zuletzt bearbeitet bzw. erstes offenes Thema in Planreihenfolge */
  function klasseTarget(k, mine) {
    const j = k && PLAN[k] && PLAN[k].jetzt;
    if (j) {
      const s = mine.find((x) => x.id === j.kurs), t = s && s.topics.find((x) => x.id === j.thema);
      if (s && t && t.steps.length && progress.ratio(s, t) < 1) return { s, t, fresh: !progress.all()[s.id + "/" + t.id], jetzt: true };
    }
    return resumeTarget(mine);
  }
  const courseRatio = (x) => { const t = courseTopics(x).filter((t) => t.steps.length); return t.length ? t.reduce((a, b) => a + progress.ratio(x, b), 0) / t.length : 0; };
  const daysTo = (d) => { const t = new Date(d + "T00:00:00"); return isNaN(t) ? NaN : Math.round((t - new Date().setHours(0, 0, 0, 0)) / 864e5); };
  /* Klausur-Hinweis: nächster Kurs der Klasse mit Klausurtermin in den nächsten 28 Tagen → Direktlink zum Training */
  function klausurHint(courses, klasse) {
    const dates = courses.filter((x) => x.klausur).map((x) => ({ x, datum: x.klausur, thema: x.klausurLink }));
    ((klasse && PLAN[klasse] && PLAN[klasse].klausuren) || []).forEach((e) => { const x = courses.find((c) => c.id === e.kurs); if (x) dates.push({ x, datum: e.datum, thema: e.thema }); });
    const best = dates.filter((e) => daysTo(e.datum) >= 0 && daysTo(e.datum) <= 28).sort((a, b) => daysTo(a.datum) - daysTo(b.datum))[0];
    if (!best) return "";
    const soon = best.x;
    const n = daysTo(best.datum), tops = courseTopics(soon);
    const to = tops.find((t) => t.id === best.thema) || tops.find((t) => t.drill) || tops.find((t) => t.exam && t.exam.guided) || tops.find((t) => t.exam);
    const when = n === 0 ? tr("heute") : n === 1 ? tr("morgen") : tr("in {n} Tagen", { n });
    return `<a class="action-strip urgent ka-strip" href="#/f/${soon.id}${to ? "/" + to.id : ""}">
      <span class="as-body"><span class="as-kick">${tr("Nächste KA")} · ${esc(soon.fach || soon.name)} · ${when}</span>
      <span class="as-title">${tr("Direkt zum Training")}</span></span>
      <span class="as-go" aria-hidden="true">${ICON.arrow}</span></a>`;
  }
  function klassePicker(onPick) {
    const box = h(`<div class="klasse-pick" role="group" aria-label="${esc(tr("Klasse auswählen"))}"></div>`);
    allKlassen().forEach((k) => {
      const b = h(`<button class="tag-box" aria-pressed="${myKlasse() === k}">${esc(k)}</button>`);
      b.onclick = () => { buzz(8); store.set("klasse", k); onPick(k); };
      box.append(b);
    });
    return box;
  }
  function viewPickKlasse() {
    const v = h(`<main class="view">
      <div class="topstrip"><a class="icon-btn" href="#/" aria-label="Zurück">${ICON.back}</a><span class="tag-box"><span class="sq"></span>${tr("Meine Klasse")}</span>${langSwitch()}</div>
      <h1 class="display" style="margin-top:24px">${tr("Meine Klasse.")}<small>${tr("Tippe deine Klasse an. Auf der Startseite stehen dann zuerst deine Kurse. Alle anderen findest du unter „Alle Fächer“.")}</small></h1>
      <div id="kp"></div>
      <button class="btn block ghost" id="none" style="margin-top:18px">${tr("Keine Klasse – alles zeigen")}</button>
    </main>`);
    v.querySelector("#kp").append(klassePicker(() => { toast("› " + tr("Deine Klasse ist gespeichert")); location.hash = "#/"; }));
    v.querySelector("#none").onclick = () => { store.set("klasse", null); toast("› " + tr("Du siehst alle Fächer")); location.hash = "#/"; };
    bindLang(v);
    return v;
  }

  function viewHome() {
    if (!SINGLE) return viewLanding();
    const s = SINGLE;
    const name = firstName();
    const target = resumeTarget([s]);
    const open = s.topics.filter((t) => t.steps.length);
    const doneCount = open.filter((t) => progress.ratio(s, t) >= 1).length;
    const v = h(`<main class="view">
      <section class="hero">
        <canvas aria-hidden="true"></canvas>
        <div class="topstrip">
          <span class="tag-box"><span class="sq"></span>${esc(s.course || s.name)}</span>
          <a class="tag-box ink" href="#/profil">${esc(name)}</a>
        </div>
        <div class="win">
          <div class="bar"><span class="d"></span>${esc(s.company ? s.company + " · Personalplanung" : s.name)}<span class="r">${new Date().getFullYear()}</span></div>
          <div class="body">${resumeBody(target, name, `${doneCount}/${open.length} Themen`)}</div>
        </div>
        <h1 class="display">${esc(s.name).replace("bedarf", "&shy;bedarf")}.${s.description ? `<small>${esc(s.description)}</small>` : ""}</h1>
      </section>
      ${wdhCard()}${fehlerCard()}
      <div id="list"></div>
    </main>`);
    dither(v.querySelector("canvas"));
    v.querySelector("#list").append(topicList(s));
    return v;
  }

  function resumeBody(target, name, count, isH1) {
    const tag = isH1 ? "h1" : "p";
    if (target) {
      const i = nextStepIndex(target.s, target.t);
      const st = target.t.steps[i];
      const pct = target.t.steps.length ? Math.round(100 * progress.count(target.s, target.t) / target.t.steps.length) : 0;
      return `<p class="kick">${tr("Hallo {n}", { n: esc(name) })}${count ? " · " + count : ""}</p>
        <${tag} class="say"><span>${tr(target.jetzt ? "Jetzt dran:" : target.fresh ? "Starte mit:" : "Weiter mit:")}</span> ${esc(target.t.title)}</${tag}>
        <p class="sub">${esc(target.s.course || target.s.name)}${st ? " · " + tr("Schritt {a} von {b}", { a: i + 1, b: target.t.steps.length }) : ""}</p>
        ${!target.fresh && pct > 0 ? `<div class="hero-prog" aria-hidden="true"><i style="width:${pct}%"></i></div>` : ""}
        <div class="actions"><a class="btn pink" href="#/f/${target.s.id}/${target.t.id}/${i}"><span>${tr(target.fresh ? "Starten" : "Weitermachen")}</span> ${ICON.arrow}</a></div>`;
    }
    return `<p class="kick">${tr("Hallo {n}", { n: esc(name) })}</p><${tag} class="say">${tr("Alles erledigt.")}</${tag}><p class="sub">${tr("Wiederhole die Lernkarten vor der Klausur.")}</p>`;
  }

  /* Kompakte Aktions-Streifen (Ebene 2) auf der Startseite */
  function wdhCard() {
    const n = wdh.count();
    if (!n) return "";
    return `<a class="action-strip wdh-strip" href="#/wdh">
      <span class="as-body"><span class="as-kick">${tr("Heute wiederholen")}</span>
      <span class="as-title">${tr(n === 1 ? "1 Thema ist dran" : "{n} Themen sind dran", { n })}</span>
      <span class="as-sub">${tr("Wenige Fragen aus Themen, die du schon geschafft hast. Das festigt, was du gelernt hast.")}</span></span>
      <span class="as-badge">${n}</span><span class="as-go" aria-hidden="true">${ICON.arrow}</span></a>`;
  }
  function fehlerCard() {
    const n = fehler.count();
    if (!n) return "";
    return `<a class="action-strip warn fehler-strip" href="#/fehler">
      <span class="as-body"><span class="as-kick">${tr("Fehler-Stapel")}</span>
      <span class="as-title">${tr(n === 1 ? "Deine 1 Baustelle" : "Deine {n} Baustellen", { n })}</span>
      <span class="as-sub">${tr("Das hat noch nicht geklappt. Üb es nochmal – wenige Minuten reichen.")}</span></span>
      <span class="as-badge">${n}</span><span class="as-go" aria-hidden="true">${ICON.arrow}</span></a>`;
  }

  /* Startseite bei mehreren Fächern: Fach → Kurse & Materialsammlungen */
  function viewLanding() {
    const name = firstName();
    const fachs = shownFachs();
    const filtered = fachs.length < allFachs().length;
    const courses = allSubjects().filter((x) => !x.materials && fachs.includes(x.fach || x.name));
    const klasse = myKlasse(), mine = klasse ? klasseCourses(klasse) : [];
    const target = mine.length ? klasseTarget(klasse, mine) : resumeTarget(courses);
    const v = h(`<main class="view home-view">
      <section class="hero">
        <canvas aria-hidden="true"></canvas>
        <div class="topstrip">
          <span class="tag-box"><span class="sq"></span>Lernraum</span>
          <a class="tag-box ink" href="#/profil">${esc(name)}</a>
        </div>
        <div class="win">
          <div class="bar"><span class="d"></span>${esc(DATA.school)}<span class="r">${new Date().getFullYear()}</span></div>
          <div class="body">${courses.length || mine.length ? resumeBody(target, name, "", true) : `<p class="kick">${tr("Hallo {n}", { n: esc(name) })}</p><h1 class="say">${tr("Wähle dein Fach.")}</h1>`}</div>
        </div>
        ${bigArt("hero-phone", "hero-art")}
      </section>
      ${wdhCard()}
      <section class="klasse" id="klasse"></section>
      ${fehlerCard()}
      ${installCard(false)}
      ${backupCard()}
      <input type="search" class="search-in" id="sq" placeholder="${esc(tr("Thema suchen …"))}" aria-label="${esc(tr("Thema suchen …"))}" autocomplete="off">
      <div class="list" id="sres" hidden></div>
      <details class="alle" id="alle">
        <summary class="alle-sum"><span>${tr("Alle Fächer")}</span><span class="v">${esc(fachs.length + "")}</span></summary>
        <div class="fach-chips" role="navigation" aria-label="Fächer"></div>
        <div id="list"></div>
        <a class="list-row more-fach" href="#/faecher"><span>${filtered ? tr("Andere Fächer ({n}) · Fächer ändern", { n: allFachs().length - fachs.length }) : tr("Meine Fächer auswählen")}</span><span class="v">→</span></a>
      </details>
      ${isTeacher() ? `<a class="u-link" href="#/qr" style="display:inline-block;margin-top:28px">Für Lehrkräfte: QR-Codes für alle Übungen →</a>` : ""}
    </main>`);
    dither(v.querySelector("canvas"));
    bindInstall(v);
    bindBackup(v);
    const chips = v.querySelector(".fach-chips");
    if (fachs.length < 2) chips.remove();
    const list = v.querySelector("#list");
    const sq = v.querySelector("#sq"), sres = v.querySelector("#sres");
    const kbox = v.querySelector("#klasse"), alle = v.querySelector("#alle");
    if (klasse && mine.length) {
      kbox.append(h(`<header class="fach-head klasse-head"><div><p class="fh-kick">${tr("Meine Klasse")}</p>
        <h2 class="fh-title">${esc(klasse)}</h2></div><a class="u-link" href="#/klasse">${tr("Klasse ändern")}</a></header>`));
      const hint = klausurHint(mine, klasse);
      if (hint) kbox.append(h(hint));
      /* Reihenfolge laut Klassenplan, der Kurs von „Jetzt dran“ zuerst; ab 3 Kursen der Rest eingeklappt */
      const first = target && mine.find((x) => x.id === target.s.id);
      const ordered = first ? [first, ...mine.filter((x) => x !== first)] : mine;
      const grid = h(`<div class="topics"></div>`);
      ordered.slice(0, 2).forEach((x) => grid.append(subjectWin(x, true)));
      kbox.append(grid);
      if (ordered.length > 2) {
        const more = h(`<details class="alle klasse-mehr"><summary class="alle-sum"><span>${tr("Weitere Kurse deiner Klasse")}</span><span class="v">${ordered.length - 2}</span></summary><div class="topics"></div></details>`);
        ordered.slice(2).forEach((x) => more.querySelector(".topics").append(subjectWin(x, true)));
        kbox.append(more);
      }
    } else {
      kbox.append(h(`<div class="win klasse-ask"><div class="bar"><span class="d"></span>${tr("Meine Klasse")}</div>
        <div class="body"><p class="say" style="margin:0 0 4px;font-weight:800">${tr("In welcher Klasse bist du?")}</p>
        <p class="hint" style="margin:0 0 12px">${tr("Einmal tippen: Danach siehst du oben nur deine Kurse.")}</p><div id="kp"></div></div></div>`));
      kbox.querySelector("#kp").append(klassePicker(() => render()));
    }
    sq.addEventListener("input", () => {
      const w = sq.value.trim();
      sres.hidden = !w; alle.hidden = !!w; kbox.hidden = !!w;
      if (!w) return;
      const SE = window.LERNRAUM_SEARCH, hits = [];
      courses.forEach((x) => courseTopics(x).filter((t) => t.steps.length || t.drill).forEach((t) => {
        const text = [t.title, t.kicker, t.group, x.name, x.course, x.fach, x.description, t.exam ? "Klausur" : "", t.drill ? "Training" : ""].join(" ");
        const sc = SE ? SE.score(w, text) : (text.toLowerCase().includes(w.toLowerCase()) ? 1 : 0);
        if (sc) hits.push([x, t, sc + (SE && SE.score(w, t.title) ? 1 : 0)]);
      }));
      hits.sort((a, b) => b[2] - a[2]);
      sres.innerHTML = hits.length
        ? hits.slice(0, 30).map(([x, t]) => `<a class="list-row" href="#/f/${x.id}/${t.id}"><span>${esc(t.title)}<small class="s-sub">${esc(x.course || x.fach || "")} · ${esc(x.name)}</small></span><span class="v">→</span></a>`).join("")
        : `<p class="hint" style="padding:14px">${tr("Nichts gefunden. Probier ein anderes Wort.")}</p>`;
    });
    fachs.forEach((f, k) => {
      const chip = h(`<button class="tag-box">${esc(f)}</button>`);
      chip.onclick = () => v.querySelector(`#fach-${k}`).scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" });
      if (fachs.length > 1) chips.append(chip);
      const cls = fachClasses(f);
      list.append(h(`<header class="fach-head" id="fach-${k}"><p class="fh-kick">${esc(f)}${cls.length ? " · " + esc(cls.join(" · ")) : ""}</p><h2 class="fh-title">${esc(fachName(f))}</h2></header>`));
      const grid = h(`<div class="topics"></div>`);
      allSubjects().filter((x) => (x.fach || x.name) === f).sort((a, b) => (!!a.materials - !!b.materials) || String(b.updated || b.added || "").localeCompare(String(a.updated || a.added || ""))).forEach((x) => grid.append(subjectWin(x)));
      list.append(grid);
    });
    return v;
  }

  /* Kurs-Illustrationen (app/art/<kurs-id>.svg, Quellen in app/art/src); nicht in der Einzeldatei */
  const ART = new Set(["pbp-bewerbung", "pbp", "inwi-geschaeftsbrief", "gpu-preiskalkulation", "vw-magisches-sechseck", "englisch-foerderkurs", "englisch-telephoning"]);
  const artImg = (x, cls) => (ART.has(x.id) && !SINGLE && location.protocol !== "file:" && !/\/dist\//.test(location.pathname)
    ? `<img class="art ${cls || ""}" src="art/${x.id}.svg" alt="" width="600" height="340" loading="lazy" decoding="async">` : "");
  /* Große Motive (KI-Bilder im Typesafe-Stil): Startseite, Abschluss, Klausurergebnis */
  const bigArt = (name, cls) => (!SINGLE && location.protocol !== "file:" && !/\/dist\//.test(location.pathname)
    ? `<img class="big-art ${cls}" src="art/${name}.webp" alt="" width="1000" height="667" decoding="async">` : "");
  const isNew = (x) => x.added && (Date.now() - new Date(x.added)) / 864e5 <= 14;
  function subjectWin(x, mineView) {
    const arrow = `<span class="card-arrow" aria-hidden="true">${ICON.arrow}</span>`;
    if (x.materials) {
      const groups = [...new Set(x.topics.map((t) => t.group).filter(Boolean))];
      return h(`<a class="win topic-win mat-win" href="#/f/${x.id}">
        <div class="bar"><span class="d"></span>Materialsammlung<span class="r">${x.topics.length} Materialien</span></div>
        <div class="body"><span class="card-head-row"><span class="title">${esc(x.fach)}: Materialien</span>${arrow}</span>
          <span class="meta">${esc(groups.slice(0, 4).join(" · "))}${groups.length > 4 ? " …" : ""}</span></div></a>`);
    }
    const tops = courseTopics(x).filter((t) => t.steps.length);
    const done = tops.filter((t) => progress.ratio(x, t) >= 1).length;
    const ratio = mineView ? courseRatio(x) : (tops.length ? done / tops.length : 0);
    const pct = Math.round(100 * ratio);
    const allDone = tops.length > 0 && done >= tops.length;
    return h(`<a class="win topic-win course-card${allDone ? " done" : ""}" href="#/f/${x.id}">
      <div class="bar"><span class="d"></span>Kurs · ${esc(x.course || x.fach || "")}${isNew(x) ? ` <span class="badge-new">${tr("Neu")}</span>` : ""}<span class="r">${tr("{a}/{b} Themen", { a: done, b: tops.length })}</span></div>
      <div class="body"><span class="card-head-row"><span class="title">${esc(x.name)}</span>${arrow}</span>
        <div class="cc-foot"><div class="cc-bar${mineView ? " big" : ""}${pct >= 100 ? " full" : ""}" aria-hidden="true"><i style="width:${pct}%"></i></div>${mineView ? `<span class="cc-pct">${pct} %</span>` : ""}</div>
        <span class="meta">${esc(x.description || "")}</span></div></a>`);
  }

  /* ── Fach / Kurs (bei mehreren Kursen) ──────────────────── */
  /* Karte „Weiter mit …“ ganz oben im Kurs, sobald dort schon etwas gelernt wurde (kein Suchen nach dem Stand) */
  function courseResume(s) {
    const r = resumeTarget([s]);
    if (!r || r.fresh) return "";
    const i = nextStepIndex(r.s, r.t);
    return `<div class="win" style="margin-top:22px"><div class="bar"><span class="d"></span>${tr("Weiter mit:")}</div>
      <div class="body"><p class="say" style="margin:0 0 4px;font-weight:800">${esc(r.t.title)}</p>
        <p class="hint" style="margin:0 0 12px">${tr("Schritt {a} von {b}", { a: i + 1, b: r.t.steps.length })}</p>
        <a class="btn block" href="#/f/${r.s.id}/${r.t.id}/${i}">${tr("Weitermachen")} ${ICON.arrow}</a></div></div>`;
  }
  function viewSubject(sid) {
    const s = findSubject(sid);
    if (!s || SINGLE) { location.hash = "#/"; return h("<div></div>"); }
    if (s.materials) return viewMaterials(s);
    const v = h(`<main class="view">
      <div class="topstrip"><a class="icon-btn" href="#/" aria-label="Zurück">${ICON.back}</a>
        <span class="tag-box"><span class="sq"></span>${esc(s.course || s.name)}</span>
        ${isTeacher() ? `<button class="icon-btn" id="qrBtn" aria-label="QR-Code für diesen Kurs">${ICON.qr}</button>` : ""}</div>
      <h1 class="display" style="margin-top:24px;${fitDisplay(s.name.replace("bedarf", "-bedarf"))}">${esc(s.name).replace("bedarf", "&shy;bedarf")}.<small>${esc(s.description || "")}</small></h1>
      ${artImg(s, "big")}
      ${courseResume(s)}
      <div id="list"></div>
    </main>`);
    const qb = v.querySelector("#qrBtn"); if (qb) qb.onclick = () => openQR(s.name, appUrl(`#/f/${s.id}`), s.course || s.fach || "");
    v.querySelector("#list").append(topicList(s));
    return v;
  }

  function viewMaterials(s) {
    const v = h(`<main class="view">
      <div class="topstrip"><a class="icon-btn" href="#/" aria-label="Zurück">${ICON.back}</a>
        <span class="tag-box"><span class="sq"></span>${esc(s.fach)} · Materialien</span></div>
      <h1 class="display" style="margin-top:24px">${esc(s.fach)}.<small>${esc(fachName(s.fach) !== s.fach ? fachName(s.fach) + " · " : "")}${esc(s.description || "")}. Materialien öffnen sich in einem neuen Tab.</small></h1>
      <div id="list"></div>
    </main>`);
    const list = v.querySelector("#list");
    let group = null, box = null;
    s.topics.forEach((t) => {
      if (!box || t.group !== group) {
        group = t.group;
        list.append(h(`<p class="section-head">${esc(group || s.fach)}</p>`));
        box = h(`<div class="list mat-list"></div>`);
        list.append(box);
      }
      const row = h(`<div class="list-row mat-row">
        <a class="mat-open" href="${matUrl(t.href)}" target="_blank" rel="noopener"><span>${esc(t.title)}</span>${ICON.ext}</a>
        <button class="icon-btn small" aria-label="QR-Code für ${esc(t.title)}">${ICON.qr}</button></div>`);
      row.querySelector("button").onclick = () => openQR(t.title, matUrl(t.href), `${s.fach} · ${t.group || "Material"}`);
      box.append(row);
    });
    return v;
  }

  /* ── Thema (Lernpfad) ───────────────────────────────────── */
  function viewTopic(sid, tid) {
    const s = findSubject(sid), t = findTopic(s, tid);
    if (t && t.drill) return viewDrillIntro(s, t);
    if (t && t.href) {
      const v = h(`<main class="view no-tabbar">
        <div class="topstrip"><a class="icon-btn" href="${backOf(s, t)}" aria-label="Zurück">${ICON.back}</a>${crumbs(s, t)}</div>
        <h1 class="display" style="margin-top:26px;${titleFit(t.title, "clamp(40px,12vw,64px)")}">${esc(t.title)}</h1>
        <div class="qr-box" style="margin-top:22px"></div>
        <div class="dock"><div class="dock-inner"><a class="btn block" href="${matUrl(t.href)}" target="_blank" rel="noopener">Material öffnen ${ICON.ext}</a></div></div>
      </main>`);
      v.querySelector(".qr-box").innerHTML = qrSvg(matUrl(t.href));
      return v;
    }
    if (!t || t.soon || !t.steps.length) { location.hash = "#/"; return h("<div></div>"); }
    if (t.exam) return viewExamIntro(s, t);
    const p = progress.of(s.id, t.id);
    const next = nextStepIndex(s, t);
    const allDone = progress.ratio(s, t) >= 1;
    const started = Object.keys(p.done).length > 0;
    const back = backOf(s, t);
    const v = h(`<main class="view no-tabbar">
      <div class="topstrip"><a class="icon-btn" href="${back}" aria-label="Zurück">${ICON.back}</a>${crumbs(s, t)}${qrButton(s, t)}</div>
      <h1 class="display" style="margin-top:26px;${titleFit(t.title, "clamp(44px,13vw,72px)")}">${esc(t.title)}</h1>
      <p class="eyebrow" style="margin-top:14px">${tr("{n} Schritte", { n: t.steps.length })} · ${tr("ca. {m} min", { m: t.minutes || 10 })}${t.group ? " · " + esc(t.group) : ""}</p>
      ${t.video && !SINGLE && location.protocol !== "file:" ? videoCard(s, t, p) : ""}
      <div class="win" style="margin-top:24px">
        <div class="bar"><span class="d"></span>${tr("Lernpfad")}<span class="r">${progress.count(s, t)}/${t.steps.length}</span></div>
        <ol class="path-list" id="path"></ol>
      </div>
      ${started ? `<button class="u-link reset-topic" type="button">↺ ${tr("Thema zurücksetzen")}</button>` : ""}
      <div class="dock"><div class="dock-inner">
        <a class="btn block" href="#/f/${s.id}/${t.id}/${t.video && !SINGLE && location.protocol !== "file:" && !p.video && !started ? "video" : allDone ? 0 : next}">${tr(allDone ? "Nochmal durchgehen" : started ? "Weitermachen" : "Starten")} ${ICON.arrow}</a>
      </div></div>
    </main>`);
    const rt = v.querySelector(".reset-topic");
    if (rt) rt.onclick = () => {
      if (!rt.dataset.armed) { rt.dataset.armed = "1"; rt.textContent = tr("Wirklich alles in diesem Thema löschen? Nochmal tippen."); return; }
      progress.resetTopic(s, t);
      const a = store.get("self", {}); Object.keys(a).filter((k) => k.startsWith(`${s.id}/${t.id}/`)).forEach((k) => delete a[k]); store.set("self", a);
      render();
      toast("› " + tr("Thema zurückgesetzt"));
    };
    const path = v.querySelector("#path");
    t.steps.forEach((st, i) => {
      const d = p.done[i];
      const isNext = i === next && !allDone;
      const warn = d && typeof d === "object" && d.t > 0 && d.c < d.t;
      const stCls = d ? (warn ? "is-warn" : "is-done") : isNext ? "is-next" : "";
      const sc = scoreText(d);
      path.append(h(`<li class="path-step ${stCls}"><a class="path-row" href="#/f/${s.id}/${t.id}/${i}">
        <span class="path-node">${d ? (warn ? "!" : "✓") : String(i + 1).padStart(2, "0")}</span>
        <span class="path-main"><span class="path-title">${esc(st.title)}</span>
        <span class="path-meta">${stepIcon(st.type)}<span>${STEP_LABEL[st.type]} · ${stepMeta(st)}</span></span></span>
        ${sc ? `<span class="path-score ${warn ? "warn" : "ok"}">${sc}</span>` : ""}
        <span class="card-arrow" aria-hidden="true">${ICON.arrow}</span>
      </a></li>`));
    });
    return v;
  }

  /* Variante einer generierten Klausur: gleiche Nummer = gleiche Zahlen (z. B. für eine ganze Klasse) */
  function variantBox(p, locked) {
    const nr = p.seed || 0;
    return `<div class="win variant" style="margin-top:22px"><div class="bar"><span class="d"></span>Variante<span class="r">${nr ? "Nr. " + nr : "Original"}</span></div>
      <div class="body"><p class="hint" style="margin:0 0 10px">Aufbau und Punkte bleiben gleich, nur Zahlen und Namen wechseln. ${nr ? "" : "Das ist die Papier-Übungsklausur. "}Gleiche Nummer = gleiche Klausur.</p>
      ${locked ? `<p class="hint" style="margin:0">Du hast diese Variante schon begonnen. Eine andere Variante wählst du nach dem Ergebnis.</p>` : `<div class="variant-row" style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn ghost small" type="button" id="vNew" style="min-height:44px">Neue Variante</button>
        ${nr ? `<button class="btn ghost small" type="button" id="vOrig" style="min-height:44px">Original</button>` : ""}
        <input class="input" id="vNr" inputmode="numeric" maxlength="4" placeholder="Nr." aria-label="Variantennummer" style="width:84px;min-height:44px">
        <button class="btn ghost small" type="button" id="vGo" style="min-height:44px">Laden</button></div>`}</div></div>`;
  }
  function wireVariant(v, s, t) {
    const set = (seed) => { newVariant(s, t, seed); render(); };
    const q = (id) => v.querySelector(id);
    if (q("#vNew")) q("#vNew").onclick = () => set(1 + Math.floor(Math.random() * 9999));
    if (q("#vOrig")) q("#vOrig").onclick = () => set(0);
    if (q("#vGo")) q("#vGo").onclick = () => { const n = parseInt(q("#vNr").value, 10); if (n >= 0 && n <= 9999) set(n); else toast("› Bitte eine Nummer von 0 bis 9999 eintragen"); };
  }

  function viewExamIntro(s, t) {
    if (t.exam.guided) return viewGuidedIntro(s, t);
    const p = progress.of(s.id, t.id);
    const n = progress.count(s, t), done = n >= t.steps.length;
    const running = !!p.examStart && !done;
    const rest = examRemaining(s, t);
    const next = nextStepIndex(s, t);
    const back = backOf(s, t);
    const v = h(`<main class="view no-tabbar">
      <div class="topstrip"><a class="icon-btn" href="${back}" aria-label="Zurück">${ICON.back}</a><span class="tag-box ink"><span class="sq"></span>${esc(t.kicker || "Übungsklausur")}</span>${qrButton(s, t)}</div>
      <h1 class="display" style="margin-top:26px;${titleFit(t.title, "clamp(44px,13vw,72px)")}">${esc(t.title)}</h1>
      <div class="stat-row" style="margin-top:22px">
        <div class="stat"><div class="v">${t.exam.minutes}</div><div class="k">Minuten</div></div>
        <div class="stat"><div class="v">${examPoints(t)}</div><div class="k">Punkte</div></div>
        <div class="stat"><div class="v">${t.steps.length}</div><div class="k">Aufgaben</div></div>
      </div>
      ${t.exam.situation ? `<div class="win" style="margin-top:22px"><div class="bar"><span class="d"></span>Ausgangssituation<span class="r">für alle Aufgaben</span></div><div class="body merk" style="background:var(--paper)">${t.exam.situation}</div></div>` : ""}
      <div class="win" style="margin-top:22px">
        <div class="bar"><span class="d"></span>Klausurbedingungen<span class="r">bitte lesen</span></div>
        <div class="body merk" style="background:var(--paper)">
          <ul>
            <li>Der <strong>Timer</strong> startet mit der ersten Aufgabe und läuft weiter, auch wenn du die App schließt.</li>
            <li>Während der Klausur gibt es <strong>keine Rückmeldung und keine Hilfe</strong>.</li>
            <li>Antwortsätze baust du aus Bausteinen. Alles wird automatisch ausgewertet.</li>
            <li>Am Ende siehst du Punkte, Note, Lösungen und was du wiederholen solltest.</li>
            ${t.exam.tools ? `<li>Hilfsmittel: <strong>${esc(t.exam.tools)}</strong></li>` : ""}
          </ul>
        </div>
      </div>
      <div class="win" style="margin-top:22px">
        <div class="bar"><span class="d"></span>Aufgaben<span class="r">${examPoints(t)} P</span></div>
        <ol class="list" style="border:0;list-style:none">${t.steps.map((st, k) => `<li class="list-row" style="min-height:48px;gap:12px;justify-content:flex-start">
          <span style="flex:none;width:30px;height:30px;display:grid;place-items:center;border:2px solid var(--ink);font:700 13px/1 var(--mono);${p.done[k] ? "background:var(--ink);color:var(--paper)" : ""}">${p.done[k] ? "✓" : String(k + 1).padStart(2, "0")}</span>
          <span style="flex:1;font-weight:600;line-height:1.25">${esc(st.title)}</span><span class="v">${fmtP(st.points || 0)} P</span></li>`).join("")}</ol>
      </div>
      ${typeof t.gen === "function" ? variantBox(p, running || done) : ""}
      <div class="dock"><div class="dock-inner col"></div></div>
    </main>`);
    const dock = v.querySelector(".dock-inner");
    if (typeof t.gen === "function") wireVariant(v, s, t);
    if (done) {
      dock.append(h(`<a class="btn block" href="#/f/${s.id}/${t.id}/fertig">Ergebnis ansehen ${ICON.arrow}</a>`));
      const again = h(`<button class="btn ghost block">${typeof t.gen === "function" ? "Neue Variante schreiben" : "Neu schreiben"}</button>`);
      again.onclick = () => {
        if (!again.dataset.armed) { again.dataset.armed = "1"; again.textContent = "Ergebnis löschen und neu starten?"; return; }
        if (typeof t.gen === "function") { newVariant(s, t, 1 + Math.floor(Math.random() * 9999)); render(); return; }
        progress.resetTopic(s, t); location.hash = `#/f/${s.id}/${t.id}/0`;
      };
      dock.append(again);
    } else {
      if (t.exam.graded && !running) {
        v.querySelector(".dock").before(h(`<div class="win" style="margin-top:22px"><div class="bar"><span class="d"></span>Bevor es losgeht<span class="r">zählt für die Note</span></div>
          <div class="body"><p class="hint" style="margin:0 0 10px">Dein <b>Kürzel</b> kennt nur ihr beide (du und deine Lehrkraft). Schreibe keinen Namen. Die <b>Klassen-PIN</b> bekommst du von der Lehrkraft.</p>
            <input class="input" id="gAlias" maxlength="12" autocomplete="off" autocapitalize="characters" placeholder="Dein Kürzel, z. B. K7M2" aria-label="Kürzel" style="margin-bottom:10px">
            <input class="input" id="gPin" maxlength="12" autocomplete="off" inputmode="numeric" placeholder="Klassen-PIN" aria-label="Klassen-PIN"></div></div>`));
        const go = h(`<button class="btn block">Klausur starten ${ICON.arrow}</button>`);
        go.onclick = () => {
          const alias = v.querySelector("#gAlias").value.trim().toUpperCase(), pin = v.querySelector("#gPin").value.trim();
          if (alias.length < 2 || pin.length < 3) return toast("› Bitte Kürzel und Klassen-PIN eintragen");
          const q = progress.of(s.id, t.id); q.alias = alias; q.pin = pin; progress.save(s.id, t.id, q);
          location.hash = `#/f/${s.id}/${t.id}/${next}`;
        };
        dock.append(go);
      } else dock.append(h(`<a class="btn block" href="#/f/${s.id}/${t.id}/${next}">${running ? `Weiter schreiben · ${clock(rest)} übrig` : "Klausur starten"} ${ICON.arrow}</a>`));
    }
    return v;
  }

  /* Probeklausur mit Erklärungen (exam.guided): wie die Klausur bewertet, aber mit Erklärung vor jeder Aufgabe */
  function viewGuidedIntro(s, t) {
    const p = progress.of(s.id, t.id);
    const tasks = t.steps.map((st, k) => [st, k]).filter(([st]) => st.points);
    const n = progress.count(s, t), done = n >= t.steps.length, started = n > 0;
    const next = nextStepIndex(s, t);
    const back = backOf(s, t);
    const v = h(`<main class="view no-tabbar">
      <div class="topstrip"><a class="icon-btn" href="${back}" aria-label="Zurück">${ICON.back}</a><span class="tag-box ink"><span class="sq"></span>${esc(t.kicker || "Probeklausur")}</span>${qrButton(s, t)}</div>
      <h1 class="display" style="margin-top:26px;${titleFit(t.title, "clamp(44px,13vw,72px)")}">${esc(t.title)}</h1>
      <div class="stat-row" style="margin-top:22px">
        <div class="stat"><div class="v">${t.exam.minutes}</div><div class="k">${tr("Min. empfohlen")}</div></div>
        <div class="stat"><div class="v">${examPoints(t)}</div><div class="k">${tr("Punkte")}</div></div>
        <div class="stat"><div class="v">${tasks.length}</div><div class="k">${tr("Aufgaben")}</div></div>
      </div>
      <details class="win fold" style="margin-top:22px" ${started ? "" : "open"}>
        <summary class="bar"><span class="d"></span>${tr("So läuft es ab")}<span class="r">${tr("bitte lesen")}</span></summary>
        <div class="body merk" style="background:var(--paper)">
          <ul>
            <li>${tr("Vor jeder Aufgabe erklären dir 2–3 Folien, worum es geht und wie du vorgehst.")}</li>
            <li>${tr("Nach jeder Aufgabe siehst du sofort, was richtig war. Der ?-Knopf hilft mit Tipps, Merkkasten und der Erklärung.")}</li>
            <li>${tr("Es gibt keinen Timer. Plane etwa {m} Minuten ein.", { m: t.exam.minutes })}</li>
            <li>${tr("Am Ende bekommst du Punkte, Note und Erwartungshorizont – wie in der echten Klausur.")}</li>
            ${t.exam.tools ? `<li>${tr("Hilfsmittel")}: <strong>${esc(t.exam.tools)}</strong></li>` : ""}
          </ul>
        </div>
      </details>
      ${t.exam.situation ? `<div class="win" style="margin-top:22px"><div class="bar"><span class="d"></span>${tr("Ausgangssituation")}<span class="r">${tr("für alle Aufgaben")}</span></div><div class="body merk" style="background:var(--paper)">${t.exam.situation}</div></div>` : ""}
      <div class="win" style="margin-top:22px">
        <div class="bar"><span class="d"></span>${tr("Aufgaben")}<span class="r">${examPoints(t)} P</span></div>
        <ol class="list" style="border:0;list-style:none">${tasks.map(([st, k], q) => `<li class="list-row" style="min-height:48px;gap:12px;justify-content:flex-start">
          <span style="flex:none;width:30px;height:30px;display:grid;place-items:center;border:2px solid var(--ink);font:700 13px/1 var(--mono);${p.done[k] ? "background:var(--ink);color:var(--paper)" : ""}">${p.done[k] ? "✓" : String(q + 1).padStart(2, "0")}</span>
          <span style="flex:1;font-weight:600;line-height:1.25">${esc(st.title)}</span><span class="v">${fmtP(st.points)} P</span></li>`).join("")}</ol>
      </div>
      <div class="dock"><div class="dock-inner col"></div></div>
    </main>`);
    const dock = v.querySelector(".dock-inner");
    if (done) {
      dock.append(h(`<a class="btn block" href="#/f/${s.id}/${t.id}/fertig">${tr("Ergebnis ansehen")} ${ICON.arrow}</a>`));
      const again = h(`<button class="btn ghost block">${tr("Neu schreiben")}</button>`);
      again.onclick = () => {
        if (!again.dataset.armed) { again.dataset.armed = "1"; again.textContent = tr("Ergebnis löschen und neu starten?"); return; }
        progress.resetTopic(s, t); location.hash = `#/f/${s.id}/${t.id}/0`;
      };
      dock.append(again);
    } else {
      dock.append(h(`<a class="btn block" href="#/f/${s.id}/${t.id}/${next}">${tr(started ? "Weiter" : "Probeklausur starten")} ${ICON.arrow}</a>`));
    }
    return v;
  }

  /* ── Player ─────────────────────────────────────────────── */
  function viewPlayer(sid, tid, idx) {
    const s = findSubject(sid), t = findTopic(s, tid), i = +idx;
    if (t && t.drill) return viewDrill(s, t);
    const step = t && t.steps[i];
    if (!step) { location.hash = t ? `#/f/${sid}/${tid}` : "#/"; return h("<div></div>"); }
    progress.touch(s.id, t.id, i);
    const guided = !!(t.exam && t.exam.guided);   // Probeklausur mit Erklärungen: Punkte + Note, aber Rückmeldung und Hilfe erlaubt, kein Timer
    const exam = !!t.exam && !guided;
    const taskNo = guided ? t.steps.slice(0, i + 1).filter((x) => x.points).length : 0;
    const eyebrowText = () => (exam ? `Aufgabe ${i + 1}/${t.steps.length} · ${fmtP(step.points || 0)} Punkte`
      : guided ? `${tr("Aufgabe")} ${taskNo}/${t.steps.filter((x) => x.points).length} · ${fmtP(step.points || 0)} ${tr("Punkte")}`
      : `${STEP_LABEL[step.type]} · ${i + 1}/${t.steps.length} · ${esc(t.title)}`);
    if (exam && !progress.of(s.id, t.id).examStart) { const p = progress.of(s.id, t.id); p.examStart = Date.now(); progress.save(s.id, t.id, p); }

    const pDone = exam ? null : progress.of(s.id, t.id).done;
    const v = h(`<main class="player">
      <div class="player-top">
        <a class="icon-btn exit-btn" href="#/f/${s.id}/${t.id}" aria-label="${tr("Schließen")}">${ICON.close}</a>
        ${i > 0 && !exam ? `<a class="icon-btn prev-btn" href="#/f/${s.id}/${t.id}/${i - 1}" aria-label="${tr("Vorherige Aufgabe")}">${ICON.back}</a>` : ""}
        <div class="progress">${t.steps.map((_, k) => {
          if (exam) return `<i${k === i ? ` class="seg-cur"` : ""} style="--f:${k < i ? 1 : 0}"></i>`;
          const d = pDone[k];
          const cls = k === i ? "seg-cur" : d ? (typeof d === "object" && d.t > 0 && d.c < d.t ? "seg-warn" : "seg-ok") : "";
          return `<i${cls ? ` class="${cls}"` : ""} style="--f:${d && k !== i ? 1 : 0}"></i>`;
        }).join("")}</div>
        <span class="progress-cnt">${i + 1}/${t.steps.length}</span>
        ${exam ? `<span class="timer" id="timer" aria-label="Restzeit">--:--</span>` : `<button class="icon-btn reset-btn" id="resetBtn" aria-label="${tr("Aufgabe zurücksetzen")}" title="${tr("Aufgabe zurücksetzen")}">${ICON.reset}</button><button class="icon-btn help-btn" id="helpBtn" aria-label="${tr("Ich brauche Hilfe")}">${ICON.help}</button>`}
      </div>
      <header class="player-head">
        <p class="eyebrow" id="stepEyebrow">${eyebrowText()}</p>
        <h1 class="h1">${esc(step.title)}</h1>
      </header>
      ${exam && t.exam.situation ? `<details class="win fold exam-situation"><summary class="bar"><span class="d"></span>Ausgangssituation<span class="r">antippen</span></summary><div class="body merk" style="background:var(--paper)">${t.exam.situation}</div></details>` : ""}
      <section class="player-body"></section>
      <div class="dock"><div class="dock-inner"><button class="btn block" id="act"></button></div></div>
    </main>`);

    const body = v.querySelector(".player-body");
    const btn = v.querySelector("#act");
    const bar = v.querySelectorAll(".progress i")[i];

    const ctx = {
      body,
      root: v,
      dock: v.querySelector(".dock-inner"),
      setProgress(f) { bar.style.setProperty("--f", Math.max(0, Math.min(1, f))); },
      action(label, fn, { enabled = true, variant = "" } = {}) {
        btn.innerHTML = label;
        btn.disabled = !enabled;
        btn.className = "btn block " + variant;
        btn.onclick = fn;
      },
      finish(score) {
        progress.complete(s.id, t.id, i, score);
        if (!exam) fehler.record(s, t, i, step, score);
        if (exam && progress.count(s, t) >= t.steps.length) { const p = progress.of(s.id, t.id); if (!p.examEnd) { p.examEnd = Date.now(); progress.save(s.id, t.id, p); } }
        buzz(15);
        if (exam) toast("✓ " + tr("Gespeichert"));
        location.hash = i + 1 < t.steps.length ? `#/f/${s.id}/${t.id}/${i + 1}` : `#/f/${s.id}/${t.id}/fertig`;
      },
      key: `${s.id}/${t.id}/${i}`,
      hintsFor: null,      // Player können aufgabenspezifische Tipps liefern
      hintKey: () => "0",  // z. B. Frage-Index im Quiz
      revealed: {},
      exam
    };
    ctx.relabel = () => {
      v.querySelector("#stepEyebrow").textContent = (guiding ? tr("Erklärung") + " · " : "") + eyebrowText().replace(/&amp;/g, "&");
      v.querySelector("#resetBtn")?.setAttribute("aria-label", tr("Aufgabe zurücksetzen"));
      v.querySelector("#helpBtn")?.setAttribute("aria-label", tr("Ich brauche Hilfe"));
    };
    ctx.openHelp = (tab) => (exam ? toast("› In der Klausur gibt es keine Hilfe") : openHelp(s, t, step, ctx, tab));
    if (exam) {
      const timer = v.querySelector("#timer");
      const tick = () => {
        const r = examRemaining(s, t);
        timer.textContent = clock(r);
        timer.classList.toggle("low", r < 300 && r >= 0);
        timer.classList.toggle("over", r < 0);
      };
      tick();
      const iv = setInterval(tick, 1000);
      const prev = cleanup;
      cleanup = () => { clearInterval(iv); prev && prev(); };
    } else {
      v.querySelector("#helpBtn").onclick = () => ctx.openHelp();
      // ↺ Aufgabe zurücksetzen: Eingaben, Bewertung und Tipps dieser einen Aufgabe löschen und neu starten
      v.querySelector("#resetBtn").onclick = () => {
        progress.uncomplete(s.id, t.id, i);
        if (step.type === "selfcheck") { const a = store.get("self", {}); delete a[ctx.key]; store.set("self", a); }
        buzz(10);
        render();
        toast("› Aufgabe zurückgesetzt");
      };
    }

    const runTask = () => (PLAYERS[step.type] || PLAYERS.link)(step, ctx);
    let guiding = false;
    if (step.guide && !exam) {
      /* Erklärung vor der Aufgabe: wischbare Folien, danach startet die Aufgabe im selben Fenster */
      guiding = true;
      const eb = v.querySelector("#stepEyebrow");
      eb.textContent = tr("Erklärung") + " · " + eb.textContent;
      const gctx = Object.create(ctx);
      gctx.finish = () => {
        guiding = false;
        buzz(10);
        eb.textContent = eyebrowText().replace(/&amp;/g, "&");
        ctx.body.replaceChildren();
        [...ctx.dock.children].forEach((c) => { if (c !== btn) c.remove(); });
        ctx.setProgress(0);
        window.scrollTo(0, 0);
        runTask();
      };
      PLAYERS.slides({ type: "slides", slides: step.guide, lastLabel: true }, gctx);
    } else runTask();
    return v;
  }

  /* ── Erklärvideo: Live-Wiedergabe mit dem Video-Baukasten (app/videos/) ──────────
     Die Animation läuft direkt in der App (scharf, Dark Mode, wenige KB); die Musik ist eine
     kleine m4a-Datei. Ein Thema kann `video: "<id>"` haben: Einstieg vor dem Lernpfad, ohne die
     Schritt-Nummern (und damit den gespeicherten Fortschritt) zu verschieben. */
  const vidAsset = (name) => new URL((/\/dist\/[^/]*$/.test(location.pathname) ? "../videos/" : "videos/") + name, document.baseURI).href;   // Einzeldatei liegt in app/dist/
  const vidFiles = {};
  function vidLoadFile(kind, url) {
    return vidFiles[url] || (vidFiles[url] = new Promise((res, rej) => {
      if (kind === "css") { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = url; l.onload = res; l.onerror = rej; document.head.append(l); }
      else { const sc = document.createElement("script"); sc.src = url; sc.onload = res; sc.onerror = rej; document.head.append(sc); }
    }).catch((e) => { delete vidFiles[url]; throw e; }));
  }
  function loadVideo(id) {
    if (window.LV && LV.defs && LV.defs[id]) return Promise.resolve(LV.defs[id]);
    return Promise.all([vidLoadFile("css", vidAsset("lib/lv.css")), vidLoadFile("js", vidAsset("lib/lv.js"))])
      .then(() => vidLoadFile("js", vidAsset("src/" + id + ".js")))
      .then(() => { const d = window.LV && LV.defs && LV.defs[id]; if (!d) throw new Error("Video " + id); return d; });
  }

  /* Karte in der Themenübersicht: Vorschaubild (passend zu Hell/Dunkel) + Start */
  function videoCard(s, t, p) {
    const dark = document.documentElement.dataset.theme === "dark";
    return `<a class="win vidcard" href="#/f/${s.id}/${t.id}/video" style="margin-top:24px">
      <div class="bar"><span class="d"></span>${tr("Erklärvideo")}<span class="r">${p.video ? "✓ " + tr("angesehen") : tr("ca. {m} min", { m: t.videoMinutes || 1 })}</span></div>
      <div class="body">
        <span class="vc-poster"><img src="${vidAsset(t.video + (dark ? "-dark" : "") + ".jpg")}" alt="" loading="lazy" width="90" height="160"><span class="vc-play">${ICON.play}</span></span>
        <span class="vc-txt"><b>${esc(t.videoTitle || t.title)}</b><small>${tr("Kurz erklärt – danach geht's an die Aufgaben.")}</small><span class="vc-cta">${tr(p.video ? "Nochmal ansehen" : "Video ansehen")} ${ICON.arrow}</span></span>
      </div></a>`;
  }

  /* Einstieg „Erklärvideo“ eines Themas: eigene Ansicht, zählt nicht als Schritt */
  function viewTopicVideo(sid, tid) {
    const s = findSubject(sid), t = findTopic(s, tid);
    if (!t || !t.video || SINGLE) { location.hash = t ? `#/f/${sid}/${tid}` : "#/"; return h("<div></div>"); }
    const v = h(`<main class="player">
      <div class="player-top">
        <a class="icon-btn exit-btn" href="#/f/${s.id}/${t.id}" aria-label="${tr("Schließen")}">${ICON.close}</a>
        <div class="progress"><i style="--f:0"></i></div>
        <span class="icon-btn" style="visibility:hidden" aria-hidden="true"></span>
      </div>
      <header class="player-head" style="padding-bottom:0">
        <p class="eyebrow">${tr("Erklärvideo")} · ${esc(t.videoTitle || t.title)}</p>
      </header>
      <section class="player-body" style="padding-top:12px"></section>
      <div class="dock"><div class="dock-inner"><button class="btn block" id="act"></button></div></div>
    </main>`);
    const btn = v.querySelector("#act"), bar = v.querySelector(".progress i");
    const markSeen = () => { const p = progress.of(s.id, t.id); if (!p.video) { p.video = true; progress.save(s.id, t.id, p); } };
    const ctx = {
      body: v.querySelector(".player-body"),
      setProgress(f) { bar.style.setProperty("--f", Math.max(0, Math.min(1, f))); },
      action(label, fn, { enabled = true, variant = "" } = {}) { btn.innerHTML = label; btn.disabled = !enabled; btn.className = "btn block " + variant; btn.onclick = fn; },
      seen: markSeen,
      finish() { markSeen(); buzz(15); location.hash = `#/f/${s.id}/${t.id}/${nextStepIndex(s, t)}`; }
    };
    videoPlayer(t.video, ctx, { intro: true });
    return v;
  }

  function videoPlayer(id, ctx, o) {
    const box = h(`<div class="vid">
      <div class="vid-stage"><div class="win vid-loading"><div class="bar"><span class="d"></span>${tr("Erklärvideo")}</div><div class="body"><p>${tr("Video wird geladen …")}</p></div></div></div>
      <div class="vid-ctl" hidden>
        <button class="icon-btn small lab" type="button" data-a="prev" aria-label="${tr("Szene zurück")}"><b>‹</b><span>${tr("Szene")}</span></button>
        <button class="icon-btn small" type="button" data-a="pp" aria-label="${tr("Abspielen")}">${ICON.play}</button>
        <button class="icon-btn small lab" type="button" data-a="next" aria-label="${tr("Szene vor")}"><span>${tr("Szene")}</span><b>›</b></button>
        <button class="icon-btn small lab rate" type="button" data-a="rate" aria-label="${tr("Tempo")}"><span>1×</span></button>
        <button class="icon-btn small" type="button" data-a="mute" aria-label="${tr("Ton")}">${ICON.sound}</button>
        <button class="icon-btn small" type="button" data-a="text" aria-label="${tr("Text lesen")}" aria-pressed="false">${ICON.text}</button>
        <button class="icon-btn small" type="button" data-a="full" aria-label="${tr("Vollbild")}" aria-pressed="false">${ICON.expand}</button>
      </div>
      <button class="icon-btn small vid-exit" type="button" data-a="exit" aria-label="${tr("Vollbild beenden")}" hidden>${ICON.close}</button>
      <div class="vid-text" hidden><button class="btn ghost block vid-back" type="button" data-a="back">${ICON.play} ${tr("Video ansehen")}</button>
        <div class="vid-tl" role="group" aria-label="${tr("Transkript")}"><span class="vid-tl-h">${tr("Transkript")}</span>
          <button type="button" data-tl="de" lang="de">Deutsch</button><button type="button" data-tl="en" lang="en">+ English</button><button type="button" data-tl="ar" lang="ar">+ عربي</button></div>
        <p class="vid-tl-note" hidden></p><div class="vid-cards"></div></div>
    </div>`);
    ctx.body.append(box);
    ctx.setProgress(0);
    const cont = () => ctx.finish(true);
    const skipLabel = `${tr("Überspringen")} ${ICON.arrow}`, nextLabel = `${tr("Weiter")} ${ICON.arrow}`;
    ctx.action(skipLabel, cont, { variant: "ghost" });

    const fail = (single) => {
      box.replaceChildren(h(`<div class="win"><div class="bar"><span class="d"></span>${tr("Erklärvideo")}</div><div class="body"><p>${tr(single ? "Das Video gibt es in der Web-App." : "Video konnte nicht geladen werden. Prüfe deine Verbindung.")}</p>
        ${single ? `<a class="btn ghost block" href="https://lernen.yannikbrand.eu/app/" target="_blank" rel="noopener">${tr("In der Web-App öffnen")} ${ICON.ext}</a>` : ""}</div></div>`));
      ctx.action(nextLabel, cont);
    };
    if (SINGLE || location.protocol === "file:") return fail(true);   // Datei ohne Webserver: Videos gibt es nur in der Web-App

    /* Warten, bis die Ansicht wirklich in der Seite hängt (die Skripte laden oft schneller als der Seitenwechsel) */
    const whenConnected = (def) => new Promise((res) => { let n = 0; const chk = () => (box.isConnected || ++n > 150 ? res(def) : requestAnimationFrame(chk)); chk(); });
    loadVideo(id).then(whenConnected, (e) => whenConnected().then(() => { throw e; })).then((def) => {
      if (!box.isConnected) return;
      const host = box.querySelector(".vid-stage"), ctl = box.querySelector(".vid-ctl"), txt = box.querySelector(".vid-text");
      host.replaceChildren();
      const saveData = !!(navigator.connection && navigator.connection.saveData);
      const inst = LV.create(def, host, { audio: vidAsset(id + ".m4a"), preload: saveData ? "none" : "auto", maxH: () => {
        if (box.classList.contains("vid-full")) { const cs = getComputedStyle(host); return Math.max(200, host.clientHeight - (parseFloat(cs.paddingTop) || 0) - (parseFloat(cs.paddingBottom) || 0)); }
        return Math.max(300, innerHeight - host.getBoundingClientRect().top - 118);   // darunter bleibt nur die untere Leiste (Weiter/Überspringen)
      } });
      const info = inst.info();
      if (window.__LV_TEST) window.__vid = inst;   // nur für automatische Tests
      let seen = false, started = false, noMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const muted = !!store.get("vidmute", false);
      inst.setMuted(muted);
      inst.seek(Math.min(2.6, inst.total - 0.1));
      ctl.hidden = false;
      inst.el.append(ctl); ctl.classList.add("over");                       // Steuerung liegt als Leiste im Bild (mehr Platz fürs Video)
      ctl.addEventListener("click", (e) => e.stopPropagation());
      let idleT = 0;
      const showCtl = () => { ctl.classList.remove("idle"); clearTimeout(idleT); if (inst.playing) idleT = setTimeout(() => ctl.classList.add("idle"), 2600); };
      inst.el.addEventListener("pointermove", showCtl);

      const btnMap = {};   // Knöpfe einmal einsammeln: die Bühne zieht im Vollbild aus dem Rahmen um
      box.querySelectorAll("[data-a]").forEach((el) => { btnMap[el.dataset.a] = el; });
      const q = (a) => btnMap[a];
      const setPP = () => {
        const b = q("pp");
        b.innerHTML = inst.ended ? ICON.reset : inst.playing ? ICON.pause : ICON.play;
        b.setAttribute("aria-label", tr(inst.ended ? "Nochmal ansehen" : inst.playing ? "Pause" : "Abspielen"));
      };
      const setMute = () => { q("mute").innerHTML = inst.muted ? ICON.mute : ICON.sound; q("mute").setAttribute("aria-pressed", String(inst.muted)); };
      setMute();

      /* Tempo: 0,75× / 1× / 1,25× – gilt für Animation und Musik, bleibt gespeichert */
      const RATES = [0.75, 1, 1.25], rateTxt = (r) => String(r).replace(".", ",") + "×";
      const setRate = (r) => { inst.setRate(r); store.set("vidrate", r); q("rate").firstChild.textContent = rateTxt(r); q("rate").setAttribute("aria-label", tr("Tempo") + ": " + rateTxt(r)); q("rate").classList.toggle("on", r !== 1); };
      const savedRate = +store.get("vidrate", 1);
      setRate(RATES.includes(savedRate) ? savedRate : 1);
      q("rate").onclick = () => setRate(RATES[(RATES.indexOf(inst.rate) + 1) % RATES.length]);

      /* Szenen-Leiste wie bei Instagram-Stories: ein Balken pro Szene, antippen springt dorthin */
      const sceneIdxAt = (t) => { let k = 0; info.scenes.forEach((x, j) => { if (t >= x.start - 1e-6) k = j; }); return k; };
      const story = h(`<div class="vid-story" role="group" aria-label="${tr("Szenen")}">${info.scenes.map((x, k) => `<button type="button" data-k="${k}" aria-label="${tr("Zu Szene {n}", { n: k + 1 })}${x.kicker ? ": " + esc(x.kicker) : ""}"><i><b></b></i></button>`).join("")}</div>`);
      inst.el.append(story);
      story.addEventListener("click", (e) => e.stopPropagation());
      const segs = [...story.querySelectorAll("button")];
      const paintStory = (t) => {
        const k = sceneIdxAt(t);
        segs.forEach((b, j) => {
          const x = info.scenes[j], f = j < k ? 1 : j === k ? Math.min(1, (t - x.start) / x.dur) : 0;
          b.firstChild.firstChild.style.transform = `scaleX(${f})`; b.classList.toggle("cur", j === k);
          if (j === k) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
        });
      };
      paintStory(inst.time);
      const markSeen = () => { if (seen) return; seen = true; ctx.seen && ctx.seen(); ctx.action(nextLabel, cont); };

      const ov = h(`<button class="vid-start" type="button" aria-label="${tr("Video starten")}">
        <span class="vid-play">${ICON.play}</span>
        <span class="vid-meta">${tr("Erklärvideo")} · ${Math.round(inst.total)} s</span>
        <span class="vid-sound">${tr("mit Ton")}</span></button>`);
      inst.el.append(ov);
      segs.forEach((b) => { b.onclick = () => { if (ov.isConnected) start(); inst.goto(+b.dataset.k); setPP(); showCtl(); }; });
      const start = () => {
        if (started) return;
        ov.remove(); started = true; inst.seek(0); inst.play(); buzz(10);
        if (!store.get("vidhint", false)) { store.set("vidhint", true); setTimeout(() => toast("› " + tr("Links/rechts tippen: Szene wechseln.")), 900); }   // einmaliger Hinweis
      };
      ov.onclick = (e) => { e.stopPropagation(); start(); };

      inst.on("state", (st) => {
        setPP(); showCtl();
        if (st === "end") markSeen();
      }).on("time", (t, total) => { ctx.setProgress(t / total); paintStory(t); if (t / total >= 0.9) markSeen(); })
        .on("audio-error", () => { toast("› " + tr("Kein Ton – das Video läuft ohne Musik.")); });

      /* Tippen ins Bild: links = Szene zurück, rechts = Szene vor, Mitte = Pause/Weiter */
      inst.el.addEventListener("click", (e) => {
        if (ov.isConnected) return;
        const r = inst.el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
        if (x < 0.28) inst.prevScene(); else if (x > 0.72) inst.nextScene(); else inst.toggle();
        setPP(); showCtl();
      });
      q("prev").onclick = () => { if (ov.isConnected) start(); else inst.prevScene(); setPP(); showCtl(); };
      q("next").onclick = () => { if (ov.isConnected) start(); inst.nextScene(); setPP(); showCtl(); };
      q("pp").onclick = () => { if (ov.isConnected) start(); else inst.toggle(); setPP(); };
      q("mute").onclick = () => { inst.setMuted(!inst.muted); store.set("vidmute", inst.muted); setMute(); };

      /* Vollbild: füllt den ganzen Bildschirm (zusätzlich echtes Vollbild, wo der Browser es kann; iPhone: nur die Seite) */
      const exitBtn = q("exit"), home = document.createComment("vid");
      host.before(home);
      const setFull = (on) => {
        /* Die Bühne zieht in die Seite um: In der Lernansicht läuft eine Animation (transform), darin würde „fixed“ nicht den Bildschirm meinen */
        if (on) { document.body.append(host, exitBtn); }
        else if (home.parentNode) { home.after(host); box.append(exitBtn); }
        host.classList.toggle("vid-fs", on);
        box.classList.toggle("vid-full", on); document.body.classList.toggle("vid-lock", on);
        q("full").innerHTML = on ? ICON.shrink : ICON.expand; q("full").setAttribute("aria-pressed", String(on));
        q("full").setAttribute("aria-label", tr(on ? "Vollbild beenden" : "Vollbild")); exitBtn.hidden = !on;
        const de = document.documentElement;
        if (on && de.requestFullscreen && !document.fullscreenElement) de.requestFullscreen({ navigationUI: "hide" }).catch(() => {});
        else if (!on && document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
        requestAnimationFrame(() => { inst.relayout(); requestAnimationFrame(() => inst.relayout()); });
      };
      q("full").onclick = () => setFull(!box.classList.contains("vid-full"));
      exitBtn.onclick = () => setFull(false);
      const onFs = () => { if (!document.fullscreenElement && box.classList.contains("vid-full")) setFull(false); };
      document.addEventListener("fullscreenchange", onFs);

      /* Text statt Video (auch automatisch bei „weniger Bewegung“) */
      const cardScenes = info.scenes.map((x, k) => ({ x, k })).filter((o) => o.x.text.length);
      /* Transkript: deutsche Zeilen (wie im Video), darunter wahlweise Englisch oder Arabisch. Der Ton bleibt Deutsch. */
      const cardsEl = txt.querySelector(".vid-cards"), tlNote = txt.querySelector(".vid-tl-note"), tlBtns = [...txt.querySelectorAll("[data-tl]")];
      const txLoad = (l) => l === "de" ? Promise.resolve() : vidLoadFile("js", vidAsset("i18n/" + id + ".js")).then(() => (window.LV && LV.tx && LV.tx[id] && LV.tx[id][l]) || null, () => null);
      let txLang = store.get("vidtx", LANG === "en" || LANG === "ar" ? LANG : "de");
      const buildCards = (dict) => {
        const T = (l) => (dict && dict[l]) || "";
        cardsEl.innerHTML = cardScenes.map(({ x, k }) => {
          const kick = x.kicker || info.title, lines = x.text.slice(x.kicker ? 1 : 0), ar = txLang === "ar";
          const sub = (l) => { const t = T(l); return t ? `<p class="tr" lang="${txLang}"${ar ? ' dir="rtl"' : ""}>${esc(t)}</p>` : ""; };
          return `<div class="win vid-card" data-k="${k}"><div class="bar"><span class="d"></span>${esc(kick)}</div><div class="body">${lines.map((l) => `<div class="ln"><p>${esc(l)}</p>${dict ? sub(l) : ""}</div>`).join("")}</div></div>`;
        }).join("");
        curK = -1; hilite(inst.time);
      };
      const showTx = (l) => {
        txLang = l; store.set("vidtx", l);
        tlBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.tl === l)));
        tlNote.hidden = true;
        if (l === "de") return buildCards(null);
        buildCards(null);
        txLoad(l).then((tl) => {
          if (txLang !== l) return;
          if (!tl) { tlNote.textContent = tr("Für dieses Video gibt es noch keine Übersetzung."); tlNote.hidden = false; return; }
          const tt = {}; cardScenes.forEach(({ x }) => x.text.forEach((line) => { tt[line] = tl[line.replace(/\s+/g, " ")] || tl[line] || ""; }));
          buildCards(tt);
          if (l === "ar") tlNote.textContent = tr("Arabisch: noch nicht von einer Fachperson gegengelesen."), tlNote.hidden = false;
        });
      };
      tlBtns.forEach((b) => { b.onclick = () => showTx(b.dataset.tl); });
      /* Breit (Desktop): Text steht dauerhaft neben dem Video, die laufende Szene ist hervorgehoben */
      const wideMq = matchMedia("(min-width: 900px)");
      const wide = wideMq.matches;
      box.classList.toggle("vid-wide", wide);
      const sceneIdx = (t) => { let k = 0; info.scenes.forEach((x, j) => { if (t >= x.start - 1e-6) k = j; }); return k; };
      let curK = -1;
      const hilite = (t) => { const k = sceneIdx(t); if (k === curK) return; curK = k; txt.querySelectorAll(".vid-card").forEach((c) => c.classList.toggle("on", +c.dataset.k === k)); };
      if (wide) { inst.on("time", hilite); hilite(inst.time); }
      showTx(["de", "en", "ar"].includes(txLang) ? txLang : "de");
      const setText = (on) => {
        if (wide) return;
        txt.hidden = !on; host.hidden = on; q("text").setAttribute("aria-pressed", String(on));
        if (on && box.classList.contains("vid-full")) setFull(false);
        if (on) { inst.pause(); setPP(); ctx.action(nextLabel, cont); }
        else { inst.relayout(); if (!seen) ctx.action(skipLabel, cont, { variant: "ghost" }); }
      };
      q("text").onclick = () => setText(txt.hidden);
      q("back").onclick = () => setText(false);
      if (wide) { txt.hidden = false; q("text").hidden = true; q("back").hidden = true; }
      else if (noMotion) setText(true);

      const onKey = (e) => {
        if (e.key === "Escape" && box.classList.contains("vid-full")) { setFull(false); return; }
        if (/^(input|textarea|select|button|a)$/i.test((e.target.tagName || "")) || (!txt.hidden && !wide)) return;
        if (e.key === "f" || e.key === "F") setFull(!box.classList.contains("vid-full"));
        else if (e.key === " ") { e.preventDefault(); if (ov.isConnected) start(); else inst.toggle(); setPP(); }
        else if (e.key === "ArrowLeft") inst.prevScene(); else if (e.key === "ArrowRight") inst.nextScene();
      };
      const onVis = () => { if (document.hidden) { inst.pause(); setPP(); } };
      document.addEventListener("keydown", onKey); document.addEventListener("visibilitychange", onVis);
      const prev = cleanup;
      cleanup = () => {
        clearTimeout(idleT); document.body.classList.remove("vid-lock");
        if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
        host.remove(); exitBtn.remove(); home.remove();
        inst.destroy(); document.removeEventListener("keydown", onKey); document.removeEventListener("visibilitychange", onVis); document.removeEventListener("fullscreenchange", onFs); prev && prev();
      };
      if (!saveData) inst.preloadAudio();
    }).catch((e) => { if (box.isConnected) fail(false); if (window.__LV_TEST) console.warn("video-fehler", e && e.message); });
  }

  const PLAYERS = {

    /* Erklärvideo als Schritt (Live-Wiedergabe): { type:"video", title, video:"<id>", minutes } */
    video(step, ctx) { videoPlayer(step.video, ctx, {}); },

    /* Präsentation: horizontal wischen */
    slides(step, ctx) {
      const n = step.slides.length;
      const wrap = h(`<div class="slides"><div class="slide-track"></div>
        <div class="slide-nav">
          <button class="icon-btn small" type="button" data-sn="prev" aria-label="${tr("Vorherige Folie")}">‹</button>
          <div class="dots"></div>
          <button class="icon-btn small" type="button" data-sn="next" aria-label="${tr("Nächste Folie")}">›</button>
        </div>
        <p class="swipe-hint">${tr("← zur Seite wischen →")}</p></div>`);
      const track = wrap.querySelector(".slide-track");
      const dots = wrap.querySelector(".dots");
      const snPrev = wrap.querySelector('[data-sn="prev"]'), snNext = wrap.querySelector('[data-sn="next"]');
      step.slides.forEach((sl, k) => {
        track.append(h(`<article class="slide ${sl.style || ""}" aria-label="Folie ${k + 1} von ${n}">
          <div class="bar"><span class="d"></span><span>${tr("Folie")}</span> ${String(k + 1).padStart(2, "0")}<span class="r">${k + 1} / ${n}</span></div>
          <div class="slide-in">
            <p class="s-kicker">${sl.kicker || ""}</p>
            ${sl.big ? `<p class="s-big">${sl.big}</p>` : ""}
            <h2 class="s-title">${sl.title || ""}</h2>
            <div class="s-body">${sl.body || ""}</div>
          </div>
        </article>`));
        dots.append(document.createElement("i"));
      });
      ctx.body.append(wrap);

      let cur = -1, goal = -1, seen = false;
      const stepW = () => track.firstElementChild.offsetWidth + 12;
      const update = () => {
        if (!track.isConnected) { if (seen) return; return requestAnimationFrame(update); }
        if (!track.clientWidth) return requestAnimationFrame(update);
        seen = true;
        const k = Math.min(n - 1, Math.round(track.scrollLeft / stepW()));
        if (k === goal) goal = -1;
        if (k === cur) return;
        cur = k;
        [...dots.children].forEach((d, j) => d.classList.toggle("on", j === k));
        ctx.setProgress((k + 1) / n);
        snPrev.disabled = k <= 0; snNext.disabled = k >= n - 1;
        if (k >= n - 1) ctx.action(`${step.lastLabel ? tr("Zur Aufgabe") : tr("Weiter")} ${ICON.arrow}`, () => ctx.finish(true));
        else ctx.action(`${tr("Nächste Folie")} ${ICON.arrow}`, () => {
          goal = Math.min(n - 1, (goal >= 0 ? goal : cur) + 1);
          track.scrollTo({ left: goal * stepW(), behavior: "smooth" });
        }, { variant: "ghost" });
      };
      track.addEventListener("scroll", () => { if (track.clientWidth) update(); }, { passive: true });
      /* Sichtbare Navigation: ‹ › und Pfeiltasten (Wischen bleibt) */
      const go = (d) => {
        const to = Math.max(0, Math.min(n - 1, (goal >= 0 ? goal : Math.max(cur, 0)) + d));
        if (to === (goal >= 0 ? goal : cur)) return;
        goal = to;
        track.scrollTo({ left: goal * stepW(), behavior: reduced() ? "auto" : "smooth" });
      };
      snPrev.onclick = () => go(-1);
      snNext.onclick = () => go(1);
      const onSlideKey = (e) => {
        if (!wrap.isConnected) return document.removeEventListener("keydown", onSlideKey);
        if (e.altKey || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName || "")) return;
        if (e.key === "ArrowRight") { e.preventDefault(); go(1); } else if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
      };
      document.addEventListener("keydown", onSlideKey);
      requestAnimationFrame(update);
    },

    /* Multiple Choice – Antworten werden bei jeder Anzeige gemischt (q.fixed: true = feste Reihenfolge).
       „Keine davon“, „Alle genannten“ … bleiben automatisch ganz unten. */
    quiz(step, ctx) {
      const PIN_LAST = /^(keine davon|keine der (genannten|obigen)|nichts davon|alle (genannten|obigen|drei|davon)|beides? (ist )?(richtig|falsch)|alle antworten)/i;
      const orderOf = (q) => {
        const idx = q.options.map((_, i) => i);
        if (q.fixed) return idx;
        const pinned = idx.filter((i) => PIN_LAST.test(String(q.options[i]).trim()));
        return shuffle(idx.filter((i) => !pinned.includes(i))).concat(pinned);
      };
      const qs = step.questions;
      let k = 0, correct = 0;
      const wrong = [];
      const show = () => {
        const q = qs[k];
        let sel = -1;
        const order = orderOf(q);          /* order[Position] = Nummer in q.options */
        const pos = (i) => order.indexOf(i);
        ctx.hintsFor = () => [].concat(q.hint || [], q.hints || []);
        ctx.hintKey = () => String(k);
        ctx.setProgress(k / qs.length);
        const node = h(`<div style="animation:enter .3s var(--ease) both">
          <p class="q-count">${tr("Frage {a} von {b}", { a: k + 1, b: qs.length })}</p>
          <p class="q-text">${escB(q.q)}</p>
          <div class="options"></div>
        </div>`);
        const opts = node.querySelector(".options");
        order.forEach((oi, j) => {
          const o = q.options[oi];
          const b = h(`<button class="option"><span class="key">${"ABCDEF"[j]}</span><span>${esc(o)}</span></button>`);
          b.onclick = () => {
            sel = oi;
            opts.querySelectorAll(".option").forEach((x, m) => x.classList.toggle("sel", m === j));
            buzz(8);
            ctx.action(tr(ctx.exam ? "Antwort speichern" : "Prüfen"), check);
          };
          opts.append(b);
        });
        ctx.body.replaceChildren(node);
        ctx.action(tr(ctx.exam ? "Antwort speichern" : "Prüfen"), check, { enabled: false });

        function check() {
          const ok = sel === q.answer;
          if (ok) correct++;
          else wrong.push(k + 1);
          if (ctx.exam) {
            buzz(8);
            if (k === qs.length - 1) return ctx.finish({ c: correct, t: qs.length, wrong });
            k++; return show();
          }
          opts.classList.add("locked");
          const buttons = opts.querySelectorAll(".option");
          buttons.forEach((b) => b.classList.remove("sel"));
          buttons[pos(q.answer)].classList.add("right");
          if (!ok) buttons[pos(sel)].classList.add("wrong");
          node.append(term([
            ["p", "$ prüfe …"],
            ["", ok ? `› <span class="ok">${tr("richtig.")}</span> ${esc(q.explain || "")}` : `› <span class="no">${tr("stimmt nicht.")}</span> <span>${tr("Richtig ist {x}.", { x: "ABCDEF"[pos(q.answer)] })}</span> ${esc(q.explain || "")}`]
          ]));
          buzz(ok ? 20 : [30, 40, 30]);
          ctx.setProgress((k + 1) / qs.length);
          const last = k === qs.length - 1;
          ctx.action(`${tr(last ? "Weiter" : "Nächste Frage")} ${ICON.arrow}`, () => {
            if (last) ctx.finish({ c: correct, t: qs.length, wrong });
            else { k++; show(); }
          });
        }
      };
      show();
    },

    /* Finde den Fehler: Briefausschnitt, eine Zeile ist falsch – antippen
       { type:"spot", title, prompt?, rounds:[{ lines:[ "Text" | {t, bold?, right?, small?, gap?} ], error: <Zeile ab 0>, explain, hint? }] } */
    spot(step, ctx) {
      const rs = step.rounds;
      let k = 0, correct = 0;
      const wrong = [];
      const show = () => {
        const r = rs[k];
        let locked = false, sel = -1;
        ctx.hintsFor = () => [].concat(r.hint || [], r.hints || []);
        ctx.hintKey = () => String(k);
        ctx.setProgress(k / rs.length);
        const node = h(`<div style="animation:enter .3s var(--ease) both">
          <p class="q-count">${tr("Brief {a} von {b}", { a: k + 1, b: rs.length })}</p>
          <p class="lead">${esc(step.prompt || tr("Tippe auf die Zeile mit dem Fehler."))}</p>
          <div class="spot-paper"></div></div>`);
        const paper = node.querySelector(".spot-paper");
        const rows = r.lines.map((l, j) => {
          const o = typeof l === "string" ? { t: l } : l;
          if (o.gap) paper.append(h(`<div class="spot-gap" style="height:${o.gap * 1.35}em"></div>`));
          const b = h(`<button type="button" class="spot-line${o.bold ? " b" : ""}${o.right ? " r" : ""}${o.small ? " s" : ""}" aria-pressed="false"></button>`);
          b.textContent = o.t;
          b.onclick = () => choose(j);
          paper.append(b);
          return b;
        });
        ctx.body.replaceChildren(node);
        const label = tr(ctx.exam ? "Antwort speichern" : "Prüfen");
        ctx.action(label, check, { enabled: false });

        /* Tippen markiert nur die Zeile (änderbar); abgesendet wird erst mit „Prüfen“ */
        function choose(j) {
          if (locked) return;
          sel = j;
          rows.forEach((x, m) => { x.classList.toggle("sel", m === j); x.setAttribute("aria-pressed", String(m === j)); });
          buzz(8);
          ctx.action(label, check);
        }
        function check() {
          if (locked || sel < 0) return;
          locked = true;
          const ok = sel === r.error;
          if (ok) correct++;
          else wrong.push(k + 1);
          buzz(ok ? 20 : [30, 40, 30]);
          if (ctx.exam) {
            if (k === rs.length - 1) return ctx.finish({ c: correct, t: rs.length, wrong });
            k++; return show();
          }
          paper.classList.add("locked");
          rows[sel].classList.remove("sel");
          rows[r.error].classList.add("right");
          if (!ok) rows[sel].classList.add("wrong");
          node.append(term([
            ["p", "$ prüfe …"],
            ["", ok ? `› <span class="ok">${tr("richtig.")}</span> ${esc(r.explain || "")}` : `› <span class="no">${tr("stimmt nicht.")}</span> <span>${tr("Der Fehler steckt in der grün markierten Zeile.")} ${esc(r.explain || "")}</span>`]
          ]));
          ctx.setProgress((k + 1) / rs.length);
          const last = k === rs.length - 1;
          ctx.action(`${tr(last ? "Weiter" : "Nächster Brief")} ${ICON.arrow}`, () => {
            if (last) ctx.finish({ c: correct, t: rs.length, wrong });
            else { k++; show(); }
          });
        }
      };
      show();
    },

    /* Zuordnen: eine Karte nach der anderen */
    sort(step, ctx) {
      const items = shuffle(step.items);
      const cats = step.categories;
      let k = 0, correct = 0, sel = -1, locked = false;
      const wrong = [];
      const counts = cats.map(() => 0);
      const node = h(`<div>
        <p class="lead">${esc(step.prompt || "")}</p>
        <div class="sort-stage"></div>
        <div class="bins ${cats.length % 2 === 0 ? "two" : ""}"></div>
      </div>`);
      const stage = node.querySelector(".sort-stage");
      const bins = node.querySelector(".bins");
      cats.forEach((c, j) => {
        const b = h(`<button class="bin" aria-pressed="false">${esc(c)}<span class="cnt">0</span></button>`);
        b.onclick = () => choose(j);
        bins.append(b);
      });
      ctx.body.append(node);
      const label = tr(ctx.exam ? "Antwort speichern" : "Prüfen");

      const card = () => {
        sel = -1; locked = false;
        stage.replaceChildren(h(`<div class="win sort-card"><div class="bar"><span class="d"></span><span>${tr("Karte")}</span> ${k + 1} / ${items.length}<span class="r">?</span></div>
          <div class="body"><span class="txt">${esc(items[k].text)}</span></div></div>`));
        [...bins.children].forEach((x) => { x.classList.remove("sel"); x.setAttribute("aria-pressed", "false"); });
        bins.classList.remove("locked");
        ctx.action(label, check, { enabled: false });
      };
      /* Tippen wählt nur die Kategorie (änderbar); abgesendet wird erst mit „Prüfen“ */
      const choose = (j) => {
        if (locked) return;
        sel = j;
        [...bins.children].forEach((x, m) => { x.classList.toggle("sel", m === j); x.setAttribute("aria-pressed", String(m === j)); });
        buzz(8);
        ctx.action(label, check);
      };
      const summary = () => {
        stage.replaceChildren(h(`<div class="win sort-card"><div class="bar"><span class="d"></span>${tr("Auswertung")}<span class="r">${correct}/${items.length}</span></div>
          <div class="body"><span class="txt">${tr("{a} von {b} richtig zugeordnet.", { a: correct, b: items.length })}</span></div></div>`));
        bins.classList.add("locked");
        ctx.action(`${tr("Weiter")} ${ICON.arrow}`, () => ctx.finish({ c: correct, t: items.length, wrong }));
      };
      function check() {
        if (locked || sel < 0) return;
        locked = true;
        const it = items[k], ok = sel === it.cat;
        if (ok) correct++;
        else wrong.push(it.text);
        counts[sel]++;                                   // Zähler = gewählte Kategorie (Übung und Klausur gleich)
        bins.children[sel].querySelector(".cnt").textContent = counts[sel];
        bins.classList.add("locked");
        const c = stage.firstElementChild;
        k++;
        ctx.setProgress(k / items.length);
        buzz(ctx.exam ? 8 : ok ? 15 : [30, 40, 30]);
        if (ctx.exam) {
          c.querySelector(".bar .r").textContent = "→ " + cats[sel];
          if (k >= items.length) return ctx.finish({ c: correct, t: items.length, wrong });
          return setTimeout(card, 350);
        }
        c.classList.add(ok ? "right" : "wrong");
        const r = c.querySelector(".bar .r");
        if (ok) { r.textContent = "✓ "; r.append(h(`<span>${tr("richtig")}</span>`)); } else r.textContent = "✗ " + cats[it.cat];
        const more = k < items.length;
        ctx.action(`${tr(more ? "Weiter" : "Zur Auswertung")} ${ICON.arrow}`, more ? card : summary);
      }
      card();
    },

    /* Lückentext mit Wortbank */
    cloze(step, ctx) {
      const answers = [];
      const html = esc(step.text).replace(/\{([^}]+)\}/g, (_, w) => {
        answers.push(w);
        return `<button class="gap" data-i="${answers.length - 1}"></button>`;
      });
      const words = shuffle([...answers, ...(step.distractors || [])]);
      const filled = answers.map(() => null);
      let active = 0;

      const node = h(`<div>
        <div class="win"><div class="bar"><span class="d"></span>${tr("Text")}<span class="r">${tr("{n} Lücken", { n: answers.length })}</span></div>
          <div class="cloze">${html}</div></div>
        <div class="bank"></div>
        <p class="hint">${esc(step.prompt || tr("Tippe eine Lücke an und dann das passende Wort."))}</p>
      </div>`);
      const gaps = [...node.querySelectorAll(".gap")];
      const bank = node.querySelector(".bank");
      words.forEach((w, j) => {
        const b = h(`<button class="word" data-j="${j}">${esc(w)}</button>`);
        b.onclick = () => place(j);
        bank.append(b);
      });

      const paint = () => {
        gaps.forEach((g, i) => {
          g.classList.toggle("active", i === active);
          g.classList.toggle("filled", filled[i] !== null);
          g.textContent = filled[i] !== null ? words[filled[i]] : String(i + 1);
        });
        bank.querySelectorAll(".word").forEach((b) => b.classList.toggle("used", filled.includes(+b.dataset.j)));
        const n = filled.filter((x) => x !== null).length;
        ctx.setProgress(n / answers.length);
        ctx.action(tr(ctx.exam ? "Abgeben" : "Prüfen"), check, { enabled: n === answers.length });
      };
      const place = (j) => {
        if (active < 0) return;
        filled[active] = j;
        buzz(8);
        const nextEmpty = filled.findIndex((x, i) => x === null && i > active);
        active = nextEmpty !== -1 ? nextEmpty : filled.indexOf(null);
        paint();
      };
      gaps.forEach((g, i) => g.onclick = () => {
        if (filled[i] !== null && active === i) filled[i] = null;
        active = i;
        paint();
      });

      function check() {
        if (ctx.exam) {
          const wrong = answers.filter((a, i) => words[filled[i]] !== a);
          return ctx.finish({ c: answers.length - wrong.length, t: answers.length, wrong });
        }
        let correct = 0;
        gaps.forEach((g, i) => {
          const ok = words[filled[i]] === answers[i];
          if (ok) correct++;
          g.classList.remove("active", "filled");
          g.classList.add(ok ? "right" : "wrong");
          g.disabled = true;
          if (!ok) g.insertAdjacentHTML("afterend", `<span class="gap right">${esc(answers[i])}</span>`);
        });
        bank.classList.add("locked");
        node.querySelector(".hint").remove();
        node.append(term([["p", "$ prüfe …"], ["", `› ${correct === answers.length ? `<span class="ok">${tr("alles richtig.")}</span>` : `<span class="no">${tr("{a} von {b} richtig.", { a: correct, b: answers.length })}</span> ${tr("Die Lösungen stehen grün im Text.")}`}`]]));
        buzz(correct === answers.length ? 20 : [30, 40, 30]);
        ctx.action(`${tr("Weiter")} ${ICON.arrow}`, () => ctx.finish({ c: correct, t: answers.length }));
      }

      ctx.body.append(node);
      paint();
    },

    /* Rechenschema mit eigenem Zahlenfeld (funktioniert auch ohne Minus-Taste) */
    calc(step, ctx) {
      const rows = step.rows;
      const vals = rows.map(() => "");
      let active = 0, locked = false;
      const dec = (r) => r.dec ?? step.decimals;                                   // feste Nachkommastellen in der Anzeige
      const decimal = step.decimals > 0 || rows.some((r) => !Number.isInteger(r.value));  // Komma-Taste nötig?
      const maxDec = Math.max(2, step.decimals || 0);
      const same = (x, r) => Math.abs(x - r.value) < 0.005 || (r.either && Math.abs(Math.abs(x) - Math.abs(r.value)) < 0.005);

      const node = h(`<div>
        ${step.case ? `<div class="win case"><div class="bar"><span class="d"></span>${tr("Fall")}<span class="r">${tr("Angaben")}</span></div><div class="body">${step.case}</div></div>` : ""}
        <div class="calc">
          <div class="bar"><span class="d"></span>${tr("Rechenschema")}<span class="r">${tr("{n} Felder", { n: rows.length })}</span></div>
          ${rows.some(hasFormula) ? `<button type="button" class="profi-sw" id="profi" role="switch" aria-checked="false"><span class="sw"></span>${tr("Formel ausblenden")}</button>` : ""}
          <div id="rows"></div>
        </div>
        <div id="out"></div>
      </div>`);
      const rowsBox = node.querySelector("#rows");
      let profi = !!store.get("profi", false);   // „Formel ausblenden“ merkt sich der Browser
      const rowEls = rows.map((r, k) => {
        const el = h(`<button class="crow ${r.sum ? "sum" : ""} ${r.sep ? "sep" : ""}" type="button">
          <span class="lbl">${esc(calcLabel(r, profi))}</span><span class="cell" aria-label="${tr("Wert")}"></span></button>`);
        el.onclick = () => { if (!locked) { active = k; paint(); } };
        rowsBox.append(el);
        return el;
      });

      const sw = node.querySelector("#profi");
      const paintProfi = () => {
        if (!sw) return;
        sw.setAttribute("aria-checked", String(profi));
        rowEls.forEach((el, k) => { el.querySelector(".lbl").textContent = calcLabel(rows[k], profi); });
      };
      if (sw) sw.onclick = () => { profi = !profi; store.set("profi", profi); paintProfi(); };
      paintProfi();

      const pad = h(`<div class="pad" role="group" aria-label="${tr("Zahlenfeld")}">
        ${["7", "8", "9"].map((d) => `<button data-k="${d}">${d}</button>`).join("")}<button class="fn" data-k="del" aria-label="${tr("Löschen")}">${ICON.del}</button>
        ${["4", "5", "6"].map((d) => `<button data-k="${d}">${d}</button>`).join("")}<button class="fn" data-k="neg" aria-label="${tr("Vorzeichen")}">±</button>
        ${["1", "2", "3"].map((d) => `<button data-k="${d}">${d}</button>`).join("")}<button class="fn" data-k="next" aria-label="${tr("Nächstes Feld")}">↓</button>
        <button data-k="0" ${decimal ? "" : 'style="grid-column:span 2"'}>0</button>${decimal ? `<button class="fn" data-k="comma" aria-label="${tr("Komma")}">,</button>` : ""}${ctx.exam ? `<button class="fn" data-k="next" style="grid-column:span 2">${tr("nächstes Feld")} ↓</button>` : `<button class="fn" data-k="hint" style="grid-column:span 2">${tr("Hilfe")}</button>`}
      </div>`);
      ctx.dock.prepend(pad);
      ctx.root.classList.add("has-pad");

      const press = (k) => {
        if (locked) return;
        let v = vals[active];
        if (/^\d$/.test(k)) {
          const dot = v.indexOf(".");
          const okLen = v.replace("-", "").replace(".", "").length < 8 && (dot === -1 || v.length - dot - 1 < maxDec);
          if (okLen) v = (v === "0" ? "" : v === "-0" ? "-" : v) + k;
        }
        else if (k === "comma") { if (decimal && !v.includes(".")) v = (v === "" ? "0" : v === "-" ? "-0" : v) + "."; }
        else if (k === "del") v = v.slice(0, -1);
        else if (k === "neg") v = v.startsWith("-") ? v.slice(1) : "-" + v;
        else if (k === "next") { active = (active + 1) % rows.length; return paint(); }
        else if (k === "hint") return ctx.openHelp("tipps");
        vals[active] = v;
        buzz(5);
        paint();
      };
      pad.querySelectorAll("button").forEach((b) => b.onclick = () => press(b.dataset.k));

      const onKey = (e) => {
        if (document.querySelector(".sheet-back")) return;
        if (/^\d$/.test(e.key)) press(e.key);
        else if (e.key === "," || e.key === ".") press("comma");
        else if (e.key === "Backspace") press("del");
        else if (e.key === "-") press("neg");
        else if (e.key === "Tab" || e.key === "ArrowDown") { e.preventDefault(); press("next"); }
        else if (e.key === "ArrowUp") { e.preventDefault(); active = (active - 1 + rows.length) % rows.length; paint(); }
        else if (e.key === "Enter" && vals.every((x) => x !== "" && x !== "-")) check();
        else return;
      };
      document.addEventListener("keydown", onKey);
      cleanup = () => document.removeEventListener("keydown", onKey);

      const show = (v) => (v === "" ? "" : v === "-" ? "−" : (v.startsWith("-") ? "− " : "") + v.replace("-", "").replace(".", ","));
      function paint() {
        rowEls.forEach((el, k) => {
          el.classList.toggle("active", k === active && !locked);
          if (k === active && !locked && el.isConnected) {
            /* nach dem Layout messen (Prüfen-Knopf kommt erst danach in die Leiste), damit das aktive Feld nie hinter dem Zahlenfeld liegt */
            requestAnimationFrame(() => {
              if (!el.isConnected) return;
              const dh = (ctx.dock.closest(".dock") || ctx.dock).offsetHeight;
              ctx.root.style.paddingBottom = (dh + 40) + "px";
              el.style.scrollMarginBottom = (dh + 16) + "px";
              el.scrollIntoView({ block: "nearest", behavior: reduced() ? "auto" : "smooth" });
            });
          }
          if (!locked) el.querySelector(".cell").textContent = show(vals[k]);
        });
        const n = vals.filter((x) => x !== "" && x !== "-").length;
        ctx.setProgress(n / rows.length);
        if (!locked) ctx.action(tr(ctx.exam ? "Abgeben" : "Prüfen"), check, { enabled: n === rows.length });
      }
      function check() {
        if (ctx.exam) {
          const wrong = rows.filter((r, k) => !same(parseFloat(vals[k]), r)).map((r) => r.label);
          cleanup && cleanup(); cleanup = null;
          return ctx.finish({ c: rows.length - wrong.length, t: rows.length, wrong });
        }
        locked = true;
        let correct = 0;
        rows.forEach((r, k) => {
          const x = parseFloat(vals[k]);
          const ok = same(x, r);
          if (ok) correct++;
          const cell = rowEls[k].querySelector(".cell");
          cell.classList.add(ok ? "right" : "wrong");
          cell.innerHTML = ok ? (r.signed ? signed(r.value, dec(r)) : num(r.value, dec(r)))
            : `<span class="was">${show(vals[k])}</span>${r.signed ? signed(r.value, dec(r)) : num(r.value, dec(r))}`;
          rowEls[k].disabled = true;
          rowEls[k].classList.remove("active");
          const tip = ok ? null : diagnoseCalc(x, k, rows, dec(r) ?? 2);
          if (tip) rowEls[k].after(h(`<div class="diag" role="note"><b>${tr("Tipp")}:</b> ${esc(tip)}</div>`));
        });
        sw && sw.remove();
        pad.remove();
        ctx.root.classList.remove("has-pad");
        cleanup && cleanup();
        cleanup = null;
        const all = correct === rows.length;
        node.querySelector("#out").replaceChildren(term([
          ["p", "$ prüfe rechenschema …"],
          ["", all ? `› <span class="ok">${correct}/${rows.length} <span>${tr("richtig.")}</span></span>` : `› <span class="no">${correct}/${rows.length} <span>${tr("richtig.")}</span></span> ${tr("Korrekturen stehen im Schema.")}`],
          ...(step.result ? [["", `› <span class="p">${esc(step.result)}</span>`]] : [])
        ]));
        buzz(all ? 20 : [30, 40, 30]);
        ctx.setProgress(1);
        ctx.action(`${tr("Weiter")} ${ICON.arrow}`, () => ctx.finish({ c: correct, t: rows.length }));
        requestAnimationFrame(() => node.querySelector("#out").scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "nearest" }));
      }

      ctx.body.append(node);
      paint();
    },

    /* Karteikarten: umdrehen, "kann ich" / "nochmal" */
    cards(step, ctx) {
      const queue = shuffle(step.cards.map((_, i) => i));
      const total = step.cards.length;
      let known = 0;
      const node = h(`<div>
        <div class="flash-meta"><span id="left"></span><span id="known"></span></div>
        <div class="flash-wrap"><div class="flash" role="button" tabindex="0" aria-label="${tr("Karte umdrehen")}">
          <div class="face front"><div class="bar"><span class="d"></span>${tr("Begriff")}<span class="r">${tr("tippen ↻")}</span></div><div class="in"><span class="txt"></span><span class="tap">${tr("Tippen zum Umdrehen")}</span></div></div>
          <div class="face back"><div class="bar"><span class="d"></span>${tr("Erklärung")}<span class="r">↻</span></div><div class="in"><span class="txt"></span></div></div>
        </div></div>
      </div>`);
      const flash = node.querySelector(".flash");
      const flip = () => {
        if (!queue.length) return;
        flash.classList.toggle("flipped");
        buzz(6);
        if (flash.classList.contains("flipped")) twoButtons();
      };
      flash.onclick = flip;
      flash.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); } };
      ctx.body.append(node);

      const again = h(`<button class="btn ghost">${tr("Nochmal")}</button>`);
      const show = () => {
        again.remove();
        if (!queue.length) {
          flash.classList.remove("flipped");
          flash.querySelector(".front .txt").textContent = tr("Alle Karten sitzen.");
          flash.querySelector(".front .bar").firstChild.nextSibling.textContent = "Fertig";
          flash.querySelector(".tap").textContent = "";
          node.querySelector("#left").textContent = "0 übrig";
          node.querySelector("#known").textContent = `${total}/${total} sicher`;
          ctx.setProgress(1);
          ctx.action(`${tr("Weiter")} ${ICON.arrow}`, () => ctx.finish(true));
          return;
        }
        const c = step.cards[queue[0]];
        const wasFlipped = flash.classList.contains("flipped");
        flash.classList.remove("flipped");
        flash.querySelector(".front .txt").textContent = c.front;
        setTimeout(() => { flash.querySelector(".back .txt").textContent = c.back; }, wasFlipped ? 300 : 0);
        node.querySelector("#left").textContent = `${queue.length} übrig`;
        node.querySelector("#known").textContent = `${known}/${total} sicher`;
        ctx.setProgress(known / total);
        ctx.action(tr("Umdrehen"), flip, { variant: "ghost" });
      };
      const twoButtons = () => {
        again.onclick = () => { queue.push(queue.shift()); show(); };
        ctx.dock.prepend(again);
        ctx.action(`${ICON.check} ${tr("Kann ich")}`, () => { queue.shift(); known++; show(); }, { variant: "good" });
      };
      show();
    },

    /* Kann-Liste: ○ noch unsicher · ◐ geht so · ● sitzt */
    selfcheck(step, ctx) {
      const all = store.get("self", {});
      const vals = all[ctx.key] || step.items.map(() => 0);
      const node = h(`<div>
        <p class="lead">${tr("Wie sicher fühlst du dich? Tippe, bis es stimmt.")}</p>
        <ul class="kann" style="margin-top:16px"></ul>
        <p class="kann-legend"><span><i></i>${tr("noch unsicher")}</span><span><i style="background:linear-gradient(90deg,var(--pink) 50%,var(--paper) 50%)"></i>${tr("geht so")}</span><span><i style="background:var(--ink)"></i>${tr("sitzt")}</span></p>
      </div>`);
      const ul = node.querySelector(".kann");
      step.items.forEach((txt, k) => {
        const li = h(`<li><button type="button"><span class="st" data-v="${vals[k]}"></span><span>${esc(txt)}</span></button></li>`);
        li.querySelector("button").onclick = () => {
          vals[k] = (vals[k] + 1) % 3;
          li.querySelector(".st").dataset.v = vals[k];
          buzz(6);
          ctx.setProgress(vals.filter(Boolean).length / vals.length);
        };
        ul.append(li);
      });
      ctx.body.append(node);
      ctx.setProgress(vals.filter(Boolean).length / vals.length);
      ctx.action(`${tr("Speichern")} ${ICON.check}`, () => {
        const a = store.get("self", {}); a[ctx.key] = vals; store.set("self", a);
        ctx.finish(true);
      });
    },

    /* Antwortsatz aus Bausteinen – vollständig automatisch geprüft */
    sentence(step, ctx) {
      const parts = sentenceParts(step.text);
      const gapsData = parts.filter((x) => typeof x !== "string").map((g) => ({ ...g, options: shuffle(g.options) }));
      const chosen = gapsData.map(() => null);
      let active = 0;
      let gi = 0;
      const html = parts.map((x) => (typeof x === "string" ? esc(x) : `<button class="gap sgap" data-i="${gi++}"></button>`)).join("");
      const node = h(`<div>
        ${step.case ? `<div class="win case"><div class="bar"><span class="d"></span>${tr("Aufgabe")}<span class="r">${tr("{n} Bausteine", { n: gapsData.length })}</span></div><div class="body">${step.case}</div></div>` : ""}
        <div class="win" style="margin-top:${step.case ? 18 : 0}px"><div class="bar"><span class="d"></span>${tr("Dein Antwortsatz")}<span class="r" id="cnt"></span></div>
          <div class="cloze sentence">${html}</div></div>
        <p class="eyebrow" style="margin-top:18px" id="pickLbl"></p>
        <div class="picks"></div>
        <div id="out"></div>
      </div>`);
      const gaps = [...node.querySelectorAll(".sgap")];
      const picks = node.querySelector(".picks");
      let locked = false;

      const paint = () => {
        gaps.forEach((g, i) => {
          g.classList.toggle("active", i === active && !locked);
          g.classList.toggle("filled", chosen[i] !== null);
          g.textContent = chosen[i] !== null ? chosen[i] : String(i + 1);
        });
        const n = chosen.filter((x) => x !== null).length;
        node.querySelector("#cnt").textContent = `${n}/${gapsData.length}`;
        picks.replaceChildren();
        if (!locked && active >= 0) {
          node.querySelector("#pickLbl").textContent = tr("Baustein {n} wählen", { n: active + 1 });
          gapsData[active].options.forEach((o) => {
            const b = h(`<button class="pick ${chosen[active] === o ? "sel" : ""}">${esc(o)}</button>`);
            b.onclick = () => {
              chosen[active] = o;
              buzz(8);
              const nextEmpty = chosen.findIndex((x, i) => x === null && i > active);
              active = nextEmpty !== -1 ? nextEmpty : chosen.indexOf(null);
              paint();
            };
            picks.append(b);
          });
        } else if (!locked) node.querySelector("#pickLbl").textContent = tr("Fertig? Tippe eine Lücke an, um sie zu ändern.");
        ctx.setProgress(n / gapsData.length);
        if (!locked) ctx.action(tr(ctx.exam ? "Abgeben" : "Prüfen"), check, { enabled: n === gapsData.length });
      };
      gaps.forEach((g, i) => g.onclick = () => { if (!locked) { active = i; paint(); } });

      function check() {
        const wrong = gapsData.filter((g, i) => chosen[i] !== g.right).map((g) => g.right);
        const correct = gapsData.length - wrong.length;
        if (ctx.exam) return ctx.finish({ c: correct, t: gapsData.length, wrong });
        locked = true;
        gaps.forEach((g, i) => {
          const ok = chosen[i] === gapsData[i].right;
          g.classList.remove("active", "filled");
          g.classList.add(ok ? "right" : "wrong");
          g.disabled = true;
          if (!ok) g.insertAdjacentHTML("afterend", `<span class="gap right">${esc(gapsData[i].right)}</span>`);
        });
        picks.replaceChildren();
        node.querySelector("#pickLbl").textContent = "";
        const all = correct === gapsData.length;
        node.querySelector("#out").replaceChildren(term([
          ["p", "$ prüfe antwortsatz …"],
          ["", all ? `› <span class="ok">${correct}/${gapsData.length} <span>${tr("richtig.")}</span></span> ${tr("Ein vollständiger Antwortsatz!")}` : `› <span class="no">${correct}/${gapsData.length} <span>${tr("richtig.")}</span></span> ${tr("Die richtigen Bausteine stehen grün im Satz.")}`],
          ...(step.explain ? [["", `› <span class="p">${esc(step.explain)}</span>`]] : [])
        ]));
        buzz(all ? 20 : [30, 40, 30]);
        ctx.action(`${tr("Weiter")} ${ICON.arrow}`, () => ctx.finish({ c: correct, t: gapsData.length, wrong }));
      }

      ctx.body.append(node);
      paint();
    },

    /* Word-Simulation: einen Brief wie in Word formatieren – geführt oder frei */
    word(step, ctx) {
      /* Nur auf winzigen Bildschirmen (< 340 px) Hinweis statt Simulator; ab Handybreite läuft die Simulation (step.phone = true erzwingt sie immer) */
      if (window.innerWidth < 340 && !step.phone) {
        const note = h(`<div class="win"><div class="bar"><span class="d"></span>${tr("Das übst du am PC")}</div>
          <div class="body"><p>${tr("Die Word-Simulation braucht einen größeren Bildschirm. Öffne diese Aufgabe am Tablet oder PC – am Handy geht es mit dem Video und den Fragen weiter.")}</p></div></div>`);
        ctx.body.append(note);
        ctx.setProgress(1);
        ctx.action(`${tr("Weiter")} ${ICON.arrow}`, () => ctx.finish(true));
        return;
      }
      const W_FONTS = ["Calibri", "Arial", "Times New Roman", "Verdana"];
      const W_SIZES = [8, 9, 10, 11, 12, 14, 16];
      const W_STACK = {
        "Calibri": "'Calibri','Carlito','Segoe UI',sans-serif",
        "Arial": "Arial,'Helvetica Neue',Helvetica,sans-serif",
        "Times New Roman": "'Times New Roman',Times,serif",
        "Verdana": "Verdana,Geneva,sans-serif"
      };
      const W_ALIGN = [
        ["left", "Linksbündig", '<svg viewBox="0 0 24 24"><path d="M4 6h16M4 10h10M4 14h16M4 18h10"/></svg>'],
        ["center", "Zentriert", '<svg viewBox="0 0 24 24"><path d="M4 6h16M7 10h10M4 14h16M7 18h10"/></svg>'],
        ["right", "Rechtsbündig", '<svg viewBox="0 0 24 24"><path d="M4 6h16M10 10h10M4 14h16M10 18h10"/></svg>'],
        ["justify", "Blocksatz", '<svg viewBox="0 0 24 24"><path d="M4 6h16M4 10h16M4 14h16M4 18h16"/></svg>']
      ];
      const W_CM = { top: "oben", bottom: "unten", left: "links", right: "rechts" };

      const start = step.start || {};
      const doc = {
        margins: { top: 2.5, bottom: 2.5, left: 2.5, right: 2.5, ...(start.margins || {}) },
        blocks: step.blocks.map((b) => ({ text: b.text, font: start.font || "Arial", size: start.size || 10, bold: false, align: "left", gap: 0 }))
      };
      const crit = step.criteria;
      const guided = step.mode !== "free";
      let cur = 0, sel = null, tab = "start", pop = null, popMargins = null, give = null;
      let taskOpen = false, checkOpen = window.innerWidth >= 600;
      let pilcrow = true, zoom = 100, drag = null, idleTimer = null, ghost = null;
      const flashSet = new Set();

      const node = h(`<div class="sim">
        <div class="sim-ribbon">
          <div class="sim-tabs" role="tablist">
            <button type="button" class="sim-tab" disabled>Datei</button>
            <button type="button" class="sim-tab" data-tab="start" aria-selected="true">Start</button>
            <button type="button" class="sim-tab" disabled>Einfügen</button>
            <button type="button" class="sim-tab" disabled>Entwurf</button>
            <button type="button" class="sim-tab" data-tab="layout" aria-selected="false">Layout</button>
            <button type="button" class="sim-tab" disabled>Verweise</button>
            <button type="button" class="sim-tab" disabled>Überprüfen</button>
          </div>
          <div class="sim-groups" id="wrGroups"></div>
          <div class="sim-pop" id="wrPop" hidden></div>
        </div>
        <div id="wrTask"></div>
        <div id="wrOut"></div>
        <div class="sim-scroll">
          <div class="sim-canvas">
            <div class="sim-page-wrap" id="wrWrap">
              <div class="sim-ruler" id="wrRuler" aria-hidden="true"></div>
              <div class="sim-page-row">
                <div class="sim-vruler" aria-hidden="true"></div>
                <div class="sim-page" id="wrPage"></div>
              </div>
            </div>
          </div>
        </div>
        <div class="sim-keys" role="group" aria-label="Tasten">
          <button type="button" class="sim-key" data-key="enter" title="Leerzeile einfügen (Enter)">↵&nbsp;Enter</button>
          <button type="button" class="sim-key" data-key="back" title="Leerzeile löschen (Backspace)">⌫</button>
          <button type="button" class="sim-key" data-key="a" title="Alles markieren (Strg+A)">Alles markieren <small>Strg+A</small></button>
          <button type="button" class="sim-key" data-key="b" title="Fett (Strg+B)">Strg+B</button>
          <button type="button" class="sim-key" data-key="r" title="Rechtsbündig (Strg+R)">Strg+R</button>
        </div>
      </div>`);
      const out = node.querySelector("#wrOut");
      const groups = node.querySelector("#wrGroups");
      const page = node.querySelector("#wrPage");
      const wrap = node.querySelector("#wrWrap");

      const short = (t) => (t.length > 26 ? t.slice(0, 25) + "…" : t);
      const fmtCm = (v) => String(v).replace(".", ",");
      const selIdx = () => {
        if (!sel) return [];
        if (sel.all) return doc.blocks.map((_, i) => i);
        const a = Math.min(sel.a, sel.b), b = Math.max(sel.a, sel.b);
        return Array.from({ length: b - a + 1 }, (_, n) => a + n);
      };
      const selBold = () => { const ix = selIdx(); return ix.length > 0 && ix.every((i) => doc.blocks[i].bold); };
      const selAlign = () => { const ix = selIdx(); if (!ix.length) return null; const v = doc.blocks[ix[0]].align; return ix.every((i) => doc.blocks[i].align === v) ? v : null; };
      const selLabel = () => (!sel ? "" : sel.all ? "Alles markiert" : sel.a === sel.b ? `Zeile ${sel.a + 1} markiert` : `Zeilen ${Math.min(sel.a, sel.b) + 1}–${Math.max(sel.a, sel.b) + 1} markiert`);
      const lineEl = (i) => page.querySelector(`.sim-line[data-i="${i}"]`);

      function evalCheck(ck) {
        if (ck.op === "font") return doc.blocks.every((b) => b.font === ck.value);
        if (ck.op === "size") {
          if (ck.block !== undefined) return (doc.blocks[ck.block] || {}).size === ck.value;
          return doc.blocks.every((b, i) => (ck.skip || []).includes(i) || b.size === ck.value);
        }
        if (ck.op === "margins") return ["top", "bottom", "left", "right"].every((k) => doc.margins[k] === ck.value[k]);
        if (ck.op === "gap") return (doc.blocks[ck.block] || {}).gap === ck.value;
        if (ck.op === "align") return (doc.blocks[ck.block] || {}).align === ck.value;
        if (ck.op === "bold") return !!((doc.blocks[ck.block] || {}).bold) === (ck.value !== false);
        return false;
      }
      const critOK = (c) => c.checks.every(evalCheck);
      const passedCount = () => crit.filter(critOK).length;
      const hintBlocks = () => {
        if (!guided || cur >= crit.length) return [];
        const set = new Set();
        crit[cur].checks.forEach((ck) => { if (Number.isInteger(ck.block)) set.add(ck.block); });
        return [...set];
      };
      function simMsg(kind, html) {
        out.innerHTML = `<div class="sim-msg ${kind}"><span class="ico">${kind === "ok" ? "✓" : kind === "no" ? "✗" : "i"}</span><span>${html}</span></div>`;
      }
      function hintTargets() {
        const list = [];
        const line = page.querySelector(".sim-line.hint");
        if (line) list.push(line);
        node.querySelectorAll(".hint").forEach((el) => { if (!list.includes(el)) list.push(el); });
        return list;
      }
      function removeGhost() { if (ghost) { ghost.remove(); ghost = null; } }
      function showGhost() {
        if (!guided || cur >= crit.length || !node.isConnected) return;
        const t = hintTargets()[0];
        if (!t) return;
        t.scrollIntoView({ block: "nearest", behavior: reduced() ? "auto" : "smooth" });
        const r = t.getBoundingClientRect();
        ghost = h(`<span class="sim-ghost" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10m0-4.5a1.5 1.5 0 0 1 3 0V10m0-3.5a1.5 1.5 0 0 1 3 0V11m0-2.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1.6a6 6 0 0 1-4.2-1.7L5 15.5a1.6 1.6 0 0 1 2.3-2.3L9 14.5"/></svg></span>`);
        ghost.style.left = Math.round(Math.max(6, Math.min(r.left - 36, window.innerWidth - 44))) + "px";
        ghost.style.top = Math.round(Math.min(Math.max(8, r.top + r.height / 2 - 6), window.innerHeight - 64)) + "px";
        node.append(ghost);
        setTimeout(removeGhost, 6000);
      }
      function armGhost() {
        clearTimeout(idleTimer);
        removeGhost();
        if (!guided || cur >= crit.length) return;
        idleTimer = setTimeout(showGhost, 12000);
      }
      const poke = () => { removeGhost(); armGhost(); };

      function paintSelClasses() {
        const ix = selIdx();
        page.querySelectorAll(".sim-line").forEach((el) => el.classList.toggle("sel", ix.includes(+el.dataset.i)));
      }

      function paintHandles() {
        page.querySelectorAll(".sim-handle").forEach((el) => el.remove());
        if (!sel || sel.all) return;
        const a = Math.min(sel.a, sel.b), b = Math.max(sel.a, sel.b);
        const top = lineEl(a), bot = lineEl(b);
        if (!top || !bot) return;
        const hTop = h(`<span class="sim-handle top" data-h="top" role="presentation"></span>`);
        hTop.style.top = Math.round(top.offsetTop - 12) + "px";
        const hBot = h(`<span class="sim-handle bottom" data-h="bottom" role="presentation"></span>`);
        hBot.style.top = Math.round(bot.offsetTop + bot.offsetHeight - 12) + "px";
        [hTop, hBot].forEach((el) => {
          el.addEventListener("pointerdown", (e) => {
            e.preventDefault();
            drag = { mode: el.dataset.h, a0: sel.a, b0: sel.b };
            buzz(6);
          });
          page.append(el);
        });
      }

      function paintBubble() {
        page.querySelectorAll(".sim-bubble").forEach((el) => el.remove());
        if (!guided || cur >= crit.length) return;
        const c = crit[cur];
        const txt = (c.task && c.task.kurz) || c.label;
        const idx = c.checks.map((ck) => ck.block).filter(Number.isInteger);
        if (!idx.length) return;
        const el = lineEl(Math.min(...idx));
        if (!el) return;
        const b = h(`<span class="sim-bubble">${esc(txt)}</span>`);
        page.append(b);
        const top = el.offsetTop - b.offsetHeight - 7;
        b.style.top = (top > 2 ? top : el.offsetTop + el.offsetHeight + 7) + "px";
        b.classList.toggle("below", top <= 2);
      }

      function paintPage() {
        const k = Math.max(8, (page.clientWidth || 320) / 21);
        page.style.padding = `${doc.margins.top * k}px ${doc.margins.right * k}px ${doc.margins.bottom * k}px ${doc.margins.left * k}px`;
        const hint = hintBlocks();
        const a = sel && !sel.all ? Math.min(sel.a, sel.b) : -1;
        const b = sel && !sel.all ? Math.max(sel.a, sel.b) : -1;
        page.innerHTML = `<div class="sim-lines">${doc.blocks.map((bl, i) => {
          const on = sel && (sel.all || (i >= a && i <= b));
          const cls = "sim-line" + (on ? " sel" : "") + (hint.includes(i) ? " hint" : "") + (flashSet.has(i) ? " did" : "");
          const gaps = Array.from({ length: bl.gap }, () => `<div class="sim-gap" data-i="${i}">${pilcrow ? "¶" : ""}</div>`).join("");
          return `<div class="${cls}" data-i="${i}" style="font-family:${W_STACK[bl.font] || "'Calibri',sans-serif"};font-size:${Math.round(bl.size * 1.32)}px;font-weight:${bl.bold ? 700 : 400};text-align:${bl.align}"><span>${esc(bl.text)}</span>${pilcrow ? '<span class="sim-pil">¶</span>' : ""}</div>${gaps}`;
        }).join("")}</div>`;
        page.querySelectorAll(".sim-line,.sim-gap").forEach((el) => {
          el.onclick = () => { sel = { a: +el.dataset.i, b: +el.dataset.i }; closePop(); removeGhost(); armGhost(); refresh(); };
        });
        node.querySelector("#wrRuler").innerHTML =
          `<i class="m ml" style="width:${((doc.margins.left / 21) * 100).toFixed(3)}%"></i>` +
          `<i class="m mr" style="width:${((doc.margins.right / 21) * 100).toFixed(3)}%"></i>` +
          Array.from({ length: 10 }, (_, n) => (n + 1) * 2).map((cm) => `<span class="num" style="left:${((cm / 21) * 100).toFixed(3)}%">${cm}</span>`).join("");
        paintHandles();
        paintBubble();
      }

      function selVal(get) {
        const ix = selIdx();
        if (!ix.length) return "–";
        const v = get(doc.blocks[ix[0]]);
        return ix.every((i) => get(doc.blocks[i]) === v) ? v : "gemischt";
      }

      function paintRibbon() {
        node.querySelectorAll(".sim-tab[data-tab]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === tab)));
        if (tab === "start") {
          groups.innerHTML = `
            <div class="sim-group"><span class="sim-lbl">Schriftart</span><div class="sim-btns">
              <button type="button" class="sim-b combo" data-act="font" title="Schriftart"><span>${esc(String(selVal((b) => b.font)))}</span><i>▾</i></button>
              <button type="button" class="sim-b combo small" data-act="size" title="Schriftgrad"><span>${esc(String(selVal((b) => b.size)))}</span><i>▾</i></button>
              <button type="button" class="sim-b" data-act="size-" title="Schrift verkleinern">A−</button>
              <button type="button" class="sim-b" data-act="size+" title="Schrift vergrößern">A+</button>
              <button type="button" class="sim-b bold${selBold() ? " on" : ""}" data-act="bold" title="Fett (Strg+B)">F</button>
              <button type="button" class="sim-b dead" disabled title="Kursiv (in dieser Übung nicht nötig)">K</button>
              <button type="button" class="sim-b dead" disabled title="Unterstrichen (in dieser Übung nicht nötig)">U</button>
              <button type="button" class="sim-b dead" disabled title="Textmarker (in dieser Übung nicht nötig)"><svg viewBox="0 0 24 24"><path d="M5 19h14M7 15l7-9 4 3-7 9H7z"/></svg></button>
              <button type="button" class="sim-b dead" disabled title="Schriftfarbe (in dieser Übung nicht nötig)"><svg viewBox="0 0 24 24"><path d="M6 18L12 5l6 13M8.5 14h7M4 21h16"/></svg></button>
            </div></div>
            <div class="sim-group"><span class="sim-lbl">Absatz</span><div class="sim-btns">
              ${W_ALIGN.map(([a, t, svg]) => `<button type="button" class="sim-b${selAlign() === a ? " on" : ""}" data-act="align:${a}" title="${t}">${svg}</button>`).join("")}
              <button type="button" class="sim-b${pilcrow ? " on" : ""}" data-act="pilcrow" title="Formatierungszeichen ein-/ausblenden">¶</button>
              <button type="button" class="sim-b dead" disabled title="Zeilenabstand (in dieser Übung nicht nötig)"><svg viewBox="0 0 24 24"><path d="M4 8h16M4 12h16M4 16h16M7 4v3M7 17v3M17 4v3M17 17v3"/></svg></button>
            </div></div>`;
        } else {
          groups.innerHTML = `
            <div class="sim-group"><span class="sim-lbl">Seite einrichten</span><div class="sim-btns">
              <button type="button" class="sim-b wide" data-act="margins" title="Seitenränder festlegen">Seitenränder ▾</button>
              <button type="button" class="sim-b dead" disabled title="Ausrichtung (in dieser Übung nicht nötig)">Ausrichtung</button>
              <button type="button" class="sim-b dead" disabled title="Größe (in dieser Übung nicht nötig)">Größe</button>
              <button type="button" class="sim-b dead" disabled title="Spalten (in dieser Übung nicht nötig)">Spalten</button>
            </div></div>
            <div class="sim-group"><span class="sim-lbl">Absatz</span><div class="sim-btns">
              <button type="button" class="sim-b dead" disabled title="Einzug (in dieser Übung nicht nötig)"><svg viewBox="0 0 24 24"><path d="M4 6h16M10 10h10M10 14h10M4 18h16M4 13l4-2v4z"/></svg></button>
              <button type="button" class="sim-b dead" disabled title="Abstand (in dieser Übung nicht nötig)"><svg viewBox="0 0 24 24"><path d="M4 5h16M4 19h16M12 8v8M9 11l3-3 3 3M9 13l3 3 3-3"/></svg></button>
            </div></div>`;
        }
      }

      function closePop() { pop = null; popMargins = null; paintPop(); }
      function paintPop() {
        const p = node.querySelector("#wrPop");
        if (!pop) { p.hidden = true; p.innerHTML = ""; return; }
        p.hidden = false;
        if (pop === "font") {
          p.innerHTML = `<div class="sim-chips">${W_FONTS.map((f) => `<button type="button" class="sim-chip${selIdx().length && doc.blocks[selIdx()[0]].font === f ? " on" : ""}" data-f="${esc(f)}" style="font-family:${W_STACK[f]}">${esc(f)}</button>`).join("")}</div>`;
          p.querySelectorAll("[data-f]").forEach((b) => b.onclick = () => applyFont(b.dataset.f));
        } else if (pop === "size") {
          p.innerHTML = `<div class="sim-chips">${W_SIZES.map((s) => `<button type="button" class="sim-chip${selIdx().length && doc.blocks[selIdx()[0]].size === s ? " on" : ""}" data-s="${s}" style="font-size:${Math.round(s * 1.5)}px">${s}</button>`).join("")}</div>`;
          p.querySelectorAll("[data-s]").forEach((b) => b.onclick = () => applySize(+b.dataset.s));
        } else {
          if (!popMargins) popMargins = { ...doc.margins };
          p.innerHTML = `<div class="sim-dlg"><div class="sim-dtitle">Seitenränder</div>${["top", "bottom", "left", "right"].map((k) => `<div class="sim-drow" data-k="${k}"><span>${W_CM[k]}</span>
            <button type="button" class="sim-step" data-d="-1" aria-label="kleiner">−</button><b>${fmtCm(popMargins[k])} cm</b><button type="button" class="sim-step" data-d="1" aria-label="größer">+</button></div>`).join("")}
            <div class="sim-dbtns"><button type="button" class="sim-cancel" id="wrCancel">Abbrechen</button><button type="button" class="sim-ok" id="wrOk">OK</button></div></div>`;
          p.querySelectorAll(".sim-drow").forEach((row) => {
            const k = row.dataset.k;
            row.querySelectorAll("[data-d]").forEach((b) => b.onclick = () => {
              const v = Math.round((popMargins[k] + (+b.dataset.d) * 0.5) * 2) / 2;
              popMargins[k] = Math.max(1, Math.min(6, v));
              paintPop();
            });
          });
          p.querySelector("#wrOk").onclick = () => { doc.margins = { ...popMargins }; pop = null; popMargins = null; buzz(8); refresh(); };
          p.querySelector("#wrCancel").onclick = () => closePop();
        }
      }

      function needSel() { if (!sel) { toast("› Markiere zuerst eine Zeile (antippen oder Griff ziehen)."); return false; } return true; }
      function markFlash(ix) { flashSet.clear(); ix.forEach((i) => flashSet.add(i)); }
      function applyFont(f) { if (!needSel()) return; const ix = selIdx(); ix.forEach((i) => (doc.blocks[i].font = f)); markFlash(ix); pop = null; buzz(8); refresh(); }
      function applySize(s) { if (!needSel()) return; const ix = selIdx(); ix.forEach((i) => (doc.blocks[i].size = s)); markFlash(ix); pop = null; buzz(8); refresh(); }
      function bumpSize(d) {
        if (!needSel()) return;
        const ix = selIdx();
        ix.forEach((i) => { doc.blocks[i].size = Math.max(6, Math.min(72, doc.blocks[i].size + d)); });
        markFlash(ix); buzz(6); refresh();
      }
      function toggleBold() { if (!needSel()) return; const on = !selBold(); const ix = selIdx(); ix.forEach((i) => (doc.blocks[i].bold = on)); markFlash(ix); buzz(6); refresh(); }
      function applyAlign(v) { if (!needSel()) return; const ix = selIdx(); ix.forEach((i) => (doc.blocks[i].align = v)); markFlash(ix); buzz(6); refresh(); }
      function keyEnter() {
        removeGhost(); armGhost();
        if (!sel || sel.all || sel.a !== sel.b) { toast("› Markiere genau eine Zeile – dann Enter."); return; }
        const b = doc.blocks[sel.a];
        if (b.gap >= 4) { toast("› Mehr Leerzeilen gehen hier nicht."); return; }
        b.gap++; markFlash([sel.a]); buzz(6); refresh();
      }
      function keyBack() {
        removeGhost(); armGhost();
        if (!sel || sel.all || sel.a !== sel.b) { toast("› Markiere die Zeile über der Leerzeile."); return; }
        const b = doc.blocks[sel.a];
        if (!b.gap) { toast("› Hier ist keine Leerzeile zum Löschen."); return; }
        b.gap--; buzz(6); refresh();
      }

      function paintTask() {
        const box = node.querySelector("#wrTask");
        if (!guided) {
          box.innerHTML = `<div class="sim-check${checkOpen ? " open" : ""}" id="wrCheckBox">
            <button type="button" class="sim-check-head" id="wrCheckToggle"><span>Checkliste · <b id="wrScore"></b></span><span class="chev">▾</span></button>
            <div class="sim-check-body" id="wrCList"></div></div>`;
          const cb = box.querySelector("#wrCheckBox");
          box.querySelector("#wrCheckToggle").onclick = () => { checkOpen = !checkOpen; cb.classList.toggle("open", checkOpen); };
        } else if (cur >= crit.length) {
          box.innerHTML = `<div class="sim-task done open"><div class="sim-task-head"><span class="n">✓</span><b>Der Brief ist fertig formatiert.</b></div>
            <div class="sim-task-body"><p>Tippe unten auf „Fertig“.</p></div></div>`;
        } else {
          const c = crit[cur], t = c.task || {};
          box.innerHTML = `<div class="sim-task${taskOpen ? " open" : ""}" id="wrTaskBox">
            <button type="button" class="sim-task-head" id="wrTaskToggle"><span class="n">Aufgabe ${cur + 1}/${crit.length}</span><b>${esc(c.label)}</b><span class="chev">▾</span></button>
            <div class="sim-task-body">
              ${t.wo ? `<p><span class="lbl">Wo?</span> ${esc(t.wo)}</p>` : ""}
              ${t.was ? `<p><span class="lbl">Was?</span> ${esc(t.was)}</p>` : ""}
              ${t.probe ? `<p><span class="lbl">Probe</span> ${esc(t.probe)}</p>` : ""}
            </div></div>`;
          const tb = box.querySelector("#wrTaskBox");
          box.querySelector("#wrTaskToggle").onclick = () => { taskOpen = !taskOpen; tb.classList.toggle("open", taskOpen); };
        }
      }

      function paintChecklist() {
        if (guided) return;
        const list = node.querySelector("#wrCList");
        if (!list) return;
        list.innerHTML = crit.map((c) => `<div class="row${critOK(c) ? " ok" : ""}"><i>✓</i><span>${esc(c.label)}</span></div>`).join("");
        const sc = node.querySelector("#wrScore");
        if (sc) sc.textContent = `${passedCount()}/${crit.length}`;
      }

      function paintDock() {
        if (guided) {
          if (cur >= crit.length) ctx.action(`Fertig ${ICON.check}`, () => ctx.finish({ c: crit.length, t: crit.length }), { variant: "good" });
          else ctx.action(`Probe ${ICON.check}`, probe);
        } else if (passedCount() >= crit.length) {
          ctx.action(`Fertig ${ICON.check}`, () => ctx.finish({ c: passedCount(), t: crit.length }), { variant: "good" });
        } else {
          ctx.action(`Prüfen ${ICON.check}`, freeCheck);
        }
      }

      function paintStatus() {
        if (!statusEl) return;
        const words = doc.blocks.reduce((n, b) => n + b.text.split(/\s+/).filter(Boolean).length, 0);
        statusEl.innerHTML = `<span class="s-txt">S. 1/1${sel ? ` · <b class="s-sel">${selLabel()}</b>` : ""}<span class="s-words"> · ${words} Wörter</span><span class="s-lang"> · Deutsch (Deutschland)</span></span>
          <span class="sim-zoom"><button type="button" data-z="-1" aria-label="Verkleinern">−</button><b>${zoom} %</b><button type="button" data-z="1" aria-label="Vergrößern">+</button></span>`;
        statusEl.querySelectorAll("[data-z]").forEach((b) => b.onclick = () => {
          const steps = [80, 100, 125, 150, 175];
          let n = steps.indexOf(zoom);
          if (n === -1) n = 1;
          n = Math.max(0, Math.min(steps.length - 1, n + (+b.dataset.z)));
          zoom = steps[n];
          wrap.style.zoom = zoom / 100;
          paintPage();
          paintStatus();
        });
      }

      function paintCtrlHint() {
        groups.querySelectorAll(".hint").forEach((el) => el.classList.remove("hint"));
        node.querySelectorAll(".sim-tab.hint, .sim-key.hint").forEach((el) => el.classList.remove("hint"));
        if (!guided || cur >= crit.length) return;
        const checks = crit[cur].checks;
        const pulse = (sel2) => { const el = groups.querySelector(sel2); if (el) el.classList.add("hint"); };
        const key = (k) => { const el = node.querySelector(`[data-key="${k}"]`); if (el) el.classList.add("hint"); };
        const curTab = () => node.querySelector(`[data-tab="${tab}"]`);
        const startOps = checks.some((ck) => ["font", "size", "bold", "align"].includes(ck.op));
        const marginOps = checks.some((ck) => ck.op === "margins");
        if (startOps && tab !== "start") { const t2 = curTab(); if (t2) t2.classList.add("hint"); }
        if (marginOps && tab !== "layout") { const t2 = curTab(); if (t2) t2.classList.add("hint"); }
        if (tab === "start" || tab === "layout") {
          if (checks.some((ck) => ck.op === "font" || (ck.op === "size" && ck.block === undefined))) {
            key("a");
            if (checks.some((ck) => ck.op === "font")) pulse('[data-act="font"]');
            if (checks.some((ck) => ck.op === "size" && ck.block === undefined)) pulse('[data-act="size"]');
          }
          checks.forEach((ck) => {
            if (ck.op === "size" && Number.isInteger(ck.block)) pulse('[data-act="size"]');
            if (ck.op === "bold") { pulse('[data-act="bold"]'); key("b"); }
            if (ck.op === "align") { pulse(`[data-act="align:${ck.value}"]`); if (ck.value === "right") key("r"); }
            if (ck.op === "gap") key("enter");
            if (ck.op === "margins") pulse('[data-act="margins"]');
          });
        }
      }

      function refresh() {
        paintRibbon();
        paintPage();
        paintChecklist();
        paintPop();
        paintStatus();
        paintCtrlHint();
        if (flashSet.size) {
          setTimeout(() => { flashSet.clear(); page.querySelectorAll(".sim-line.did").forEach((el) => el.classList.remove("did")); }, 800);
        }
        if (!guided) {
          ctx.setProgress(passedCount() / crit.length);
          if (passedCount() >= crit.length) { if (give) { give.remove(); give = null; } paintDock(); }
        }
      }

      function probe() {
        const c = crit[cur];
        if (!c) return;
        if (critOK(c)) {
          simMsg("ok", `Passt. ${esc((c.task && c.task.probe) || "")}`);
          buzz(20);
          cur++;
          ctx.setProgress(cur / crit.length);
          paintTask();
          paintPage();
          paintCtrlHint();
          paintStatus();
          paintDock();
          const hl = page.querySelector(".sim-line.hint");
          if (hl) hl.scrollIntoView({ block: "nearest", behavior: reduced() ? "auto" : "smooth" });
          armGhost();
        } else {
          simMsg("no", `Noch nicht ganz. ${esc(c.hint || "Schau dir die Zeile nochmal an.")}`);
          buzz([30, 40, 30]);
          armGhost();
        }
      }

      function freeCheck() {
        const n = passedCount();
        const missing = crit.filter((c) => !critOK(c)).map((c) => c.label);
        simMsg(n === crit.length ? "ok" : "no", n === crit.length
          ? `Alles richtig. Der Brief ist fertig formatiert.`
          : `${n} von ${crit.length}. Noch offen: ${esc(missing.join(" · "))}`);
        buzz(n === crit.length ? 20 : [30, 40, 30]);
        ctx.setProgress(n / crit.length);
        if (give) { give.remove(); give = null; }
        if (n < crit.length) {
          give = h(`<button class="btn ghost">Abgeben · ${n}/${crit.length}</button>`);
          give.onclick = () => ctx.finish({ c: n, t: crit.length });
          ctx.dock.append(give);
        }
        paintDock();
      }

      function act(a) {
        if (a === "font") { pop = pop === "font" ? null : "font"; paintPop(); }
        else if (a === "size") { pop = pop === "size" ? null : "size"; paintPop(); }
        else if (a === "margins") { pop = pop === "margins" ? null : "margins"; paintPop(); }
        else if (a === "bold") toggleBold();
        else if (a === "size-") bumpSize(-1);
        else if (a === "size+") bumpSize(1);
        else if (a === "pilcrow") { pilcrow = !pilcrow; paintRibbon(); paintPage(); }
        else if (a.indexOf("align:") === 0) applyAlign(a.slice(6));
      }

      groups.addEventListener("click", (e) => {
        const b = e.target.closest("[data-act]");
        if (b && !b.disabled) act(b.dataset.act);
      });
      node.querySelectorAll(".sim-tab[data-tab]").forEach((b) => b.onclick = () => { tab = b.dataset.tab; pop = null; popMargins = null; paintRibbon(); paintPop(); paintCtrlHint(); });
      node.querySelectorAll(".sim-key").forEach((b) => b.onclick = () => {
        removeGhost(); armGhost();
        const k = b.dataset.key;
        if (k === "enter") keyEnter();
        else if (k === "back") keyBack();
        else if (k === "a") { sel = { all: true }; closePop(); refresh(); }
        else if (k === "b") toggleBold();
        else if (k === "r") applyAlign("right");
      });

      const onKey = (e) => {
        if (!node.isConnected) return;
        if ((e.ctrlKey || e.metaKey) && (e.key === "a" || e.key === "A")) { e.preventDefault(); removeGhost(); armGhost(); sel = { all: true }; refresh(); }
        else if ((e.ctrlKey || e.metaKey) && (e.key === "b" || e.key === "B")) { e.preventDefault(); removeGhost(); armGhost(); toggleBold(); }
        else if ((e.ctrlKey || e.metaKey) && (e.key === "r" || e.key === "R")) { e.preventDefault(); removeGhost(); armGhost(); applyAlign("right"); }
        else if ((e.ctrlKey || e.metaKey) && (e.key === "e" || e.key === "E")) { e.preventDefault(); removeGhost(); armGhost(); applyAlign("center"); }
        else if ((e.ctrlKey || e.metaKey) && (e.key === "l" || e.key === "L")) { e.preventDefault(); removeGhost(); armGhost(); applyAlign("left"); }
        else if (e.key === "Enter") { e.preventDefault(); keyEnter(); }
        else if (e.key === "Backspace") { e.preventDefault(); keyBack(); }
      };
      const onResize = () => paintPage();
      const onDown = () => poke();
      const onDragMove = (e) => {
        if (!drag) return;
        const el = document.elementFromPoint(e.clientX, e.clientY);
        const line = el && el.closest ? el.closest(".sim-line,.sim-gap") : null;
        if (!line) return;
        const i = +line.dataset.i;
        sel = drag.mode === "bottom"
          ? { a: drag.a0, b: Math.max(i, drag.a0) }
          : { a: Math.min(i, drag.b0), b: drag.b0 };
        paintSelClasses();
        paintHandles();
        paintStatus();
      };
      const onDragEnd = () => { if (drag) { drag = null; paintStatus(); } };
      document.addEventListener("keydown", onKey);
      window.addEventListener("resize", onResize);
      window.addEventListener("pointermove", onDragMove);
      window.addEventListener("pointerup", onDragEnd);
      node.addEventListener("pointerdown", onDown);
      document.body.classList.add("sim-on");

      const topbar = ctx.root.querySelector(".player-top");
      topbar.insertBefore(h(`<span class="sim-file"><b>W</b><span>${esc(step.file || "Brief.docx")} – Word</span></span>`), topbar.querySelector(".progress"));
      const statusEl = h(`<span class="sim-status"></span>`);
      ctx.dock.prepend(statusEl);
      cleanup = () => {
        document.body.classList.remove("sim-on");
        clearTimeout(idleTimer);
        removeGhost();
        document.removeEventListener("keydown", onKey);
        window.removeEventListener("resize", onResize);
        window.removeEventListener("pointermove", onDragMove);
        window.removeEventListener("pointerup", onDragEnd);
      };

      ctx.hintsFor = () => (guided && cur < crit.length ? [crit[cur].hint].filter(Boolean) : step.hints || []);
      ctx.hintKey = () => (guided ? "a" + cur : "frei");

      ctx.body.append(node);
      ctx.setProgress(0);
      paintTask();
      paintRibbon();
      paintPage();
      paintChecklist();
      paintStatus();
      paintCtrlHint();
      paintDock();
      if (step.intro) simMsg("info", esc(step.intro));
      armGhost();
    },

    /* PowerPoint-Simulation (app/sim-ppt.js): Folien aufbauen wie in PowerPoint, auch am Handy */
    ppt(step, ctx) {
      if (!window.LernraumSim || !window.LernraumSim.ppt) { ctx.body.append(h(`<p>${tr("Die Simulation konnte nicht geladen werden.")}</p>`)); ctx.action(`${tr("Weiter")} ${ICON.arrow}`, () => ctx.finish(true)); return; }
      cleanup = window.LernraumSim.ppt(step, ctx, { h, esc, ICON, toast, buzz, reduced });
    },

    /* Excel-Simulation (app/sim-xls.js): Tabellen, Formeln, Funktionen, Diagramme – auch am Handy */
    xls(step, ctx) {
      if (!window.LernraumSim || !window.LernraumSim.xls) { ctx.body.append(h(`<p>${tr("Die Simulation konnte nicht geladen werden.")}</p>`)); ctx.action(`${tr("Weiter")} ${ICON.arrow}`, () => ctx.finish(true)); return; }
      cleanup = window.LernraumSim.xls(step, ctx, { h, esc, ICON, toast, buzz, reduced });
    },

    /* Windows-Simulation (app/sim-win.js): Desktop, Startmenü, Datei-Explorer, Papierkorb – auch am Handy */
    win(step, ctx) {
      if (!window.LernraumSim || !window.LernraumSim.win) { ctx.body.append(h(`<p>${tr("Die Simulation konnte nicht geladen werden.")}</p>`)); ctx.action(`${tr("Weiter")} ${ICON.arrow}`, () => ctx.finish(true)); return; }
      cleanup = window.LernraumSim.win(step, ctx, { h, esc, ICON, toast, buzz, reduced });
    },

    /* Bestehendes Material */
    link(step, ctx) {
      /* Verweis auf einen anderen Kurs der App (href enthält #/f/…): im selben Tab öffnen, auch in der Einzeldatei */
      const inner = String(step.href || "").match(/#\/f\/[\w-]+(?:\/[\w-]+)?/);
      if (inner) {
        const target = findSubject(inner[0].split("/")[2]);
        ctx.body.append(h(`<div class="win material">
          <div class="bar"><span class="d"></span>${tr("Kurs")}<span class="r">${esc(target ? target.course || target.fach || "" : "")}</span></div>
          <div class="body"><p class="h2">${esc(target ? target.name : step.title)}</p><p>${esc(step.text || (target && target.description) || "")}</p></div>
        </div>`));
        ctx.setProgress(1);
        ctx.action(`${tr("Zum Kurs")} ${ICON.arrow}`, () => { progress.complete(ctx.key.split("/")[0], ctx.key.split("/")[1], +ctx.key.split("/")[2], true); location.hash = inner[0]; });
        return;
      }
      let href = "#";
      try { href = new URL(encodeURI(step.href), DATA.materialBase || location.href).href; } catch { /* ungültig */ }
      ctx.body.append(h(`<div class="win material">
        <div class="bar"><span class="d"></span>${tr("Material")}<span class="r">${tr("extern")}</span></div>
        <div class="body"><p class="h2">${esc(step.title)}</p><p>${esc(step.text || "")}</p>
        <a class="btn ghost block" href="${href}" target="_blank" rel="noopener">${tr("Material öffnen")} ${ICON.link}</a></div>
      </div>`));
      ctx.setProgress(1);
      ctx.action(`${tr("Erledigt")} ${ICON.check}`, () => ctx.finish(true));
    }
  };

  /* ── Endlos-Training (Zufallsaufgaben) ───────────────────── */
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const sig = (v) => (v > 0 ? "+ " + v : v < 0 ? "− " + Math.abs(v) : "0");
  const drillKey = (t) => "drill." + t.id;
  const drillStats = (t) => ({ rounds: 0, perfect: 0, streak: 0, best: 0, level: 1, ...store.get(drillKey(t), {}) });

  const DRILL_DATA = {
    companies: ["Autohaus Berger KG", "Bäckerei Sommer", "Fitnessstudio Vital", "Modehaus Kaya", "Getränkemarkt Olsen",
      "Hotel Seeblick", "Buchhandlung Fuchs", "Spedition Lange GmbH", "Elektromarkt Pixel", "Gartencenter Grünwerk",
      "Friseursalon Schnittig", "Möbelhaus Holzwerk", "Reisebüro Fernweh", "Drogerie Blau"],
    names: ["Herr Yilmaz", "Frau Novak", "Herr Becker", "Frau Schulz", "Herr Kowalski", "Frau Hoffmann", "Herr Ahmadi",
      "Frau Wagner", "Herr Petrović", "Frau Richter", "Herr Demir", "Frau Klein", "Herr Wolf", "Frau Şahin", "Herr Neumann", "Frau Braun"],
    out: ["geht in Rente", "geht in Elternzeit", "kündigt wegen eines Umzugs", "kündigt für ein Studium",
      "wechselt zu einem anderen Unternehmen", "scheidet aus Altersgründen aus"],
    in: ["wird nach der Ausbildung übernommen", "kommt aus der Elternzeit zurück", "hat einen Arbeitsvertrag unterschrieben und fängt bald an"],
    noise: ["war zwei Wochen krank, ist aber wieder da", "hat sich über den Dienstplan beschwert", "macht im Sommer drei Wochen Urlaub",
      "hat eine Fortbildung besucht", "hat Geburtstag gefeiert", "wünscht sich einen neuen Bürostuhl"],
    noiseFree: ["Ein Kunde hat den Service gelobt.", "Die Firma hat einen neuen Internetauftritt.", "Im Pausenraum steht eine neue Kaffeemaschine."]
  };

  function makeBedarfRound(level) {
    const D = DRILL_DATA;
    const company = pick(D.companies);
    let ist, ab, zu, delta;
    do {
      ist = rint(6, 40); ab = rint(1, 3); zu = rint(0, level === 3 ? 2 : 3);
      delta = level === 3 ? rint(-3, 3) : rint(0, 3);
    } while (ist - ab + zu <= 0 || ist + delta - (ist - ab + zu) === 0 || (level < 3 && ist + delta - (ist - ab + zu) < 0));
    const soll = ist + delta, zw = ist - ab + zu, nb = soll - zw;
    const names = shuffle(D.names);
    const lines = [];
    for (let k = 0; k < ab; k++) lines.push(`${names.pop()} ${pick(D.out)}.`);
    for (let k = 0; k < zu; k++) lines.push(`${names.pop()} ${pick(D.in)}.`);
    if (level === 3) {
      lines.push(`${names.pop()} ${pick(D.noise)}.`);
      if (Math.random() < .5) lines.push(pick(D.noiseFree));
    }
    let casehtml;
    if (level === 1) {
      casehtml = `<b>${esc(company)}</b><br><b>Ist-Bestand:</b> ${ist}<br><b>Abgänge:</b> ${ab}<br><b>Zugänge:</b> ${zu}<br><b>Soll-Bestand:</b> ${soll}`;
    } else {
      const sollTxt = level === 2
        ? `Insgesamt werden künftig <b>${soll} Beschäftigte</b> gebraucht.`
        : delta > 0 ? `Weil das Geschäft wächst, werden <b>${delta} zusätzliche Stellen</b> geschaffen.`
        : delta < 0 ? `Wegen sinkender Umsätze fallen <b>${-delta} Stellen</b> weg.`
        : `Die Zahl der Stellen bleibt gleich.`;
      casehtml = `<b>${esc(company)}</b> hat zurzeit <b>${ist} Beschäftigte</b>. ${shuffle(lines).map(esc).join(" ")} ${sollTxt}`;
    }
    const b = bedarf(ist, ab, zu, soll, { split: level === 3 });
    const calcStep = {
      type: "calc", title: company, case: casehtml, rows: b.rows,
      hints: (level > 1 ? ["Markiere im Kopf: Wer <b>geht</b> (Abgang)? Wer <b>kommt fest dazu</b> (Zugang)? Jede Person zählt 1." + (level === 3 ? " Krankheit, Urlaub oder Beschwerden ändern nichts!" : "")] : [])
        .concat(level === 3 ? [`Soll-Bestand = Ist + neue Stellen − wegfallende Stellen = <b>${ist} ${delta < 0 ? "−" : "+"} ${Math.abs(delta)}</b>`] : [])
        .concat(b.hints.slice(1)),
      result: `${company}: Personalbedarf ${sig(nb)}.`
    };
    const wrongNum = shuffle([...new Set([-nb, soll, zw].filter((x) => x !== nb))]).slice(0, 2);
    const absWrong = shuffle([...new Set([zw, soll, Math.abs(nb) + 1].filter((x) => x !== Math.abs(nb)))]).slice(0, 2);
    const sentStep = {
      type: "sentence", title: "Antwortsatz",
      case: `Bau den Antwortsatz für <b>${esc(company)}</b>.`,
      text: `Der Personalbedarf beträgt {*${sig(nb)}|${wrongNum.map(sig).join("|")}}. Das Ergebnis ist {*${nb > 0 ? "positiv" : "negativ"}|${nb > 0 ? "negativ" : "positiv"}}. ${company} muss {*${Math.abs(nb)}|${absWrong.join("|")}} ${Math.abs(nb) === 1 ? "Person" : "Personen"} {*${nb > 0 ? "einstellen" : "abbauen"}|${nb > 0 ? "abbauen" : "einstellen"}}.`,
      hints: ["Das Ergebnis steht in der letzten Zeile deines Rechenschemas.", "Positiv → es fehlen Leute → einstellen. Negativ → zu viele → abbauen."]
    };
    return { company, calcStep, sentStep };
  }

  /* ── Endlos-Training Zeitformen (Englisch) ────────────────────
     Themen-Feld: drill: "zeitformen", tenses: ["simple-present", …] (Reihenfolge egal).
     Eindeutigkeit: Jede Aufgabe hat ein Signalwort, das genau eine Zeitform verlangt. */
  const TENSES = {
    "simple-past": { name: "Simple Past", sig: ["yesterday", "last week", "two days ago", "last summer"],
      build: "Regelmäßig + ed, unregelmäßig eigene Form (go → went). Frage und Verneinung: did + Grundform." },
    "past-progressive": { name: "Past Progressive", sig: ["at eight o’clock last night", "at this time yesterday"],
      build: "was / were + Verb-ing." },
    "present-perfect": { name: "Present Perfect", sig: ["already"], negSig: ["yet"], qSig: ["yet"],
      build: "have / has + 3. Form (visited, written, gone)." },
    "simple-present": { name: "Simple Present", sig: ["every day", "every Saturday", "on Mondays", "every morning", "twice a week"],
      build: "he / she / it → Verb + s. Frage und Verneinung: do / does + Grundform." },
    "present-progressive": { name: "Present Progressive", sig: ["now", "right now", "at the moment"],
      build: "am / is / are + Verb-ing." },
    "will-future": { name: "will-Future", sig: ["tomorrow", "next week", "next summer"],
      build: "will + Grundform. Verneinung: won’t + Grundform." }
  };
  const TENSE_ORDER = Object.keys(TENSES);
  /* Paare, die im echten Englisch beide richtig sein können – nie gegeneinander abfragen */
  const CLASH = { "simple-past": ["past-progressive"], "past-progressive": ["simple-past"],
    "will-future": ["present-progressive"], "present-progressive": ["will-future"] };
  const rivals = (tn, list) => list.filter((x) => x !== tn && !(CLASH[tn] || []).includes(x));
  /* zwei falsche Optionen: zuerst aus pool, dann aus allen Zeitformen, dann Fehlerformen */
  function twoWrong(right, pool, tn, p, V, mode, render) {
    const fill = pool.concat(shuffle(rivals(tn, TENSE_ORDER)).map((x) => render(enForm(x, p, V, mode))), enErrors(tn, p, V, mode).map(render));
    return [...new Set(fill.filter((x) => x !== right))].slice(0, 2);
  }
  const EN_SUBJ = [["I", 1], ["you", 2], ["we", 2], ["they", 2], ["Harry", 3], ["Hermione", 3], ["Ron", 3], ["Neville", 3],
    ["Luna", 3], ["Harry and Ron", 2], ["the students", 2], ["Professor McGonagall", 3]];
  const EN_HERO = [["Harry", "he"], ["Ron", "he"], ["Neville", "he"], ["Hermione", "she"], ["Luna", "she"], ["Ginny", "she"]];
  const vb = (b, s, ing, past, pp, obj) => ({ b, s, ing, past, pp, obj });
  const EN_VERBS = [
    vb("play", "plays", "playing", "played", "played", "Quidditch"),
    vb("read", "reads", "reading", "read", "read", "a book"),
    vb("write", "writes", "writing", "wrote", "written", "a letter"),
    vb("visit", "visits", "visiting", "visited", "visited", "Hagrid"),
    vb("eat", "eats", "eating", "ate", "eaten", "breakfast in the Great Hall"),
    vb("watch", "watches", "watching", "watched", "watched", "the match"),
    vb("study", "studies", "studying", "studied", "studied", "for the exam"),
    vb("fly", "flies", "flying", "flew", "flown", "on a broom"),
    vb("clean", "cleans", "cleaning", "cleaned", "cleaned", "the classroom"),
    vb("drink", "drinks", "drinking", "drank", "drunk", "pumpkin juice"),
    vb("go", "goes", "going", "went", "gone", "to the library"),
    vb("make", "makes", "making", "made", "made", "a potion"),
    vb("feed", "feeds", "feeding", "fed", "fed", "the owls"),
    vb("carry", "carries", "carrying", "carried", "carried", "the books"),
    vb("buy", "buys", "buying", "bought", "bought", "sweets in Hogsmeade")
  ];
  const EN_STATE = [
    vb("know", "knows", "knowing", "knew", "known", "the answer"),
    vb("like", "likes", "liking", "liked", "liked", "pumpkin juice"),
    vb("want", "wants", "wanting", "wanted", "wanted", "a new broom"),
    vb("need", "needs", "needing", "needed", "needed", "help"),
    vb("understand", "understands", "understanding", "understood", "understood", "the question")
  ];
  const capF = (x) => x.charAt(0).toUpperCase() + x.slice(1);

  /* Verbform: aff/neg → String für die Lücke; q → [Hilfsverb, Rest] */
  function enForm(tn, p, V, mode) {
    const be = p === 1 ? "am" : p === 3 ? "is" : "are", beN = p === 1 ? "am not" : p === 3 ? "isn’t" : "aren’t";
    const was = p === 2 ? "were" : "was", wasN = p === 2 ? "weren’t" : "wasn’t";
    const have = p === 3 ? "has" : "have", haveN = p === 3 ? "hasn’t" : "haven’t";
    const F = {
      "simple-present": [p === 3 ? V.s : V.b, `${p === 3 ? "doesn’t" : "don’t"} ${V.b}`, [p === 3 ? "Does" : "Do", V.b]],
      "present-progressive": [`${be} ${V.ing}`, `${beN} ${V.ing}`, [capF(be), V.ing]],
      "simple-past": [V.past, `didn’t ${V.b}`, ["Did", V.b]],
      "present-perfect": [`${have} ${V.pp}`, `${haveN} ${V.pp}`, [capF(have), V.pp]],
      "past-progressive": [`${was} ${V.ing}`, `${wasN} ${V.ing}`, [capF(was), V.ing]],
      "will-future": [`will ${V.b}`, `won’t ${V.b}`, ["Will", V.b]]
    }[tn];
    return F[mode === "aff" ? 0 : mode === "neg" ? 1 : 2];
  }
  /* typische Fehlerformen (nur Stufe 3) */
  function enErrors(tn, p, V, mode) {
    const be = p === 1 ? "am" : p === 3 ? "is" : "are", was = p === 2 ? "were" : "was", have = p === 3 ? "has" : "have";
    const ed = V.b.endsWith("e") ? V.b + "d" : V.b + "ed";
    const E = {
      "simple-present": [[p === 3 ? V.b : V.s], [`${p === 3 ? "doesn’t" : "don’t"} ${V.s}`, `${p === 3 ? "don’t" : "doesn’t"} ${V.b}`], [[p === 3 ? "Does" : "Do", V.s], [p === 3 ? "Do" : "Does", V.b]]],
      "present-progressive": [[`${be} ${V.b}`, V.ing], [`${be} not ${V.b}`], [[capF(be), V.b]]],
      "simple-past": [[ed !== V.past ? ed : `was ${V.b}`], [`didn’t ${V.past}`], [["Did", V.past]]],
      "present-perfect": [[V.past !== V.pp ? `${have} ${V.past}` : `${have} ${V.b}`], [`${have} not ${V.b}`], [[capF(have), V.b]]],
      "past-progressive": [[`${was} ${V.b}`], [`${was} not ${V.b}`], [[capF(was), V.b]]],
      "will-future": [[`will ${V.s}`, `will ${V.ing}`], [`won’t ${V.s}`], [["Will", V.s]]]
    }[tn];
    return E[mode === "aff" ? 0 : mode === "neg" ? 1 : 2];
  }
  const enSig = (tn, mode) => pick((mode === "neg" && TENSES[tn].negSig) || (mode === "q" && TENSES[tn].qSig) || TENSES[tn].sig);

  function makeZeitformenRound(level, t) {
    const tenses = (t.tenses || ["simple-present", "present-progressive", "simple-past"]).filter((x) => TENSES[x]);
    const canState = tenses.includes("simple-present") && tenses.includes("present-progressive");
    const modes = level === 1 ? ["aff", "aff", "aff", "aff"] : shuffle(["aff", "neg", "q", level === 3 ? pick(["neg", "q"]) : "aff"]);
    const targets = shuffle(tenses.concat(tenses)).slice(0, 4);
    while (targets.length < 4) targets.push(pick(tenses));
    const verbs = shuffle(EN_VERBS);
    const stateIdx = level === 3 && canState ? modes.lastIndexOf("aff") : -1;
    const questions = targets.map((tn, k) => {
      const mode = modes[k];
      let V = verbs[k], tense = tn, stateTrap = false;
      if (k === stateIdx) { V = pick(EN_STATE); tense = "simple-present"; stateTrap = true; }
      let subj;
      do subj = pick(EN_SUBJ); while (mode === "q" && subj[0] === "I");
      const [S, p] = subj;
      const sig = stateTrap ? pick(TENSES["present-progressive"].sig) : enSig(tense, mode);
      const render = (f) => (mode === "q" ? `${f[0]} ${S} ${f[1]}` : f);
      const right = render(enForm(tense, p, V, mode));
      const others = rivals(tense, tenses).map((x) => render(enForm(x, p, V, mode))).filter((x) => x !== right);
      const errs = enErrors(tense, p, V, mode).map(render);
      let pool = level === 3 ? (others.length ? [pick(others)] : []).concat(shuffle(errs)) : shuffle(others).concat(shuffle(errs));
      if (stateTrap) pool = [render(enForm("present-progressive", p, V, mode))].concat(shuffle(errs));
      const wrong = twoWrong(right, pool, tense, p, V, mode, render);
      const options = shuffle([right].concat(wrong));
      const q = mode === "q" ? `____ ${V.obj} ${sig}?` : `${capF(S)} ____ ${V.obj} ${sig}.`;
      const name = TENSES[tense].name;
      return {
        q, options, answer: options.indexOf(right),
        hints: stateTrap
          ? [`${V.b} beschreibt Wissen oder ein Gefühl – es bekommt kein -ing, auch nicht bei „${sig}“.`]
          : [`Achte auf das Signalwort „${sig}“. Welche Zeitform passt?`, `${name}: ${TENSES[tense].build}`],
        explain: stateTrap ? `${V.b} bekommt kein -ing → Simple Present: ${right}.` : `${sig} → ${name}: ${right}.`
      };
    });

    /* Mini-Story: eine Person, mehrere Zeitformen, zeitlich geordnet */
    const [hero, pron] = pick(EN_HERO);
    const storyT = shuffle(tenses).slice(0, Math.min(3, tenses.length)).sort((a, b) => TENSE_ORDER.indexOf(a) - TENSE_ORDER.indexOf(b));
    const sv = shuffle(EN_VERBS);
    const negAt = level >= 2 ? rint(0, storyT.length - 1) : -1;
    const parts = [], expl = [];
    storyT.forEach((tn, k) => {
      const mode = k === negAt ? "neg" : "aff", V = sv[k];
      const right = enForm(tn, 3, V, mode);
      const pool = shuffle(rivals(tn, storyT).map((x) => enForm(x, 3, V, mode)).concat(level === 3 ? enErrors(tn, 3, V, mode) : []));
      const wrong = twoWrong(right, pool, tn, 3, V, mode, (f) => f);
      const sig = enSig(tn, mode);
      parts.push(`${k === 0 ? hero : capF(pron)} {*${right}|${wrong.join("|")}} ${V.obj} ${sig}.`);
      expl.push(`${sig} → ${TENSES[tn].name}`);
    });
    return {
      label: hero,
      phases: [
        { title: "Die richtige Form", step: { type: "quiz", title: "Die richtige Form", questions } },
        { title: "Mini-Story", step: {
          type: "sentence", title: "Mini-Story",
          case: `Erzähl die Geschichte von <b>${esc(hero)}</b>. Achte auf die Signalwörter.`,
          text: parts.join(" "),
          explain: expl.join(" · "),
          hints: ["Jeder Satz hat ein eigenes Signalwort – es entscheidet über die Zeitform.",
            storyT.map((tn) => `${TENSES[tn].name}: ${TENSES[tn].build}`).join(" ")]
        } }
      ]
    };
  }

  /* ── Endlos-Training Rückwärtskalkulation (GPU) ───────────────
     Alle Zwischenwerte sind exakt in Cent (keine Rundungsstreit): Der Generator sucht Zahlen, bei denen jede Stufe aufgeht.
     Stufe 1: Listenverkaufspreis → Barverkaufspreis · Stufe 2: bis zum Bezugspreis · Stufe 3: bis zum Listeneinkaufspreis. */
  const RW_PRODUCTS = ["Gaming-Maus", "Webcam", "Bluetooth-Lautsprecher", "Monitorständer", "Tastatur", "Powerbank", "USB-Hub", "Schreibtischlampe",
    "WLAN-Router", "Smartwatch", "Ladegerät", "Headset", "Laptop-Tasche", "Grafiktablett", "Mikrofon", "Fernbedienung"];
  const cent = (c) => (c / 100).toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " €";
  const f2 = (x) => (x / 100).toFixed(2).replace(".", ",");
  const step = (c, num, den) => (c * num) % den === 0 ? (c * num) / den : null;   // exakt oder null
  function makeRueckwaertsRound(level) {
    const product = pick(RW_PRODUCTS);
    for (let tries = 0; tries < 4000; tries++) {
      const r = pick([5, 10, 15, 20, 25]), sk = pick([2, 3, 4]), g = pick([10, 20, 25, 30]), k = pick([10, 20, 25, 30]);
      const L = rint(40, 600) * 100;                            // Cent: ganze Euro
      const Z = step(L, 100 - r, 100); if (Z == null) continue;
      const B = step(Z, 100 - sk, 100); if (B == null) continue;
      let S = null, Bz = null;
      if (level >= 2) { S = step(B, 100, 100 + g); if (S == null) continue; Bz = step(S, 100, 100 + k); if (Bz == null) continue; }
      let E = null;
      if (level === 3) {
        const rl = pick([10, 20, 25]), sl = pick([2, 4, 5]);
        const ok = [];
        for (let bk = Math.round(Bz * .04 / 10) * 10; bk <= Bz * .15; bk += 10) {
          const BE = Bz - bk, ZE = step(BE, 100, 100 - sl); if (ZE == null) continue;
          const LE = step(ZE, 100, 100 - rl); if (LE == null) continue;
          ok.push({ bk, BE, ZE, LE, rl, sl });
        }
        if (!ok.length) continue;
        E = pick(ok);
      }
      const rows = [{ label: "Listenverkaufspreis (netto)", value: L / 100 }];
      const fac = (p) => (((100 - p) / 100).toFixed(2)).replace(".", ",");
      const div = (p) => (((100 + p) / 100).toFixed(2)).replace(".", ",");
      /* typische Fehlrechnungen je Zeile, damit das Feedback sie benennen kann (Werte in €) */
      const dg = (prevC, wrongC, hint) => ({ value: Math.round(wrongC) / 100, hint });
      rows.push({ label: `× ${fac(r)}  → Zielverkaufspreis`, value: Z / 100, sum: true, diag: [dg(L, L / ((100 - r) / 100), "Hier malnehmen, nicht teilen: Der Rabatt steckt schon im Preis."), dg(L, L * (100 + r) / 100, "Der Rabatt wird abgezogen: Faktor 100 % − Rabatt, nicht 100 % + Rabatt.")] });
      rows.push({ label: `× ${fac(sk)}  → Barverkaufspreis`, value: B / 100, sum: true, diag: [dg(Z, Z / ((100 - sk) / 100), "Hier malnehmen, nicht teilen: Das Skonto steckt schon im Preis."), dg(Z, Z * (100 + sk) / 100, "Das Skonto wird abgezogen: Faktor 100 % − Skonto.")] });
      let ans = B, ansName = "Barverkaufspreis", wrong, sentence, hints, caseTxt;
      const cond = [`<b>Kundenrabatt:</b> ${r} %`, `<b>Kundenskonto:</b> ${sk} %`];
      if (level >= 2) {
        rows.push({ label: `÷ ${div(g)}  → Selbstkosten`, value: S / 100, sum: true, diag: [dg(B, B * (100 - g) / 100, "Aufschläge rechnest du rückwärts durch Teilen, nicht durch Abziehen der Prozente."), dg(B, B * (100 + g) / 100, "Rückwärts wird geteilt (÷ 1 + Prozentsatz), nicht malgenommen.")] });
        rows.push({ label: `÷ ${div(k)}  → Bezugspreis (höchstens)`, value: Bz / 100, sum: true, diag: [dg(S, S * (100 - k) / 100, "Gemeinkosten sind ein Aufschlag: rückwärts teilen, nicht Prozente abziehen."), dg(S, S * (100 + k) / 100, "Rückwärts wird geteilt (÷ 1 + Prozentsatz), nicht malgenommen.")] });
        cond.push(`<b>Gewinnaufschlag:</b> ${g} %`, `<b>Gemeinkosten:</b> ${k} %`);
        ans = Bz; ansName = "Bezugspreis";
      }
      if (level === 3) {
        rows[rows.length - 1].label = `÷ ${div(k)}  → Bezugspreis`;
        rows.push({ label: `− ${f2(E.bk)} € Bezugskosten  → Bareinkaufspreis`, value: E.BE / 100, sum: true, diag: [dg(Bz, Bz + E.bk, "Rückwärts werden die Bezugskosten abgezogen, nicht addiert.")] });
        rows.push({ label: `÷ ${fac(E.sl)}  → Zieleinkaufspreis`, value: E.ZE / 100, sum: true, diag: [dg(E.BE, E.BE * (100 - E.sl) / 100, "Das Lieferantenskonto rechnest du rückwärts durch Teilen (÷ Faktor), nicht mit Malnehmen.")] });
        rows.push({ label: `÷ ${fac(E.rl)}  → Listeneinkaufspreis (höchstens)`, value: E.LE / 100, sum: true, diag: [dg(E.ZE, E.ZE * (100 - E.rl) / 100, "Den Lieferantenrabatt rechnest du rückwärts durch Teilen (÷ Faktor), nicht mit Malnehmen.")] });
        cond.push(`<b>Bezugskosten:</b> ${cent(E.bk)}`, `<b>Lieferantenskonto:</b> ${E.sl} %`, `<b>Lieferantenrabatt:</b> ${E.rl} %`);
        ans = E.LE; ansName = "Listeneinkaufspreis";
      }
      const w1 = level === 1 ? Math.round(L * (100 - r - sk) / 100) : level === 2 ? Math.round(B * (100 - g) / 100 * (100 - k) / 100) : Bz;
      const w2 = level === 1 ? Z : level === 2 ? S : E.BE;
      wrong = [...new Set([w1, w2].filter((x) => x !== ans))];
      while (wrong.length < 2) wrong.push(Math.round(ans * (wrong.length ? 1.1 : .9) / 100) * 100 + 1);
      wrong = wrong.slice(0, 2);
      const goal = level === 1 ? "den <b>Barverkaufspreis</b>" : level === 2 ? "wie viel die Ware beim Einkauf <b>höchstens</b> kosten darf (Bezugspreis)" : "den <b>Listeneinkaufspreis</b> (höchstens)";
      caseTxt = `Mediaworld e. K. kann den Artikel <b>${esc(product)}</b> für einen <b>Listenverkaufspreis (netto) von ${cent(L)}</b> verkaufen.<br>${cond.join(" · ")}<br><br>Berechne rückwärts${level === 2 ? "," : ""} ${goal}.`;
      const walk = rows.slice(1).map((x) => `${x.label.split("→")[0].trim()} = ${cent(Math.round(x.value * 100))}`).join(" → ");
      hints = [
        "Rückwärts gehst du Stufe für Stufe nach unten. Nachlässe (Rabatt, Skonto) steckst du schon im Preis: × (100 % − Prozentsatz).",
        level === 1 ? `Rabatt ${r} % → × ${fac(r)}. Skonto ${sk} % → × ${fac(sk)}.`
          : "Zuerst Rabatt und Skonto mit dem Faktor, dann Gewinn und Gemeinkosten: Aufschläge teilst du (÷ 1 + Prozentsatz)." + (level === 3 ? " Danach: Bezugskosten abziehen, Lieferantenskonto und -rabatt durch den Faktor teilen." : ""),
        "Aufschläge und Skonto/Rabatt des Lieferanten werden rückwärts <b>geteilt</b> – nicht abgezogen.",
        `Lösungsweg: ${cent(L)} → ${walk}`
      ];
      const t1 = `{*${cent(ans)}|${wrong.map(cent).join("|")}}`;
      sentence = level === 1
        ? `Der Barverkaufspreis der ${product} beträgt ${t1}. Rabatt und Skonto rechnet man rückwärts {*mit dem Faktor (× 0,9 …)|durch Abziehen der Prozente}. Der Rabatt steckt schon {*im Listenverkaufspreis|im Bezugspreis}.`
        : level === 2
        ? `Die ${product} darf beim Einkauf höchstens ${t1} kosten. Gewinn und Gemeinkosten rechnet man rückwärts {*durch Teilen|durch Abziehen}. Dieser Preis heißt {*Bezugspreis|Listenverkaufspreis}.`
        : `Der Listeneinkaufspreis darf höchstens ${t1} betragen. Die Bezugskosten werden rückwärts {*abgezogen|addiert}. Lieferantenrabatt und -skonto rechnet man {*durch Teilen|durch Abziehen} zurück.`;
      return {
        label: product,
        phases: [
          { title: "Rückwärts rechnen", step: { type: "calc", title: product, decimals: 2, case: caseTxt, rows, hints, result: `${product}: ${ansName} ${cent(ans)}.` } },
          { title: "Antwortsatz bauen", step: { type: "sentence", title: "Antwortsatz", case: `Bau den Antwortsatz für den Artikel <b>${esc(product)}</b>.`, text: sentence,
            hints: ["Das Ergebnis steht in der letzten Zeile deines Rechenschemas.", "Aufschläge werden rückwärts geteilt, nicht abgezogen."] } }
        ]
      };
    }
    throw new Error("Rückwärtskalkulation: keine passenden Zahlen gefunden");
  }

  const DRILLS = {
    bedarf: {
      make: (level) => {
        const r = makeBedarfRound(level);
        return { label: r.company, phases: [{ title: "Personalbedarf berechnen", step: r.calcStep }, { title: "Antwortsatz bauen", step: r.sentStep }] };
      },
      levels: [
        { n: 1, name: "Zahlen", text: "Ist, Abgänge, Zugänge und Soll stehen direkt da. Ideal zum Einstieg." },
        { n: 2, name: "Fall", text: "Eine kurze Geschichte mit Namen. Du liest Abgänge und Zugänge selbst heraus." },
        { n: 3, name: "Profi", text: "Mit Ablenkern, Ersatz- und Neubedarf. Das Ergebnis kann auch negativ sein." }
      ]
    },
    rueckwaerts: {
      make: (level) => makeRueckwaertsRound(level),
      levels: [
        { n: 1, name: "Nachlässe", text: "Vom Listenverkaufspreis zurück zum Barverkaufspreis: Rabatt und Skonto." },
        { n: 2, name: "Bezugspreis", text: "Dazu Gewinn und Gemeinkosten: Wie viel darf die Ware beim Einkauf höchstens kosten?" },
        { n: 3, name: "Profi", text: "Bis zum Listeneinkaufspreis – mit Bezugskosten, Lieferantenskonto und Lieferantenrabatt." }
      ]
    },
    zeitformen: {
      make: makeZeitformenRound,
      levels: [
        { n: 1, name: "Signalwörter", text: "Ein Satz, ein Signalwort, die richtige Zeitform. Nur Aussagesätze." },
        { n: 2, name: "Fragen & Verneinung", text: "Jetzt auch mit don’t, didn’t, isn’t … und Fragen mit Do, Did, Is …" },
        { n: 3, name: "Profi", text: "Mit typischen Fehlern als Falle (doesn’t plays, didn’t went) und Verben ohne -ing wie know." }
      ]
    }
  };

  function viewDrillIntro(s, t) {
    const ds = drillStats(t);
    const LEVELS = (DRILLS[t.drill] || DRILLS.bedarf).levels;
    const back = backOf(s, t);
    const v = h(`<main class="view no-tabbar">
      <div class="topstrip"><a class="icon-btn" href="${back}" aria-label="Zurück">${ICON.back}</a><span class="tag-box"><span class="sq"></span>${esc(t.kicker || "Training")}</span>${qrButton(s, t)}</div>
      <h1 class="display" style="margin-top:26px;${titleFit(t.title, "clamp(44px,13vw,72px)")}">${esc(t.title)}</h1>
      <p class="lead" style="margin-top:14px">${esc(t.description || "")}</p>
      <div class="stat-row" style="margin-top:22px">
        <div class="stat"><div class="v">${ds.rounds}</div><div class="k">${tr("gelöst")}</div></div>
        <div class="stat"><div class="v">${ds.perfect}</div><div class="k">${tr("perfekt")}</div></div>
        <div class="stat"><div class="v">${ds.best}</div><div class="k">${tr("beste Serie")}</div></div>
      </div>
      <p class="section-head">${tr("Stufe wählen")}</p>
      <div class="topics" id="levels"></div>
    </main>`);
    const box = v.querySelector("#levels");
    LEVELS.forEach((L) => {
      const a = h(`<a class="win topic-win ${ds.level === L.n ? "done" : ""}" href="#/f/${s.id}/${t.id}/0">
        <div class="bar"><span class="d"></span>${tr("Stufe")} ${L.n}<span class="r">${ds.level === L.n ? tr("zuletzt gewählt") : ""}</span></div>
        <div class="body"><span class="title">${L.name}</span><span class="meta">${L.text}</span></div></a>`);
      a.addEventListener("click", () => { const d = drillStats(t); d.level = L.n; store.set(drillKey(t), d); });
      box.append(a);
    });
    return v;
  }

  function viewDrill(s, t) {
    const D = DRILLS[t.drill];
    if (!D) { location.hash = `#/f/${s.id}`; return h("<div></div>"); }
    const LEVELS = D.levels;
    let level = Math.min(drillStats(t).level, LEVELS.length);
    let round, phase, scores;
    const v = h(`<main class="player">
      <div class="player-top">
        <a class="icon-btn exit-btn" href="#/f/${s.id}/${t.id}" aria-label="Training beenden">${ICON.close}</a>
        <div class="progress"><i></i><i></i><i></i></div>
        <button class="icon-btn reset-btn" id="resetBtn" aria-label="Runde neu starten" title="Runde neu starten">${ICON.reset}</button>
        <button class="icon-btn help-btn" id="helpBtn" aria-label="Ich brauche Hilfe">${ICON.help}</button>
      </div>
      <header class="player-head"><p class="eyebrow" id="eb"></p><h1 class="h1" id="ttl"></h1></header>
      <section class="player-body"></section>
      <div class="dock"><div class="dock-inner"><button class="btn block" id="act"></button></div></div>
    </main>`);
    const body = v.querySelector(".player-body");
    const btn = v.querySelector("#act");
    const bars = v.querySelectorAll(".progress i");
    const ctx = {
      body, root: v, dock: v.querySelector(".dock-inner"),
      setProgress(f) { bars[phase].style.setProperty("--f", Math.max(0, Math.min(1, f))); },
      action(label, fn, { enabled = true, variant = "" } = {}) { btn.innerHTML = label; btn.disabled = !enabled; btn.className = "btn block " + variant; btn.onclick = fn; },
      finish(score) { scores.push(score); buzz(15); show(phase + 1); },
      key: "drill", hintsFor: null, hintKey: () => "0", revealed: {}, exam: false
    };
    const current = () => round.phases[phase].step;
    ctx.openHelp = (tab) => openHelp(s, t, current(), ctx, tab);
    v.querySelector("#helpBtn").onclick = () => ctx.openHelp();
    v.querySelector("#resetBtn").onclick = () => {
      scores = [];
      bars.forEach((b) => b.style.setProperty("--f", 0));
      buzz(10);
      show(0);
      toast("› " + tr("Runde neu gestartet"));
    };

    function reset() {
      if (cleanup) { cleanup(); cleanup = null; }
      body.replaceChildren();
      [...ctx.dock.children].forEach((c) => { if (c !== btn) c.remove(); });
      v.classList.remove("has-pad");
      ctx.revealed = {};
      window.scrollTo(0, 0);
    }
    function newRound() {
      round = D.make(level, t);
      scores = [];
      bars.forEach((b) => b.style.setProperty("--f", 0));
      show(0);
    }
    function show(ph) {
      phase = ph;
      reset();
      const ds = drillStats(t);
      bars.forEach((b, k) => { if (k < ph) b.style.setProperty("--f", 1); });
      v.querySelector("#eb").textContent = `${tr("Stufe")} ${level} · ${LEVELS[level - 1].name} · ${tr("Aufgabe")} ${ds.rounds + 1}`;
      const end = ph >= round.phases.length;
      v.querySelector("#helpBtn").hidden = end;
      v.querySelector("#resetBtn").hidden = end;
      ctx.dock.classList.remove("col");
      if (end) return result();
      const P = round.phases[ph];
      v.querySelector("#ttl").textContent = P.title;
      PLAYERS[P.step.type](P.step, ctx);
    }
    function result() {
      const c = scores.reduce((a, x) => a + x.c, 0), n = scores.reduce((a, x) => a + x.t, 0);
      const perfect = c === n;
      const ds = drillStats(t);
      ds.rounds++; if (perfect) { ds.perfect++; ds.streak++; } else ds.streak = 0;
      ds.best = Math.max(ds.best, ds.streak); ds.level = level;
      store.set(drillKey(t), ds);
      bars[bars.length - 1].style.setProperty("--f", 1);
      v.querySelector("#ttl").textContent = tr(perfect ? "Perfekt!" : "Geschafft.");
      const suggestUp = perfect && ds.streak > 0 && ds.streak % 3 === 0 && level < LEVELS.length;
      body.append(h(`<div>
        <p class="finish-num" style="margin-top:8px">${c}<small>/${n}</small></p>
        <div class="stat-row" style="margin-top:22px">
          <div class="stat"><div class="v">${ds.rounds}</div><div class="k">${tr("gelöst")}</div></div>
          <div class="stat"><div class="v">${ds.streak}</div><div class="k">${tr("Serie")}</div></div>
          <div class="stat"><div class="v">${ds.best}</div><div class="k">${tr("Rekord")}</div></div>
        </div>
        ${suggestUp ? `<div class="term"><span class="ln p">$ level-check …</span><span class="ln">› <span class="ok">3 perfekte Runden in Folge.</span> Bereit für Stufe ${level + 1} (${LEVELS[level].name})?</span></div>` : ""}
        ${!perfect ? `<div class="term"><span class="ln p">$ tipp</span><span class="ln">› ${tr("Schau dir die grünen Korrekturen nochmal an – oder öffne den Merkkasten über den ?-Knopf.")}</span></div>` : ""}
      </div>`));
      if (perfect) { buzz([20, 60, 20]); if (ds.streak % 3 === 0) confetti(); }
      if (suggestUp) {
        const up = h(`<button class="btn pink block">${tr("Stufe {n} starten", { n: level + 1 })} ${ICON.arrow}</button>`);
        up.onclick = () => { level++; const d = drillStats(t); d.level = level; store.set(drillKey(t), d); newRound(); };
        ctx.dock.prepend(up);
        ctx.dock.classList.add("col");
        ctx.action(tr("Gleiche Stufe weiter"), () => { ctx.dock.classList.remove("col"); newRound(); }, { variant: "ghost" });
      } else {
        ctx.dock.classList.remove("col");
        ctx.action(`${tr("Neue Aufgabe")} ${ICON.arrow}`, newRound);
      }
    }
    newRound();
    return v;
  }

  /* ── Fehler-Stapel ──────────────────────────────────────────
     Eigene Übungsrunde aus allen falsch gelösten Aufgaben. Ein Durchgang je Aufgabe, danach wandert Richtiges aus dem Stapel. */
  function viewFehler(cfg = {}) {
    const W = !!cfg.wdh, LABEL = tr(W ? "Heute wiederholen" : "Fehler-Stapel");
    const gs = W ? wdh.groups() : fehler.groups();
    const total = gs.reduce((a, g) => a + g.n, 0);
    const v = h(`<main class="player">
      <div class="player-top">
        <a class="icon-btn exit-btn" href="#/" aria-label="${tr("Schließen")}">${ICON.close}</a>
        <div class="progress">${gs.map(() => "<i></i>").join("") || "<i></i>"}</div>
        <button class="icon-btn help-btn" id="helpBtn" aria-label="${tr("Ich brauche Hilfe")}" hidden>${ICON.help}</button>
      </div>
      <header class="player-head"><p class="eyebrow" id="eb">${LABEL}</p><h1 class="h1" id="ttl"></h1></header>
      <section class="player-body"></section>
      <div class="dock"><div class="dock-inner"><button class="btn block" id="act"></button></div></div>
    </main>`);
    const body = v.querySelector(".player-body"), btn = v.querySelector("#act"), bars = v.querySelectorAll(".progress i");
    const ttl = v.querySelector("#ttl"), eb = v.querySelector("#eb"), help = v.querySelector("#helpBtn");
    let phase = 0, solved = 0, cur = null;
    const ctx = {
      body, root: v, dock: v.querySelector(".dock-inner"),
      setProgress(f) { if (bars[phase]) bars[phase].style.setProperty("--f", Math.max(0, Math.min(1, f))); },
      action(label, fn, { enabled = true, variant = "" } = {}) { btn.innerHTML = label; btn.disabled = !enabled; btn.className = "btn block " + variant; btn.onclick = fn; },
      finish(score) {
        const before = cur.n;
        if (!W) fehler.settle(cur, score);
        const left = typeof score === "object" && score.c < score.t ? (cur.parts ? fehler.wrongOf(cur.play, cur.parts, score).length : 1) : 0;
        solved += before - left;
        buzz(15);
        show(phase + 1);
      },
      key: "fehler", hintsFor: null, hintKey: () => "0", revealed: {}, exam: false
    };
    ctx.openHelp = (tab) => cur && openHelp(cur.s, cur.t, cur.play, ctx, tab);
    help.onclick = () => ctx.openHelp();

    function reset() {
      if (cleanup) { cleanup(); cleanup = null; }
      body.replaceChildren();
      [...ctx.dock.children].forEach((c) => { if (c !== btn) c.remove(); });
      v.classList.remove("has-pad");
      ctx.revealed = {};
      ctx.hintsFor = null;
      window.scrollTo(0, 0);
    }
    function intro() {
      reset();
      help.hidden = true;
      ttl.textContent = W ? tr(gs.length === 1 ? "1 Thema ist dran" : "{n} Themen sind dran", { n: gs.length }) : tr(total === 1 ? "Deine 1 Baustelle" : "Deine {n} Baustellen", { n: total });
      body.append(h(`<div><p class="lead">${W ? tr("Wenige Fragen aus Themen, die du schon geschafft hast. Das festigt, was du gelernt hast.") : tr("Hier liegt, was noch nicht geklappt hat. Richtig gelöste Aufgaben verschwinden aus dem Stapel.")}</p>
        <div class="list fehler-list">${gs.map((g) => `<div class="list-row"><span>${esc(g.t.title)}<small class="s-sub">${esc(g.s.course || g.s.name)} · ${esc(STEP_LABEL[g.step.type] || "")}</small></span><span class="v">${g.n}</span></div>`).join("")}</div></div>`));
      ctx.action(`${tr("Los geht's")} ${ICON.arrow}`, () => show(0));
    }
    function show(ph) {
      phase = ph;
      reset();
      bars.forEach((b, k) => { if (k < ph) b.style.setProperty("--f", 1); });
      if (ph >= gs.length) return result();
      cur = gs[ph];
      help.hidden = false;
      eb.textContent = `${LABEL} · ${ph + 1}/${gs.length} · ${cur.t.title}`;
      ttl.textContent = cur.step.title || STEP_LABEL[cur.step.type] || "";
      PLAYERS[cur.step.type](cur.play, ctx);
    }
    function result() {
      help.hidden = true;
      if (W) {
        wdh.done(gs);
        bars.forEach((b) => b.style.setProperty("--f", 1));
        ttl.textContent = tr("Wiederholt.");
        buzz([20, 60, 20]);
        body.append(h(`<div><p class="finish-num" style="margin-top:8px">${solved}<small>/${total}</small></p>
          <p class="lead">${tr("{a} von {b} richtig. Die nächste Wiederholung kommt in ein paar Tagen automatisch.", { a: solved, b: total })}</p></div>`));
        ctx.dock.classList.remove("col");
        ctx.action(`${tr("Zur Startseite")} ${ICON.arrow}`, () => { location.hash = "#/"; });
        return;
      }
      const left = fehler.count();
      bars.forEach((b) => b.style.setProperty("--f", 1));
      ttl.textContent = tr(left ? "Geschafft – fast." : "Stapel leer.");
      if (!left) { buzz([20, 60, 20]); confetti(); }
      body.append(h(`<div>
        <p class="finish-num" style="margin-top:8px">${solved}<small>/${total}</small></p>
        <p class="lead">${tr(left ? "{a} Aufgaben gelöst. {b} bleiben im Stapel – die kommen beim nächsten Mal dran." : "Alles gelöst. Nichts mehr im Stapel.", { a: solved, b: left })}</p></div>`));
      ctx.dock.classList.remove("col");
      if (left) ctx.action(`${tr("Nochmal")} ${ICON.arrow}`, () => render());
      else ctx.action(`${tr("Zur Startseite")} ${ICON.arrow}`, () => { location.hash = "#/"; });
    }
    if (!gs.length) {
      ttl.textContent = tr(W ? "Heute ist nichts dran." : "Stapel leer.");
      body.append(h(`<p class="lead">${tr(W ? "Du hast alles wiederholt. Neue Themen kommen ein paar Tage nach dem Abschluss dazu." : "Gerade ist nichts im Stapel. Falsch gelöste Aufgaben landen automatisch hier.")}</p>`));
      ctx.action(`${tr("Zur Startseite")} ${ICON.arrow}`, () => { location.hash = "#/"; });
    } else intro();
    return v;
  }

  /* ── QR-Codes ─────────────────────────────────────────────── */
  function appUrl(hash) {
    const base = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : DATA.publicUrl;
    return base + hash;
  }
  function matUrl(href) {
    try { return new URL(encodeURI(href), DATA.materialBase).href; } catch { return "#"; }
  }
  function qrSvg(text) {
    if (typeof qrcode !== "function") return `<p class="hint">QR-Code nicht verfügbar.</p>`;
    const q = qrcode(0, "M");
    q.addData(text);
    q.make();
    return q.createSvgTag({ cellSize: 8, margin: 2, scalable: true, alt: "QR-Code" });
  }
  function qrButton(s, t) {
    if (!isTeacher()) return "";
    return `<button class="icon-btn" data-qr="${esc(s.id)}/${esc(t.id)}" aria-label="QR-Code für diese Übung">${ICON.qr}</button>`;
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-qr]");
    if (!b) return;
    const [sid, tid] = b.dataset.qr.split("/");
    const s = findSubject(sid), t = findTopic(s, tid);
    if (t) openQR(t.title, appUrl(`#/f/${s.id}/${t.id}`), `${s.course || s.name} · ${t.kicker || ""}`);
  });

  function openQR(title, url, sub) {
    if (document.querySelector(".sheet-back")) return;
    const offline = !/^https?:$/.test(location.protocol);
    const back = h(`<div class="sheet-back">
      <div class="sheet win" role="dialog" aria-modal="true" aria-label="QR-Code">
        <div class="bar"><span class="d"></span>QR-Code<button class="r sheet-x" aria-label="Schließen">✕ schließen</button></div>
        <div class="sheet-body qr-sheet">
          <div class="qr-box">${qrSvg(url)}</div>
          <p class="eyebrow" style="margin-top:14px">${esc(sub || "")}</p>
          <p class="h2" style="margin-top:6px">${esc(title)}</p>
          <p class="qr-url">${esc(url)}</p>
          ${offline ? `<p class="hint">Der Code führt zur Online-Version der App.</p>` : ""}
          <div class="qr-actions">
            <button class="btn pink" id="beamer">Beamer-Ansicht</button>
            <button class="btn ghost" id="copy">Link kopieren</button>
          </div>
        </div>
      </div>
    </div>`);
    const close = () => { document.removeEventListener("keydown", onEsc); back.remove(); };
    const onEsc = (e) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", onEsc);
    back.addEventListener("click", (e) => { if (e.target === back) close(); });
    back.querySelector(".sheet-x").onclick = close;
    back.querySelector("#copy").onclick = async () => {
      try { await navigator.clipboard.writeText(url); toast("› Link kopiert"); }
      catch { const r = document.createRange(); r.selectNodeContents(back.querySelector(".qr-url")); getSelection().removeAllRanges(); getSelection().addRange(r); toast("› Link markiert – jetzt kopieren"); }
    };
    back.querySelector("#beamer").onclick = () => {
      const full = h(`<div class="qr-full" role="dialog" aria-label="QR-Code groß">
        <div class="qr-full-in">
          <div class="qr-box">${qrSvg(url)}</div>
          <div class="qr-full-txt"><p class="eyebrow">${esc(sub || "")}</p><p class="display">${esc(title)}</p>
            <p class="qr-url">${esc(url.replace(/^https?:\/\//, ""))}</p><p class="hint">Mit der Handykamera scannen · Tippen zum Schließen</p></div>
        </div></div>`);
      full.onclick = () => full.remove();
      document.body.append(full);
      try { full.requestFullscreen && full.requestFullscreen().catch(() => {}); } catch { /* optional */ }
    };
    document.body.append(back);
    back.querySelector(".sheet-x").focus();
    const prev = cleanup;
    cleanup = () => { close(); document.querySelectorAll(".qr-full").forEach((x) => x.remove()); prev && prev(); };
  }

  /* Übersicht für Lehrkräfte: alle QR-Codes */
  function viewQR() {
    const v = h(`<main class="view">
      <div class="topstrip"><a class="icon-btn" href="#/" aria-label="Zurück">${ICON.back}</a><span class="tag-box ink"><span class="sq"></span>Für Lehrkräfte</span></div>
      <h1 class="display" style="margin-top:24px">QR-Codes.<small>Für jede Übung und jedes Material. Tippe auf den QR-Knopf, dann auf „Beamer-Ansicht“ – die Schüler scannen mit der Handykamera und landen direkt in der Übung.</small></h1>
      <p class="section-head">Klassen</p>
      <div class="list mat-list" id="klassen-qr"></div>
      <div id="list"></div>
    </main>`);
    const list = v.querySelector("#list");
    const kq = v.querySelector("#klassen-qr");
    kq.append(h(`<a class="list-row" href="#/qr/druck"><span>Druckblatt: alle Klassen auf einer Seite</span><span class="v">→</span></a>`));
    const addRow = (box, title, sub, url) => {
      const row = h(`<div class="list-row mat-row"><span class="mat-open"><span>${esc(title)}</span></span>
        <button class="icon-btn small" aria-label="QR-Code für ${esc(title)}">${ICON.qr}</button></div>`);
      row.querySelector("button").onclick = () => openQR(title, url, sub);
      box.append(row);
    };
    allKlassen().forEach((k) => addRow(kq, `Klasse ${k}`, "Stellt die Klasse ein und öffnet „Jetzt dran“", appUrl(`#/k/${k}`)));
    allSubjects().forEach((s) => {
      list.append(h(`<p class="section-head">${esc(s.fach || "")} · ${esc(s.materials ? "Materialien" : s.course || s.name)}</p>`));
      const box = h(`<div class="list mat-list"></div>`);
      if (!s.materials) addRow(box, `Ganzer Kurs: ${s.name}`, s.course || s.name, appUrl(SINGLE ? "#/" : `#/f/${s.id}`));
      s.topics.forEach((t) => addRow(box, t.title, `${s.course || s.fach} · ${t.kicker || t.group || ""}`, t.href ? matUrl(t.href) : appUrl(`#/f/${s.id}/${t.id}`)));
      list.append(box);
    });
    return v;
  }

  /* Druckblatt: ein QR-Code je Klasse, Graustufen, eine A4-Seite. Der Link enthält nur das Klassenkürzel, keine Personendaten. */
  function viewQRPrint() {
    const ks = allKlassen();
    const v = h(`<main class="view print-view">
      <div class="topstrip no-print"><a class="icon-btn" href="#/qr" aria-label="Zurück">${ICON.back}</a><span class="tag-box ink"><span class="sq"></span>Druckblatt</span></div>
      <h1 class="display no-print" style="margin-top:24px">Klassen-QR.<small>Ausdrucken, aufhängen oder am Beamer zeigen. Wer scannt, bekommt seine Klasse gespeichert und landet bei „Jetzt dran“. Es werden keine Daten übertragen.</small></h1>
      <p class="no-print"><button class="btn pink" id="prn">Drucken ${ICON.arrow}</button></p>
      <section class="print-sheet">
        <header class="ps-head"><p class="ps-title">Lernraum</p><p class="ps-sub">Mit der Handykamera scannen, deine Klasse ist gespeichert.</p></header>
        <div class="ps-grid"></div>
        <footer class="ps-foot">${esc(appUrl("").replace(/^https?:\/\//, "").replace(/#.*$/, ""))}</footer>
      </section>
    </main>`);
    const grid = v.querySelector(".ps-grid");
    ks.forEach((k) => grid.append(h(`<figure class="ps-card"><div class="qr-box">${qrSvg(appUrl(`#/k/${k}`))}</div><figcaption>${esc(k)}</figcaption></figure>`)));
    v.querySelector("#prn").onclick = () => window.print();
    return v;
  }

  /* ── Hilfe ──────────────────────────────────────────────── */
  function glossary(subject) {
    const list = [];
    const seen = new Set();
    const subs = subject ? [subject] : allSubjects();
    subs.forEach((s) => (s.glossary || []).concat(...s.topics.flatMap((t) => t.steps.filter((x) => x.type === "cards").map((x) => x.cards)))
      .forEach((c) => { const k = c.front.toLowerCase(); if (!seen.has(k)) { seen.add(k); list.push(c); } }));
    return list.sort((a, b) => a.front.localeCompare(b.front, "de"));
  }

  function glossaryBox(subject, lazy) {
    const items = glossary(subject);
    const box = h(`<div>
      <label class="field" for="gsearch"><span>Begriff suchen</span>
        <input class="input" id="gsearch" type="search" placeholder="z. B. Zugang" autocomplete="off"></label>
      <dl class="terms glossary" style="margin-top:12px"></dl>
      <p class="hint" id="gempty" hidden></p>
    </div>`);
    const dl = box.querySelector("dl");
    const draw = (q) => {
      q = (q || "").trim().toLowerCase();
      /* lazy (Hilfe-Seite): erst nach Eingabe zeigen, sonst wäre die Seite viele tausend Pixel lang */
      const hits = lazy && q.length < 2 ? [] : items.filter((c) => !q || c.front.toLowerCase().includes(q) || c.back.toLowerCase().includes(q));
      dl.innerHTML = hits.map((c) => `<dt>${esc(c.front)}</dt><dd>${esc(c.back)}</dd>`).join("");
      const e = box.querySelector("#gempty");
      const msg = lazy && q.length < 2 ? tr("Tippe einen Begriff ein, z. B. „Skonto“. So bleibt die Seite kurz.") : hits.length ? "" : tr("Kein Begriff gefunden.");
      e.textContent = msg; e.hidden = !msg;
      dl.hidden = !hits.length;
    };
    box.querySelector("input").addEventListener("input", (e) => draw(e.target.value));
    draw("");
    return box;
  }

  function hintsOf(step, ctx) {
    const list = [].concat(ctx && ctx.hintsFor ? ctx.hintsFor() : [], step.hint || [], step.hints || []);
    return [...new Set(list)];
  }

  const HELP_TABS = { tipps: "Tipps", merk: "Merkkasten", begriffe: "Begriffe", guide: "Erklärung" };
  function openHelp(s, t, step, ctx, tab = "tipps") {
    if (document.querySelector(".sheet-back")) return;
    const back = h(`<div class="sheet-back">
      <div class="sheet win" role="dialog" aria-modal="true" aria-labelledby="sheetTitle">
        <div class="bar"><span class="d"></span><span id="sheetTitle">${tr("Hilfe")} · ${esc(step.title)}</span>
          <button class="r sheet-x" aria-label="${tr("Schließen")}">✕ ${tr("schließen")}</button></div>
        <div class="tabs" role="tablist">
          <button role="tab" data-tab="tipps">${tr("Tipps")}</button>
          <button role="tab" data-tab="merk">${tr("Merkkasten")}</button>
          <button role="tab" data-tab="begriffe">${tr("Begriffe")}</button>
          ${step.guide ? `<button role="tab" data-tab="guide">${tr("Erklärung")}</button>` : ""}
        </div>
        <div class="sheet-lang"><span class="sl-k">${tr("Sprache")}</span>${langSwitch()}</div>
        <div class="sheet-body"></div>
      </div>
    </div>`);
    const bodyEl = back.querySelector(".sheet-body");
    const prevFocus = document.activeElement;

    const renderTipps = () => {
      const hints = hintsOf(step, ctx);
      const key = ctx.hintKey();
      const shown = ctx.revealed[key] || 0;
      const wrap = h(`<div>
        <p class="howto"><b>${tr("So geht's:")}</b> ${esc(HOWTO[step.type] || "")}</p>
        <div class="tip-list"></div>
      </div>`);
      const listEl = wrap.querySelector(".tip-list");
      if (!hints.length) {
        listEl.append(h(`<p class="hint">${tr("Für diese Aufgabe gibt es keine extra Tipps. Schau in den Merkkasten oder in die Begriffe.")}</p>`));
      } else {
        hints.slice(0, shown).forEach((x, n) => listEl.append(h(`<div class="tip"><span class="tip-n"><span>${tr("Tipp")}</span> ${n + 1}</span><span>${x}</span></div>`)));
        if (shown < hints.length) {
          const last = shown === hints.length - 1 && hints.length > 1;
          const solution = /^Lösungsweg/.test(hints[shown]);
          const b = h(`<button class="btn ${shown ? "ghost" : "pink"} block" style="margin-top:12px">${tr(solution ? "Lösungsweg zeigen" : last ? "Letzten Tipp zeigen" : shown ? "Noch ein Tipp" : "Ersten Tipp zeigen")} <span style="font:500 12px/1 var(--mono);opacity:.7">${shown + 1}/${hints.length}</span></button>`);
          b.onclick = () => { ctx.revealed[key] = shown + 1; buzz(6); renderTipps(); };
          listEl.append(b);
        } else {
          listEl.append(h(`<p class="hint">${tr("Das waren alle Tipps. Versuch es jetzt nochmal selbst!")}</p>`));
        }
      }
      bodyEl.replaceChildren(wrap);
    };
    const renderMerk = () => {
      bodyEl.replaceChildren(t.help
        ? h(`<div class="merk">${t.help}</div>`)
        : h(`<p class="hint">${tr("Für dieses Thema gibt es noch keinen Merkkasten. Blättere zurück zur Präsentation.")}</p>`));
    };
    const renderBegriffe = () => bodyEl.replaceChildren(glossaryBox(s));
    const renderGuide = () => bodyEl.replaceChildren(h(`<div class="guide-read">${(step.guide || []).map((sl) => `<article class="slide ${sl.style || ""}">
      <div class="slide-in"><p class="s-kicker">${sl.kicker || ""}</p><h2 class="s-title">${sl.title || ""}</h2><div class="s-body">${sl.body || ""}</div></div></article>`).join("")}</div>`));

    let current = tab;
    const select = (name) => {
      current = name;
      back.querySelectorAll(".tabs button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === name)));
      ({ tipps: renderTipps, merk: renderMerk, begriffe: renderBegriffe, guide: renderGuide })[name]();
      bodyEl.scrollTop = 0;
    };
    back.querySelectorAll(".tabs button").forEach((b) => b.onclick = () => select(b.dataset.tab));
    /* Sprachwechsel mitten in der Aufgabe: nur Hilfe + Kopfzeile neu beschriften, die Aufgabe bleibt, wie sie ist */
    bindLang(back, (prev) => {
      /* Gibt es den Kurs übersetzt, muss die Aufgabe mit den neuen Texten neu aufgebaut werden */
      if (!ctx.exam && ctx.key !== "drill" && (contentDict(s.id, prev) || contentDict(s.id))) {
        close();
        render();
        toast("› " + tr("Aufgabe in der neuen Sprache neu gestartet"));
        return;
      }
      back.querySelector("#sheetTitle").textContent = `${tr("Hilfe")} · ${step.title}`;
      const x = back.querySelector(".sheet-x"); x.textContent = `✕ ${tr("schließen")}`; x.setAttribute("aria-label", tr("Schließen"));
      back.querySelectorAll(".tabs button").forEach((b) => { b.textContent = tr(HELP_TABS[b.dataset.tab]); });
      back.querySelector(".sl-k").textContent = tr("Sprache");
      back.querySelectorAll("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === LANG)));
      if (ctx.relabel) ctx.relabel();
      retranslate($app);
      select(current);
    });

    const close = () => {
      if (cleanup === myCleanup) cleanup = prevCleanup;
      document.removeEventListener("keydown", onEsc);
      back.classList.add("closing");
      setTimeout(() => back.remove(), reduced() ? 0 : 180);
      if (prevFocus && prevFocus.focus) prevFocus.focus();
    };
    const onEsc = (e) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", onEsc);
    back.addEventListener("click", (e) => { if (e.target === back) close(); });
    back.querySelector(".sheet-x").onclick = close;
    const prevCleanup = cleanup;
    const myCleanup = () => { back.remove(); document.removeEventListener("keydown", onEsc); prevCleanup && prevCleanup(); };
    cleanup = myCleanup;

    document.body.append(back);
    select(tab);
    back.querySelector(".sheet-x").focus();
  }

  function viewHelp() {
    const subjects = SINGLE ? [SINGLE] : allSubjects();
    const v = h(`<main class="view">
      <div class="topstrip"><span class="tag-box"><span class="sq"></span>${tr("Hilfe")}</span></div>
      <h1 class="display" style="margin-top:26px">${tr("Hilfe.")}<small>${tr("Merkkästen, Fachbegriffe und wie die App funktioniert. In jeder Aufgabe erreichst du die Hilfe auch über den ?-Knopf oben rechts.")}</small></h1>
      <p class="section-head">${tr("Merkkästen")}</p>
      <div id="merk" class="topics"></div>
      <p class="section-head">${tr("Begriffe")}</p>
      <div id="gloss"></div>
      <p class="section-head">${tr("So funktioniert die App")}</p>
      <div class="win"><div class="bar"><span class="d"></span>${tr("Aufgabentypen")}<span class="r">${Object.keys(HOWTO).length}</span></div>
        <dl class="terms" style="border:0">${Object.keys(HOWTO).map((k) => `<dt>${STEP_LABEL[k]}</dt><dd>${esc(HOWTO[k])}</dd>`).join("")}</dl></div>
    </main>`);
    /* Merkkästen nach Kurs gruppiert: zuerst die Kurse „Meiner Klasse“, alle anderen eingeklappt (weniger Scrollen) */
    const merk = v.querySelector("#merk");
    const kl = myKlasse(), mine = kl ? new Set(klasseCourses(kl).map((x) => x.id)) : null;
    const group = (s) => {
      const items = s.topics.filter((t) => t.help);
      if (!items.length) return null;
      const g = h(`<div class="merk-group"><p class="merk-course">${esc(s.fach || s.id)}${s.name && s.name !== s.fach ? " · " + esc(s.name) : ""}</p></div>`);
      items.forEach((t) => g.append(h(`<details class="win merk-win">
        <summary class="bar"><span class="d"></span><span class="mw-t">${esc(t.title)}</span>${t.kicker ? `<span class="mw-k">${esc(t.kicker)}</span>` : ""}<span class="mw-c" aria-hidden="true">▾</span></summary>
        <div class="body merk">${t.help}</div>
      </details>`)));
      return g;
    };
    const rest = [];
    subjects.forEach((s) => { const g = group(s); if (!g) return; (!mine || mine.has(s.id) ? merk : { append: (n) => rest.push(n) }).append(g); });
    if (rest.length) {
      const more = h(`<details class="merk-more"><summary class="btn ghost">${tr("Weitere Kurse")} (${rest.length})</summary></details>`);
      rest.forEach((n) => more.append(n));
      merk.append(more);
    }
    v.querySelector("#gloss").append(glossaryBox(SINGLE, true));
    return v;
  }

  /* ── Abschluss ──────────────────────────────────────────── */
  function viewFinish(sid, tid) {
    const s = findSubject(sid), t = findTopic(s, tid);
    if (!t) { location.hash = "#/"; return h("<div></div>"); }
    if (!progress.count(s, t)) { location.hash = `#/f/${s.id}/${t.id}`; return h("<div></div>"); }
    if (t.exam) return viewExamResult(s, t);
    const p = progress.of(s.id, t.id);
    const sc = progress.score(s, t);
    const pct = sc.n ? Math.round((sc.c / sc.n) * 100) : null;   // ohne bewertete Aufgaben keine Prozentzahl
    const msg = pct === null ? tr("Alles durchgesehen. Als Nächstes kommt das Üben.") : tr(pct >= 90 ? "Stark. Das sitzt." : pct >= 70 ? "Richtig gut." : pct >= 50 ? "Solide – schau dir die Fehler nochmal an." : "Dranbleiben. Einmal wiederholen hilft.");
    /* Feed forward: die schwächste Aufgabe beim Namen nennen (Prozessebene statt nur Prozentzahl) */
    const weak = t.steps.map((st, k) => ({ st, d: p.done[k], k })).filter((x) => x.d && typeof x.d === "object" && x.d.t > 0 && x.d.c < x.d.t)
      .sort((a, b) => a.d.c / a.d.t - b.d.c / b.d.t)[0];
    const weakLine = weak ? `<a class="action-strip warn finish-weak" href="#/f/${s.id}/${t.id}/${weak.k}" style="margin-top:14px;text-align:left"><span class="as-body"><span class="as-kick">${tr("Tipp")}</span><span class="as-title">${tr("Das nochmal üben")}</span><span class="as-sub">${tr("Noch nicht sicher: {t}. Öffne die Aufgabe nochmal oder übe sie im Fehler-Stapel.", { t: esc(weak.st.title) })}</span></span><span class="as-badge">${scoreText(weak.d)}</span><span class="as-go">${ICON.arrow}</span></a>` : "";
    const idx = s.topics.indexOf(t);
    const nextTopic = s.topics.slice(idx + 1).concat(s.topics.slice(0, idx)).find((x) => x.steps.length && progress.ratio(s, x) < 1);
    const logRows = t.steps.map((st, k) => {
      const d = p.done[k];
      const warn = typeof d === "object" && d && d.t > 0 && d.c < d.t;
      const stCls = warn ? "warn" : d ? "ok" : "mut";
      const stSym = warn ? "!" : d ? "✓" : "–";
      const scTxt = scoreText(d) || "–";
      return `<a class="fl-row" href="#/f/${s.id}/${t.id}/${k}">
        <span class="fl-st ${stCls}" aria-hidden="true">${stSym}</span>
        <span class="fl-title">${esc(st.title)}</span>
        <span class="fl-sc ${stCls}">${scTxt}</span>
        <span class="card-arrow" aria-hidden="true">${ICON.arrow}</span>
      </a>`;
    }).join("");

    const v = h(`<main class="view no-tabbar finish">
      <section class="hero">
        <canvas aria-hidden="true"></canvas>
        <div class="topstrip"><span class="tag-box ink"><span class="sq"></span>${esc(t.kicker || "Thema")} · ${tr("erledigt")}</span></div>
        ${bigArt("finish-rocket", "finish-art")}
        <p class="finish-num">${pct === null ? "✓" : `${pct}<small>%</small>`}</p>
        <p class="h2" style="margin-top:16px">${msg}</p>
        <p class="eyebrow" style="margin-top:10px">${esc(t.title)} · ${sc.n ? tr("{a} von {b} Punkten", { a: sc.c, b: sc.n }) : tr("abgeschlossen")}</p>
        ${weakLine}
      </section>
      <div class="win finish-log" style="margin-top:22px">
        <div class="bar"><span class="d"></span>$ auswertung ${esc(t.id)}</div>
        <div class="fl-list">${logRows}</div>
      </div>
      ${fehler.countTopic(s.id, t.id) ? `<a class="action-strip warn fehler-card" href="#/fehler" style="margin-top:22px"><span class="as-body"><span class="as-kick">${tr("Fehler-Stapel")}</span><span class="as-title">${tr("Das nochmal üben")}</span><span class="as-sub">${tr("Falsche Aufgaben aus diesem Thema liegen im Stapel.")}</span></span><span class="as-badge">${fehler.countTopic(s.id, t.id)}</span><span class="as-go">${ICON.arrow}</span></a>` : ""}
      <div class="dock"><div class="dock-inner col">
        ${nextTopic ? `<a class="btn block" href="#/f/${s.id}/${nextTopic.id}">${tr("Weiter:")} ${esc(nextTopic.title)} ${ICON.arrow}</a>` : ""}
        <a class="btn ${nextTopic ? "ghost" : ""} block" href="${backOf(s, t)}">${tr("Zur Übersicht")}</a>
      </div></div>
    </main>`);
    dither(v.querySelector("canvas"), 2);
    buzz([20, 60, 20]);
    if (pct === null || pct >= 67) confetti();
    return v;
  }

  function viewExamResult(s, t) {
    const p = progress.of(s.id, t.id);
    const total = examPoints(t);
    const got = t.steps.reduce((a, st, k) => a + stepPoints(st, p.done[k]), 0);
    const pct = total ? got / total * 100 : 0;
    const [, note, word] = grade(pct, t);
    const gd = !!t.exam.guided;
    const used = p.examStart ? ((p.examEnd || Date.now()) - p.examStart) / 1000 : 0;
    const over = !gd && used > t.exam.minutes * 60;
    const review = [];
    t.steps.forEach((st, k) => {
      if (st.review && stepPoints(st, p.done[k]) < (st.points || 0) * .75) {
        const rt = findTopic(s, st.review);
        if (rt && !review.includes(rt)) review.push(rt);
      }
    });
    const v = h(`<main class="view no-tabbar finish">
      <section class="hero">
        <canvas aria-hidden="true"></canvas>
        <div class="topstrip"><span class="tag-box ink"><span class="sq"></span>${esc(t.kicker || t.title)} · Ergebnis</span></div>
        ${parseFloat(String(note).replace(",", ".")) <= 3 ? bigArt("finish-trophy", "finish-art") : ""}
        <p class="finish-num">${fmtP(got)}<small>/${total} P</small></p>
        <p class="h2" style="margin-top:16px">Note ${note} · ${word}</p>
        <p class="eyebrow" style="margin-top:10px">${Math.round(pct)} %${gd ? "" : ` · Zeit ${clock(used).replace("+", "")} min`}${over ? ` · <span style="color:var(--bad)">${clock(t.exam.minutes * 60 - used)} über der Zeit</span>` : ""}${typeof t.gen === "function" ? ` · ${p.seed ? "Variante Nr. " + p.seed : "Original"}` : ""}</p>
      </section>
      ${t.exam.graded && p.alias ? `<div class="win" style="margin-top:22px"><div class="bar"><span class="d"></span>Ergebnis-Code<span class="r">für die Lehrkraft</span></div>
        <div class="body"><p class="hint" style="margin:0 0 10px">Kürzel <b>${esc(p.alias)}</b>. Gib diesen Code deiner Lehrkraft (kopieren und schicken oder vorzeigen). Er enthält nur Kürzel, Punkte und Datum.</p>
          <textarea class="input code-box" id="gCode" readonly rows="3" aria-label="Ergebnis-Code" placeholder="…"></textarea>
          <div class="code-actions"><button class="btn small" id="gCopy" disabled>Kopieren</button></div></div></div>` : ""}
      <p class="section-head">Punkte je Aufgabe</p>
      <div class="win"><div class="bar"><span class="d"></span>Auswertung<span class="r">${fmtP(got)}/${total}</span></div>
        <div id="tasks"></div></div>
      ${review.length ? `<p class="section-head">Das solltest du wiederholen</p><div class="topics" id="review"></div>` : ""}
      <p class="hint" style="margin-top:18px">Notenschlüssel: ${(t.exam.grading || GRADING).map(([m, n]) => `${n} ab ${m} %`).join(" · ")}</p>
      <div class="dock"><div class="dock-inner col">
        ${typeof t.gen === "function" ? `<button class="btn block" type="button" id="vAgain">Nochmal mit neuen Zahlen ${ICON.arrow}</button>` : ""}
        <a class="btn ${typeof t.gen === "function" ? "ghost " : ""}block" href="${backOf(s, t)}">Zur Übersicht</a>
      </div></div>
    </main>`);
    const vAgain = v.querySelector("#vAgain");
    if (vAgain) vAgain.onclick = () => { newVariant(s, t, 1 + Math.floor(Math.random() * 9999)); location.hash = `#/f/${s.id}/${t.id}`; render(); };
    const tasks = v.querySelector("#tasks");
    let taskNo = 0;
    t.steps.forEach((st, k) => {
      if (!st.points) return;
      taskNo++;
      const d = p.done[k];
      const pts = stepPoints(st, d);
      const full = pts >= (st.points || 0);
      tasks.append(h(`<details class="task-row">
        <summary><span class="tn">${String(taskNo).padStart(2, "0")}</span><span class="tt">${esc(st.title)}</span>
          <span class="tp ${full ? "ok" : pts ? "part" : "no"}">${fmtP(pts)}/${fmtP(st.points || 0)}</span></summary>
        <div class="sol">${mistakesHTML(st, d)}<p class="sol-h">Erwartungshorizont</p>${solutionHTML(st)}</div>
      </details>`));
    });
    const rv = v.querySelector("#review");
    if (rv) review.forEach((rt) => rv.append(topicWin(s, rt)));
    const gBox = v.querySelector("#gCode");
    if (gBox) examCode(s, t, p, got, total, used).then((c) => {
      gBox.value = c;
      const b = v.querySelector("#gCopy"); b.disabled = false;
      b.onclick = () => { gBox.select(); copyText(c, "Code kopiert"); };
    }).catch(() => { gBox.placeholder = "Der Code konnte nicht erstellt werden (https nötig)."; });
    dither(v.querySelector("canvas"), 2);
    if (pct >= 67) confetti();
    return v;
  }

  function confetti() {
    if (reduced()) return;
    const box = h(`<div class="confetti" aria-hidden="true"></div>`);
    const colors = ["#F386A1", "#1E1E1E", "#D45BB6", "#5CE0A8"];
    for (let i = 0; i < 48; i++) {
      const p = document.createElement("i");
      p.style.left = Math.random() * 100 + "vw";
      p.style.background = colors[i % colors.length];
      p.style.setProperty("--dx", (Math.random() * 120 - 60) + "px");
      p.style.animationDuration = 1.4 + Math.random() * 1.6 + "s";
      p.style.animationDelay = Math.random() * .4 + "s";
      p.style.animationTimingFunction = "steps(" + (14 + Math.floor(Math.random() * 10)) + ")";
      box.append(p);
    }
    document.body.append(box);
    setTimeout(() => box.remove(), 3800);
  }

  /* ── Lerncode: Fortschritt sichern und auf ein anderes Gerät mitnehmen (ohne Konto) ─────
     Der Code enthält alle lernraum.*-Werte des Browsers, komprimiert und als Text. Einlesen führt den Fortschritt zusammen
     (je Thema gewinnt der neuere Stand, bei einzelnen Schritten der neuere). Es werden nur lernraum.*-Schlüssel gelesen/geschrieben. */
  const CODE_PREFIX = "LR1";
  const bytesToB64u = (u8) => { let b = ""; for (let i = 0; i < u8.length; i += 8192) b += String.fromCharCode(...u8.subarray(i, i + 8192)); return btoa(b).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
  const b64uToBytes = (t) => { const b = atob(t.replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from(b, (c) => c.charCodeAt(0)); };
  async function pipeBytes(u8, stream) { return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(stream)).arrayBuffer()); }
  async function makeCode() {
    const d = {};
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith("lernraum.")) d[k] = localStorage.getItem(k); }
    const raw = new TextEncoder().encode(JSON.stringify({ v: 1, t: Date.now(), d }));
    if (typeof CompressionStream === "function") return `${CODE_PREFIX}z.${bytesToB64u(await pipeBytes(raw, new CompressionStream("deflate-raw")))}`;
    return `${CODE_PREFIX}u.${bytesToB64u(raw)}`;
  }
  async function readCode(text) {
    const m = String(text).replace(/\s+/g, "").match(/^LR1([zu])\.([A-Za-z0-9_-]+)$/);
    if (!m) throw new Error("format");
    let u8 = b64uToBytes(m[2]);
    if (m[1] === "z") { if (typeof DecompressionStream !== "function") throw new Error("browser"); u8 = await pipeBytes(u8, new DecompressionStream("deflate-raw")); }
    const o = JSON.parse(new TextDecoder().decode(u8));
    if (!o || o.v !== 1 || !o.d || typeof o.d !== "object") throw new Error("format");
    for (const [k, v] of Object.entries(o.d)) if (!k.startsWith("lernraum.") || typeof v !== "string" || v.length > 400000) throw new Error("format");
    return o;
  }
  const parseJ = (v, f) => { try { return JSON.parse(v); } catch { return f; } };
  /* Zusammenführen: Fortschritt je Thema nach Zeitstempel, Schritte vereinigt; Training mit mehr Runden; Rest wird übernommen */
  function mergeCode(o) {
    const out = [];
    for (const [k, v] of Object.entries(o.d)) {
      const mine = localStorage.getItem(k);
      let val = v;
      if (mine !== null && k === "lernraum.progress") {
        const a = parseJ(mine, {}), b = parseJ(v, {}), m = { ...a };
        for (const [id, nb] of Object.entries(b)) {
          const na = a[id];
          if (!na) { m[id] = nb; continue; }
          const newer = (nb.ts || 0) > (na.ts || 0) ? nb : na, older = newer === nb ? na : nb;
          m[id] = { ...older, ...newer, done: { ...(older.done || {}), ...(newer.done || {}) } };
        }
        val = JSON.stringify(m);
      } else if (mine !== null && k === "lernraum.fehler") {
        const a = parseJ(mine, {}), b = parseJ(v, {}), m = { ...a };
        for (const [id, nb] of Object.entries(b)) if (!m[id] || (nb.ts || 0) > (m[id].ts || 0)) m[id] = nb;
        val = JSON.stringify(m);
      } else if (mine !== null && k === "lernraum.self") val = JSON.stringify({ ...parseJ(v, {}), ...parseJ(mine, {}) });
      else if (mine !== null && k.startsWith("lernraum.drill.")) { const a = parseJ(mine, {}), b = parseJ(v, {}); val = JSON.stringify((b.rounds || 0) > (a.rounds || 0) ? b : a); }
      try { localStorage.setItem(k, val); out.push(k); } catch { /* Speicher voll */ }
    }
    return out;
  }
  const codeSummary = (o) => {
    const pr = parseJ(o.d["lernraum.progress"], {}), n = Object.keys(pr).filter((k) => Object.keys((pr[k] || {}).done || {}).length).length;
    const nm = parseJ(o.d["lernraum.name"], "");
    return `${nm ? esc(nm) + " · " : ""}${tr("{n} Themen mit Fortschritt", { n })} · ${new Date(o.t).toLocaleDateString(LANG === "ar" ? "ar" : LANG === "en" ? "en-GB" : "de-DE")}`;
  };
  function copyText(text, ok) {
    const done = () => toast("› " + ok);
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, () => done());
    else done();
  }
  function viewBackup() {
    const v = h(`<main class="view ${firstName() ? "" : "no-tabbar"}">
      <div class="topstrip"><a class="icon-btn" href="${firstName() ? "#/profil" : "#/"}" aria-label="${tr("Zurück")}">${ICON.back}</a><span class="tag-box"><span class="sq"></span>${tr("Lerncode")}</span>${langSwitch()}</div>
      <h1 class="display" style="margin-top:24px">${tr("Fortschritt sichern.")}<small>${tr("Dein Fortschritt liegt nur auf diesem Handy. Mit dem Lerncode sicherst du ihn oder nimmst ihn auf ein neues Handy mit. Kein Konto nötig.")}</small></h1>
      <div class="win" style="margin-top:22px"><div class="bar"><span class="d"></span>${tr("Lerncode erstellen")}</div>
        <div class="body"><p class="hint" style="margin:0 0 10px">${tr("Bewahre den Code gut auf, zum Beispiel als Nachricht an dich selbst.")}</p>
          <textarea class="input code-box" id="codeOut" readonly rows="4" aria-label="${tr("Lerncode")}" placeholder="…"></textarea>
          <div class="code-actions"><button class="btn small" id="copyBtn" disabled>${tr("Kopieren")}</button><button class="btn small ghost" id="fileBtn" disabled>${tr("Als Datei speichern")}</button></div></div></div>
      <div class="win" style="margin-top:22px"><div class="bar"><span class="d"></span>${tr("Lerncode einlesen")}</div>
        <div class="body"><textarea class="input code-box" id="codeIn" rows="4" placeholder="${tr("Code hier einfügen")}" aria-label="${tr("Code hier einfügen")}"></textarea>
          <div class="code-actions"><button class="btn small" id="readBtn">${tr("Einlesen")}</button><label class="btn small ghost file-btn">${tr("Datei auswählen")}<input type="file" id="fileIn" accept=".txt,text/plain" hidden></label></div>
          <div id="readOut"></div></div></div>
    </main>`);
    bindLang(v);
    const out = v.querySelector("#codeOut"), res = v.querySelector("#readOut"), inp = v.querySelector("#codeIn");
    makeCode().then((c) => {
      out.value = c;
      const copy = v.querySelector("#copyBtn"), file = v.querySelector("#fileBtn");
      copy.disabled = file.disabled = false;
      copy.onclick = () => { out.select(); copyText(c, tr("Code kopiert")); markBackup(); };
      file.onclick = () => {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([c], { type: "text/plain" }));
        a.download = `lernraum-${(firstName() || "code").replace(/[^\w-]+/g, "")}-${new Date().toISOString().slice(0, 10)}.txt`;
        document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        markBackup();
      };
    }).catch(() => { out.value = ""; out.placeholder = tr("Der Code konnte nicht erstellt werden."); });
    const fail = (m) => res.replaceChildren(term([["p", "$ lerncode"], ["", `› <span class="no">${m}</span>`]]));
    const check = async (text) => {
      let o;
      try { o = await readCode(text); } catch (e) { return fail(e.message === "browser" ? tr("Dieser Browser kann den Code nicht lesen.") : tr("Der Code ist ungültig. Kopiere ihn bitte vollständig.")); }
      const go = h(`<div class="term-ok"><p class="hint" style="margin:10px 0">${tr("Gefunden:")} <b>${codeSummary(o)}</b><br>${tr("Dein Fortschritt wird mit dem Code zusammengeführt. Nichts geht verloren.")}</p><button class="btn small">${tr("Übernehmen")}</button></div>`);
      go.querySelector("button").onclick = () => { mergeCode(o); location.hash = "#/"; location.reload(); };   // neu laden: Name, Sprache und Fächer kommen aus dem Code
      res.replaceChildren(go);
    };
    v.querySelector("#readBtn").onclick = () => check(inp.value);
    v.querySelector("#fileIn").onchange = (e) => { const f = e.target.files[0]; if (f) f.text().then((t) => { inp.value = t; check(t); }); };
    return v;
  }

  /* ── Erinnerung ans Sichern: Karte auf der Startseite, wenn Fortschritt da ist und der letzte Lerncode über 7 Tage her ist ── */
  const markBackup = () => store.set("backup", { last: Date.now() });
  function backupCard() {
    if (!Object.keys(progress.all()).length) return "";
    const st = store.get("backup", {}), now = Date.now();
    if (st.last && now - st.last < 7 * 864e5) return "";
    if (st.dismissed && now - st.dismissed < 3 * 864e5) return "";
    return `<div class="win backup-card" style="margin-top:22px"><div class="bar"><span class="d"></span>${tr("Fortschritt sichern")}</div>
      <div class="body"><p class="hint" style="margin:0 0 12px">${tr("Dein Fortschritt liegt nur auf diesem Handy. Kopiere den Lerncode und schicke ihn dir selbst, dann geht nichts verloren.")}</p>
        <div class="code-actions"><button class="btn small" data-backup="copy">${tr("Code kopieren")}</button><button class="btn small ghost" data-backup="later">${tr("Später")}</button></div></div></div>`;
  }
  function bindBackup(root) {
    root.querySelectorAll("[data-backup]").forEach((b) => b.onclick = async () => {
      const card = b.closest(".backup-card");
      if (b.dataset.backup === "later") { store.set("backup", { ...store.get("backup", {}), dismissed: Date.now() }); card.remove(); return; }
      try { const c = await makeCode(); copyText(c, tr("Code kopiert")); markBackup(); card.remove(); }
      catch { toast("› " + tr("Der Code konnte nicht erstellt werden.")); }
    });
  }

  /* ── App auf den Startbildschirm: Fortschritt bleibt zuverlässiger erhalten, Start per Tipp ── */
  let deferredInstall = null;
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferredInstall = e; document.querySelectorAll(".install-card").forEach((c) => { c.hidden = false; }); });
  addEventListener("appinstalled", () => { deferredInstall = null; document.querySelectorAll(".install-card").forEach((c) => c.remove()); });
  const isStandalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  function installCard(always) {
    if (isStandalone() || !(location.protocol === "https:" || location.hostname === "localhost") || !matchMedia("(pointer: coarse)").matches) return "";
    const st = store.get("install", {});
    if (!always && (st.dismissed && Date.now() - st.dismissed < 14 * 864e5)) return "";
    if (!always && !Object.keys(progress.all()).length) return "";   // erst zeigen, wenn schon etwas gelernt wurde
    const how = isIOS() ? tr("Tippe unten auf „Teilen“ und dann auf „Zum Home-Bildschirm“.") : tr("Tippe auf Installieren – oder im Browser-Menü (⋮) auf „Zum Startbildschirm hinzufügen“.");
    return `<div class="win install-card" style="margin-top:22px"><div class="bar"><span class="d"></span>${tr("App auf den Startbildschirm")}</div>
      <div class="body"><p class="hint" style="margin:0 0 10px">${tr("So startest du mit einem Tipp und dein Fortschritt bleibt zuverlässiger gespeichert.")}</p>
        <p class="hint" style="margin:0 0 12px"><b>${how}</b></p>
        <div class="code-actions"><button class="btn small" data-install="go" ${isIOS() ? "hidden" : ""}>${tr("Installieren")}</button>${always ? "" : `<button class="btn small ghost" data-install="later">${tr("Später")}</button>`}</div></div></div>`;
  }
  function bindInstall(root) {
    root.querySelectorAll("[data-install]").forEach((b) => b.onclick = () => {
      if (b.dataset.install === "later") { store.set("install", { dismissed: Date.now() }); b.closest(".install-card").remove(); return; }
      if (deferredInstall) { deferredInstall.prompt(); deferredInstall.userChoice.finally(() => { deferredInstall = null; }); }
      else toast("› " + tr("Öffne das Browser-Menü (⋮) und wähle „Zum Startbildschirm hinzufügen“."));
    });
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch { /* egal */ }
  }

  /* ── Profil ─────────────────────────────────────────────── */
  function viewProfile() {
    const name = firstName();
    let topicsDone = 0, stepsDone = 0, c = 0, n = 0;
    const drills = [];
    allSubjects().forEach((s) => s.topics.forEach((t) => {
      if (t.drill) { const ds = drillStats(t); if (ds.rounds) drills.push({ s, t, ds }); }
      if (!t.steps.length) return;
      const dn = progress.of(s.id, t.id).done;
      stepsDone += t.steps.filter((st, k) => GRADED.includes(st.type) && dn[k]).length;
      if (progress.ratio(s, t) >= 1) topicsDone++;
      const sc = progress.score(s, t); c += sc.c; n += sc.n;
    }));

    const v = h(`<main class="view">
      <div class="topstrip"><span class="tag-box"><span class="sq"></span>${tr("Profil")}</span></div>
      <h1 class="display" style="margin-top:26px">${esc(name)}.</h1>
      <p class="section-head">${tr("Fortschritt")}</p>
      <div class="stat-row">
        <div class="stat"><div class="v">${topicsDone}</div><div class="k">${tr("Themen fertig")}</div></div>
        <div class="stat"><div class="v">${stepsDone}</div><div class="k">${tr("Aufgaben geübt")}</div></div>
        <div class="stat"><div class="v">${n >= 5 ? Math.round((c / n) * 100) + "%" : n ? c + "/" + n : "–"}</div><div class="k">${tr("Treffer")}</div></div>
      </div>
      <p class="hint" style="margin-top:8px">${n ? tr("{c} von {n} Antworten richtig. Folien und Videos zählen hier nicht mit.", { c, n }) : tr("Sobald du Aufgaben löst, siehst du hier deine Treffer. Folien und Videos zählen hier nicht mit.")}</p>
      ${drills.length ? `<p class="section-head">${tr("Training")}</p><div class="list">${drills.map(({ s, t, ds }) => `<a class="list-row" href="#/f/${s.id}/${t.id}"><span>${esc(t.title)}<small style="display:block;font:400 12px/1.4 var(--mono);color:var(--ink-2)">${tr("{n} Runden · Stufe {l} · beste Serie {b}", { n: ds.rounds, l: ds.level, b: ds.best })}</small></span><span class="v">→</span></a>`).join("")}</div>` : ""}
      <p class="section-head">${tr("Sprache")}</p>
      ${langSwitch("big")}
      <p class="hint" style="margin-top:10px">${tr("Die Sprache gilt für Knöpfe, Anleitungen und Rückmeldungen. Die Aufgaben bleiben auf Deutsch – wie in deiner Prüfung.")}</p>
      <p class="section-head">${tr("Darstellung")}</p>
      <div class="seg" role="group" aria-label="${tr("Darstellung")}" id="segTheme">
        <button type="button" data-theme-mode="auto">${tr("Automatisch")}</button>
        <button type="button" data-theme-mode="light">${tr("Hell")}</button>
        <button type="button" data-theme-mode="dark">${tr("Dunkel")}</button>
      </div>
      <p class="hint" style="margin:14px 0 8px">${tr("Textgröße")}</p>
      <div class="seg" role="group" aria-label="${tr("Textgröße")}" id="segSize">
        <button type="button" data-size="m" style="font-size:14px">A</button>
        <button type="button" data-size="l" style="font-size:18px">A</button>
        <button type="button" data-size="xl" style="font-size:22px">A</button>
      </div>
      <p class="section-head">${tr("Einstellungen")}</p>
      <div class="list">
        <button class="list-row" id="rename"><span>${store.get("guest", false) ? tr("Namen festlegen") : tr("Name ändern")}</span><span class="v">${esc(name)}</span></button>
        <a class="list-row" href="#/sichern"><span>${tr("Fortschritt sichern (Lerncode)")}</span><span class="v">→</span></a>
        <a class="list-row" href="#/klasse"><span>${tr("Meine Klasse")}</span><span class="v">${esc(myKlasse() || tr("keine"))}</span></a>
        <a class="list-row" href="#/faecher"><span>${tr("Meine Fächer")}</span><span class="v">${esc((myFaecher() || []).join(" · ") || tr("alle"))}</span></a>
        ${isTeacher() ? `<a class="list-row" href="#/qr"><span>Für Lehrkräfte: QR-Codes</span><span class="v">→</span></a>` : ""}
        <button class="list-row danger" id="reset"><span>${tr("Fortschritt zurücksetzen")}</span></button>
      </div>
      <p class="hint" style="margin-top:14px">${tr("Alles bleibt auf diesem Gerät gespeichert. Die Lehrkraft sieht deinen Fortschritt nicht.")}</p>
      ${installCard(true)}
    </main>`);
    bindInstall(v);
    const TH = window.LERNRAUM_THEME;
    if (TH) {
      const paint = () => {
        v.querySelectorAll("[data-theme-mode]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.themeMode === TH.mode())));
        v.querySelectorAll("[data-size]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.size === TH.size())));
      };
      v.querySelectorAll("[data-theme-mode]").forEach((b) => { b.onclick = () => { TH.set(b.dataset.themeMode); paint(); }; });
      v.querySelectorAll("[data-size]").forEach((b) => { b.onclick = () => { TH.setSize(b.dataset.size); paint(); }; });
      paint();
    }

    const rename = v.querySelector("#rename");
    rename.onclick = () => {
      const row = h(`<form class="list-row" style="gap:8px;padding:8px">
        <input class="input" id="newname" style="min-height:44px" maxlength="24" value="${esc(name)}" aria-label="Neuer Name">
        <button class="btn small" type="submit">OK</button></form>`);
      row.onsubmit = (e) => {
        e.preventDefault();
        const nn = row.querySelector("input").value.trim();
        if (nn) { store.set("name", nn.slice(0, 24)); store.set("guest", false); toast("› " + tr("Name gespeichert")); render(); }
      };
      rename.replaceWith(row);
      row.querySelector("input").focus();
    };
    bindLang(v);
    const reset = v.querySelector("#reset");
    reset.onclick = () => {
      if (reset.dataset.armed) { progress.reset(); toast("› " + tr("Fortschritt gelöscht")); render(); return; }
      reset.dataset.armed = "1";
      reset.firstElementChild.textContent = tr("Nochmal tippen zum Löschen");
      setTimeout(() => { if (reset.isConnected) { delete reset.dataset.armed; reset.firstElementChild.textContent = tr("Fortschritt zurücksetzen"); } }, 4000);
    };
    return v;
  }

  /* ── Start ──────────────────────────────────────────────── */
  const ct = cardsTopic();
  const cardsTab = $tabbar.querySelector('[data-tab="karten"]');
  if (cardsTab) {
    if (ct && SINGLE) cardsTab.href = `#/f/${ct.s.id}/${ct.t.id}/0`;
    else cardsTab.hidden = true;
  }
  // Hell/Dunkel: Pixelwolken (Canvas) müssen neu gezeichnet werden
  let lastTheme = document.documentElement.dataset.theme;
  addEventListener("lernraum-theme", () => { const t = document.documentElement.dataset.theme; if (t !== lastTheme) { lastTheme = t; render(); } });
  loadLang(LANG).then(render);

  if ("serviceWorker" in navigator && location.protocol === "https:") {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
})();
