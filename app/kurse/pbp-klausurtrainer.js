/* ============================================================
   KURS: PBP — HS1X — Klausur-Trainer Personalbeschaffung & Bewerbung
   Nur was im Merkblatt und in der Probeklausur steht (Lehrkraft Brand):
   A1 Intern/Extern · A2 Anforderungsprofil · A3 Stellenanzeigen prüfen ·
   A4 Intern oder extern? · A5 Lebenslauf · A6 Anschreiben
   Klausurformat: 30 Punkte · 45 Minuten · Notenschlüssel Handelsschule 90/76/63/50/30
   Die Klausur-Simulation baut die Probeklausur nach, aber mit wechselnden
   Betrieben, Namen, Anzeigen und Aussagen (Startwert 0 = Original).
   ============================================================ */

/* ── Zufall: gleicher Startwert → gleiche Klausur ───────────── */
function pbkRng(seed) {                       // mulberry32
  let a = (Math.imul((seed >>> 0) + 1, 0x9E3779B1) ^ 0x85EBCA6B) >>> 0;     // Startwert durchmischen: benachbarte Nummern ergeben verschiedene Klausuren
  const next = () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = 0; i < 6; i++) next();
  return next;
}

/* ============================================================
   DATEN – alle Aussagen, aus denen Training und Klausur gebaut werden
   ============================================================ */
const PBK = {
  /* Betriebe: Der Original-Betrieb steht an erster Stelle (Startwert 0) */
  firmen: [
    { firma: "Elektro & Technik Ruhr GmbH", ort: "Essen", str: "Limbecker Straße 24", plz: "45127", mail: "jobs@elektro-ruhr.example", herr: "Herr", vor: "Markus", nach: "Klein", rolle: "Filialleiter", n: 18, was: "Haushaltsgeräte und Elektronik", abt: "Smart-Home-Abteilung", wissen: "Smart-Home-Technik" },
    { firma: "Sport Arena Rhein GmbH", ort: "Duisburg", str: "Königstraße 41", plz: "47051", mail: "karriere@sportarena-rhein.example", herr: "Frau", vor: "Sandra", nach: "Weber", rolle: "Filialleiterin", n: 22, was: "Sportartikel", abt: "Online-Shop", wissen: "Online-Verkauf" },
    { firma: "Möbel Hartmann e. K.", ort: "Oberhausen", str: "Marktstraße 17", plz: "46045", mail: "bewerbung@moebel-hartmann.example", herr: "Herr", vor: "Daniel", nach: "Hartmann", rolle: "Inhaber", n: 15, was: "Möbel und Wohnaccessoires", abt: "Küchenstudio", wissen: "Küchenplanung am Computer" },
    { firma: "Drogerie Sonnenschein GmbH", ort: "Mülheim an der Ruhr", str: "Schloßstraße 9", plz: "45468", mail: "jobs@drogerie-sonnenschein.example", herr: "Frau", vor: "Petra", nach: "Lang", rolle: "Filialleiterin", n: 20, was: "Drogerieartikel und Kosmetik", abt: "Kosmetikstudio", wissen: "Kosmetik- und Hautpflegeberatung" },
    { firma: "Fahrrad Center Niederrhein GmbH", ort: "Moers", str: "Neumarkt 6", plz: "47441", mail: "jobs@fahrrad-niederrhein.example", herr: "Herr", vor: "Thomas", nach: "Schulz", rolle: "Filialleiter", n: 14, was: "Fahrräder und Zubehör", abt: "E-Bike-Werkstatt", wissen: "E-Bike-Technik" }
  ],
  bewerber: [
    { n: "Merve", w: true }, { n: "Jonas", w: false }, { n: "Aylin", w: true }, { n: "Tim", w: false },
    { n: "Lea", w: true }, { n: "Mehmet", w: false }, { n: "Sophie", w: true }, { n: "Luca", w: false }
  ],

  /* A1 a) Maßnahmen */
  intern: ["Die freie Stelle am Schwarzen Brett im Pausenraum aushängen", "Einen Mitarbeiter aus dem Lager in den Verkauf versetzen",
    "Die freie Stelle im Intranet des Betriebs veröffentlichen", "Einen Auszubildenden nach der Prüfung übernehmen",
    "Eine Teilzeitkraft auf Vollzeit aufstocken", "Eine Verkäuferin zur Abteilungsleiterin befördern"],
  extern: ["Eine Stellenanzeige auf einem Online-Jobportal veröffentlichen", "Die freie Stelle der Agentur für Arbeit melden",
    "Die Stelle auf einer Ausbildungsmesse vorstellen", "Die Stelle auf der eigenen Website ausschreiben",
    "Eine Anzeige in der Tageszeitung schalten", "Auf Empfehlung einer Bekannten einstellen"],
  /* A1 b) Vorteil/Nachteil: Kategorie 0 Vorteil intern · 1 Nachteil intern · 2 Vorteil extern · 3 Nachteil extern */
  aussagen: [
    ["Der Betrieb kennt die Arbeitsweise der Person bereits gut.", "Die Einarbeitung dauert nur kurz.", "Die Kosten sind gering, weil keine Anzeige nötig ist."],
    ["Im Betrieb entsteht an einer anderen Stelle eine neue Lücke.", "Es gibt nur eine kleine Auswahl an Personen.", "Im Team kann Neid entstehen."],
    ["Es kommen neue Ideen und frisches Wissen von außen in den Betrieb.", "Es gibt eine große Auswahl an Bewerbenden.", "In keiner anderen Abteilung entsteht eine neue Lücke."],
    ["Es entstehen oft hohe Kosten für Stellenanzeigen.", "Die Einarbeitung dauert länger.", "Der Betrieb kennt die neue Person noch nicht."]
  ],
  kat: ["Vorteil intern", "Nachteil intern", "Vorteil extern", "Nachteil extern"],
  /* A1 c) Das Loch wandert */
  loch: [
    { s: "Eine Verkäuferin übernimmt intern die Leitung im Lager.", neu: "im Lager", alt: "im Verkauf" },
    { s: "Ein Lagermitarbeiter wechselt intern in den Einkauf.", neu: "im Einkauf", alt: "im Lager" },
    { s: "Eine Kassiererin wird intern in die Buchhaltung versetzt.", neu: "in der Buchhaltung", alt: "an der Kasse" },
    { s: "Ein Verkäufer wird intern zum Abteilungsleiter befördert.", neu: "in der Abteilungsleitung", alt: "im Verkauf" }
  ],

  /* A2 a) fachlich oder persönlich */
  fachlich: ["Hauptschulabschluss", "Grundkenntnisse an der Kasse", "PC-Kenntnisse (Word und Excel)", "Führerschein Klasse B", "Englischkenntnisse", "Abgeschlossene Ausbildung im Einzelhandel"],
  persoenlich: ["Zuverlässigkeit und Pünktlichkeit", "Freundlichkeit im Umgang mit Kundinnen und Kunden", "Teamfähigkeit", "Sorgfalt", "Lernbereitschaft"],
  /* A2 b) Muss oder Kann (Signalwörter!) */
  muss: [
    { t: "Hauptschulabschluss", adj: "", fehlt: "keinen Hauptschulabschluss" },
    { t: "Zuverlässigkeit und Pünktlichkeit", adj: "sehr zuverlässig" },
    { t: "Freundlichkeit im Umgang mit Kundschaft", adj: "sehr freundlich" },
    { t: "Sorgfalt beim Arbeiten", adj: "sehr sorgfältig" }
  ],
  kann: [
    { t: "Erste Erfahrung im Verkauf ist von Vorteil", sig: "von Vorteil", noun: "Die Erfahrung im Verkauf", fehlt: "noch keine Erfahrung im Verkauf" },
    { t: "Führerschein Klasse B ist wünschenswert", sig: "wünschenswert", noun: "Der Führerschein", fehlt: "keinen Führerschein Klasse B" },
    { t: "PC-Kenntnisse sind von Vorteil", sig: "von Vorteil", noun: "Die PC-Kenntnisse", fehlt: "noch keine PC-Kenntnisse" },
    { t: "Englischkenntnisse sind wünschenswert", sig: "wünschenswert", noun: "Die Englischkenntnisse", fehlt: "keine Englischkenntnisse" },
    { t: "Kassenerfahrung ist gern gesehen", sig: "gern gesehen", noun: "Die Kassenerfahrung", fehlt: "noch nie an einer Kasse gearbeitet" }
  ],

  /* A3 b) seriös oder unseriös */
  seriös: ["Das Kürzel „(m/w/d)“ steht in der Überschrift.", "Konkrete Aufgaben und eine Ansprechperson sind genannt.",
    "Firmenname und Adresse stehen als Kontakt in der Anzeige.", "Die Vergütung ist realistisch angegeben (z. B. nach Tarif)."],
  unseriös: ["Es fehlt der Firmenname und eine richtige Adresse.", "Ein Höchstalter („nicht älter als 25“) wird vorgeschrieben.",
    "Die Anzeige verspricht „Mega Gehalt“ und schnelles Reichwerden.", "Die Aufgaben bleiben unklar („verschiedene Sachen“)."],
  /* A3 c) Warnsignale: Kategorie → Beschreibung */
  warn: ["AGG-Verstoß (Alter oder Geschlecht vorgeschrieben)", "Kein richtiger Kontakt", "Unklare Aufgaben", "Übertriebenes Versprechen"],

  /* A5 a) Lebenslauf: je Thema [richtig, falsch] */
  ll: [
    ["Im Lebenslauf steht die neueste Schule ganz oben.", "Im Lebenslauf steht die älteste Schule ganz oben."],
    ["Ein Bewerbungsfoto ist freiwillig.", "Ein Bewerbungsfoto ist gesetzlich Pflicht."],
    ["Familienstand und Religion gehören nicht in den Lebenslauf.", "Der Beruf der Eltern gehört in den Lebenslauf."],
    ["Ein Schüler-Lebenslauf sollte höchstens eine Seite lang sein.", "Ein Schüler-Lebenslauf sollte mindestens drei Seiten lang sein."],
    ["Die Überschrift heißt einfach „Lebenslauf“.", "Die Überschrift heißt „Über mich“."],
    ["Der Lebenslauf ist tabellarisch: links die Zeit, rechts der Inhalt.", "Der Lebenslauf wird als langer Fließtext geschrieben."],
    ["Ganz unten stehen Ort, Datum und Unterschrift.", "Ort, Datum und Unterschrift stehen ganz oben."],
    ["Zeiträume werden mit Monat und Jahr angegeben (z. B. 08/2026).", "Zeitangaben wie „irgendwann 2024“ reichen aus."]
  ],
  /* A5 b) Fehler verbessern: wrong = Zeile aus dem Lebenslauf, right = richtige Lösung, others = falsche Möglichkeiten */
  llFehler: [
    { id: "mail", wrong: "E-Mail: king_kevin09@mail.example", right: "Eine seriöse Adresse mit Vor- und Nachname, z. B. kevin.krause@mail.example", others: ["Die Adresse bleibt, aber mit Smiley am Ende", "Nur der Spitzname, z. B. king@mail.example", "Die E-Mail-Adresse weglassen"] },
    { id: "hobby", wrong: "Hobbys: chillen, ausschlafen, zocken", right: "Interessen mit Aussage, z. B. Fußball im Verein, Kochen", others: ["Nur „zocken“ stehen lassen", "Mehr Freizeit-Beschäftigungen aufzählen", "„Hobbys: viele“"] },
    { id: "familie", wrong: "Familienstand: ledig · Religion: katholisch", right: "Beides streichen: Das gehört nicht in den Lebenslauf", others: ["Beides fett schreiben", "Beides in Klammern setzen", "Nur die Religion streichen"] },
    { id: "titel", wrong: "Überschrift: „Über mich“", right: "Die Überschrift heißt einfach „Lebenslauf“", others: ["Die Überschrift „Mein Leben“", "Die Überschrift „Bewerbung“", "Keine Überschrift"] },
    { id: "zeit", wrong: "Zeitangabe: „irgendwann 2024 bis jetzt“", right: "Monat und Jahr, z. B. 08/2024 – heute", others: ["Nur „2024“", "„früher bis heute“", "„seit einiger Zeit“"] },
    { id: "reihe", wrong: "Reihenfolge: ganz oben steht die Grundschule, ganz unten die aktuelle Schule", right: "Neuestes zuerst: Die aktuelle Schule steht ganz oben", others: ["Alles alphabetisch ordnen", "Die Grundschule in Fettschrift", "So lassen, die Reihenfolge ist egal"] }
  ],

  /* A6 Briefteile */
  teile: {
    Betreff: "Bewerbung um einen Ausbildungsplatz als Verkäufer/in (m/w/d) zum 1. August 2027",
    Anrede: null,                                             // abhängig vom Betrieb
    Grußformel: "Mit freundlichen Grüßen",
    Anlagen: "Anlagen: Lebenslauf · Zeugniskopie",
    Absender: "Deniz Kaya · Birkenweg 8 · 46049 Oberhausen",
    Empfänger: null                                           // abhängig vom Betrieb
  },
  /* A6 b) zu locker → richtig: je Thema */
  locker: [
    { id: "anrede", wrong: (F) => `„Hallo ${F.herr} ${F.nach},“`, right: (F) => `„Sehr geehrte${F.herr === "Herr" ? "r" : ""} ${F.herr} ${F.nach},“`, others: (F) => [`„Hi ${F.herr} ${F.nach},“`, `„Liebe${F.herr === "Herr" ? "r" : ""} ${F.nach},“`, `„Guten Tag ${F.vor},“`] },
    { id: "gruss", wrong: () => "„MfG Kevin“", right: () => "„Mit freundlichen Grüßen“ + Unterschrift + Vor- und Nachname", others: () => ["„Mit freundlichen Grüßen“ und gar kein Name", "„Liebe Grüße, Kevin“", "„Gruß Kevin“"] },
    { id: "betreff", wrong: () => "„Betreff: Bewerbung“", right: () => "„Bewerbung um einen Ausbildungsplatz als Verkäufer/in (m/w/d) zum 1. August 2027“", others: () => ["„Betreff: Bewerbung um einen Ausbildungsplatz“", "„Bewerbung“", "„Betreff: Ich will bei euch arbeiten“"] }
  ]
};

