/* ============================================================
   KURS: VW — HHOF/KAOA — Klausur-Trainer
   Magisches Sechseck (LS 3.10) + Sozialpolitik (LS 14 S01–S03)
   Klausurformat: 25 Punkte · 45 Minuten · HH/KA-Schlüssel
   Quellen: Arbeitsblätter und Wiederholungsblatt aus dem HBBK-Workspace
   ============================================================ */

const VWK_ZIELE = ["Vollbeschäftigung", "Preisstabilität", "Außenwirtschaftliches Gleichgewicht",
  "Wirtschaftswachstum", "Umwelt- und Klimaschutz", "Gerechte Verteilung"];

/* ============================================================
   KLAUSUR-GENERATOR · „Übungsklausur mit wechselnden Zahlen“
   Baut die Papier-Übungsklausur (A1–A4, 25 P, 45 Min) nach.
   seed 0 = Original (Herr Yilmaz, 2.800 €, 18 Mio. €).
   Jeder andere Startwert liefert eine feste Variante: gleicher Aufbau,
   andere Zahlen und Namen. Lösungen und Erwartungshorizont entstehen
   aus denselben Zahlen, passen also immer zur Aufgabe.
   Die App ruft gen(seed) auf (app.js → useGen); der Startwert steht im Fortschritt.
   ============================================================ */