/* ============================================================
   KLAUSUR-GENERATOR · Probeklausur mit wechselnden Betrieben und Aussagen
   Startwert 0 = Original der Lehrkraft (Elektro & Technik Ruhr GmbH, Herr Klein, Merve).
   Jeder andere Startwert liefert eine feste Variante: gleicher Aufbau (A1–A6, 30 P., 45 Min.),
   andere Betriebe, Namen, Maßnahmen, Anzeigen und Aussagen. Lösungen entstehen aus denselben
   Daten und passen immer zur Aufgabe.
   ============================================================ */
function pbkKlausur(seed) {
  const R = pbkRng(seed || 1), orig = !seed;
  const rint = (a, b) => a + Math.floor(R() * (b - a + 1));
  const pick = (a) => a[Math.floor(R() * a.length)];
  const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const take = (a, n) => shuffle(a).slice(0, n);
  const mix = (a) => (orig ? a : shuffle(a));            // Original: feste Reihenfolge wie auf dem Papier
  const D = PBK;

  const F = orig ? D.firmen[0] : pick(D.firmen);
  const B = orig ? D.bewerber[0] : pick(D.bewerber);
  const chef = `${F.herr} ${F.vor} ${F.nach}`, anrede = `Sehr geehrte${F.herr === "Herr" ? "r" : ""} ${F.herr} ${F.nach},`;
  const er = B.w ? "sie" : "er", Bin = B.w ? "Bewerberin" : "Bewerber";

  const situation = `<p>Die <strong>${F.firma}</strong> in ${F.ort} hat ${F.n} Beschäftigte und verkauft ${F.was}. ${F.rolle} ${chef} sucht dringend Verstärkung für den Verkauf und möchte außerdem einen neuen Ausbildungsplatz (Verkäufer/in m/w/d) besetzen.</p>
    <p>Alle Aufgaben gehören zu diesem Betrieb. Schreibe bei Begründungen ganze Sätze.</p>`;

  /* ── A1: Intern und extern (6 P) ────────────────────────── */
  const ints = orig ? [D.intern[0], D.intern[1]] : take(D.intern, 2), exts = orig ? [D.extern[0], D.extern[1]] : take(D.extern, 2);
  let massn = [[exts[0], 1], [ints[0], 0], [ints[1], 0], [exts[1], 1]];
  massn = mix(massn);
  const sel = orig ? [0, 3, 1, 2] : shuffle([0, 1, 2, 3]);           // Reihenfolge der Kategorien in b)
  const ausg = sel.map((k) => [D.aussagen[k][orig ? 0 : rint(0, 2)], k]);
  const L = orig ? D.loch[0] : pick(D.loch);
  const a1 = [
    { type: "sort", title: "A1 a) · Intern oder extern? (2 P.)", points: 2, review: "training-a1",
      prompt: "Ordne jede Maßnahme zu: intern oder extern?", categories: ["intern", "extern"], items: massn.map(([text, cat]) => ({ text, cat })) },
    { type: "sort", title: "A1 b) · Vorteil oder Nachteil? (2 P.)", points: 2, review: "training-a1",
      prompt: "Ordne jede Aussage zu: Vorteil oder Nachteil, intern oder extern?", categories: D.kat, items: ausg.map(([text, cat]) => ({ text, cat })) },
    { type: "sentence", title: "A1 c) · „Das Loch wandert“ (2 P.)", points: 2, review: "training-a1",
      case: `${L.s} Erkläre, was mit dem Merksatz „Das Loch wandert“ gemeint ist.`,
      text: `Die freie Stelle ${L.neu} wird besetzt, aber ${L.alt} {*entsteht sofort eine neue Lücke|wird die Stelle sofort gestrichen|ändert sich gar nichts}. Das meint der Merksatz {*„Das Loch wandert“|„Das Loch bleibt“}.`,
      explain: "Wer intern wechselt, fehlt an der alten Stelle. Die freie Stelle wandert also nur weiter." }
  ];

  /* ── A2: Anforderungsprofil (6 P) ───────────────────────── */
  const fach = orig ? [D.fachlich[0], D.fachlich[1]] : take(D.fachlich, 2), pers = orig ? [D.persoenlich[0], D.persoenlich[1]] : take(D.persoenlich, 2);
  const fp = mix([[fach[0], 0], [pers[0], 1], [fach[1], 0], [pers[1], 1]]);
  /* Muss/Kann: Hauptschulabschluss ist immer ein Muss, dazu ein zweites Muss und zwei Kann */
  const muss2 = orig ? D.muss[1] : pick(D.muss.slice(1)), kann = orig ? [D.kann[0], D.kann[1]] : take(D.kann, 2);
  const mk = mix([[D.muss[0].t, 0], [kann[0].t, 1], [muss2.t, 0], [kann[1].t, 1]]);
  const fehltMuss = !orig && R() < .4;                   // Fall: fehlt ein Muss (nein) oder nur ein Kann (ja)?
  const kk = kann[orig ? 1 : rint(0, 1)];
  const fall = fehltMuss
    ? `${Bin} ${B.n} ist ${muss2.adj}, hat aber ${D.muss[0].fehlt}.`
    : `${Bin} ${B.n} hat den Hauptschulabschluss und ist ${muss2.adj || "zuverlässig"}, hat aber ${kk.fehlt}.`;
  const a2 = [
    { type: "sort", title: "A2 a) · Fachlich oder persönlich? (2 P.)", points: 2, review: "training-a2",
      prompt: "Ordne jede Anforderung zu: fachlich oder persönlich?", categories: ["fachlich", "persönlich"], items: fp.map(([text, cat]) => ({ text, cat })) },
    { type: "sort", title: "A2 b) · Muss oder Kann? (2 P.)", points: 2, review: "training-a2",
      prompt: "Achte auf die Signalwörter. Ordne jede Anforderung aus der Stellenanzeige zu: Muss oder Kann?", categories: ["Muss", "Kann"], items: mk.map(([text, cat]) => ({ text, cat })) },
    { type: "sentence", title: "A2 c) · Zum Gespräch einladen? (2 P.)", points: 2, review: "training-a2",
      case: `Fall: ${fall} Entscheide und begründe.`,
      text: fehltMuss
        ? `${B.n} soll {*nicht zum Gespräch eingeladen werden|zum Gespräch eingeladen werden}, weil {*der Hauptschulabschluss eine Muss-Anforderung ist und fehlt|der Hauptschulabschluss nur ein Kann ist|jede Bewerbung eingeladen werden muss}.`
        : `${B.n} soll {*zum Gespräch eingeladen werden|nicht zum Gespräch eingeladen werden}, weil {*${kk.noun.charAt(0).toLowerCase() + kk.noun.slice(1)} nur eine Kann-Anforderung ist (Signalwort „${kk.sig}“) und ${er} alle Muss-Anforderungen erfüllt|jede fehlende Anforderung ein Ausschlussgrund ist|der Hauptschulabschluss nicht zählt}.`,
      explain: fehltMuss
        ? "Fehlt ein Muss, gibt es meist keine Einladung. Ein Hauptschulabschluss war Pflicht."
        : "Ein Kann (Signalwort „von Vorteil“, „wünschenswert“, „gern“) darf fehlen. Wichtig: Alle Muss-Anforderungen sind erfüllt." }
  ];

  /* ── A3: Seriöse und unseriöse Anzeigen (6 P) ───────────── */
  const sideB = orig ? "B" : (R() < .5 ? "A" : "B"), sideS = sideB === "B" ? "A" : "B";    // sideB = unseriöse Anzeige
  const alter = orig ? "einen jungen Mann (nicht älter als 25 Jahre)" : pick(["einen jungen Mann (nicht älter als 25 Jahre)", "eine junge Frau (höchstens 22 Jahre alt)", "einen Mann ohne Kinder (bis 28 Jahre)"]);
  const aufg = orig ? "Verschiedene Sachen im Geschäft machen." : pick(["Verschiedene Sachen im Geschäft machen.", "Alles Mögliche erledigen, was gerade anfällt."]);
  const geld = orig ? "Mega Gehalt – schnell reich werden!" : pick(["Mega Gehalt – schnell reich werden!", "Traumgehalt – bald bist du Millionär!", "Super Verdienst – schnell viel Geld!"]);
  const kont = orig ? "Schreib einfach per WhatsApp an 0170 555 9999 (kein Firmenname, keine Adresse)." : pick(["Schreib einfach per WhatsApp an 0170 555 9999 (kein Firmenname, keine Adresse).", "Ruf einfach an: 0151 555 1234 (kein Firmenname, keine Adresse)."]);
  const kopf = orig ? "Verkäufer gesucht – SOFORT STARTEN!!" : pick(["Verkäufer gesucht – SOFORT STARTEN!!", "Mitarbeiter gesucht – ab sofort!!!"]);
  const adSer = `<b>Verkäufer/in (m/w/d) – Vollzeit · Beginn: 1. August 2027</b><br>Die ${F.firma} in ${F.ort} sucht Verstärkung für den Verkauf.<br>Aufgaben: Kundinnen und Kunden beraten, Ware auszeichnen, an der Kasse arbeiten.<br>Profil: Hauptschulabschluss, Freundlichkeit, Zuverlässigkeit. PC-Kenntnisse von Vorteil.<br>Wir bieten: Tarifvergütung, feste Einarbeitung, Mitarbeiterrabatt.<br>Kontakt: ${chef} · ${F.str} · ${F.plz} ${F.ort} · ${F.mail}`;
  const adUn = `<b>${kopf}</b><br>Wir suchen ${alter} für unseren Laden.<br>Aufgaben: ${aufg}<br>Wir bieten: ${geld}<br>Kontakt: ${kont}`;
  const ads = `<br><br><b>Anzeige A</b><br>${sideS === "A" ? adSer : adUn}<br><br><b>Anzeige B</b><br>${sideS === "B" ? adSer : adUn}`;
  const sItems = orig ? [[D.seriös[0], 0], [D.unseriös[0], 1], [D.seriös[1], 0], [D.unseriös[1], 1]]
    : mix([...take(D.seriös, 2).map((t) => [t, 0]), ...take(D.unseriös, 2).map((t) => [t, 1])]);
  const quotes = [
    [0, `„Wir suchen ${alter}“`],
    [1, `„${kont.replace(/ \(kein Firmenname, keine Adresse\)\.?/, "")}“`],
    [2, `„Aufgaben: ${aufg.replace(/\.$/, "")}“`],
    [3, `„${geld}“`]
  ];
  const wq = orig ? [quotes[0], quotes[1], quotes[3]] : take(quotes, 3).sort((x, y) => x[0] - y[0]);
  const a3 = [
    { type: "sentence", title: "A3 a) · Welche Anzeige ist seriös? (1 P.)", points: 1, review: "training-a3",
      case: `Prüfe beide Anzeigen.${ads}`,
      text: `Seriös ist Anzeige {*${sideS}|${sideB}}.`,
      explain: "Die seriöse Anzeige nennt Firma, Aufgaben, Profil, Kontakt und (m/w/d). Die andere hat deutliche Warnsignale." },
    { type: "sort", title: "A3 b) · Seriös oder unseriös? (2 P.)", points: 2, review: "training-a3",
      prompt: "Ordne jedes Merkmal einer Stellenanzeige zu: seriös oder unseriös?", categories: ["seriös", "unseriös"], items: sItems.map(([text, cat]) => ({ text, cat })) },
    { type: "quiz", title: `A3 c) · Warnsignale in Anzeige ${sideB} (3 P.)`, points: 3, review: "training-a3",
      questions: wq.map(([k, quote]) => {
        const opts = mix(D.warn.map((w, i) => [w, i]));
        return { q: `Anzeige ${sideB} sagt ${quote}. Welches Warnsignal ist das?`, options: opts.map((o) => o[0]), answer: opts.findIndex((o) => o[1] === k),
          explain: ["Alter oder Geschlecht vorzuschreiben ist Diskriminierung (AGG). Auch ein fehlendes (m/w/d) ist ein Zeichen dafür.", "Ohne Firmenname und Adresse kann man den Betrieb nicht prüfen.", "Seriöse Anzeigen nennen konkrete Aufgaben.", "Übertriebene Versprechen sind ein typisches Warnsignal."][k] };
      }) }
  ];

  /* ── A4: Intern oder extern? (4 P) ──────────────────────── */
  const ext = orig || R() < .6;
  const fallA4 = ext
    ? `Die ${F.firma} eröffnet im nächsten Monat eine neue <strong>${F.abt}</strong>. Im bisherigen Team kennt sich noch niemand mit ${F.wissen} aus. Die Stelle soll dauerhaft besetzt werden.`
    : `Die Kassenleiterin der ${F.firma} geht im nächsten Monat in Rente. <strong>${B.n}</strong> arbeitet seit sechs Jahren im Betrieb, kennt alle Abläufe und möchte gern mehr Verantwortung übernehmen. Der Betrieb will Kosten sparen, und die Nachfolge soll sofort klappen.`;
  const vi = orig ? "geringere Kosten" : pick(["geringere Kosten", "kurze Einarbeitung", "die Person kennt den Betrieb schon"]);
  const ve = orig ? "neues Fachwissen und frische Ideen von außen" : pick(["neues Fachwissen und frische Ideen von außen", "größere Auswahl an Bewerbenden", "keine neue Lücke im Betrieb"]);
  const a4 = [
    { type: "sentence", title: "A4 a) · Je ein Vorteil (2 P.)", points: 2, review: "training-a4",
      case: "Nenne je einen Vorteil der internen und der externen Personalbeschaffung.",
      text: `Ein Vorteil der internen Besetzung ist: {*${vi}|neues Fachwissen von außen|hohe Kosten für Anzeigen}. Ein Vorteil der externen Besetzung ist: {*${ve}|kurze Einarbeitung|das Loch wandert}.`,
      explain: "Intern: geringe Kosten, kurze Einarbeitung, bekannte Person, Motivation. Extern: große Auswahl, neues Wissen, keine neue Lücke." },
    { type: "sentence", title: "A4 b) · Empfehlung mit Begründung (2 P.)", points: 2, review: "training-a4",
      case: `${fallA4}<br><br>Empfiehl eine Lösung und begründe sie.`,
      text: ext
        ? `Ich empfehle, die Stelle {*extern|intern} zu besetzen, weil {*im Team niemand das nötige Wissen über ${F.wissen} hat und es von außen kommt|die Mitarbeitenden den Betrieb schon sehr gut kennen|niemand eingearbeitet werden muss}.`
        : `Ich empfehle, die Stelle {*intern|extern} zu besetzen, weil {*${B.n} den Betrieb schon kennt, kaum Einarbeitung braucht und Kosten für Anzeigen spart|im Team niemand die Aufgaben kennt und frisches Wissen von außen nötig ist|dann nirgendwo eine neue Lücke entsteht}.`,
      explain: ext ? "Fehlt das Fachwissen im Team, hilft nur eine externe Besetzung. Mit Fallbezug begründen." : "Die Person kennt den Betrieb: kurze Einarbeitung, geringe Kosten. Achtung: Intern entsteht dafür an anderer Stelle eine Lücke." }
  ];

  /* ── A5: Lebenslauf (4 P) ───────────────────────────────── */
  const llT = orig ? [0, 1, 2, 3] : take([0, 1, 2, 3, 4, 5, 6, 7], 4);
  const llI = orig ? [[D.ll[0][0], 0], [D.ll[1][1], 1], [D.ll[2][0], 0], [D.ll[3][0], 0]] : (() => { const nF = rint(1, 3), fal = take([0, 1, 2, 3], nF); return llT.map((k, i) => { const ok = !fal.includes(i); return [D.ll[k][ok ? 0 : 1], ok ? 0 : 1]; }); })();
  const fe = orig ? [D.llFehler[0], D.llFehler[1]] : take(D.llFehler, 2);
  const a5 = [
    { type: "sort", title: "A5 a) · Richtig oder falsch? (2 P.)", points: 2, review: "training-a5",
      prompt: "Sind die Aussagen zum Lebenslauf richtig oder falsch?", categories: ["richtig", "falsch"], items: mix(llI).map(([text, cat]) => ({ text, cat })) },
    { type: "quiz", title: "A5 b) · Fehler verbessern (2 P.)", points: 2, review: "training-a5",
      questions: fe.map((f) => { const o = mix([[f.right, 1], ...f.others.slice(0, 3).map((x) => [x, 0])]); return { q: `Fehler im Lebenslauf: <b>${f.wrong}</b>. Wie ist es richtig?`, options: o.map((x) => x[0]), answer: o.findIndex((x) => x[1] === 1), explain: `Richtig: ${f.right}.` }; }) }
  ];

  /* ── A6: Anschreiben (4 P) ──────────────────────────────── */
  const real = ["Betreff", "Anrede", "Grußformel", "Anlagen", "Absender", "Empfänger"];
  const parts = orig ? real.slice(0, 4) : take(real, 4);
  const bt = (p) => p === "Anrede" ? anrede : p === "Empfänger" ? `${F.firma} · ${chef} · ${F.str} · ${F.plz} ${F.ort}` : D.teile[p];
  const ap = mix(parts.map((p) => ({ text: bt(p), cat: parts.indexOf(p) })));
  const lk = orig ? [D.locker[0], D.locker[1]] : take(D.locker, 2);
  const a6 = [
    { type: "sort", title: "A6 a) · Briefteile zuordnen (2 P.)", points: 2, review: "training-a6",
      prompt: "Ordne jedes Beispiel dem passenden Briefteil zu. Aktenzeichen und Rechnung gehören nicht zu den vier Beispielen.",
      categories: [...parts, "Aktenzeichen", "Rechnung"], items: ap },
    { type: "quiz", title: "A6 b) · Zu locker verbessern (2 P.)", points: 2, review: "training-a6",
      questions: lk.map((l) => { const o = mix([[l.right(F), 1], ...l.others(F).map((x) => [x, 0])]); return { q: `Zu locker oder falsch: <b>${l.wrong(F)}</b>. Wie schreibt man es richtig?`, options: o.map((x) => x[0]), answer: o.findIndex((x) => x[1] === 1), explain: `Richtig: ${l.right(F)}.` }; }) }
  ];

  return { situation, steps: [...a1, ...a2, ...a3, ...a4, ...a5, ...a6], params: { firma: F.firma, bewerber: B.n } };
}