function vwkRng(seed) {                       // mulberry32: gleicher Startwert → gleiche Folge
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const vwkEur = (cents) => (cents / 100).toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " €";
const vwkProz = (x) => String(Math.round(x * 100) / 100).replace(".", ",");

const VWK_GEN = {
  names: ["Frau Novak", "Herr Becker", "Frau Schulz", "Herr Kowalski", "Frau Hoffmann", "Herr Ahmadi", "Frau Wagner", "Herr Petrović",
    "Frau Richter", "Herr Demir", "Frau Klein", "Herr Wolf", "Frau Şahin", "Herr Neumann", "Frau Braun", "Herr Kaya"],
  /* Ziel (VWK_ZIELE-Reihenfolge) → Kennzahl und kurze Beschreibung */
  kennzahl: ["Arbeitslosenquote", "Inflationsrate", "Außenhandelssaldo", "Veränderung des BIP", "CO₂-Ausstoß", "Gini-Wert"],
  beschr: ["Wer arbeiten will, findet eine Stelle", "Die Preise steigen nur langsam", "Export und Import halten sich die Waage",
    "Die Wirtschaft wächst stetig", "Natur und Klima werden geschützt", "Einkommen und Vermögen sind fair verteilt"],
  lowerZiel: ["Vollbeschäftigung", "Preisstabilität", "außenwirtschaftliches Gleichgewicht", "Wirtschaftswachstum", "Umwelt- und Klimaschutz", "gerechte Verteilung"],
  ablenker: ["Gewinnmaximierung", "Staatsverschuldung", "Steuerfreiheit", "Preissteigerung", "Vollverschuldung"],
  teil: "„Mobilität ist Teilhabe. Wer wenig Geld hat, muss trotzdem zur Arbeit, zur Schule und zum Arzt kommen. Der Nahverkehr muss für alle kostenlos sein.“",
  leist: "„Kostenlos heißt nicht umsonst. Die Steuerzahler finanzieren den Nahverkehr. Wer ihn oft nutzt, soll etwas beitragen.“",
  kompromisse: [
    ["kostenlos nur für Schülerinnen, Auszubildende und Senioren", "die Kosten sinken und trotzdem Menschen mit wenig Geld mobil bleiben"],
    ["gestaffelte Preise: Wer wenig verdient, zahlt weniger", "Mobilität bezahlbar bleibt und die Stadt trotzdem Einnahmen hat"],
    ["ein günstiges Jahresticket statt eines kostenlosen Nahverkehrs", "die Stadt Geld spart und Busse und Bahnen trotzdem für alle erschwinglich sind"],
    ["eine Teilfinanzierung über Parkgebühren", "die Autofahrer mitzahlen und die Haushalte nicht allein belastet werden"]
  ]
};

function vwkKlausur(seed) {
  const G = VWK_GEN, R = vwkRng(seed || 1);
  const rint = (a, b) => a + Math.floor(R() * (b - a + 1));
  const pick = (a) => a[Math.floor(R() * a.length)];
  const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const orig = !seed;

  /* ── Zahlen und Namen festlegen ─────────────────────────── */
  let P;
  if (orig) P = { name: "Herr Yilmaz", B: 2800, lst: 100, kv: 85, pv: 24, mio: 18, goals: [0, 1, 3, 4], swap: false, side: "A", item: 0, komp: 0 };
  else {
    P = { name: pick(G.names), mio: rint(12, 30), goals: shuffle([0, 1, 2, 3, 4, 5]).slice(0, 4).sort(), swap: R() < .5, side: R() < .5 ? "A" : "B", item: rint(0, 4), komp: rint(0, G.kompromisse.length - 1) };
    for (let tries = 0; tries < 200; tries++) {
      P.B = rint(18, 42) * 100; P.lst = 5 * rint(16, 32); P.kv = pick([82, 84, 85, 86, 87]); P.pv = pick([18, 24]);
      const sv = (P.kv + P.pv + 93 + 13), c = sv / (sv + P.lst) * 10000, f = c - Math.floor(c);
      if (Math.abs(f - .5) > .12) break;       // Prozentwert nicht knapp an der Rundungsgrenze
    }
  }
  /* alle Beträge in Cent: Satz in Promille × Brutto in € ÷ 10 ist immer ganzzahlig */
  const cent = (rate) => P.B * rate / 10;
  const lst = cent(P.lst), kv = cent(P.kv), pv = cent(P.pv), rv = cent(93), av = cent(13);
  const sv = kv + pv + rv + av, abz = sv + lst, netto = P.B * 100 - abz;
  const quote = abz / (P.B * 100) * 100, anteil = sv / abz * 100;
  const herr = P.name.startsWith("Herr"), sein = herr ? "seine" : "ihre";

  const situation = `<p>Die Stadt Oberhausen prüft einen <strong>kostenlosen Nahverkehr</strong>: Alle Bürgerinnen und Bürger sollen Busse und Bahnen ohne Fahrschein nutzen können. Die Stadt erhofft sich weniger Autos und mehr Teilhabe. Gleichzeitig kostet der Nahverkehr rund <strong>${P.mio} Mio. €</strong> pro Jahr, und der Stadtrat streitet über die Finanzierung.</p>
    <p>In derselben Stadt arbeitet <strong>${P.name}</strong> in der Verwaltung; ${sein} Gehaltsabrechnung gehört zu A2.</p>
    <p>Formeln: <strong>Abgabenquote</strong> = alle Abzüge ÷ Brutto × 100 · <strong>SV-Anteil</strong> = SV-Beiträge ÷ alle Abzüge × 100.</p>`;

  /* ── A1: Ziele und Kennzahlen (6 P) ─────────────────────── */
  const order = orig ? [0, 1, 2, 3, 4, 5] : shuffle([0, 1, 2, 3, 4, 5]);
  const clozeText = order.map((i) => `${G.beschr[i]}: {${G.lowerZiel[i]}}.`).join(" ");
  const dis = orig ? ["Gewinnmaximierung", "Staatsverschuldung"] : shuffle(G.ablenker).slice(0, 2);
  const kzOrder = orig ? [0, 1, 3, 4, 2, 5] : shuffle([0, 1, 2, 3, 4, 5]);
  const a1 = [
    { type: "cloze", title: "A1 a) · Die sechs Ziele nennen (3 P.)", points: 3, review: "training-a1",
      prompt: "Setze das passende Ziel ein. Zwei Wörter passen nicht.", text: clozeText, distractors: dis },
    { type: "sort", title: "A1 b) · Kennzahlen zuordnen (2 P.)", points: 2, review: "training-a1",
      prompt: "Ordne jede Kennzahl dem Ziel zu. Zwei Kennzahlen bleiben übrig.",
      categories: [...P.goals.map((g) => VWK_ZIELE[g]), "übrig (gehört zu keinem dieser Ziele)"],
      items: kzOrder.map((g) => ({ text: G.kennzahl[g], cat: P.goals.includes(g) ? P.goals.indexOf(g) : 4 })) },
    { type: "sentence", title: "A1 c) · Warum „magisch“? (1 P.)", points: 1, review: "training-a1",
      case: "Erkläre in einem Satz, warum das Sechseck „magisch“ heißt.",
      text: "Das Sechseck heißt magisch, weil {*nicht alle sechs Ziele gleichzeitig optimal erreicht werden können, die Politik muss abwägen|es sechs Ziele sind|alle Ziele leicht zu erreichen sind}.",
      explain: "Nur „weil es sechs Ziele sind“ reicht nicht. Der Kern: nicht alles gleichzeitig, deshalb Abwägung." }
  ];

  /* ── A2: Abrechnung (7 P) ───────────────────────────────── */
  const dItems = [["die Lohnsteuer", 0], ["die Krankenversicherung", 1], ["die Pflegeversicherung", 1], ["die Rentenversicherung", 1], ["die Arbeitslosenversicherung", 1]];
  const dI = dItems[orig ? 0 : P.item];
  const a2 = [
    { type: "calc", title: `A2 a–c) · Abrechnung ${P.name} (6 P.)`, points: 6, review: "training-a2", decimals: 2,
      case: `${P.name} arbeitet in der Stadtverwaltung. Das Bruttoarbeitsentgelt beträgt <b>${vwkEur(P.B * 100)}</b>. Abzüge: Lohnsteuer <b>${vwkEur(lst)}</b>, Krankenversicherung <b>${vwkEur(kv)}</b>, Pflegeversicherung <b>${vwkEur(pv)}</b>, Rentenversicherung <b>${vwkEur(rv)}</b>, Arbeitslosenversicherung <b>${vwkEur(av)}</b>. Nettoarbeitsentgelt: <b>${vwkEur(netto)}</b>. Runde auf zwei Nachkommastellen.`,
      rows: [
        { label: "a) Summe der Sozialversicherungsbeiträge in €", value: sv / 100 },
        { label: "b) Abgabenquote in % (alle Abzüge : Brutto × 100)", value: Math.round(quote * 100) / 100 },
        { label: "c) Anteil der Sozialversicherung an allen Abzügen in %", value: Math.round(anteil * 100) / 100 }
      ],
      result: `a) ${vwkEur(kv)} + ${vwkEur(pv)} + ${vwkEur(rv)} + ${vwkEur(av)} = ${vwkEur(sv)} · b) alle Abzüge ${vwkEur(abz)}: ${vwkEur(abz)} ÷ ${vwkEur(P.B * 100)} × 100 = ${vwkProz(quote)} % · c) ${vwkEur(sv)} ÷ ${vwkEur(abz)} × 100 = ${vwkProz(anteil)} %` },
    { type: "quiz", title: "A2 d) · Steuer oder Beitrag? (1 P.)", points: 1, review: "training-a2",
      questions: [{ q: `${dI[0][0].toUpperCase() + dI[0].slice(1)} ist …`, options: ["eine Steuer", "ein Sozialversicherungsbeitrag"],
        answer: dI[1],
        explain: dI[1] ? "Sozialversicherung = Beitrag: Wer einzahlt, bekommt im Bedarfsfall eine Leistung." : "Die Lohnsteuer begründet keinen direkten Anspruch. Sie gehört nicht zur Sozialversicherung." }] }
  ];

  /* ── A3: Kostenloser Nahverkehr (8 P) ───────────────────── */
  const stA = P.swap ? G.leist : G.teil, stB = P.swap ? G.teil : G.leist;
  const letterTeil = P.swap ? "B" : "A", letterLeist = P.swap ? "A" : "B";
  const q1 = shuffle(["Gerechte Verteilung und Umwelt- und Klimaschutz", "Preisstabilität und außenwirtschaftliches Gleichgewicht", "Wirtschaftswachstum und Preisstabilität", "Außenwirtschaftliches Gleichgewicht und Wirtschaftswachstum"]);
  const q2 = shuffle(["Weniger Autofahrten bedeuten weniger CO₂.", "Mehr Menschen haben einen Job.", "Die Preise bleiben stabil.", "Der Export steigt."]);
  const leit = ["Bedürfnis- oder Gleichheitsprinzip", "Leistungsprinzip", "kein Leitbild"];
  const lq = (text, isTeil) => { const o = orig ? leit : shuffle(leit); return { q: text, options: o, answer: o.indexOf(isTeil ? leit[0] : leit[1]), explain: isTeil ? "Mobilität für alle, unabhängig vom Geld: Bedürfnis- oder Gleichheitsprinzip." : "Wer nutzt, soll zahlen: Leistungsprinzip." }; };
  const komp = G.kompromisse[P.komp];
  const a3 = [
    { type: "quiz", title: "A3 a) · Welche Ziele werden besser? (2 P.)", points: 2, review: "training-a3",
      questions: [
        { q: "Welche zwei Ziele erreicht der kostenlose Nahverkehr besser?", options: q1, answer: q1.indexOf("Gerechte Verteilung und Umwelt- und Klimaschutz"), explain: "Alle können mobil sein (Verteilung), weniger Autofahrten (Klima). Auch Vollbeschäftigung durch mehr Personal wäre möglich." },
        { q: "Welche Begründung passt zum Ziel Umwelt- und Klimaschutz?", options: q2, answer: q2.indexOf("Weniger Autofahrten bedeuten weniger CO₂."), explain: "Wer Bus und Bahn nutzt, fährt weniger Auto, also sinkt der CO₂-Ausstoß." }
      ] },
    { type: "sentence", title: "A3 b) · Zielkonflikt Finanzierung (2 P.)", points: 2, review: "training-a3",
      case: `Erkläre den Zielkonflikt zwischen gerechter Verteilung und Wirtschaftswachstum bei der Finanzierung (rund ${P.mio} Mio. € pro Jahr).`,
      text: `Der kostenlose Nahverkehr verbessert die {*gerechte Verteilung|Preisstabilität}, weil alle mobil sein können. Er kostet aber rund ${P.mio} Mio. € im Jahr. Wird er über {*Steuern oder Abgaben|Exporte} finanziert, werden Betriebe belastet, und das {*Wirtschaftswachstum|Umwelt- und Klimaschutz} kann {*schlechter|besser} werden.`,
      explain: "Ziel A (Verteilung) wird besser, Ziel B (Wachstum) wird schlechter. Genau das ist ein Zielkonflikt." },
    { type: "sentence", title: "A3 c) · Kompromiss (2 P.)", points: 2, review: "training-a3",
      case: "Nenne einen Kompromiss und begründe ihn kurz.",
      text: `Ein Kompromiss ist: {*${komp[0]}|alle Preise verdoppeln|den Nahverkehr abschaffen}. Das ist sinnvoll, weil {*${komp[1]}|dann niemand mehr fährt|die Stadt überhaupt nichts bezahlt}.`,
      explain: "Gute Kompromisse: teilweise kostenlos, gestaffelte Preise, Ausbau nur auf starken Linien, Finanzierung über Parkgebühren oder Arbeitgebertickets." },
    { type: "quiz", title: "A3 d) · Leitbilder (2 P.)", points: 2, review: "training-a3",
      questions: [lq(`Aussage A: ${stA}`, !P.swap), lq(`Aussage B: ${stB}`, P.swap)] }
  ];

  /* ── A4: Stellung nehmen (4 P) ──────────────────────────── */
  const L = P.side, other = L === "A" ? "B" : "A";
  const teilSide = (L === letterTeil);
  const a4text = teilSide
    ? `Ich stimme Aussage {*${L}|${other}} eher zu, weil {*Mobilität Teilhabe ermöglicht|Steuerzahler den Nahverkehr nicht finanzieren sollen}. Außerdem {*sinken Autofahrten und CO₂-Ausstoß|steigen die Preise für Autos}. Allerdings {*kostet der Nahverkehr rund ${P.mio} Mio. € im Jahr, die über Steuern finanziert werden müssen|ist kostenloser Nahverkehr überflüssig}. Im Sinne des Ziels {*gerechte Verteilung|Preisstabilität} und des {*Bedürfnisprinzips|Leistungsprinzips} überwiegt der Nutzen.`
    : `Ich stimme Aussage {*${L}|${other}} eher zu, weil {*kostenlos nicht umsonst ist: Die Steuerzahler finanzieren den Nahverkehr|Mobilität Teilhabe ermöglicht}. Außerdem {*können hohe Ausgaben das Wirtschaftswachstum belasten|nimmt die Zahl der Autofahrten zu}. Allerdings {*darf Mobilität nicht am Geld scheitern|zahlt niemand etwas für den Nahverkehr}. Im Sinne des Ziels {*Wirtschaftswachstum|Preisstabilität} und des {*Leistungsprinzips|Bedürfnisprinzips} sollte der Nahverkehr günstiger, aber nicht kostenlos sein.`;
  const a4 = [
    { type: "sentence", title: "A4 · Stellung nehmen (4 P.)", points: 4, review: "training-a4",
      case: `Nimm Stellung zu <b>Aussage ${L}</b>: ${L === "A" ? stA : stB}<br>Baue die Stellungnahme: These, zwei Argumente, ein Gegenargument, Fazit mit Ziel und Leitbild.`,
      text: a4text,
      explain: `Aufbau: These, zwei Argumente, Gegenargument, Fazit mit Ziel und Leitbild. Zu Aussage ${L === "A" ? "A" : "B"} passt hier ${teilSide ? "das Bedürfnisprinzip (Ziel gerechte Verteilung)" : "das Leistungsprinzip (Ziel Wirtschaftswachstum)"}. In der Papier-Klausur ist auch die andere Position möglich, wenn die Begründung schlüssig ist.` }
  ];
  return { situation, steps: [...a1, ...a2, ...a3, ...a4], params: { name: P.name, brutto: P.B, mio: P.mio } };
}

LERNRAUM.subjects.push({
  id: "vw-klausurtrainer",
  fach: "VW",
  added: "2026-11-15",
  updated: "2026-11-30",
  name: "Klausur-Trainer",
  course: "VW · HHOF/KAOA",
  glyph: "V",
  description: "Klausurtraining für die HHOF und KAOA: Merkblatt, Training zu A1–A4, Lernkarten, zwei geführte Probeklausuren und eine Klausur-Simulation mit wechselnden Zahlen (25 Punkte, 45 Minuten).",
  folders: [
    {
      id: "klausur",
      group: "Klausurvorbereitung",
      kicker: "Ordner · Klausur",
      title: "Klausur-Trainer",
      description: "Merkblatt lesen, A1–A4 üben, geführte Probeklausur schreiben – zum Schluss die Klausur-Simulation mit neuen Zahlen."
    }
  ],
  topics: [

    /* ---------------------------------------------------------- */
    /* 0 · MERKBLATT (Lerngrundlage, gleiche Inhalte wie das PDF)  */
    /* ---------------------------------------------------------- */
    {
      id: "merkblatt",
      folder: "klausur",
      group: "Start",
      title: "Merkblatt",
      kicker: "Merkblatt · das Wichtigste auf einen Blick",
      minutes: 12,
      help: `<h3>Das Merkblatt</h3>
             <p>Alles, was in der Klausur dran kommt: sechs Ziele, drei Leitbilder, zwei Formeln, Abzüge und die Stellungnahme.</p>
             <p class="formula">Abgabenquote = alle Abzüge ÷ Brutto × 100<br>SV-Anteil = SV-Beiträge ÷ alle Abzüge × 100</p>
             <p>Das PDF zum Ausdrucken findest du am Ende dieses Themas.</p>`,
      steps: [
        {
          type: "slides",
          title: "Das Merkblatt in elf Folien",
          slides: [
            {
              style: "dark",
              kicker: "01 · Die sechs Ziele",
              title: "Das magische Sechseck",
              body: `${sechseck(VWK_ZIELE.map((z) => ({ text: z })), { title: "Sechs Ziele, ein Zielbündel", center: "Wirtschafts-\npolitik" })}
                     <p><strong>Warum „magisch“?</strong> Alle sechs Ziele gleichzeitig optimal zu erreichen, ist nicht möglich. Sie widersprechen sich. Die Politik muss abwägen.</p>`
            },
            {
              kicker: "02 · Kennzahlen zuordnen",
              title: "Jedes Ziel hat eine Messgröße",
              body: `<dl class="terms">
                       <dt>Vollbeschäftigung</dt><dd>Arbeitslosenquote · besser = Quote sinkt</dd>
                       <dt>Preisstabilität</dt><dd>Inflationsrate · besser = näher an 2 % (nicht: höher)</dd>
                       <dt>Außenwirtschaft</dt><dd>Außenhandelssaldo · besser = nahe 0</dd>
                       <dt>Wirtschaftswachstum</dt><dd>Veränderung des BIP · besser = BIP wächst</dd>
                       <dt>Umwelt und Klima</dt><dd>CO₂-Ausstoß · besser = Ausstoß sinkt</dd>
                       <dt>Gerechte Verteilung</dt><dd>Gini-Wert · besser = Wert sinkt (0 = gleich, 1 = ungleich)</dd>
                     </dl>
                     <p class="note">Ein steigender Wert ist nicht automatisch besser. Die Richtung folgt der Kennzahl.</p>`
            },
            {
              kicker: "03 · Drei Leitbilder der Gerechtigkeit",
              title: "Wer bekommt was – und warum?",
              body: `<dl class="terms">
                       <dt>Leistung</dt><dd>Wer mehr leistet oder einzahlt, bekommt mehr. Beispiel: Rente nach Beitragsjahren.</dd>
                       <dt>Bedürfnis</dt><dd>Wer mehr braucht, bekommt mehr. Beispiel: Grundsicherung, Wohngeld.</dd>
                       <dt>Gleichheit</dt><dd>Alle bekommen das Gleiche. Beispiel: Kindergeld in gleicher Höhe.</dd>
                     </dl>
                     <p class="note">So erkennst du es: Warum bekommt die Person etwas? Wegen ihres Beitrags → Leistung. Wegen ihrer Not → Bedürfnis. Weil es alle bekommen → Gleichheit.</p>`
            },
            {
              kicker: "04 · Zielkonflikt und Kompromiss",
              title: "In drei Sätzen erklärt",
              body: `<ol><li>„Das Projekt verbessert Ziel A, weil …“</li>
                     <li>„Gleichzeitig verschlechtert es Ziel B, weil …“</li>
                     <li>„Deshalb braucht die Politik einen Kompromiss: …“</li></ol>
                     <p><strong>Beispiel Nahverkehr:</strong> Der kostenlose Nahverkehr verbessert die gerechte Verteilung, weil alle mobil sein können. Gleichzeitig fehlt das Geld an anderer Stelle; das Wirtschaftswachstum kann leiden. Kompromiss: kostenlos für Schüler, Azubis und Senioren.</p>
                     <p class="note">Falle: „Zu teuer“ ist kein Zielkonflikt. Erst wenn ein Ziel besser und ein anderes schlechter wird, ist es einer. „Bauen oder nicht bauen“ ist kein Kompromiss.</p>`
            },
            {
              style: "dark",
              kicker: "05 · Vom Brutto zum Netto",
              title: "Steuer oder Beitrag?",
              body: `${ablauf([
                       { text: "Bruttoarbeitsentgelt", value: "2.800,00 €" },
                       { op: "− Lohnsteuer", value: "280,00 €", note: "Steuer" },
                       { op: "− Sozialversicherung", value: "602,00 €", note: "KV + PV + RV + AV" },
                       { text: "Nettoarbeitsentgelt", value: "1.918,00 €", hi: true }
                     ], { title: "Beispiel Herr Yilmaz" })}
                     <p class="note">Die Lohnsteuer gehört nicht zur Sozialversicherung, auch wenn sie auf derselben Abrechnung steht.</p>`
            },
            {
              kicker: "05 · Vom Brutto zum Netto",
              title: "Vier Beiträge – eine Steuer",
              body: `<dl class="terms">
                       <dt>KV</dt><dd>Krankenversicherung: Arzt, Klinik, Krankengeld · 238,00 €</dd>
                       <dt>PV</dt><dd>Pflegeversicherung: Pflege zu Hause oder im Heim · 67,20 €</dd>
                       <dt>RV</dt><dd>Rentenversicherung: Rente und Rehabilitation · 260,40 €</dd>
                       <dt>AV</dt><dd>Arbeitslosenversicherung: Arbeitslosengeld · 36,40 €</dd>
                     </dl>
                     <p><strong>Steuer:</strong> kein direkter Anspruch auf eine Leistung. Finanziert Schulen, Straßen und Verwaltung.<br><strong>Beitrag:</strong> begründet einen Anspruch. Wer einzahlt, bekommt im Bedarfsfall eine Leistung.</p>`
            },
            {
              style: "accent",
              kicker: "06 · Die zwei Formeln",
              title: "Der Rechenweg zählt",
              body: `<p class="formula">Abgabenquote<br>alle Abzüge ÷ Brutto × 100<br>882,00 ÷ 2.800,00 × 100 = 31,5 %</p>
                     <p class="formula">SV-Anteil an den Abzügen<br>SV-Beiträge ÷ alle Abzüge × 100<br>602,00 ÷ 882,00 × 100 = 68,25 %</p>
                     <p class="note">Abzüge = Brutto − Netto = 882,00 €. SV-Beiträge = KV + PV + RV + AV = 602,00 €. Auf zwei Nachkommastellen runden, % nicht vergessen.</p>`
            },
            {
              kicker: "06 · Die zwei Formeln",
              title: "Die häufigste Falle",
              body: `<p>Den SV-Anteil nicht auf das Brutto beziehen: 602 ÷ 2.800 = 21,5 % ist <strong>falsch</strong>.</p>
                     <p>Der Bezug sind immer die <strong>Abzüge</strong>.</p>
                     <p class="note">Ansatz und Ergebnis zählen getrennt. Schreibe darum immer den Rechenweg auf.</p>`
            },
            {
              kicker: "07 · Stellungnahme in vier Schritten (A4 · 4 P.)",
              title: "These · Argumente · Gegenargument · Fazit",
              body: `<ol><li><strong>These (1 P.):</strong> „Ich stimme Aussage A eher zu, weil …“ Klare Position, kein „vielleicht“.</li>
                     <li><strong>Zwei Argumente mit Beispiel (1 P.):</strong> „Zum einen … Zum Beispiel …“ · „Zum anderen …“</li>
                     <li><strong>Gegenargument (1 P.):</strong> „Allerdings …“ Der stärkste Einwand der anderen Seite.</li>
                     <li><strong>Fazit (1 P.):</strong> „Im Sinne des Ziels gerechte Verteilung und des Bedürfnisprinzips überwiegt …“</li></ol>
                     <p class="note">Rahmen: 8–10 Sätze. Eine Meinung ohne Begründung ist keine Stellungnahme.</p>`
            },
            {
              kicker: "08 · Operatoren",
              title: "Was die Aufgabe von dir will",
              body: `<dl class="terms">
                       <dt>nennen</dt><dd>Stichworte, keine Begründung.</dd>
                       <dt>zuordnen</dt><dd>Begriff zur richtigen Kategorie; bei „begründe“ kurz warum.</dd>
                       <dt>erklären</dt><dd>Ursache und Wirkung in ganzen Sätzen.</dd>
                       <dt>berechnen</dt><dd>Rechenweg, Ergebnis und Einheit.</dd>
                       <dt>entwickeln</dt><dd>Eigener, konkreter Vorschlag.</dd>
                       <dt>beurteilen / Stellung nehmen</dt><dd>Position, Argumente, Gegenargument, Fazit.</dd>
                     </dl>`
            },
            {
              style: "accent",
              kicker: "08 · Zeitplan · 45 Minuten",
              title: "25 Punkte, vier Aufgaben",
              body: `<ul><li><strong>A1</strong> Ziele und Kennzahlen · 6 P. · 8 Min.</li>
                     <li><strong>A2</strong> Abzüge · 7 P. · 12 Min.</li>
                     <li><strong>A3</strong> Fall · 8 P. · 15 Min.</li>
                     <li><strong>A4</strong> Stellungnahme · 4 P. · 10 Min.</li></ul>
                     <p><strong>Notenschlüssel HH/KA:</strong> 22–25 P. = 1 · 19–21 = 2 · 16–18 = 3 · 12–15 = 4 · 6–11 = 5 · 0–5 = 6.</p>`
            }
          ]
        },
        {
          type: "link",
          title: "Download: Merkblatt (PDF)",
          text: "Das Merkblatt auf zwei Seiten zum Ausdrucken.",
          href: "downloads/VW-Merkblatt-Sechseck-Sozialpolitik.pdf"
        },
        {
          type: "link",
          title: "Download: Übungsklausur mit Lösungen (PDF)",
          text: "Die Übungsklausur auf Papier. Die Lösungen stehen am Ende: erst nach dem Schreiben ansehen.",
          href: "downloads/VW-Uebungsklausur-Sechseck-Sozialpolitik.pdf"
        }
      ]
    },

    /* ---------------------------------------------------------- */
    /* 1 · SO LÄUFT DIE KLAUSUR                                   */
    /* ---------------------------------------------------------- */
    {
      id: "klausur-start",
      folder: "klausur",
      group: "Start",
      title: "So läuft die Klausur",
      kicker: "Klausur · Format und Regeln",
      minutes: 8,
      help: `<h3>Klausurformat</h3>
             <p><strong>25 Punkte · 45 Minuten · Taschenrechner erlaubt.</strong> Vier Aufgaben, die aufeinander aufbauen.</p>
             <h3>Notenschlüssel HH/KA</h3>
             <p class="formula">87 % → 1 · 74 % → 2 · 61 % → 3 · 48 % → 4 · 24 % → 5</p>
             <p>Bei 25 Punkten: 22 P = 1, 19 P = 2, 16 P = 3, 12 P = 4, 6 P = 5.</p>`,
      steps: [
        {
          type: "slides",
          title: "Die Klausur in 45 Minuten",
          slides: [
            {
              style: "dark",
              kicker: "VW · HHOF/KAOA",
              title: "25 Punkte. 45 Minuten. Vier Aufgaben.",
              body: `<p>Die Klausur prüft <strong>Magisches Sechseck</strong> und <strong>Sozialpolitik</strong>.</p>
                     <ul><li><strong>A1 Grundwissen:</strong> Ziele und Kennzahlen (6 P, 8 Min).</li>
                     <li><strong>A2 Anwendung:</strong> Gehaltsabrechnung (Lena oder Herr Yilmaz, 7 P, 12 Min).</li>
                     <li><strong>A3 Transfer:</strong> Fall Logistikzentrum oder kostenloser Nahverkehr (8 P, 15 Min).</li>
                     <li><strong>A4 Problemlösung:</strong> Stellungnahme (4 P, 10 Min).</li></ul>
                     <p class="note">Taschenrechner ist erlaubt. Schreibe den Rechenweg auf — nicht nur das Ergebnis.</p>`
            },
            {
              kicker: "Operatoren",
              title: "Was die Aufgabe von dir will",
              body: `<dl class="terms">
                       <dt>Nennen</dt><dd>Stichworte, keine Begründung.</dd>
                       <dt>Erklären</dt><dd>Ursache und Zusammenhang in ganzen Sätzen.</dd>
                       <dt>Berechnen</dt><dd>Rechenweg und Ergebnis mit Einheit.</dd>
                       <dt>Beurteilen</dt><dd>Position, Argumente, Gegenargument, Fazit.</dd>
                     </dl>
                     <p class="note">Die Operatorwörter stehen fett in der Aufgabe. Richte deine Antwort danach.</p>`
            },
            {
              style: "accent",
              kicker: "Notenschlüssel HH/KA",
              title: "22 von 25 Punkten sind eine 1.",
              body: `<p><strong>87 % → 1 · 74 % → 2 · 61 % → 3 · 48 % → 4 · 24 % → 5.</strong></p>
                     <p>Bei 25 Punkten: 22 P = 1 · 19 P = 2 · 16 P = 3 · 12 P = 4 · 6 P = 5.</p>
                     <p class="note">Punkte sammeln heißt: jede Teilaufgabe bearbeiten. Auch ein halber Ansatz zählt.</p>`
            }
          ]
        }
      ]
    },

    /* ---------------------------------------------------------- */
    /* 2 · TRAINING A1                                            */
    /* ---------------------------------------------------------- */
    {
      id: "training-a1",
      folder: "klausur",
      group: "Training",
      title: "A1 · Ziele und Kennzahlen",
      kicker: "Training · Grundwissen",
      minutes: 15,
      help: `<h3>Die sechs Ziele</h3>
             <ul><li>Vollbeschäftigung</li><li>Preisstabilität</li><li>Außenwirtschaftliches Gleichgewicht</li>
             <li>Wirtschaftswachstum</li><li>Umwelt- und Klimaschutz</li><li>Gerechte Verteilung</li></ul>
             <h3>Kennzahlen</h3>
             <p>Arbeitslosenquote · Inflationsrate · Veränderung des BIP · Außenhandelssaldo · Gini-Wert · CO₂-Ausstoß</p>
             <h3>Merke</h3>
             <p>„Magisch“ heißt: Alle sechs Ziele gleichzeitig optimal zu erreichen ist nicht möglich. Die Politik muss abwägen.</p>`,
      steps: [
        {
          type: "slides",
          title: "Sechs Ziele, ein Bündel",
          slides: [
            {
              kicker: "Grundwissen",
              title: "Das magische Sechseck",
              body: `${sechseck(VWK_ZIELE.map(function(z){ return { text: z }; }), { title: "Die sechs Ziele", center: "Wirtschafts-\npolitik" })}
                     <p class="note">Die ersten vier Ziele stehen im Stabilitätsgesetz von 1967. Umwelt und gerechte Verteilung sind später dazugekommen.</p>`
            },
            {
              kicker: "Ziele messen",
              title: "Jedes Ziel hat eine Kennzahl",
              body: `<ul>
                       <li><strong>Vollbeschäftigung</strong> → Arbeitslosenquote</li>
                       <li><strong>Preisstabilität</strong> → Inflationsrate (Ziel ≈ 2 %)</li>
                       <li><strong>Außenwirtschaft</strong> → Außenhandelssaldo (≈ 0)</li>
                       <li><strong>Wachstum</strong> → Veränderung des BIP</li>
                       <li><strong>Gerechte Verteilung</strong> → Gini-Wert</li>
                       <li><strong>Umwelt</strong> → CO₂-Ausstoß</li>
                     </ul>`
            },
            {
              style: "accent",
              kicker: "Merksatz",
              title: "Ohne Kennzahl keine Prüfung.",
              body: `<p>Ein Ziel ohne Messgröße bleibt eine Behauptung. Die Kennzahl macht sichtbar, ob das Ziel erreicht wurde.</p>`
            }
          ]
        },
        {
          type: "sort",
          title: "A1 · Welche Kennzahl gehört zu welchem Ziel?",
          prompt: "Ordne jede Kennzahl dem passenden Ziel zu.",
          categories: VWK_ZIELE,
          items: [
            { text: "Arbeitslosenquote", cat: 0 },
            { text: "Inflationsrate", cat: 1 },
            { text: "Außenhandelssaldo", cat: 2 },
            { text: "Veränderung des BIP", cat: 3 },
            { text: "CO₂-Ausstoß", cat: 4 },
            { text: "Gini-Wert der Einkommen", cat: 5 }
          ]
        },
        {
          type: "quiz",
          title: "A1 · Kurz-Check",
          questions: [
            { q: "Welche Kennzahl misst die Preisstabilität?", options: ["Inflationsrate", "Arbeitslosenquote", "Gini-Wert", "CO₂-Ausstoß"], answer: 0, explain: "Die Inflationsrate zeigt, wie stark die Preise steigen. Ziel der EZB: etwa 2 %." },
            { q: "Welche Kennzahl misst die Vollbeschäftigung?", options: ["Arbeitslosenquote", "Außenhandelssaldo", "Veränderung des BIP", "Inflationsrate"], answer: 0, explain: "Je niedriger die Arbeitslosenquote, desto besser das Ziel Vollbeschäftigung." },
            { q: "Welche Kennzahl misst das Wirtschaftswachstum?", options: ["Veränderung des BIP", "Gini-Wert", "Inflationsrate", "CO₂-Ausstoß"], answer: 0, explain: "Das BIP misst die produzierte Gütermenge. Die Veränderung in Prozent zeigt das Wachstum." },
            { q: "Welche Kennzahl misst das außenwirtschaftliche Gleichgewicht?", options: ["Außenhandelssaldo", "Arbeitslosenquote", "Gini-Wert", "Veränderung des BIP"], answer: 0, explain: "Der Außenhandelssaldo ist die Differenz zwischen Exporten und Importen. Ziel: etwa 0." },
            { q: "Welche Kennzahl misst die gerechte Verteilung?", options: ["Gini-Wert der Einkommen", "Inflationsrate", "CO₂-Ausstoß", "Außenhandelssaldo"], answer: 0, explain: "Der Gini-Wert zeigt, wie ungleich Einkommen verteilt sind. Je niedriger, desto gleicher." },
            { q: "Welche Kennzahl misst den Umwelt- und Klimaschutz?", options: ["CO₂-Ausstoß", "Arbeitslosenquote", "Veränderung des BIP", "Gini-Wert"], answer: 0, explain: "Ein sinkender CO₂-Ausstoß zeigt, dass das Ziel Umwelt- und Klimaschutz besser erreicht wird." }
          ]
        }
      ]
    },

    /* ---------------------------------------------------------- */
    /* 3 · TRAINING A2                                            */
    /* ---------------------------------------------------------- */
    {
      id: "training-a2",
      folder: "klausur",
      group: "Training",
      title: "A2 · Lenas Abrechnung",
      kicker: "Training · Rechnen",
      minutes: 18,
      help: `<h3>Beitrag oder Steuer?</h3>
             <p><strong>Beitrag:</strong> Sozialversicherung, begründet einen Anspruch (Rente, Krankengeld).</p>
             <p><strong>Steuer:</strong> finanziert Gemeinschaftsaufgaben, kein direkter Anspruch.</p>
             <h3>Formeln</h3>
             <p class="formula">Abgabenquote = alle Abzüge ÷ Brutto × 100<br>SV-Anteil = SV-Beiträge ÷ alle Abzüge × 100</p>
             <h3>Lenas Werte</h3>
             <p>Brutto 3.000,00 € · Lohnsteuer 315,00 € · KV 262,50 € · PV 72,00 € · RV 279,00 € · AV 39,00 €</p>`,
      steps: [
        {
          type: "slides",
          title: "Wo bleibt das Geld?",
          slides: [
            {
              style: "dark",
              kicker: "Familie Thüne",
              title: "3.000 € brutto, 2.032,50 € netto.",
              body: `${ablauf([
                { text: "Bruttoarbeitsentgelt", value: "3.000,00 €" },
                { op: "− Lohnsteuer", value: "315,00 €" },
                { op: "− Krankenversicherung", value: "262,50 €" },
                { op: "− Pflegeversicherung", value: "72,00 €" },
                { op: "− Rentenversicherung", value: "279,00 €" },
                { op: "− Arbeitslosenversicherung", value: "39,00 €" },
                { text: "Nettoarbeitsentgelt", value: "2.032,50 €", hi: true }
              ])}
              <p class="note">Die Lohnsteuer ist die einzige Steuer in dieser Abrechnung. Alles andere sind Sozialversicherungsbeiträge.</p>`
            },
            {
              kicker: "Rechnen",
              title: "Zwei Quoten, zwei Blickwinkel",
              body: `<p><strong>Abgabenquote:</strong> Wie viel von allen Abzügen am Brutto bleibt? 967,50 € von 3.000,00 € sind 32,25 %.</p>
                     <p><strong>SV-Anteil:</strong> Wie viel der Abzüge sind Beiträge? 652,50 € von 967,50 € sind 67,4 %.</p>
                     <p class="note">Runde auf zwei Nachkommastellen. Schreibe den Rechenweg auf.</p>`
            }
          ]
        },
        {
          type: "calc",
          title: "A2 · Lenas Abrechnung",
          decimals: 2,
          case: `Lena Thüne verdient <b>3.000,00 € brutto</b>. Abzüge: Lohnsteuer <b>315,00 €</b>, Krankenversicherung <b>262,50 €</b>, Pflegeversicherung <b>72,00 €</b>, Rentenversicherung <b>279,00 €</b>, Arbeitslosenversicherung <b>39,00 €</b>. Runde auf zwei Nachkommastellen.`,
          rows: [
            { label: "Summe der Sozialversicherungsbeiträge in €", value: 652.5 },
            { label: "Abgabenquote in % (alle Abzüge : Brutto × 100)", value: 32.25 },
            { label: "Anteil der Sozialversicherung an allen Abzügen in %", value: 67.4 }
          ],
          hint: "SV-Beiträge: KV + PV + RV + AV. Alle Abzüge: SV-Beiträge + Lohnsteuer.",
          result: "652,50 € · 32,25 % · 67,4 % — etwa zwei Drittel der Abzüge sind Beiträge mit Anspruch."
        },
        {
          type: "cloze",
          title: "A2 · Steuer oder Beitrag?",
          text: "Die Lohnsteuer ist eine {Steuer} und begründet keinen direkten {Anspruch}. Die Beiträge zur {Sozialversicherung} begründen dagegen einen Anspruch, z. B. auf {Rente} oder Krankengeld. Was nach allen Abzügen bleibt, ist das {Nettoentgelt}.",
          distractors: ["Beitragssatz", "Grundsicherung", "Bruttoentgelt"],
          hint: "Drei Begriffe der Wörterbox passen nicht."
        },
        {
          type: "quiz",
          title: "A2 · Kurz-Check",
          questions: [
            { q: "Die Lohnsteuer ist …", options: ["eine Steuer", "ein Sozialversicherungsbeitrag", "eine Transferleistung", "ein Beitragssatz"], answer: 0, explain: "Die Lohnsteuer finanziert Gemeinschaftsaufgaben und begründet keinen direkten Anspruch." },
            { q: "Welche Abzüge begründen einen Anspruch auf Leistungen?", options: ["KV, PV, RV und AV", "nur die Lohnsteuer", "nur die Krankenversicherung", "Wohngeld und Kindergeld"], answer: 0, explain: "Die vier Sozialversicherungsbeiträge begründen Ansprüche, zum Beispiel auf Rente oder Krankengeld." }
          ]
        }
      ]
    },

    /* ---------------------------------------------------------- */
    /* 4 · TRAINING A3                                            */
    /* ---------------------------------------------------------- */
    {
      id: "training-a3",
      folder: "klausur",
      group: "Training",
      title: "A3 · Fall Logistikzentrum",
      kicker: "Training · Transfer",
      minutes: 20,
      help: `<h3>Harmonie und Konflikt</h3>
             <p><strong>Harmonie:</strong> Eine Maßnahme verbessert zwei Ziele gleichzeitig.</p>
             <p><strong>Konflikt:</strong> Ein Ziel wird besser, ein anderes schlechter.</p>
             <h3>Leitbilder</h3>
             <p><strong>Leistung:</strong> Wer mehr einzahlt, bekommt mehr.</p>
             <p><strong>Bedürfnis:</strong> Wer mehr braucht, bekommt mehr.</p>
             <p><strong>Gleichheit:</strong> Alle bekommen den gleichen Anteil.</p>
             <h3>Magisch</h3>
             <p>Alle sechs Ziele gleichzeitig optimal zu erreichen ist nicht möglich. Die Politik muss abwägen.</p>`,
      steps: [
        {
          type: "slides",
          title: "Ein Fall, viele Ziele",
          slides: [
            {
              style: "dark",
              kicker: "Fallakte Oberhausen",
              title: "400 Jobs, 12 Hektar, mehr Lkw.",
              body: `<p>Ein Investor will ein <strong>Logistikzentrum</strong> bauen: <strong>400 neue Arbeitsplätze</strong>, aber <strong>12 Hektar Fläche</strong> und deutlich mehr Lkw-Verkehr.</p>
                     <p>Die Bürgermeisterin sagt: „Wir können nicht alles gleichzeitig haben. Wir müssen abwägen.“</p>`
            },
            {
              kicker: "Ziele prüfen",
              title: "Besser, schlechter oder neutral?",
              body: `<table class="table">
                       <tr><th>Ziel</th><th>Richtung</th></tr>
                       <tr><td>Vollbeschäftigung</td><td>besser (400 Jobs)</td></tr>
                       <tr><td>Umwelt- und Klimaschutz</td><td>schlechter (Fläche, Lkw, CO₂)</td></tr>
                       <tr><td>Gerechte Verteilung</td><td>eher besser oder neutral</td></tr>
                     </table>
                     <p class="note">Nenne immer die Richtung: „besser“ oder „schlechter“ — nicht nur das Ziel.</p>`
            },
            {
              kicker: "Leitbilder",
              title: "Drei Antworten auf „Was ist gerecht?“",
              body: `<dl class="terms">
                       <dt>Leistungsprinzip</dt><dd>Rente nach Beitragsjahren: wer mehr einzahlt, bekommt mehr.</dd>
                       <dt>Bedürfnisprinzip</dt><dd>Wohngeld und Grundsicherung: wer mehr braucht, bekommt mehr.</dd>
                       <dt>Gleichheitsprinzip</dt><dd>Kindergeld in gleicher Höhe: alle bekommen den gleichen Betrag.</dd>
                     </dl>`
            }
          ]
        },
        {
          type: "sort",
          title: "A3 · Harmonie oder Konflikt?",
          prompt: "Ordne jede Maßnahme zu.",
          categories: ["Harmonie", "Konflikt"],
          items: [
            { text: "Solarpark: neue Jobs und weniger CO₂", cat: 0 },
            { text: "Steuersenkung: mehr Jobs, aber steigende Preise", cat: 1 },
            { text: "Höheres Kindergeld: Familien haben mehr Geld, die Wirtschaft wächst", cat: 0 },
            { text: "Mehr Konsum: mehr Importe, der Außenhandel gerät aus dem Gleichgewicht", cat: 1 }
          ]
        },
        {
          type: "quiz",
          title: "A3 · Welches Leitbild?",
          questions: [
            { q: "Frau Thüne erhält nach 40 Beitragsjahren eine höhere Rente als Herr Yilmaz nach 20 Jahren.", options: ["Leistungsprinzip", "Bedürfnisprinzip", "Gleichheitsprinzip", "kein Leitbild"], answer: 0, explain: "Die Höhe richtet sich nach den Beitragsjahren — also nach der Leistung." },
            { q: "Familie Kaya erhält Wohngeld, weil ihr Einkommen niedrig und die Miete hoch ist.", options: ["Bedürfnisprinzip", "Leistungsprinzip", "Gleichheitsprinzip", "kein Leitbild"], answer: 0, explain: "Das Wohngeld richtet sich nach dem Bedarf, nicht nach Einzahlungen." },
            { q: "Alle Familien erhalten für jedes Kind dasselbe Kindergeld.", options: ["Gleichheitsprinzip", "Leistungsprinzip", "Bedürfnisprinzip", "kein Leitbild"], answer: 0, explain: "Alle bekommen den gleichen Betrag — unabhängig von Einkommen oder Beitrag." }
          ]
        },
        {
          type: "sentence",
          title: "A3 · Magisch und Kompromiss",
          case: "Baue die beiden Sätze.",
          text: "Das Sechseck heißt magisch, weil {*nie alle sechs Ziele gleichzeitig optimal erreicht werden können|alle Ziele immer gleichzeitig erreicht werden}. Ein Kompromiss für das Logistikzentrum ist {*ein Bahnanschluss statt nur Lkw|mehr Lkw-Verkehr}.",
          explain: "„Magisch“ meint die Knappheit der Ziele: Wird eines besser, kann ein anderes schlechter werden. Ein Kompromiss entschärft den Konflikt, zum Beispiel mit Bahnanschluss, Solaranlagen oder Ausgleichsflächen."
        }
      ]
    },

    /* ---------------------------------------------------------- */
    /* 5 · TRAINING A4                                            */
    /* ---------------------------------------------------------- */
    {
      id: "training-a4",
      folder: "klausur",
      group: "Training",
      title: "A4 · Stellungnahme",
      kicker: "Training · Problemlösung",
      minutes: 15,
      help: `<h3>Aufbau</h3>
             <p><strong>These</strong> → <strong>Argument 1 mit Beispiel</strong> → <strong>Argument 2 mit Beispiel</strong> → <strong>Gegenargument</strong> → <strong>Fazit mit Ziel und Leitbild</strong>.</p>
             <h3>Text A · solidarisch</h3>
             <p>Der Sozialstaat ist eine Versicherung. Wer Beiträge zahlt, bekommt Rente und Krankengeld. Starke Schultern tragen mehr.</p>
             <h3>Text B · Eigenverantwortung</h3>
             <p>Hohe Abzüge belasten mittlere Einkommen. Wer mehr leistet, soll mehr behalten. Der Staat soll sich auf die wirklich Bedürftigen konzentrieren.</p>`,
      steps: [
        {
          type: "slides",
          title: "Wie eine Stellungnahme gebaut wird",
          slides: [
            {
              kicker: "Aufbau",
              title: "These. Argumente. Gegenargument. Fazit.",
              body: `<ol>
                       <li><strong>These:</strong> Ich stimme Text A/B eher zu, weil …</li>
                       <li><strong>Argument 1 + Beispiel:</strong> Beiträge, Rente, Abgabenquote …</li>
                       <li><strong>Argument 2 + Beispiel:</strong> ein zweiter Grund.</li>
                       <li><strong>Gegenargument:</strong> „Allerdings …“</li>
                       <li><strong>Fazit:</strong> Ziel aus dem Sechseck + Leitbild.</li>
                     </ol>`
            },
            {
              style: "accent",
              kicker: "Merksatz",
              title: "Eine Meinung ist noch keine Stellungnahme.",
              body: `<p>Erst die Begründung mit Beispielen und die Abwägung machen daraus eine Klausurantwort.</p>`
            }
          ]
        },
        {
          type: "sentence",
          title: "A4 · Die Struktur bauen",
          case: "Setze die Bausteine richtig ein. Geprüft wird der Aufbau, nicht deine Position.",
          text: "Eine Stellungnahme beginnt mit {*einer These|einer Frage}. Danach folgen {*zwei Argumente mit Beispiel|zwei Behauptungen ohne Beispiel}. Wichtig ist außerdem {*ein Gegenargument|kein Gegenargument}. Das Fazit nennt {*ein Ziel und ein Leitbild|nur eine Zahl}.",
          explain: "Diese vier Bausteine machen aus einer Meinung eine begründete Stellungnahme. Ob du Text A oder B zustimmst, ist offen — die Begründung muss schlüssig sein."
        },
        {
          type: "selfcheck",
          title: "Kann-Liste",
          items: [
            "Ich kann die sechs Ziele des magischen Sechsecks nennen.",
            "Ich kann jedem Ziel eine Kennzahl zuordnen.",
            "Ich kann die Abgabenquote und den SV-Anteil berechnen.",
            "Ich kann einem Fall Harmonie oder Konflikt zuordnen.",
            "Ich kann die drei Gerechtigkeitsleitbilder unterscheiden.",
            "Ich kann eine Stellungnahme mit These, Argumenten, Gegenargument und Fazit schreiben."
          ]
        }
      ]
    },

    /* ---------------------------------------------------------- */
    /* 6 · LERNKARTEN                                             */
    /* ---------------------------------------------------------- */
    {
      id: "lernkarten",
      folder: "klausur",
      group: "Wiederholen",
      title: "Lernkarten",
      kicker: "Wiederholen · Karteikarten",
      minutes: 10,
      steps: [
        {
          type: "cards",
          title: "Lernkarten",
          cards: [
            { front: "Magisches Sechseck", back: "Die sechs Ziele der Wirtschaftspolitik: Vollbeschäftigung, Preisstabilität, außenwirtschaftliches Gleichgewicht, Wirtschaftswachstum, Umwelt- und Klimaschutz, gerechte Verteilung." },
            { front: "Warum „magisch“?", back: "Alle sechs Ziele gleichzeitig optimal zu erreichen ist nicht möglich. Die Politik muss abwägen." },
            { front: "Vollbeschäftigung → Kennzahl", back: "Arbeitslosenquote. Je niedriger, desto besser." },
            { front: "Preisstabilität → Kennzahl", back: "Inflationsrate. Ziel der EZB: etwa 2 % pro Jahr." },
            { front: "Wirtschaftswachstum → Kennzahl", back: "Veränderung des BIP in Prozent." },
            { front: "Außenwirtschaftliches Gleichgewicht → Kennzahl", back: "Außenhandelssaldo. Ziel: etwa 0, Exporte und Importe halten sich die Waage." },
            { front: "Gerechte Verteilung → Kennzahl", back: "Gini-Wert der Einkommen. Je niedriger, desto gleicher verteilt." },
            { front: "Umwelt- und Klimaschutz → Kennzahl", back: "CO₂-Ausstoß. Je niedriger, desto besser." },
            { front: "Beitrag oder Steuer?", back: "Beitrag: Sozialversicherung, begründet einen Anspruch. Steuer: finanziert Gemeinschaftsaufgaben, kein direkter Anspruch." },
            { front: "Abgabenquote", back: "Alle Abzüge ÷ Brutto × 100. Bei Lena: 967,50 ÷ 3.000 × 100 = 32,25 %." },
            { front: "SV-Anteil an den Abzügen", back: "SV-Beiträge ÷ alle Abzüge × 100. Bei Lena: 652,50 ÷ 967,50 × 100 = 67,4 %." },
            { front: "Leistungsprinzip", back: "Wer mehr leistet oder einzahlt, bekommt mehr. Beispiel: Rente nach Beitragsjahren." },
            { front: "Bedürfnisprinzip", back: "Wer mehr braucht, bekommt mehr. Beispiel: Wohngeld, Grundsicherung." },
            { front: "Gleichheitsprinzip", back: "Alle bekommen den gleichen Anteil. Beispiel: Kindergeld in gleicher Höhe." },
            { front: "Zielharmonie", back: "Eine Maßnahme verbessert zwei Ziele gleichzeitig. Beispiel: Solarpark → Umwelt + Vollbeschäftigung." },
            { front: "Zielkonflikt", back: "Ein Ziel wird besser, ein anderes schlechter. Beispiel: Steuersenkung → mehr Jobs, aber steigende Preise." }
          ]
        }
      ]
    },

    /* ---------------------------------------------------------- */
    /* 7 · PROBEKLAUSUR                                           */
    /* ---------------------------------------------------------- */
    {
      id: "probeklausur",
      folder: "klausur",
      group: "Probeklausuren (geführt)",
      title: "Probeklausur 1 · Logistikzentrum",
      kicker: "Geführt · mit Erklärungen",
      minutes: 45,
      exam: {
        guided: true,
        minutes: 45,
        tools: "Taschenrechner, Heft für Nebenrechnungen",
        situation: `<p><strong>Zwei Fälle, eine Klausur.</strong> Die Stadt Oberhausen plant ein Logistikzentrum: 400 neue Arbeitsplätze, aber viel Fläche und mehr Lkw-Verkehr. Lena Thüne arbeitet in der Stadtverwaltung und verdient 3.000,00 € brutto.</p>
                    <p>Alle Aufgaben gehören zu diesen beiden Fällen. Schreibe bei Rechnungen den Rechenweg auf.</p>`,
        grading: [[87, "1", "sehr gut"], [74, "2", "gut"], [61, "3", "befriedigend"], [48, "4", "ausreichend"], [24, "5", "mangelhaft"], [0, "6", "ungenügend"]]
      },
      help: `<h3>Formeln</h3>
             <p class="formula">Abgabenquote = alle Abzüge ÷ Brutto × 100<br>SV-Anteil = SV-Beiträge ÷ alle Abzüge × 100</p>
             <h3>Notenschlüssel HH/KA</h3>
             <p>87 % → 1 · 74 % → 2 · 61 % → 3 · 48 % → 4 · 24 % → 5</p>`,
      steps: [
        {
          type: "quiz",
          title: "A1 · Sechs Ziele und Kennzahlen (3 P.)",
          points: 3,
          review: "training-a1",
          guide: [
            {
              style: "dark",
              kicker: "A1 · Grundwissen",
              title: "Ziele und ihre Messgrößen",
              body: `<p>Die sechs Ziele der Wirtschaftspolitik brauchen Kennzahlen, sonst kann man ihre Erreichung nicht prüfen.</p>
                     <p><strong>Beispiel:</strong> Preisstabilität misst man mit der Inflationsrate, nicht mit dem BIP.</p>`
            },
            {
              kicker: "A1 · So gehst du vor",
              title: "Ziel → Kennzahl.",
              body: `<ul><li>Beschäftigung → Arbeitslosenquote</li><li>Preise → Inflationsrate</li><li>Wachstum → BIP</li><li>Außenhandel → Saldo</li><li>Verteilung → Gini</li><li>Umwelt → CO₂</li></ul>
                     <p class="note">Achte auf die Richtung: „besser“ heißt nicht immer „höher“.</p>`
            }
          ],
          questions: [
            { q: "Welche Kennzahl misst die Preisstabilität?", options: ["Inflationsrate", "Arbeitslosenquote", "Gini-Wert", "CO₂-Ausstoß"], answer: 0, explain: "Die Inflationsrate zeigt die Veränderung der Preise. Ziel: etwa 2 %." },
            { q: "Welche Kennzahl misst die Vollbeschäftigung?", options: ["Arbeitslosenquote", "Außenhandelssaldo", "Veränderung des BIP", "Inflationsrate"], answer: 0, explain: "Die Arbeitslosenquote zeigt, wie viele Arbeitsuchende keine Stelle finden." },
            { q: "Welche Kennzahl misst das Wirtschaftswachstum?", options: ["Veränderung des BIP", "Gini-Wert", "Inflationsrate", "CO₂-Ausstoß"], answer: 0, explain: "Das BIP misst die Produktion. Die Veränderung in Prozent ist das Wachstum." },
            { q: "Welche Kennzahl misst das außenwirtschaftliche Gleichgewicht?", options: ["Außenhandelssaldo", "Arbeitslosenquote", "Gini-Wert", "Veränderung des BIP"], answer: 0, explain: "Der Saldo aus Exporten und Importen sollte nahe 0 liegen." },
            { q: "Welche Kennzahl misst die gerechte Verteilung?", options: ["Gini-Wert der Einkommen", "Inflationsrate", "CO₂-Ausstoß", "Außenhandelssaldo"], answer: 0, explain: "Der Gini-Wert misst die Ungleichheit der Einkommen." },
            { q: "Welche Kennzahl misst den Umwelt- und Klimaschutz?", options: ["CO₂-Ausstoß", "Arbeitslosenquote", "Veränderung des BIP", "Gini-Wert"], answer: 0, explain: "Ein sinkender CO₂-Ausstoß zeigt den Fortschritt beim Klimaschutz." }
          ]
        },
        {
          type: "sort",
          title: "A1 · Kennzahlen zuordnen (3 P.)",
          points: 3,
          review: "training-a1",
          prompt: "Ordne jede Kennzahl dem passenden Ziel zu.",
          categories: VWK_ZIELE,
          items: [
            { text: "Arbeitslosenquote", cat: 0 },
            { text: "Inflationsrate", cat: 1 },
            { text: "Außenhandelssaldo", cat: 2 },
            { text: "Veränderung des BIP", cat: 3 },
            { text: "CO₂-Ausstoß", cat: 4 },
            { text: "Gini-Wert der Einkommen", cat: 5 }
          ]
        },
        {
          type: "calc",
          title: "A2 · Lenas Abrechnung (6 P.)",
          points: 6,
          review: "training-a2",
          decimals: 2,
          case: `Lena Thüne verdient <b>3.000,00 € brutto</b>. Abzüge: Lohnsteuer <b>315,00 €</b>, Krankenversicherung <b>262,50 €</b>, Pflegeversicherung <b>72,00 €</b>, Rentenversicherung <b>279,00 €</b>, Arbeitslosenversicherung <b>39,00 €</b>. Runde auf zwei Nachkommastellen.`,
          rows: [
            { label: "Summe der Sozialversicherungsbeiträge in €", value: 652.5 },
            { label: "Abgabenquote in % (alle Abzüge : Brutto × 100)", value: 32.25 },
            { label: "Anteil der Sozialversicherung an allen Abzügen in %", value: 67.4 }
          ],
          hint: "SV-Beiträge: KV + PV + RV + AV. Alle Abzüge: SV-Beiträge + Lohnsteuer.",
          result: "652,50 € · 32,25 % · 67,4 %"
        },
        {
          type: "quiz",
          title: "A2 · Steuer oder Beitrag? (1 P.)",
          points: 1,
          review: "training-a2",
          questions: [
            { q: "Die Lohnsteuer ist …", options: ["eine Steuer", "ein Sozialversicherungsbeitrag", "eine Transferleistung", "ein Beitragssatz"], answer: 0, explain: "Die Lohnsteuer finanziert Gemeinschaftsaufgaben und begründet keinen direkten Anspruch." }
          ]
        },
        {
          type: "sort",
          title: "A3 · Harmonie oder Konflikt? (4 P.)",
          points: 4,
          review: "training-a3",
          guide: [
            {
              kicker: "A3 · Transfer",
              title: "Eine Maßnahme, mehrere Ziele",
              body: `<p>Prüfe jede Maßnahme: Wird ein Ziel besser und ein anderes schlechter? Dann ist es ein <strong>Konflikt</strong>. Werden zwei Ziele gleichzeitig besser, ist es eine <strong>Harmonie</strong>.</p>`
            },
            {
              kicker: "A3 · So gehst du vor",
              title: "Ziel für Ziel prüfen.",
              body: `<p>Nenne immer die <strong>Richtung</strong>: „Die Vollbeschäftigung wird besser, weil 400 Jobs entstehen.“ Nur das Ziel zu nennen reicht nicht.</p>`
            }
          ],
          prompt: "Ordne jede Maßnahme zu.",
          categories: ["Harmonie", "Konflikt"],
          items: [
            { text: "Solarpark: neue Jobs und weniger CO₂", cat: 0 },
            { text: "Steuersenkung: mehr Jobs, aber steigende Preise", cat: 1 },
            { text: "Höheres Kindergeld: Familien haben mehr Geld, die Wirtschaft wächst", cat: 0 },
            { text: "Mehr Konsum: mehr Importe, der Außenhandel gerät aus dem Gleichgewicht", cat: 1 }
          ]
        },
        {
          type: "quiz",
          title: "A3 · Leitbilder (2 P.)",
          points: 2,
          review: "training-a3",
          questions: [
            { q: "Frau Thüne erhält nach 40 Beitragsjahren eine höhere Rente als Herr Yilmaz nach 20 Jahren.", options: ["Leistungsprinzip", "Bedürfnisprinzip", "Gleichheitsprinzip", "kein Leitbild"], answer: 0, explain: "Die Rente richtet sich nach den Beitragsjahren — also nach der Leistung." },
            { q: "Familie Kaya erhält Wohngeld, weil ihr Einkommen niedrig und die Miete hoch ist.", options: ["Bedürfnisprinzip", "Leistungsprinzip", "Gleichheitsprinzip", "kein Leitbild"], answer: 0, explain: "Das Wohngeld richtet sich nach dem Bedarf." },
            { q: "Alle Familien erhalten für jedes Kind dasselbe Kindergeld.", options: ["Gleichheitsprinzip", "Leistungsprinzip", "Bedürfnisprinzip", "kein Leitbild"], answer: 0, explain: "Alle bekommen den gleichen Betrag." }
          ]
        },
        {
          type: "sentence",
          title: "A3 · Magisch und Kompromiss (2 P.)",
          points: 2,
          review: "training-a3",
          case: "Baue die beiden Sätze.",
          text: "Das Sechseck heißt magisch, weil {*nie alle sechs Ziele gleichzeitig optimal erreicht werden können|alle Ziele immer gleichzeitig erreicht werden}. Ein Kompromiss für das Logistikzentrum ist {*ein Bahnanschluss statt nur Lkw|mehr Lkw-Verkehr}.",
          explain: "„Magisch“ meint die Knappheit der Ziele. Ein Kompromiss entschärft den Konflikt, zum Beispiel mit Bahnanschluss, Solaranlagen oder Ausgleichsflächen."
        },
        {
          type: "sentence",
          title: "A4 · Stellungnahme (4 P.)",
          points: 4,
          review: "training-a4",
          guide: [
            {
              style: "dark",
              kicker: "A4 · Problemlösung",
              title: "Position beziehen — aber begründet.",
              body: `<p>Eine Stellungnahme ist keine Meinungsumfrage. Sie braucht eine <strong>These</strong>, <strong>zwei Argumente mit Beispiel</strong>, ein <strong>Gegenargument</strong> und ein <strong>Fazit</strong> mit Ziel und Leitbild.</p>`
            },
            {
              kicker: "A4 · So gehst du vor",
              title: "Erst die Struktur, dann der Inhalt.",
              body: `<p>Schreibe in ganzen Sätzen. Ein Argument ohne Beispiel ist nur eine Behauptung. Ein Gegenargument zeigt, dass du abwägst.</p>
                     <p class="note">Geprüft wird der Aufbau. Ob du Text A oder B zustimmst, ist offen.</p>`
            }
          ],
          case: "Setze die Bausteine richtig ein. Geprüft wird der Aufbau, nicht deine Position.",
          text: "Eine Stellungnahme beginnt mit {*einer These|einer Frage}. Danach folgen {*zwei Argumente mit Beispiel|zwei Behauptungen ohne Beispiel}. Wichtig ist außerdem {*ein Gegenargument|kein Gegenargument}. Das Fazit nennt {*ein Ziel und ein Leitbild|nur eine Zahl}.",
          explain: "Diese vier Bausteine machen aus einer Meinung eine begründete Stellungnahme. Ob du Text A oder B zustimmst, ist offen — die Begründung muss schlüssig sein."
        }
      ]
    }

    ,
    /* ---------------------------------------------------------- */
    /* 8 · ÜBUNGSKLAUSUR 2 · NAHVERKEHR                           */
    /* ---------------------------------------------------------- */
    {
      id: "probeklausur-nahverkehr",
      folder: "klausur",
      group: "Probeklausuren (geführt)",
      title: "Probeklausur 2 · Nahverkehr",
      kicker: "Geführt · wie die Papier-Übungsklausur",
      minutes: 45,
      exam: {
        guided: true,
        minutes: 45,
        tools: "Taschenrechner, Heft für Nebenrechnungen",
        situation: `<p><strong>Zwei Fälle, eine Klausur.</strong> Die Stadt Oberhausen prüft einen <strong>kostenlosen Nahverkehr</strong>: Alle sollen Busse und Bahnen ohne Fahrschein nutzen können. Die Stadt erhofft sich weniger Autos und mehr Teilhabe. Gleichzeitig kostet der Nahverkehr viel Geld (rund 18 Mio. € pro Jahr), und der Stadtrat streitet über die Finanzierung. In derselben Stadt arbeitet <strong>Herr Yilmaz</strong> in der Verwaltung; seine Gehaltsabrechnung gehört zu A2.</p>
                    <p>Schreibe bei Rechnungen den Rechenweg auf.</p>`,
        grading: [[87, "1", "sehr gut"], [74, "2", "gut"], [61, "3", "befriedigend"], [48, "4", "ausreichend"], [24, "5", "mangelhaft"], [0, "6", "ungenügend"]]
      },
      help: `<h3>Formeln</h3>
             <p class="formula">Abgabenquote = alle Abzüge ÷ Brutto × 100<br>SV-Anteil = SV-Beiträge ÷ alle Abzüge × 100</p>
             <h3>Wichtig bei A3</h3>
             <p>Ein <strong>Zielkonflikt</strong> heißt nicht „es ist teuer“. Es heißt: Ziel A wird besser, <strong>Ziel B wird schlechter</strong>. Der kostenlose Nahverkehr nützt der gerechten Verteilung und dem Klima, aber seine <strong>Finanzierung</strong> kann das Wirtschaftswachstum bremsen.</p>
             <h3>Notenschlüssel HH/KA</h3>
             <p>87 % → 1 · 74 % → 2 · 61 % → 3 · 48 % → 4 · 24 % → 5</p>`,
      steps: [
        {
          type: "cloze",
          title: "A1 a) · Die sechs Ziele nennen (3 P.)",
          points: 3,
          review: "training-a1",
          prompt: "Setze das passende Ziel ein. Zwei Wörter passen nicht.",
          text: "Wer arbeiten will, findet eine Stelle: {Vollbeschäftigung}. Die Preise steigen nur langsam: {Preisstabilität}. Export und Import halten sich die Waage: {außenwirtschaftliches Gleichgewicht}. Die Wirtschaft wächst stetig: {Wirtschaftswachstum}. Natur und Klima werden geschützt: {Umwelt- und Klimaschutz}. Einkommen und Vermögen sind fair verteilt: {gerechte Verteilung}.",
          distractors: ["Gewinnmaximierung", "Staatsverschuldung"]
        },
        {
          type: "sort",
          title: "A1 b) · Kennzahlen zuordnen (2 P.)",
          points: 2,
          review: "training-a1",
          prompt: "Ordne jede Kennzahl dem Ziel zu. Zwei Kennzahlen bleiben übrig.",
          categories: ["Vollbeschäftigung", "Preisstabilität", "Wirtschaftswachstum", "Umwelt- und Klimaschutz", "übrig (keins dieser vier Ziele)"],
          items: [
            { text: "Arbeitslosenquote", cat: 0 },
            { text: "Inflationsrate", cat: 1 },
            { text: "Veränderung des BIP", cat: 2 },
            { text: "CO₂-Ausstoß", cat: 3 },
            { text: "Außenhandelssaldo", cat: 4 },
            { text: "Gini-Wert", cat: 4 }
          ]
        },
        {
          type: "sentence",
          title: "A1 c) · Warum „magisch“? (1 P.)",
          points: 1,
          review: "training-a1",
          case: "Erkläre in einem Satz, warum das Sechseck „magisch“ heißt.",
          text: "Das Sechseck heißt magisch, weil {*nicht alle sechs Ziele gleichzeitig optimal erreicht werden können, die Politik muss abwägen|es sechs Ziele sind|alle Ziele leicht zu erreichen sind}.",
          explain: "Nur „weil es sechs Ziele sind“ reicht nicht. Der Kern: nicht alles gleichzeitig, deshalb Abwägung."
        },
        {
          type: "calc",
          title: "A2 a–c) · Herrn Yilmaz' Abrechnung (6 P.)",
          points: 6,
          review: "training-a2",
          decimals: 2,
          case: `Herr Yilmaz verdient <b>2.800,00 € brutto</b>. Abzüge: Lohnsteuer <b>280,00 €</b>, Krankenversicherung <b>238,00 €</b>, Pflegeversicherung <b>67,20 €</b>, Rentenversicherung <b>260,40 €</b>, Arbeitslosenversicherung <b>36,40 €</b>. Netto: <b>1.918,00 €</b>. Runde auf zwei Nachkommastellen.`,
          rows: [
            { label: "a) Summe der Sozialversicherungsbeiträge in €", value: 602 },
            { label: "b) Abgabenquote in % (alle Abzüge : Brutto × 100)", value: 31.5 },
            { label: "c) Anteil der Sozialversicherung an allen Abzügen in %", value: 68.25 }
          ],
          hint: "a) Nur KV + PV + RV + AV, die Lohnsteuer gehört nicht dazu. b) Alle Abzüge sind 882,00 € (SV + Lohnsteuer). c) SV : alle Abzüge × 100.",
          result: "a) 602,00 € · b) 31,5 % · c) 68,25 %"
        },
        {
          type: "quiz",
          title: "A2 d) · Lohnsteuer (1 P.)",
          points: 1,
          review: "training-a2",
          questions: [
            { q: "Die Lohnsteuer ist …", options: ["eine Steuer", "ein Sozialversicherungsbeitrag"], answer: 0, explain: "Die Lohnsteuer begründet keinen direkten Anspruch. Sie gehört nicht zur Sozialversicherung." }
          ]
        },
        {
          type: "quiz",
          title: "A3 a) · Welche Ziele werden besser? (2 P.)",
          points: 2,
          review: "training-a3",
          guide: [
            {
              style: "dark",
              kicker: "A3 · Kostenloser Nahverkehr",
              title: "Erst der Nutzen, dann die Kosten.",
              body: `<p>Ein kostenloser Nahverkehr hilft <strong>gerechter Verteilung</strong> (alle können mobil sein) und dem <strong>Umwelt- und Klimaschutz</strong> (weniger Autos). Auch <strong>Vollbeschäftigung</strong> ist möglich (mehr Personal).</p>
                     <p class="note">Bei „nennen und begründen“ gehört immer ein Grund dazu.</p>`
            },
            {
              kicker: "A3 · Der Zielkonflikt",
              title: "Ziel A besser, Ziel B schlechter.",
              body: `<p>Die Stadt muss die <strong>18 Mio. €</strong> bezahlen, über Steuern oder Abgaben. Das belastet Betriebe. Dann kann das <strong>Wirtschaftswachstum</strong> schlechter werden.</p>
                     <p class="note">„Der Nahverkehr ist teuer“ ist noch kein Zielkonflikt. Nenne beide Ziele und die Richtung.</p>`
            }
          ],
          questions: [
            { q: "Welche zwei Ziele erreicht der kostenlose Nahverkehr besser?", options: ["Gerechte Verteilung und Umwelt- und Klimaschutz", "Preisstabilität und Außenwirtschaft", "Wirtschaftswachstum und Preisstabilität", "Außenwirtschaft und Vollbeschäftigung"], answer: 0, explain: "Alle können mobil sein (Verteilung), weniger Autofahrten (Klima). Auch Vollbeschäftigung durch mehr Personal wäre möglich." },
            { q: "Welche Begründung passt zum Ziel Umwelt- und Klimaschutz?", options: ["Weniger Autofahrten bedeuten weniger CO₂.", "Mehr Menschen haben einen Job.", "Die Preise bleiben stabil.", "Der Export steigt."], answer: 0, explain: "Wer Bus und Bahn nutzt, fährt weniger Auto, also sinkt der CO₂-Ausstoß." }
          ]
        },
        {
          type: "sentence",
          title: "A3 b) · Zielkonflikt Finanzierung (2 P.)",
          points: 2,
          review: "training-a3",
          case: "Erkläre den Zielkonflikt zwischen gerechter Verteilung und Wirtschaftswachstum.",
          text: "Der kostenlose Nahverkehr verbessert die {*gerechte Verteilung|Preisstabilität}, weil alle mobil sein können. Er kostet aber Geld. Wird er über {*Steuern oder Abgaben|Exporte} finanziert, werden Betriebe belastet, und das {*Wirtschaftswachstum|Umwelt- und Klimaschutz} kann {*schlechter|besser} werden.",
          explain: "Ziel A (Verteilung) wird besser, Ziel B (Wachstum) wird schlechter. Genau das ist ein Zielkonflikt."
        },
        {
          type: "sentence",
          title: "A3 c) · Kompromiss (2 P.)",
          points: 2,
          review: "training-a3",
          case: "Nenne einen Kompromiss und begründe ihn kurz.",
          text: "Ein Kompromiss ist: {*kostenlos nur für Schülerinnen, Auszubildende und Senioren|alle Preise verdoppeln|den Nahverkehr abschaffen}. Das ist sinnvoll, weil {*die Kosten sinken und trotzdem Menschen mit wenig Geld mobil bleiben|dann niemand mehr fährt}.",
          explain: "Weitere gute Kompromisse: gestaffelte Preise, Ausbau nur auf starken Linien, Finanzierung über Parkgebühren oder Arbeitgebertickets."
        },
        {
          type: "quiz",
          title: "A3 d) · Leitbilder (2 P.)",
          points: 2,
          review: "training-a3",
          questions: [
            { q: "A: „Mobilität ist Teilhabe. Wer wenig Geld hat, muss trotzdem zur Arbeit, zur Schule und zum Arzt kommen. Der Nahverkehr muss für alle kostenlos sein.“", options: ["Bedürfnis- oder Gleichheitsprinzip", "Leistungsprinzip"], answer: 0, explain: "Mobilität für alle, unabhängig vom Geld: Bedürfnis- oder Gleichheitsprinzip." },
            { q: "B: „Kostenlos heißt nicht umsonst. Die Steuerzahler finanzieren den Nahverkehr. Wer ihn oft nutzt, soll etwas beitragen.“", options: ["Bedürfnis- oder Gleichheitsprinzip", "Leistungsprinzip"], answer: 1, explain: "Wer nutzt, soll zahlen: Leistungsprinzip." }
          ]
        },
        {
          type: "sentence",
          title: "A4 · Stellung nehmen (4 P.)",
          points: 4,
          review: "training-a4",
          guide: [
            {
              style: "dark",
              kicker: "A4 · Problemlösung",
              title: "A oder B – du entscheidest, aber begründet.",
              body: `<p>Du brauchst: <strong>These</strong>, <strong>zwei Argumente mit Beispiel</strong>, ein <strong>Gegenargument</strong> und ein <strong>Fazit</strong> mit einem Ziel aus dem Sechseck und einem Leitbild.</p>
                     <p class="note">Es gibt keine eindeutig richtige Position. Eine Meinung ohne Begründung ist keine Stellungnahme.</p>`
            }
          ],
          case: "Baue eine Stellungnahme zu Aussage A (kostenloser Nahverkehr). Für Aussage B tauschst du die Bausteine gedanklich.",
          text: "Ich stimme Aussage {*A|B} eher zu, weil {*Mobilität Teilhabe ermöglicht|Steuerzahler den Nahverkehr nicht finanzieren sollen}. Außerdem {*sinken Autofahrten und CO₂-Ausstoß|steigen die Preise für Autos}. Allerdings {*kostet der Nahverkehr viel Geld, das über Steuern finanziert werden muss|ist kostenloser Nahverkehr überflüssig}. Im Sinne des Ziels {*gerechte Verteilung|Preisstabilität} und des {*Bedürfnisprinzips|Leistungsprinzips} überwiegt der Nutzen.",
          explain: "Beispiel Zustimmung A: Mobilität ermöglicht Teilhabe; weniger Autofahrten; Gegenargument Kosten; Fazit gerechte Verteilung und Bedürfnisprinzip. Bei B: Leistungsprinzip und Wirtschaftswachstum, Gegenargument: Mobilität darf nicht am Geld scheitern."
        }
      ]
    }

    ,
    /* ---------------------------------------------------------- */
    /* 9 · KLAUSUR-SIMULATION · wechselnde Zahlen                  */
    /* ---------------------------------------------------------- */
    {
      id: "klausur-simulation",
      folder: "klausur",
      group: "Klausur-Simulation",
      title: "Klausur-Simulation",
      kicker: "Wie die echte Klausur · neue Zahlen",
      minutes: 45,
      /* gen(seed) liefert { steps, situation }; Startwert 0 = Papier-Übungsklausur, jeder andere Startwert eine feste Variante */
      gen: vwkKlausur,
      exam: {
        minutes: 45,
        tools: "Taschenrechner, Heft für Nebenrechnungen",
        situation: vwkKlausur(0).situation,
        grading: [[87, "1", "sehr gut"], [74, "2", "gut"], [61, "3", "befriedigend"], [48, "4", "ausreichend"], [24, "5", "mangelhaft"], [0, "6", "ungenügend"]]
      },
      steps: vwkKlausur(0).steps
    }

  ]
});