/* Erklär-Folien für die geführte Probeklausur (ein Satz an der ersten Teilaufgabe jeder Aufgabe) */
const PBK_GUIDE = {
  "A1 a)": [
    { style: "dark", kicker: "A1 · Intern und extern", title: "Woher kommt die neue Person?", body: `<p><strong>Intern</strong> heißt: aus dem eigenen Betrieb. <strong>Extern</strong> heißt: von außen.</p><p><strong>Beispiel:</strong> Eine Mitarbeiterin aus der Buchhaltung wird in den Einkauf versetzt. Das ist intern. Eine Anzeige in der Zeitung ist extern.</p>` },
    { kicker: "A1 · So gehst du vor", title: "Frag: Wer wird angesprochen?", body: `<ul><li>Nur Leute im Betrieb (Schwarzes Brett, Intranet, Versetzung) → intern.</li><li>Auch Fremde (Jobportal, Zeitung, Agentur, Messe) → extern.</li></ul><p class="note">Falle: „Loch wandert“ gibt es nur beim internen Wechsel.</p>` }
  ],
  "A2 a)": [
    { style: "dark", kicker: "A2 · Anforderungsprofil", title: "Gelernt oder Charakter?", body: `<p><strong>Fachlich</strong> ist nachweisbar (Zeugnis, Kurs, Führerschein). <strong>Persönlich</strong> ist Verhalten und Charakter.</p><p><strong>Beispiel:</strong> „Englischkenntnisse“ ist fachlich. „Hilfsbereitschaft“ ist persönlich.</p>` },
    { kicker: "A2 · So gehst du vor", title: "Muss oder Kann? Suche das Signalwort.", body: `<p>„von Vorteil“, „wünschenswert“, „gern“ → <strong>Kann</strong>. Ohne Einschränkung → <strong>Muss</strong>.</p><p class="note">Fehlt ein Muss, gibt es meist keine Einladung. Fehlt ein Kann, ist eine Einladung trotzdem möglich.</p>` }
  ],
  "A3 a)": [
    { style: "dark", kicker: "A3 · Stellenanzeigen prüfen", title: "Drei Prüffragen", body: `<ol><li>Ist sie <strong>vollständig</strong> (Firma, Aufgaben, Profil, Kontakt)?</li><li>Ist sie <strong>rechtlich sauber</strong> (AGG, m/w/d)?</li><li>Klingt sie <strong>realistisch</strong>?</li></ol>` },
    { kicker: "A3 · Typische Warnsignale", title: "Vier Dinge, bei denen du stutzen musst.", body: `<ul><li>Alter oder Geschlecht vorgeschrieben (AGG)</li><li>Kein Firmenname, keine Adresse</li><li>Unklare Aufgaben</li><li>Übertriebene Versprechen</li></ul>` }
  ],
  "A4 a)": [
    { style: "dark", kicker: "A4 · Entscheidung", title: "Intern oder extern? Mit dem Fall begründen.", body: `<p>Fehlt im Team das Fachwissen? Dann <strong>extern</strong>. Kennt jemand den Betrieb schon und passt es? Dann <strong>intern</strong>.</p>` },
    { kicker: "A4 · So gehst du vor", title: "Entscheidung + Begründung mit dem Fall.", body: `<ul><li>1. Entscheide dich: intern oder extern.</li><li>2. Nimm eine Information aus dem Fall (z. B. „niemand kennt sich aus“).</li><li>3. Verbinde beides mit „weil“.</li></ul><p class="note">Ohne Bezug zum Fall gibt es keine vollen Punkte.</p>` }
  ],
  "A5 a)": [
    { style: "dark", kicker: "A5 · Lebenslauf", title: "Die Grundregeln", body: `<ul><li>Tabellarisch, höchstens 1 Seite</li><li>Neuestes zuerst</li><li>Monat und Jahr</li><li>Seriöse E-Mail</li><li>Ort, Datum, Unterschrift</li></ul>` },
    { kicker: "A5 · Das fragt die Klausur gern", title: "Foto, Familie, Hobbys.", body: `<p>Das Foto ist <strong>freiwillig</strong>. Familienstand, Religion und Beruf der Eltern gehören <strong>nicht</strong> hinein. Bei Hobbys: Interessen mit Aussage.</p>` }
  ],
  "A6 a)": [
    { style: "dark", kicker: "A6 · Anschreiben", title: "Die Briefteile", body: `<dl class="terms"><dt>Absender</dt><dd>deine Kontaktdaten, oben links</dd><dt>Empfänger</dt><dd>Firma, Person, Adresse</dd><dt>Betreff</dt><dd>fett, Beruf (m/w/d) + Beginn, ohne „Betreff:“</dd><dt>Anrede</dt><dd>„Sehr geehrte …,“</dd><dt>Grußformel</dt><dd>„Mit freundlichen Grüßen“</dd><dt>Anlagen</dt><dd>ganz unten</dd></dl>` },
    { kicker: "A6 · So gehst du vor", title: "Locker = Punktabzug.", body: `<p>„Hallo“, „MfG“ und „LG“ sind zu locker. Schreibe förmlich und ausgeschrieben.</p>` }
  ]
};
const pbkMitGuide = (steps) => steps.map((s) => { const k = Object.keys(PBK_GUIDE).find((x) => s.title.startsWith(x)); return k ? { ...s, guide: PBK_GUIDE[k] } : s; });
const PBK_GRADING = [[90, "1", "sehr gut"], [76, "2", "gut"], [63, "3", "befriedigend"], [50, "4", "ausreichend"], [30, "5", "mangelhaft"], [0, "6", "ungenügend"]];

/* ============================================================
   KURS
   ============================================================ */
LERNRAUM.subjects.push({
  id: "pbp-klausurtrainer",
  fach: "PBP",
  added: "2026-11-30",
  name: "Klausur-Trainer · Lebenslauf & Anschreiben",
  course: "PBP · HS1X",
  glyph: "K",
  color: "#F386A1",
  company: "Elektro & Technik Ruhr GmbH",
  description: "Klausur-Trainer für die HS1X (30 Punkte, 45 Min.): Personalbeschaffung, Stellenanzeigen, Lebenslauf und Anschreiben – Merkblatt, Training A1–A6, Lernkarten, geführte Probeklausur und Simulation.",
  topics: [

    /* ---------------------------------------------------------- */
    /* 0 · MERKBLATT                                              */
    /* ---------------------------------------------------------- */
    {
      id: "merkblatt",
      group: "Start",
      title: "Merkblatt",
      kicker: "Merkblatt · das Wichtigste auf einen Blick",
      minutes: 12,
      help: `<h3>Das Merkblatt</h3>
             <p>Alles, was in der Klausur dran kommt: intern/extern, Anforderungsprofil, Stellenanzeigen, Lebenslauf und Anschreiben.</p>
             <p class="formula">Muss = Pflicht · Kann = Bonus („von Vorteil“, „wünschenswert“, „gern“)</p>
             <p>Das PDF zum Ausdrucken findest du am Ende dieses Themas.</p>`,
      steps: [
        {
          type: "slides",
          title: "Das Merkblatt in vierzehn Folien",
          slides: [
            {
              style: "dark",
              kicker: "01 · Zwei Wege",
              title: "Intern oder extern?",
              body: `<div class="pair"><div><b>Intern</b>im eigenen Betrieb: Schwarzes Brett, Intranet, Versetzung, Beförderung, Teilzeit → Vollzeit, Azubi übernehmen</div>
                     <div><b>Extern</b>außerhalb: Jobportal, Zeitung, Agentur für Arbeit, Ausbildungsmesse, eigene Website, Empfehlung</div></div>`
            },
            {
              kicker: "01 · Vorteile und Nachteile",
              title: "Was spricht wofür?",
              body: `<p><strong>Intern</strong></p>
                     <ul class="pm"><li class="p">geringe Kosten, kurze Einarbeitung</li><li class="p">Person und Betrieb kennen sich, Motivation</li><li class="m">„Das Loch wandert“, kleine Auswahl, Neid im Team</li></ul>
                     <p><strong>Extern</strong></p>
                     <ul class="pm"><li class="p">große Auswahl, neues Wissen, frische Ideen</li><li class="p">keine neue Lücke in einer anderen Abteilung</li><li class="m">höhere Kosten (Anzeigen), längere Einarbeitung, Person unbekannt</li></ul>`
            },
            {
              style: "accent",
              kicker: "01 · Merksatz",
              title: "„Das Loch wandert“",
              body: `<p>Eine Mitarbeiterin wechselt vom Verkauf ins Lager. Die Stelle im Lager ist voll. Aber im Verkauf entsteht sofort eine neue Lücke.</p>`
            },
            {
              kicker: "02 · Anforderungsprofil",
              title: "Fachlich oder persönlich?",
              body: `<dl class="terms">
                       <dt>fachlich</dt><dd>gelernt, nachweisbar: Schulabschluss, Ausbildung, PC-Kenntnisse (Word/Excel), Kassenkenntnisse, Sprachen, Führerschein</dd>
                       <dt>persönlich</dt><dd>Verhalten, Charakter: Zuverlässigkeit, Pünktlichkeit, Freundlichkeit, Teamfähigkeit, Sorgfalt, Lernbereitschaft</dd>
                     </dl>`
            },
            {
              kicker: "02 · Anforderungsprofil",
              title: "Muss oder Kann?",
              body: `<dl class="terms">
                       <dt>Muss</dt><dd>Pflicht, steht ohne Einschränkung da. Fehlt ein Muss → meist keine Einladung.</dd>
                       <dt>Kann</dt><dd>Bonus. Signalwörter: „von Vorteil“, „wünschenswert“, „gern“. Fehlt ein Kann → Einladung trotzdem möglich.</dd>
                     </dl>`
            },
            {
              kicker: "03 · Seriöse Anzeige",
              title: "Fünf Bausteine",
              body: `<ol><li><strong>Wer</strong> sucht? Firmenname + Ort</li><li><strong>Was?</strong> Beruf mit (m/w/d)</li><li><strong>Aufgaben</strong></li><li><strong>Profil</strong> (Muss/Kann)</li><li><strong>Kontakt</strong>: Name, Adresse, Mail</li></ol>
                     <p class="note">Neutral nach AGG: kein Alter, kein Geschlecht, keine Herkunft. (m/w/d) = männlich, weiblich, divers. Realistisch: z. B. „Vergütung nach Tarif“.</p>`
            },
            {
              kicker: "03 · Unseriöse Anzeige",
              title: "Vier Warnsignale",
              body: `<ul><li><strong>AGG-Verstoß:</strong> „nur junger Mann“, „nicht älter als 25“, kein (m/w/d)</li>
                     <li><strong>Kein Kontakt:</strong> kein Firmenname, keine Adresse, nur Handy-/WhatsApp-Nummer</li>
                     <li><strong>Unklare Aufgaben:</strong> „verschiedene Sachen“, „alles Mögliche“</li>
                     <li><strong>Übertriebene Versprechen:</strong> „Mega Gehalt!“, „schnell reich“, „Sofort starten!!“</li></ul>`
            },
            {
              style: "accent",
              kicker: "03 · Prüffragen",
              title: "Drei Fragen an jede Anzeige",
              body: `<ol><li>Ist sie <strong>vollständig</strong>? (Firma, Aufgaben, Profil, Kontakt)</li><li>Ist sie <strong>rechtlich sauber</strong>? (AGG, (m/w/d))</li><li>Klingt sie <strong>realistisch</strong> und seriös?</li></ol>`
            },
            {
              kicker: "04 · Lebenslauf",
              title: "Die fünf Regeln",
              body: `<ol><li><strong>Tabellarisch &amp; kurz:</strong> links Zeit, rechts Inhalt, höchstens 1 Seite</li><li><strong>Neuestes zuerst:</strong> aktuelle Schule oben</li><li><strong>Genau &amp; ehrlich:</strong> Monat und Jahr (08/2026), Schulname</li><li><strong>Sauber:</strong> keine Tippfehler, seriöse E-Mail (vorname.nachname@…)</li><li><strong>Abschluss:</strong> Ort, Datum, Unterschrift</li></ol>`
            },
            {
              kicker: "04 · Lebenslauf",
              title: "Häufige Klausurfragen",
              body: `<ul><li>Überschrift: immer einfach „Lebenslauf“ (nicht „Über mich“)</li><li>Bewerbungsfoto: <strong>freiwillig</strong>, keine Pflicht</li><li>Gehört <strong>nicht</strong> hinein: Familienstand, Religion, Beruf der Eltern</li><li>Hobbys: nicht „chillen, zocken, ausschlafen“, lieber Interessen mit Aussage (z. B. Vereinssport)</li></ul>`
            },
            {
              kicker: "04 · Die Mappe",
              title: "Reihenfolge der Bewerbungsmappe",
              body: `<ol><li><strong>Anschreiben</strong> ganz oben (höchstens 1 Seite)</li><li><strong>Lebenslauf</strong> dahinter (Schüler: höchstens 1 Seite)</li><li><strong>Anlagen</strong> ganz hinten: Zeugniskopie, Praktikumsbescheinigungen</li></ol>`
            },
            {
              kicker: "05 · Anschreiben",
              title: "Die Briefteile",
              body: `<dl class="terms">
                       <dt>Absender</dt><dd>deine Kontaktdaten, oben links</dd>
                       <dt>Empfänger</dt><dd>Firma, Ansprechperson, Adresse</dd>
                       <dt>Betreff</dt><dd>fett, Beruf (m/w/d) + Beginn, ohne „Betreff:“</dd>
                       <dt>Anrede</dt><dd>förmlich mit Namen aus der Anzeige, Komma, danach klein weiter</dd>
                       <dt>Grußformel</dt><dd>ausgeschrieben + Unterschrift + Name</dd>
                       <dt>Anlagen</dt><dd>ganz unten am Brief</dd>
                     </dl>`
            },
            {
              kicker: "05 · Anschreiben",
              title: "Zu locker → so ist es richtig",
              body: `<ul><li>„Hallo Frau Kirchhoff,“ → „Sehr geehrte Frau Kirchhoff,“</li>
                     <li>„Betreff: Bewerbung“ → „Bewerbung um einen Ausbildungsplatz als … (m/w/d) zum 1. August 2027“</li>
                     <li>„MfG Max“ / „LG Kevin“ → „Mit freundlichen Grüßen“ + Unterschrift + Vor- und Nachname</li></ul>
                     <p class="note">Zu lockere Formulierungen geben Punktabzug.</p>`
            },
            {
              style: "accent",
              kicker: "06 · Zeitplan · 45 Minuten",
              title: "30 Punkte, sechs Aufgaben",
              body: `<ul><li><strong>A1</strong> Intern/Extern · 6 P. · 8 Min.</li><li><strong>A2</strong> Anforderungsprofil · 6 P. · 9 Min.</li><li><strong>A3</strong> Stellenanzeigen prüfen · 6 P. · 9 Min.</li><li><strong>A4</strong> Entscheidung · 4 P. · 7 Min.</li><li><strong>A5</strong> Lebenslauf · 4 P. · 6 Min.</li><li><strong>A6</strong> Anschreiben · 4 P. · 6 Min.</li></ul>
                     <p><strong>Notenschlüssel:</strong> 27–30 P. = 1 · 23–26 = 2 · 19–22 = 3 · 15–18 = 4 · 9–14 = 5 · 0–8 = 6.</p>`
            }
          ]
        },
        { type: "link", title: "Download: Merkblatt (PDF)", text: "Das Merkblatt auf zwei Seiten zum Ausdrucken.", href: "downloads/PBP-HS1X-Merkblatt.pdf" },
        { type: "link", title: "Download: Probeklausur (PDF)", text: "Die Probeklausur auf Papier, zum Ausdrucken und Schreiben.", href: "downloads/PBP-HS1X-Probeklausur.pdf" },
        { type: "link", title: "Download: Lösungen zur Probeklausur (PDF)", text: "Erst nach dem Schreiben ansehen!", href: "downloads/PBP-HS1X-Probeklausur-Loesungen.pdf" }
      ]
    },

    /* ---------------------------------------------------------- */
    /* 1 · SO LÄUFT DIE KLAUSUR                                   */
    /* ---------------------------------------------------------- */
    {
      id: "klausur-start",
      group: "Start",
      title: "So läuft die Klausur",
      kicker: "Klausur · Format und Regeln",
      minutes: 6,
      help: `<h3>Klausurformat</h3>
             <p><strong>30 Punkte · 45 Minuten · keine Hilfsmittel.</strong> Sechs Aufgaben zu einem Betrieb.</p>
             <h3>Notenschlüssel Handelsschule</h3>
             <p class="formula">90 % → 1 · 76 % → 2 · 63 % → 3 · 50 % → 4 · 30 % → 5</p>
             <p>Bei 30 Punkten: 27 P = 1, 23 P = 2, 19 P = 3, 15 P = 4, 9 P = 5.</p>`,
      steps: [
        {
          type: "slides",
          title: "Die Klausur in 45 Minuten",
          slides: [
            {
              style: "dark",
              kicker: "PBP · HS1X",
              title: "30 Punkte. 45 Minuten. Sechs Aufgaben.",
              body: `<p>Alle Aufgaben gehören zu <strong>einem Betrieb</strong>, der Verstärkung sucht und einen Ausbildungsplatz besetzen will.</p>
                     <ul><li><strong>A1–A4</strong> Personalbeschaffung, Anforderungsprofil und Stellenanzeigen (22 P.)</li>
                     <li><strong>A5–A6</strong> Lebenslauf und Anschreiben (8 P.)</li></ul>
                     <p class="note">Lies jede Aufgabe zuerst ganz durch. Schreibe bei Erklärungen und Begründungen ganze Sätze.</p>`
            },
            {
              kicker: "Operatoren",
              title: "Was die Aufgabe von dir will",
              body: `<dl class="terms">
                       <dt>zuordnen / ankreuzen</dt><dd>Passende Spalte ankreuzen (intern/extern, Muss/Kann).</dd>
                       <dt>nennen</dt><dd>Kurz und genau aufschreiben, z. B. 3 Fehler aus einer Anzeige.</dd>
                       <dt>erklären / begründen</dt><dd>In 1–2 ganzen Sätzen mit Fachwissen, warum.</dd>
                       <dt>empfehlen</dt><dd>Entscheidung treffen (intern/extern) und kurz begründen.</dd>
                       <dt>verbessern</dt><dd>Falsche Formulierung direkt richtig aufschreiben.</dd>
                     </dl>`
            },
            {
              style: "accent",
              kicker: "Notenschlüssel Handelsschule",
              title: "27 von 30 Punkten sind eine 1.",
              body: `<p><strong>90 % → 1 · 76 % → 2 · 63 % → 3 · 50 % → 4 · 30 % → 5.</strong></p>
                     <p>Bei 30 Punkten: 27 P = 1 · 23 P = 2 · 19 P = 3 · 15 P = 4 · 9 P = 5.</p>
                     <p class="note">Punkte sammeln heißt: jede Teilaufgabe bearbeiten. Auch halb richtige Antworten bringen Punkte.</p>`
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
      group: "Training",
      title: "A1 · Intern und extern",
      kicker: "Training · 6 Punkte",
      minutes: 12,
      video: "pbp-intern-extern",
      videoTitle: "Intern oder extern?",
      help: `<h3>Intern oder extern?</h3>
             <ul><li><strong>Intern:</strong> Schwarzes Brett, Intranet, Versetzung, Beförderung, Azubi übernehmen</li>
             <li><strong>Extern:</strong> Jobportal, Zeitung, Agentur für Arbeit, Ausbildungsmesse, eigene Website, Empfehlung</li></ul>
             <h3>Merksatz</h3>
             <p>„Das Loch wandert“: Wer intern wechselt, fehlt an der alten Stelle.</p>`,
      steps: [
        {
          type: "slides",
          title: "Woher kommt die neue Person?",
          slides: [
            { kicker: "Zwei Wege", title: "Intern oder extern", body: `<div class="pair"><div><b>Intern</b>aus dem eigenen Betrieb</div><div><b>Extern</b>von außerhalb</div></div><p>Beispiel intern: Ein Azubi wird nach der Prüfung übernommen. Beispiel extern: Die Stelle steht im Online-Jobportal.</p>` },
            { kicker: "Abwägen", title: "Vorteile und Nachteile", body: `<p><strong>Intern:</strong> billig, schnell eingearbeitet, bekannte Person. Aber: kleine Auswahl, Neid, das Loch wandert.</p><p><strong>Extern:</strong> große Auswahl, neues Wissen, keine neue Lücke. Aber: Kosten, längere Einarbeitung, Person unbekannt.</p>` },
            { style: "accent", kicker: "Merksatz", title: "„Das Loch wandert“", body: `<p>Intern besetzen löst das Problem nicht ganz: Die alte Stelle ist danach frei.</p>` }
          ]
        },
        { type: "sort", title: "Intern oder extern?", prompt: "Ordne jede Maßnahme zu.", categories: ["intern", "extern"],
          items: [...PBK.intern.slice(0, 4).map((text) => ({ text, cat: 0 })), ...PBK.extern.slice(0, 4).map((text) => ({ text, cat: 1 }))],
          hints: ["Frag: Wer wird angesprochen? Nur Leute im Betrieb → intern."] },
        { type: "sort", title: "Vorteil oder Nachteil?", prompt: "Ordne jede Aussage zu.", categories: PBK.kat,
          items: PBK.aussagen.flatMap((g, k) => g.slice(0, 2).map((text) => ({ text, cat: k }))) },
        { type: "sentence", title: "Das Loch wandert", case: `${PBK.loch[2].s} Erkläre den Merksatz.`,
          text: `Die freie Stelle ${PBK.loch[2].neu} wird besetzt, aber ${PBK.loch[2].alt} {*entsteht sofort eine neue Lücke|wird die Stelle sofort gestrichen|ändert sich gar nichts}. Das meint der Merksatz {*„Das Loch wandert“|„Das Loch bleibt“}.`,
          explain: "Wer intern wechselt, fehlt an der alten Stelle." }
      ]
    },

    /* ---------------------------------------------------------- */
    /* 3 · TRAINING A2                                            */
    /* ---------------------------------------------------------- */
    {
      id: "training-a2",
      group: "Training",
      title: "A2 · Anforderungsprofil",
      kicker: "Training · 6 Punkte",
      minutes: 12,
      video: "pbp-anforderungsprofil",
      videoTitle: "Muss erfüllen – mit Kann punkten",
      help: `<h3>Fachlich oder persönlich?</h3>
             <p><strong>Fachlich:</strong> Schulabschluss, Ausbildung, PC-Kenntnisse, Kassenkenntnisse, Sprachen, Führerschein.<br><strong>Persönlich:</strong> Zuverlässigkeit, Pünktlichkeit, Freundlichkeit, Teamfähigkeit, Sorgfalt, Lernbereitschaft.</p>
             <h3>Muss oder Kann?</h3>
             <p>Muss = ohne Einschränkung. Kann = „von Vorteil“, „wünschenswert“, „gern“.</p>`,
      steps: [
        {
          type: "slides",
          title: "Wen suchen wir?",
          slides: [
            { kicker: "Zwei Bereiche", title: "Fachlich oder persönlich", body: `<dl class="terms"><dt>fachlich</dt><dd>gelernt und nachweisbar: Abschluss, PC, Kasse, Sprachen, Führerschein</dd><dt>persönlich</dt><dd>Verhalten und Charakter: Zuverlässigkeit, Freundlichkeit, Teamfähigkeit, Sorgfalt</dd></dl>` },
            { kicker: "Zwei Stufen", title: "Muss oder Kann", body: `<dl class="terms"><dt>Muss</dt><dd>Pflicht, ohne Einschränkung</dd><dt>Kann</dt><dd>Bonus. Signalwörter: „von Vorteil“, „wünschenswert“, „gern“</dd></dl>` },
            { style: "accent", kicker: "Einladen?", title: "Fehlt ein Muss, wird es schwer.", body: `<p>Fehlt ein <strong>Muss</strong> → meist keine Einladung.<br>Fehlt nur ein <strong>Kann</strong> → Einladung trotzdem möglich.</p>` }
          ]
        },
        { type: "sort", title: "Fachlich oder persönlich?", prompt: "Ordne jede Anforderung zu.", categories: ["fachlich", "persönlich"],
          items: [...PBK.fachlich.slice(0, 4).map((text) => ({ text, cat: 0 })), ...PBK.persoenlich.slice(0, 4).map((text) => ({ text, cat: 1 }))] },
        { type: "sort", title: "Muss oder Kann?", prompt: "Achte auf die Signalwörter.", categories: ["Muss", "Kann"],
          items: [...PBK.muss.map((m) => ({ text: m.t, cat: 0 })), ...PBK.kann.slice(0, 4).map((k) => ({ text: k.t, cat: 1 }))] },
        { type: "quiz", title: "Zum Gespräch einladen?", questions: [
          { q: "Die Anzeige verlangt Hauptschulabschluss (Muss). „PC-Kenntnisse sind von Vorteil.“ Jonas hat den Abschluss, aber keine PC-Kenntnisse. Einladen?", options: ["Ja, PC-Kenntnisse sind nur ein Kann", "Nein, jede fehlende Anforderung zählt"], answer: 0, explain: "„von Vorteil“ ist ein Signalwort für Kann. Das Muss ist erfüllt." },
          { q: "Die Anzeige verlangt Hauptschulabschluss (Muss). Aylin hat keinen Hauptschulabschluss, ist aber sehr freundlich. Einladen?", options: ["Ja, Freundlichkeit reicht", "Nein, ein Muss fehlt"], answer: 1, explain: "Fehlt ein Muss, gibt es meist keine Einladung." },
          { q: "„Englischkenntnisse sind wünschenswert.“ Was ist das?", options: ["Muss", "Kann"], answer: 1, explain: "„wünschenswert“ ist ein Signalwort für Kann." }
        ] }
      ]
    },

    /* ---------------------------------------------------------- */
    /* 4 · TRAINING A3                                            */
    /* ---------------------------------------------------------- */
    {
      id: "training-a3",
      group: "Training",
      title: "A3 · Stellenanzeigen prüfen",
      kicker: "Training · 6 Punkte",
      minutes: 14,
      help: `<h3>Seriös</h3>
             <p>Wer sucht (Firma, Ort) · Beruf (m/w/d) · Aufgaben · Profil (Muss/Kann) · Kontakt (Name, Adresse, Mail). Neutral nach AGG. Realistisch.</p>
             <h3>Warnsignale</h3>
             <p>AGG-Verstoß · kein richtiger Kontakt · unklare Aufgaben · übertriebene Versprechen.</p>
             <h3>Drei Prüffragen</h3>
             <p>Vollständig? Rechtlich sauber? Realistisch?</p>`,
      steps: [
        {
          type: "slides",
          title: "Seriös oder nicht?",
          slides: [
            { kicker: "Seriös", title: "Fünf Bausteine und neutrale Sprache", body: `<ol><li>Wer sucht? (Firma, Ort)</li><li>Was? Beruf (m/w/d)</li><li>Aufgaben</li><li>Profil (Muss/Kann)</li><li>Kontakt (Name, Adresse, Mail)</li></ol><p class="note">AGG: Alter, Geschlecht, Herkunft dürfen nicht ausgeschlossen werden. (m/w/d) = männlich, weiblich, divers.</p>` },
            { kicker: "Unseriös", title: "Vier Warnsignale", body: `<ul><li>AGG-Verstoß</li><li>Kein richtiger Kontakt</li><li>Unklare Aufgaben</li><li>Übertriebene Versprechen</li></ul>` },
            { style: "accent", kicker: "Prüffragen", title: "① Vollständig? ② Sauber? ③ Realistisch?", body: `<p>Stelle diese drei Fragen an jede Anzeige.</p>` }
          ]
        },
        { type: "sentence", title: "Welche Anzeige ist seriös?",
          case: `<b>Anzeige A</b><br>Aushilfe (m/w/d) gesucht!!! Du bist jung, fit und willst schnell Geld verdienen? Melde dich bei uns: 0151 555 0000.<br><br><b>Anzeige B</b><br>Verkäufer/in (m/w/d) – Teilzeit · Beginn: 1. Mai 2027<br>Die ${PBK.firmen[3].firma} in ${PBK.firmen[3].ort} sucht Verstärkung. Aufgaben: Kundschaft beraten, Regale auffüllen. Profil: Freundlichkeit, Zuverlässigkeit. Kontakt: ${PBK.firmen[3].herr} ${PBK.firmen[3].nach} · ${PBK.firmen[3].str} · ${PBK.firmen[3].mail}`,
          text: "Seriös ist Anzeige {*B|A}.",
          explain: "B nennt Firma, Aufgaben, Profil, Kontakt und (m/w/d). A hat keinen Firmennamen, keine Aufgaben und verspricht „schnell Geld“." },
        { type: "sort", title: "Seriös oder unseriös?", prompt: "Ordne jedes Merkmal zu.", categories: ["seriös", "unseriös"],
          items: [...PBK.seriös.map((text) => ({ text, cat: 0 })), ...PBK.unseriös.map((text) => ({ text, cat: 1 }))] },
        { type: "quiz", title: "Welches Warnsignal ist das?", questions: [
          { q: "Anzeige: „Wir suchen eine junge Frau (höchstens 22 Jahre alt).“", options: PBK.warn, answer: 0, explain: "Alter und Geschlecht vorzuschreiben verstößt gegen das AGG." },
          { q: "Anzeige: „Ruf einfach an: 0151 555 1234.“ Kein Firmenname, keine Adresse.", options: PBK.warn, answer: 1, explain: "Ohne Firmenname und Adresse kann man den Betrieb nicht prüfen." },
          { q: "Anzeige: „Aufgaben: Alles Mögliche erledigen.“", options: PBK.warn, answer: 2, explain: "Seriöse Anzeigen nennen konkrete Aufgaben." },
          { q: "Anzeige: „Traumgehalt – bald bist du Millionär!“", options: PBK.warn, answer: 3, explain: "Das ist ein übertriebenes Versprechen." }
        ] }
      ]
    },

    /* ---------------------------------------------------------- */
    /* 5 · TRAINING A4                                            */
    /* ---------------------------------------------------------- */
    {
      id: "training-a4",
      group: "Training",
      title: "A4 · Intern oder extern entscheiden",
      kicker: "Training · 4 Punkte",
      minutes: 10,
      help: `<h3>So begründest du</h3>
             <ol><li>Entscheide: intern oder extern.</li><li>Nimm eine Information aus dem Fall.</li><li>Verbinde mit „weil“.</li></ol>
             <p><strong>Fehlt Wissen im Team → extern.</strong> Person kennt den Betrieb, Kosten sparen → intern.</p>`,
      steps: [
        {
          type: "slides",
          title: "Entscheiden und begründen",
          slides: [
            { kicker: "Entscheidung", title: "Zwei Fragen helfen", body: `<ol><li>Fehlt im Team das nötige Fachwissen? → eher <strong>extern</strong>.</li><li>Kennt jemand den Betrieb schon und passt zur Stelle? → eher <strong>intern</strong>.</li></ol>` },
            { style: "accent", kicker: "Merke", title: "Immer mit dem Fall begründen.", body: `<p>„Ich empfehle extern, weil im Team niemand das nötige Wissen hat.“ Der Satz zeigt Entscheidung und Fallbezug.</p>` }
          ]
        },
        { type: "sentence", title: "Je ein Vorteil", case: "Nenne je einen Vorteil.",
          text: "Ein Vorteil der internen Besetzung ist: {*kurze Einarbeitung|neues Fachwissen von außen|höhere Kosten}. Ein Vorteil der externen Besetzung ist: {*eine große Auswahl an Bewerbenden|geringe Kosten|der Betrieb kennt die Person gut}.",
          explain: "Intern: geringe Kosten, kurze Einarbeitung. Extern: große Auswahl, neues Wissen." },
        { type: "sentence", title: "Fall 1 · Neue Abteilung",
          case: `Die ${PBK.firmen[1].firma} eröffnet einen neuen <strong>${PBK.firmen[1].abt}</strong>. Im Team kennt sich niemand mit ${PBK.firmen[1].wissen} aus. Empfiehl eine Lösung.`,
          text: `Ich empfehle, die Stelle {*extern|intern} zu besetzen, weil {*im Team niemand das nötige Wissen über ${PBK.firmen[1].wissen} hat und es von außen kommt|die Mitarbeitenden den Betrieb schon kennen|niemand eingearbeitet werden muss}.`,
          explain: "Fehlt das Fachwissen, hilft nur externe Besetzung." },
        { type: "sentence", title: "Fall 2 · Nachfolge an der Kasse",
          case: `Die Kassenleiterin der ${PBK.firmen[2].firma} geht in Rente. Aylin arbeitet seit sechs Jahren im Betrieb, kennt alle Abläufe und möchte mehr Verantwortung. Die Nachfolge soll sofort klappen. Empfiehl eine Lösung.`,
          text: "Ich empfehle, die Stelle {*intern|extern} zu besetzen, weil {*Aylin den Betrieb schon kennt, kaum Einarbeitung braucht und Kosten für Anzeigen spart|im Team niemand die Aufgaben kennt und frisches Wissen von außen nötig ist|dann nirgendwo eine neue Lücke entsteht}.",
          explain: "Intern passt: bekannte Person, kurze Einarbeitung, geringe Kosten. Dafür entsteht an der alten Stelle eine Lücke." }
      ]
    },

    /* ---------------------------------------------------------- */
    /* 6 · TRAINING A5                                            */
    /* ---------------------------------------------------------- */
    {
      id: "training-a5",
      group: "Training",
      title: "A5 · Lebenslauf",
      kicker: "Training · 4 Punkte",
      minutes: 10,
      help: `<h3>Die fünf Regeln</h3>
             <ol><li>Tabellarisch, höchstens 1 Seite</li><li>Neuestes zuerst</li><li>Monat und Jahr</li><li>Seriöse E-Mail (vorname.nachname@…)</li><li>Ort, Datum, Unterschrift</li></ol>
             <h3>Klausurfragen</h3>
             <p>Überschrift „Lebenslauf“ · Foto freiwillig · nicht hinein: Familienstand, Religion, Beruf der Eltern · Hobbys mit Aussage.</p>`,
      steps: [
        {
          type: "slides",
          title: "Der Lebenslauf",
          slides: [
            { kicker: "Aufbau", title: "Fünf Regeln", body: `<ol><li>Tabellarisch &amp; kurz (1 Seite)</li><li>Neuestes zuerst</li><li>Genau &amp; ehrlich (08/2026)</li><li>Sauber, seriöse E-Mail</li><li>Ort, Datum, Unterschrift</li></ol>` },
            { style: "accent", kicker: "Klausurwissen", title: "Foto freiwillig. Familie bleibt draußen.", body: `<p>Überschrift: „Lebenslauf“. Foto: freiwillig. Nicht hinein: Familienstand, Religion, Beruf der Eltern. Hobbys: Interessen mit Aussage.</p>` }
          ]
        },
        { type: "sort", title: "Richtig oder falsch?", prompt: "Ordne jede Aussage zum Lebenslauf zu.", categories: ["richtig", "falsch"],
          items: PBK.ll.map((p, k) => ({ text: p[k % 2], cat: k % 2 })) },
        { type: "quiz", title: "Fehler verbessern", questions: PBK.llFehler.map((f) => ({ q: `Fehler im Lebenslauf: <b>${f.wrong}</b>. Wie ist es richtig?`, options: [f.right, ...f.others.slice(0, 3)], answer: 0, explain: `Richtig: ${f.right}.` })) }
      ]
    },

    /* ---------------------------------------------------------- */
    /* 7 · TRAINING A6                                            */
    /* ---------------------------------------------------------- */
    {
      id: "training-a6",
      group: "Training",
      title: "A6 · Anschreiben",
      kicker: "Training · 4 Punkte",
      minutes: 12,
      help: `<h3>Briefteile</h3>
             <p>Absender · Empfänger · Betreff (fett, ohne „Betreff:“) · Anrede (förmlich) · Grußformel · Anlagen.</p>
             <h3>Zu locker → richtig</h3>
             <p>„Hallo“ → „Sehr geehrte/r …,“ · „MfG“ → „Mit freundlichen Grüßen“ + Unterschrift + Name</p>`,
      steps: [
        {
          type: "slides",
          title: "Das Anschreiben",
          slides: [
            { kicker: "Briefteile", title: "Sechs Teile", body: `<dl class="terms"><dt>Absender</dt><dd>oben links</dd><dt>Empfänger</dt><dd>Firma, Person, Adresse</dd><dt>Betreff</dt><dd>fett, Beruf (m/w/d) + Beginn</dd><dt>Anrede</dt><dd>„Sehr geehrte Frau …,“</dd><dt>Grußformel</dt><dd>„Mit freundlichen Grüßen“</dd><dt>Anlagen</dt><dd>ganz unten</dd></dl>` },
            { style: "accent", kicker: "Stil", title: "Förmlich. Nie „Hallo“, „MfG“, „LG“.", body: `<p>Nach der Anrede mit Komma schreibst du klein weiter. Zu lockere Formulierungen geben Punktabzug.</p>` }
          ]
        },
        { type: "spot", title: "Finde den Fehler", prompt: "Tippe die Zeile an, die nicht zu einem förmlichen Anschreiben passt.", rounds: [
          { lines: ["Deniz Kaya · Birkenweg 8 · 46049 Oberhausen", "Elektro & Technik Ruhr GmbH · Herr Markus Klein · Limbecker Straße 24 · 45127 Essen", { t: "Bewerbung um einen Ausbildungsplatz als Verkäufer/in (m/w/d) zum 1. August 2027", bold: true, gap: 1 }, { t: "Hallo Herr Klein,", gap: 1 }, "mit großem Interesse habe ich Ihre Anzeige gelesen.", { t: "Mit freundlichen Grüßen", gap: 1 }, "Deniz Kaya", "Anlagen: Lebenslauf · Zeugniskopie"], error: 3, explain: "Die Anrede heißt „Sehr geehrter Herr Klein,“. „Hallo“ ist zu locker." },
          { lines: ["Deniz Kaya · Birkenweg 8 · 46049 Oberhausen", "Elektro & Technik Ruhr GmbH · Herr Markus Klein · Limbecker Straße 24 · 45127 Essen", { t: "Bewerbung um einen Ausbildungsplatz als Verkäufer/in (m/w/d) zum 1. August 2027", bold: true, gap: 1 }, { t: "Sehr geehrter Herr Klein,", gap: 1 }, "mit großem Interesse habe ich Ihre Anzeige gelesen.", { t: "MfG", gap: 1 }, "Deniz Kaya", "Anlagen: Lebenslauf · Zeugniskopie"], error: 5, explain: "Die Grußformel wird ausgeschrieben: „Mit freundlichen Grüßen“. „MfG“ gibt Punktabzug." },
          { lines: ["Deniz Kaya · Birkenweg 8 · 46049 Oberhausen", "Elektro & Technik Ruhr GmbH · Herr Markus Klein · Limbecker Straße 24 · 45127 Essen", { t: "Betreff: Bewerbung", bold: true, gap: 1 }, { t: "Sehr geehrter Herr Klein,", gap: 1 }, "mit großem Interesse habe ich Ihre Anzeige gelesen.", { t: "Mit freundlichen Grüßen", gap: 1 }, "Deniz Kaya", "Anlagen: Lebenslauf · Zeugniskopie"], error: 2, explain: "Der Betreff nennt Beruf (m/w/d) und Beginn und steht ohne das Wort „Betreff:“." }
        ] },
        { type: "sort", title: "Briefteile zuordnen", prompt: "Ordne jedes Beispiel dem Briefteil zu. Aktenzeichen und Rechnung gehören nicht zum Anschreiben.", categories: ["Absender", "Empfänger", "Betreff", "Anrede", "Grußformel", "Anlagen"],
          items: [{ text: PBK.teile.Absender, cat: 0 }, { text: `${PBK.firmen[0].firma} · ${PBK.firmen[0].herr} ${PBK.firmen[0].vor} ${PBK.firmen[0].nach} · ${PBK.firmen[0].str} · ${PBK.firmen[0].plz} ${PBK.firmen[0].ort}`, cat: 1 }, { text: PBK.teile.Betreff, cat: 2 }, { text: "Sehr geehrter Herr Klein,", cat: 3 }, { text: PBK.teile.Grußformel, cat: 4 }, { text: PBK.teile.Anlagen, cat: 5 }] },
        { type: "quiz", title: "Zu locker verbessern", questions: [
          { q: "Zu locker: <b>„Hi Frau Weber,“</b>. Wie schreibt man es richtig?", options: ["„Sehr geehrte Frau Weber,“", "„Liebe Frau Weber,“", "„Guten Tag Sandra,“"], answer: 0, explain: "Förmlich mit Namen: „Sehr geehrte Frau Weber,“." },
          { q: "Zu locker: <b>„LG Kevin“</b>. Wie schreibt man es richtig?", options: ["„Mit freundlichen Grüßen“ + Unterschrift + Vor- und Nachname", "„Liebe Grüße, Kevin“", "„Bis bald, Kevin“"], answer: 0, explain: "Die Grußformel wird ausgeschrieben, dazu Unterschrift und Name." },
          { q: "Zu locker: <b>„Betreff: Bewerbung“</b>. Wie schreibt man es richtig?", options: ["„Bewerbung um einen Ausbildungsplatz als Verkäufer/in (m/w/d) zum 1. August 2027“", "„Betreff: Bewerbung um einen Ausbildungsplatz“", "„Bewerbung“"], answer: 0, explain: "Der Betreff nennt Beruf (m/w/d) und Beginn, ohne „Betreff:“." }
        ] }
      ]
    },

    /* ---------------------------------------------------------- */
    /* 8 · LERNKARTEN                                             */
    /* ---------------------------------------------------------- */
    {
      id: "lernkarten",
      group: "Wiederholen",
      title: "Lernkarten",
      kicker: "Wiederholen · Karteikarten",
      minutes: 10,
      steps: [
        {
          type: "cards",
          title: "Lernkarten",
          cards: [
            { front: "Interne Personalbeschaffung", back: "Die Stelle wird im eigenen Betrieb besetzt: Schwarzes Brett, Intranet, Versetzung, Beförderung, Azubi übernehmen." },
            { front: "Externe Personalbeschaffung", back: "Die Stelle wird außerhalb des Betriebs besetzt: Online-Jobportal, Zeitung, Agentur für Arbeit, Ausbildungsmesse, eigene Website, Empfehlung." },
            { front: "Vorteile intern", back: "Geringe Kosten, Person und Betrieb kennen sich, kurze Einarbeitung, motiviert die Mitarbeitenden." },
            { front: "Nachteile intern", back: "Das Loch wandert, kleine Auswahl, möglicher Neid im Team." },
            { front: "Vorteile extern", back: "Große Auswahl, neues Fachwissen und frische Ideen, keine neue Lücke in einer anderen Abteilung." },
            { front: "Nachteile extern", back: "Oft höhere Kosten (Anzeigen), längere Einarbeitung, die Person ist noch unbekannt." },
            { front: "„Das Loch wandert“", back: "Wird eine Stelle intern besetzt, entsteht an der alten Stelle sofort eine neue Lücke." },
            { front: "Fachliche Anforderungen", back: "Gelernt und nachweisbar: Schulabschluss, Ausbildung, PC-Kenntnisse, Kassenkenntnisse, Sprachen, Führerschein." },
            { front: "Persönliche Anforderungen", back: "Verhalten und Charakter: Zuverlässigkeit, Pünktlichkeit, Freundlichkeit, Teamfähigkeit, Sorgfalt, Lernbereitschaft." },
            { front: "Muss-Anforderung", back: "Pflicht, ohne Einschränkung. Fehlt ein Muss, gibt es meist keine Einladung." },
            { front: "Kann-Anforderung", back: "Bonus. Signalwörter: „von Vorteil“, „wünschenswert“, „gern“. Fehlt ein Kann, ist eine Einladung trotzdem möglich." },
            { front: "Seriöse Anzeige: 5 Bausteine", back: "Wer sucht (Firma, Ort) · Beruf (m/w/d) · Aufgaben · Profil (Muss/Kann) · Kontakt (Name, Adresse, Mail)." },
            { front: "AGG und (m/w/d)", back: "Niemand darf wegen Alter, Geschlecht oder Herkunft ausgeschlossen werden. (m/w/d) = männlich, weiblich, divers." },
            { front: "Vier Warnsignale", back: "AGG-Verstoß · kein richtiger Kontakt · unklare Aufgaben · übertriebene Versprechen." },
            { front: "Drei Prüffragen", back: "Vollständig? Rechtlich sauber (AGG, m/w/d)? Realistisch und seriös?" },
            { front: "Lebenslauf: Überschrift", back: "Immer einfach „Lebenslauf“, nicht „Über mich“." },
            { front: "Lebenslauf: Reihenfolge", back: "Neuestes zuerst: Die aktuelle Schule steht ganz oben." },
            { front: "Lebenslauf: Foto", back: "Das Bewerbungsfoto ist freiwillig, keine Pflicht." },
            { front: "Nicht in den Lebenslauf", back: "Familienstand, Religion, Beruf der Eltern." },
            { front: "Hobbys im Lebenslauf", back: "Nicht „chillen, zocken, ausschlafen“, sondern Interessen mit Aussage, z. B. Vereinssport." },
            { front: "Bewerbungsmappe", back: "Oben das Anschreiben (höchstens 1 Seite), dahinter der Lebenslauf, ganz hinten die Anlagen." },
            { front: "Betreff im Anschreiben", back: "Fett, nennt Beruf (m/w/d) und Beginn, ohne das Wort „Betreff:“." },
            { front: "Anrede im Anschreiben", back: "„Sehr geehrte Frau …,“ / „Sehr geehrter Herr …,“ mit Namen aus der Anzeige. Danach klein weiter." },
            { front: "Grußformel", back: "„Mit freundlichen Grüßen“, ausgeschrieben, dazu Unterschrift und Name. Nie „MfG“ oder „LG“." }
          ]
        }
      ]
    },

    /* ---------------------------------------------------------- */
    /* 9 · PROBEKLAUSUR (geführt)                                 */
    /* ---------------------------------------------------------- */
    {
      id: "probeklausur",
      group: "Probeklausur (geführt)",
      title: "Probeklausur · Elektro & Technik Ruhr",
      kicker: "Geführt · mit Erklärungen",
      minutes: 45,
      exam: {
        guided: true,
        minutes: 45,
        tools: "keine",
        situation: pbkKlausur(0).situation,
        grading: PBK_GRADING
      },
      help: `<h3>Notenschlüssel Handelsschule</h3>
             <p>90 % → 1 · 76 % → 2 · 63 % → 3 · 50 % → 4 · 30 % → 5</p>
             <h3>Merke</h3>
             <p>Muss = Pflicht, Kann = „von Vorteil“, „wünschenswert“, „gern“. Intern: „Das Loch wandert“. Foto: freiwillig.</p>`,
      steps: pbkMitGuide(pbkKlausur(0).steps)
    },

    /* ---------------------------------------------------------- */
    /* 10 · KLAUSUR-SIMULATION · wechselnde Fälle                  */
    /* ---------------------------------------------------------- */
    {
      id: "klausur-simulation",
      group: "Klausur-Simulation",
      title: "Klausur-Simulation",
      kicker: "Wie die echte Klausur · neuer Fall",
      minutes: 45,
      /* gen(seed) liefert { steps, situation }; Startwert 0 = Probeklausur, jeder andere Startwert eine feste Variante */
      gen: pbkKlausur,
      exam: {
        minutes: 45,
        tools: "keine",
        situation: pbkKlausur(0).situation,
        grading: PBK_GRADING
      },
      steps: pbkKlausur(0).steps
    }

  ]
});
