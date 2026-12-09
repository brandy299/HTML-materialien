/* ============================================================
   KURS: PBP — HS1Z — Klausur-Trainer Personalbeschaffung, Stellenanzeigen & Bewerbungseignung
   Nur was in der HS1Z-Probeklausur und den Lösungen steht (Lehrkraft Brand):
   Teil 1 (Betriebssicht, 20 P.): A1 Intern/Extern · A2 Anforderungsprofil & K.-o.-Kriterium ·
     A3 Stellenanzeige prüfen (AGG & Warnsignale) · A4 Personalentscheidung im Betrieb
   Teil 2 (Bewerbungssicht, 20 P.): A5 Bausteine einer Stellenanzeige (A–E) ·
     A6 Muss-/Kann-Anforderungen · A7 Zwischen den Zeilen lesen · A8 Profilabgleich & Empfehlung
   Klausurformat: 40 Punkte · 45 Minuten · keine Hilfsmittel · Notenschlüssel HS 90/76/63/50/30
   ============================================================ */

/* ── Zufall: gleicher Startwert → gleiche Klausur ───────────── */
function pbzRng(seed) {
  let a = (Math.imul((seed >>> 0) + 1, 0x9E3779B1) ^ 0x85EBCA6B) >>> 0;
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
   DATEN – Teil 1 (Betriebssicht) und Teil 2 (Bewerbungssicht)
   ============================================================ */
const PBZ = {
  /* Teil 1: Betriebe (Index 0 = Original der Probeklausur) */
  firmen: [
    {
      firma: "Technik-Markt Rhein-Ruhr GmbH",
      ort: "Oberhausen",
      n: 24,
      chef: "Herr Thomas Weber",
      chefKurz: "Herr Weber",
      gf: "Thomas Weber",
      team1: "Frau Katja Neumann",
      lagermitarbeiter: "Herr Lukas Berg",
      verkaufsleiter: "Herr Daniel Köhler"
    },
    {
      firma: "Sportwelt Ruhrgebiet GmbH",
      ort: "Duisburg",
      n: 19,
      chef: "Frau Sabine Becker",
      chefKurz: "Frau Becker",
      gf: "Sabine Becker",
      team1: "Herr Jens Richter",
      lagermitarbeiter: "Frau Nina Hartmann",
      verkaufsleiter: "Herr Kevin Wolf"
    },
    {
      firma: "Bürotechnik Niederrhein e. K.",
      ort: "Essen",
      n: 28,
      chef: "Herr Martin Schulz",
      chefKurz: "Herr Schulz",
      gf: "Martin Schulz",
      team1: "Frau Laura Klein",
      lagermitarbeiter: "Herr Tobias Weber",
      verkaufsleiter: "Frau Sarah Braun"
    },
    {
      firma: "Heimwerk & Garten Pott GmbH",
      ort: "Bottrop",
      n: 22,
      chef: "Frau Petra Hoffmann",
      chefKurz: "Frau Hoffmann",
      gf: "Petra Hoffmann",
      team1: "Herr Marco Demir",
      lagermitarbeiter: "Frau Lena Wagner",
      verkaufsleiter: "Herr Timo Kaya"
    }
  ],

  /* A1 a) Maßnahmen: je 6 interne und 6 externe Maßnahmen (erste 2 = Original mit F) */
  internFn: [
    (F) => `${F.team1} hängt eine freie Stelle am Schwarzen Brett im Pausenraum aus.`,
    () => "Ein Auszubildender wird nach bestandener Abschlussprüfung fest im Verkauf übernommen.",
    () => "Die freie Stelle wird im Intranet des Betriebs ausgeschrieben.",
    () => "Eine Teilzeitkraft aus der Kasse stockt auf eine Vollzeitstelle auf.",
    () => "Eine erfahrene Verkäuferin wird intern zur Abteilungsleiterin befördert.",
    () => "Ein Mitarbeiter wechselt intern vom Versand in die Kundenberatung."
  ],
  externFn: [
    (F) => `${F.chef} beauftragt die Agentur für Arbeit mit der Suche nach Verkaufspersonal.`,
    (F) => `Die ${F.firma} veröffentlicht eine Stellenanzeige auf ihrer Website.`,
    () => "Der Betrieb schaltet eine Stellenanzeige auf einem Online-Jobportal.",
    () => "Die freie Stelle wird in der regionalen Tageszeitung ausgeschrieben.",
    () => "Der Betrieb wirbt auf einer Berufsmesse um neue Auszubildende.",
    () => "Eine Bewerberin bewirbt sich über eine Empfehlung von außerhalb."
  ],

  /* A1 b) Vorteile und Nachteile (0 = Vorteil intern, 1 = Nachteil intern, 2 = Vorteil extern, 3 = Nachteil extern) */
  katA1b: ["Vorteil intern", "Nachteil intern", "Vorteil extern", "Nachteil extern"],
  aussagen: [
    [
      "Mitarbeitende sehen Aufstiegschancen im eigenen Betrieb und sind stärker motiviert.",
      "Die Einarbeitung dauert nur kurz, weil die Person den Betrieb schon kennt.",
      "Es fallen keine Kosten für teure Stellenanzeigen nach außen an."
    ],
    [
      "Im eigenen Betrieb gibt es oft nur eine kleine Auswahl an passenden Personen.",
      "An der bisherigen Stelle entsteht sofort eine neue Lücke im Betrieb.",
      "Unter den Kolleginnen und Kollegen kann Neid auf die neue Position entstehen."
    ],
    [
      "Durch die Einstellung von außen entsteht in keiner anderen Abteilung eine neue Lücke.",
      "Es gibt eine größere Auswahl an Bewerbenden mit neuem Fachwissen.",
      "Neue Beschäftigte bringen frische Ideen und Erfahrungen von außen mit."
    ],
    [
      "Stellenanzeigen und Auswahlverfahren verursachen häufig höhere Kosten.",
      "Die neue Person kennt die Abläufe noch nicht und braucht längere Einarbeitung.",
      "Das Risiko einer Fehlbesetzung ist höher, weil man die Arbeitsweise noch nicht kennt."
    ]
  ],

  /* A1 c) „Das Loch wandert“ (Index 0 = Original) */
  loch: [
    {
      caseFn: (F) => `Ein Mitarbeiter wechselt intern aus dem Lager (${F.lagermitarbeiter}) in den Verkauf (${F.verkaufsleiter}).`,
      besetzt: "die freie Stelle im Verkauf besetzt",
      luecke: "im Lager entsteht sofort eine neue freie Lücke, die wieder besetzt werden muss",
      falschLuecke1: "im Lager bleibt alles unverändert besetzt",
      falschLuecke2: "im gesamten Betrieb wird kein Personal mehr gebraucht"
    },
    {
      caseFn: () => "Eine Mitarbeiterin wechselt intern von der Kasse in den Einkauf.",
      besetzt: "die freie Stelle im Einkauf besetzt",
      luecke: "an der Kasse entsteht sofort eine neue freie Lücke, die wieder besetzt werden muss",
      falschLuecke1: "an der Kasse wird die Stelle einfach gestrichen",
      falschLuecke2: "im Einkauf entsteht jetzt noch eine zweite Lücke"
    },
    {
      caseFn: () => "Ein Verkäufer wird intern als neuer Abteilungsleiter im Lager eingesetzt.",
      besetzt: "die Leitung im Lager besetzt",
      luecke: "im Verkauf entsteht sofort eine neue freie Lücke, die wieder besetzt werden muss",
      falschLuecke1: "im Verkauf gibt es danach doppelt so viele Stellen",
      falschLuecke2: "im Lager bleibt die Stelle trotzdem unbesetzt"
    },
    {
      caseFn: () => "Eine Auszubildende wechselt nach der Prüfung intern vom Wareneingang in die Beratung.",
      besetzt: "die Stelle in der Beratung besetzt",
      luecke: "im Wareneingang entsteht sofort eine neue freie Lücke, die wieder besetzt werden muss",
      falschLuecke1: "im Wareneingang arbeitet sie weiter Vollzeit mit",
      falschLuecke2: "die Beratung verliert gleichzeitig eine Person"
    }
  ],

  /* A2 a) Fachlich oder persönlich (erste 2 je Liste = Original) */
  fachlich: [
    "Sicherer Umgang mit einem Warenscanner im Lager und an der Kasse",
    "Sichere Rechtschreibung für Kunden-E-Mails und Bestellungen",
    "Hauptschulabschluss nach Klasse 10",
    "Grundkenntnisse in Tabellenkalkulation und Word",
    "Führerschein der Klasse B für Lieferfahrten",
    "Abgeschlossene Ausbildung im Einzelhandel"
  ],
  persoenlich: [
    "Höfliches und geduldiges Verhalten bei Reklamationen",
    "Teamfähigkeit und Hilfsbereitschaft gegenüber Kolleginnen und Kollegen",
    "Zuverlässigkeit und Pünktlichkeit zu Schichtbeginn",
    "Sorgfalt und Genauigkeit beim Auszeichnen von Ware",
    "Freundliches Auftreten im Kundengespräch",
    "Lernbereitschaft für neue Produkte"
  ],

  /* A2 b) Fall & K.-o.-Kriterium (Index 0 = Original) */
  koFaelle: [
    {
      caseText: "Fall (Lager-Abteilung): Bewerber Jonas wirkt sehr zuverlässig und packt kräftig mit an, erfüllt aber die Anforderung „Gabelstaplerschein zwingend erforderlich“ nicht.",
      kriterium: "Der Gabelstaplerschein",
      gut: "Zuverlässigkeit",
      wrongGrund: "er zwar zuverlässig ist, aber freiwillige Hobbys fehlen"
    },
    {
      caseText: "Fall (Kundenservice): Bewerberin Merve ist sehr freundlich und hilfsbereit, erfüllt aber die Anforderung „Hauptschulabschluss zwingend erforderlich“ nicht.",
      kriterium: "Der Hauptschulabschluss",
      gut: "Freundlichkeit",
      wrongGrund: "sie zwar freundlich ist, aber ihr Wunschgehalt unbekannt ist"
    },
    {
      caseText: "Fall (Auslieferung): Bewerber Tim arbeitet sehr sorgfältig und pünktlich, erfüllt aber die Anforderung „Führerschein Klasse B zwingend erforderlich“ nicht.",
      kriterium: "Der Führerschein Klasse B",
      gut: "Sorgfalt",
      wrongGrund: "er zwar sorgfältig ist, aber noch kein eigenes Auto hat"
    },
    {
      caseText: "Fall (Kasse & Büro): Bewerberin Lea ist sehr teamfähig und engagiert, erfüllt aber die Anforderung „Sichere Deutschkenntnisse in Wort und Schrift zwingend erforderlich“ nicht.",
      kriterium: "Sichere Deutschkenntnisse",
      gut: "Teamfähigkeit",
      wrongGrund: "sie zwar teamfähig ist, aber noch kein Praktikum gemacht hat"
    }
  ],

  /* A3 Stellenanzeigen prüfen: Entwürfe (Index 0 = Original) */
  entwuerfe: [
    {
      titel: "Schnäppchen-Handy-Shop · VERKÄUFERIN (W) GESUCHT – MEGA CHANCE!!",
      zeile1: "Wir suchen sofort eine junge Frau (unter 25 Jahre) für unseren Laden.",
      aufgaben: "Einfach alles machen, was der Chef gerade sagt.",
      bieten: "Super Geld – wie viel es genau gibt, erfährst du erst nach zwei Wochen unbezahltem Probearbeiten!",
      kontakt: "Schreib kurz per WhatsApp an 0176-0000000 (kein Firmenname, keine Adresse nötig).",
      altKuerzel: "(w)",
      aggZitat: "„Verkäuferin (w)“ und „unter 25 Jahre“",
      warns: [
        {
          stelle: "Zu den Aufgaben („Einfach alles machen, was der Chef gerade sagt“)",
          name: "eine unklare Aufgabenbeschreibung",
          wrongNames: ["eine klare Aufgabenliste", "eine tarifliche Arbeitszeit"],
          grund: "man vorher nicht weiß, welche Tätigkeiten wirklich verlangt werden",
          wrongGruende: ["alle Aufgaben genau geregelt sind", "nur Kassenarbeiten erlaubt sind"]
        },
        {
          stelle: "Zu „Super Geld … nach zwei Wochen unbezahltem Probearbeiten“",
          name: "fehlende Lohnangabe, übertriebenes Versprechen und unbezahltes Probearbeiten",
          wrongNames: ["eine faire Tarifbezahlung", "eine transparente Ausbildungsvergütung"],
          grund: "mit großem Geld gelockt, kein Betrag genannt und unbezahlte Arbeit ausgenutzt wird",
          wrongGruende: ["man schon vorher genau den Stundenlohn kennt", "zwei Wochen kostenlos arbeiten Pflicht ist"]
        },
        {
          stelle: "Zum Kontakt („WhatsApp an 0176-0000000, kein Firmenname, keine Adresse“)",
          name: "ein unseriöser, anonymer Kontakt",
          wrongNames: ["ein vollständiges Impressum", "eine feste Ansprechperson im Betrieb"],
          grund: "keine überprüfbare Identität des Betriebs genannt wird",
          wrongGruende: ["ein Vorstellungsgespräch per Chat gesetzlich vorgeschrieben ist", "die Adresse automatisch im Ausweis steht"]
        }
      ]
    },
    {
      titel: "Trend-Sneaker-Outlet · VERKÄUFER (M) GESUCHT – SCHNELL ZUGREIFEN!!",
      zeile1: "Wir suchen ab sofort einen jungen Mann (höchstens 23 Jahre alt) für die Kasse.",
      aufgaben: "Alles Mögliche im Laden erledigen, was gerade so anfällt.",
      bieten: "Mega Gehalt – die genaue Summe erfährst du erst nach zehn Tagen unbezahltem Probearbeiten!",
      kontakt: "Schreib nur per Telegram an @trendshop (ohne Firmenname und Adresse).",
      altKuerzel: "(m)",
      aggZitat: "„Verkäufer (m)“ und „höchstens 23 Jahre alt“",
      warns: [
        {
          stelle: "Zu den Aufgaben („Alles Mögliche im Laden erledigen“)",
          name: "eine unklare Aufgabenbeschreibung",
          wrongNames: ["eine klare Stellenbeschreibung", "ein gesetzlicher Mindesturlaub"],
          grund: "keine konkreten Tätigkeiten für die Stelle genannt werden",
          wrongGruende: ["alle Schichtpläne feststehen", "die Aufgaben nur für die Kasse gelten"]
        },
        {
          stelle: "Zu „Mega Gehalt … nach zehn Tagen unbezahltem Probearbeiten“",
          name: "fehlende Lohnangabe, übertriebenes Versprechen und unbezahltes Probearbeiten",
          wrongNames: ["eine tarifliche Vergütung", "eine bezahlte Einarbeitung"],
          grund: "übertriebene Versprechen ohne Zahl gemacht und kostenlose Arbeit verlangt wird",
          wrongGruende: ["das Gehalt sofort im Vertrag steht", "unbezahltes Probearbeiten gesetzlich verlangt wird"]
        },
        {
          stelle: "Zum Kontakt („nur per Telegram ohne Firmenname und Adresse“)",
          name: "ein unseriöser, anonymer Kontakt",
          wrongNames: ["eine offizielle Firmenadresse", "eine klare Ansprechperson"],
          grund: "man den Betrieb und die Ansprechperson nicht prüfen kann",
          wrongGruende: ["Telegram als amtlicher Nachweis gilt", "Firmennamen freiwillig sind"]
        }
      ]
    },
    {
      titel: "Mega-Handy-Welt · AUSHILFE (W) GESUCHT – TRAUMJOB!!",
      zeile1: "Wir suchen eine junge Frau (unter 24 Jahre) für unseren Shop.",
      aufgaben: "Irgendwas machen, je nach Laune vom Chef.",
      bieten: "Traumgehalt – wie viel du verdienst, zeigt sich erst nach einer Woche unbezahltem Arbeiten!",
      kontakt: "Schick nur eine Nachricht auf Instagram (ohne Firmenname, ohne Anschrift).",
      altKuerzel: "(w)",
      aggZitat: "„Aushilfe (w)“ und „unter 24 Jahre“",
      warns: [
        {
          stelle: "Zu den Aufgaben („Irgendwas machen, je nach Laune vom Chef“)",
          name: "eine unklare Aufgabenbeschreibung",
          wrongNames: ["ein eindeutiges Anforderungsprofil", "ein fester Arbeitsbereich"],
          grund: "unklar bleibt, was genau zu tun ist und ob Willkür droht",
          wrongGruende: ["alle Aufgaben schriftlich feststehen", "der Chef keine Aufgaben geben darf"]
        },
        {
          stelle: "Zu „Traumgehalt … nach einer Woche unbezahltem Arbeiten“",
          name: "fehlende Lohnangabe, übertriebenes Versprechen und unbezahltes Probearbeiten",
          wrongNames: ["eine feste Lohnzusage", "eine bezahlte Probezeit"],
          grund: "mit einem Traumgehalt gelockt, aber kein Betrag genannt und kostenlose Arbeit verlangt wird",
          wrongGruende: ["eine Woche unbezahlte Arbeit üblich ist", "das Gehalt bereits klar feststeht"]
        },
        {
          stelle: "Zum Kontakt („nur Instagram ohne Firmenname und Anschrift“)",
          name: "ein unseriöser, anonymer Kontakt",
          wrongNames: ["eine geprüfte Firmenanschrift", "eine seriöse E-Mail-Bewerbung"],
          grund: "man nicht überprüfen kann, wer wirklich hinter der Anzeige steckt",
          wrongGruende: ["Instagram jede Bewerbung automatisch prüft", "eine Adresse überflüssig ist"]
        }
      ]
    }
  ],

  /* A4 Personalentscheidung im Betrieb (Index 0 = Original) */
  a4Faelle: [
    {
      ext: true,
      titel: "Fall · Neues digitales Kassensystem",
      textFn: (F) => `Die <strong>${F.firma}</strong> führt eine neue digitale Warenwirtschaft ein. Dafür schafft ${F.chef} eine neue Vollzeitstelle für <strong>IT-Betreuung und Kassenwartung</strong>. Im bisherigen Team (${F.n} Beschäftigte) hat noch <strong>niemand</strong> eine IT-Ausbildung oder Erfahrung mit solchen Systemen.`,
      grundRichtig: "im bisherigen Team niemand eine IT-Ausbildung oder Erfahrung mit solchen Systemen hat und das Spezialwissen von außen kommt",
      grundFalsch1: "alle Beschäftigten sich damit schon bestens auskennen",
      grundFalsch2: "intern dafür überhaupt keine Einarbeitung nötig ist",
      nachteilRichtig: "höhere Kosten für Stellenanzeigen und Auswahl oder eine längere Einarbeitung entstehen",
      nachteilFalsch1: "sofort eine neue Lücke in einer anderen Abteilung entsteht",
      nachteilFalsch2: "keine neuen Ideen von außen in den Betrieb kommen",
      nachteilGrundRichtig: "die neue Person den Betrieb noch nicht kennt und das Risiko einer Fehlbesetzung besteht",
      nachteilGrundFalsch1: "die neue Person alle Kolleginnen und Kollegen schon seit Jahren kennt",
      nachteilGrundFalsch2: "keine Stellenanzeigen geschaltet werden müssen",
      explain: "Fehlt das Spezialwissen im Team komplett, hilft nur eine externe Besetzung. Mögliche Nachteile: höhere Kosten, längere Einarbeitung und Risiko einer Fehlbesetzung."
    },
    {
      ext: true,
      titel: "Fall · Neuer Online-Shop mit Versandlogistik",
      textFn: (F) => `Die <strong>${F.firma}</strong> startet einen eigenen Online-Shop. Dafür schafft ${F.chef} eine neue Vollzeitstelle für <strong>E-Commerce und Shop-Betreuung</strong>. Im bisherigen Team (${F.n} Beschäftigte) hat noch <strong>niemand</strong> Erfahrung mit Online-Shops oder Web-Bestellungen.`,
      grundRichtig: "im Team noch niemand Erfahrung mit Online-Shops hat und das Fachwissen gezielt von außen geholt werden muss",
      grundFalsch1: "im Team alle schon Online-Shops programmiert haben",
      grundFalsch2: "eine externe Suche grundsätzlich kostenlos ist",
      nachteilRichtig: "höhere Kosten für Stellenanzeigen und eine längere Einarbeitungszeit entstehen",
      nachteilFalsch1: "im Lager sofort ein Arbeitsplatz leer bleibt",
      nachteilFalsch2: "unter den Auszubildenden Neid wegen der Beförderung entsteht",
      nachteilGrundRichtig: "eine externe Person die internen Abläufe des Betriebs noch nicht kennt",
      nachteilGrundFalsch1: "die externe Person schon sechs Jahre im Betrieb arbeitet",
      nachteilGrundFalsch2: "kein Auswahlgespräch geführt werden darf",
      explain: "Ohne eigene Fachkenntnisse im Team empfiehlt sich der externe Weg. Risiken: Kosten für Ausschreibung und Einarbeitung sowie das Risiko einer Fehlbesetzung."
    },
    {
      ext: true,
      titel: "Fall · Ausbau der digitalen Kundenberatung",
      textFn: (F) => `Die <strong>${F.firma}</strong> möchte eine neue Stelle für <strong>Social-Media-Werbung und Online-Beratung</strong> besetzen. Von den ${F.n} Beschäftigten kennt sich bisher <strong>niemand</strong> mit professioneller Online-Werbung aus.`,
      grundRichtig: "niemand im bestehenden Team Erfahrung mit Online-Werbung hat und frisches Fachwissen von außen nötig ist",
      grundFalsch1: "alle Beschäftigten täglich Online-Werbekampagnen planen",
      grundFalsch2: "intern immer mehr Bewerbungen eingehen als extern",
      nachteilRichtig: "höhere Beschaffungskosten und ein längeres Einarbeiten anfallen",
      nachteilFalsch1: "eine andere Abteilung ihre beste Kraft abgeben muss",
      nachteilFalsch2: "die Auswahl an Bewerbenden extrem klein ist",
      nachteilGrundRichtig: "der Betrieb die neue Person und ihre Arbeitsweise noch nicht kennt",
      nachteilGrundFalsch1: "die neue Person den Betrieb schon in- und auswendig kennt",
      nachteilGrundFalsch2: "extern grundsätzlich keine Zeugnisse geprüft werden",
      explain: "Wenn im Team niemand die Aufgabe beherrscht, wird extern gesucht. Nachteil: höhere Kosten und längere Einarbeitung."
    },
    {
      ext: false,
      titel: "Fall · Stellvertretende Kassenleitung",
      textFn: (F) => `Bei der <strong>${F.firma}</strong> geht der bisherige stellvertretende Kassenleiter in Rente. Eine langjährige Kassiererin arbeitet seit sieben Jahren zuverlässig im Team, kennt alle Abläufe perfekt und möchte gern mehr Verantwortung übernehmen. ${F.chef} möchte die Stelle schnell und kostensparend besetzen.`,
      grundRichtig: "die Mitarbeiterin den Betrieb und alle Abläufe schon kennt, kaum Einarbeitung braucht und Kosten für Anzeigen spart",
      grundFalsch1: "im Team überhaupt niemand Kassenerfahrung hat",
      grundFalsch2: "durch eine interne Besetzung nirgendwo eine neue Lücke entsteht",
      nachteilRichtig: "an ihrer bisherigen Kassenstelle sofort eine neue Lücke entsteht („Das Loch wandert“)",
      nachteilFalsch1: "sie den Betrieb und die Waren überhaupt nicht kennt",
      nachteilFalsch2: "hohe Gebühren für Stellenportale gezahlt werden müssen",
      nachteilGrundRichtig: "ihre frühere Stelle im Team nun wieder neu besetzt werden muss",
      nachteilGrundFalsch1: "eine interne Mitarbeiterin länger eingearbeitet werden muss als eine fremde Person",
      nachteilGrundFalsch2: "extern automatisch alle Kassenkenntnisse fehlen",
      explain: "Passt eine bekannte Kraft aus dem Betrieb und spart Kosten sowie Zeit, ist intern sinnvoll. Nachteil: An der alten Stelle wandert die Lücke weiter (und Neid ist möglich)."
    }
  ],

  /* Teil 2: Vollständige Bewerbungsszenarien (Index 0 = Original Radhaus Pott GmbH + Leon Kovács) */
  t2: [
    {
      firma: "Radhaus Pott GmbH",
      orte: "Oberhausen und Bottrop",
      beruf: "Kauffrau / Kaufmann im Einzelhandel (m/w/d)",
      beginn: "01.08.2027",
      ansprech: "Frau Lindner",
      mail: "bewerbung@radhaus-pott.example",
      frist: "15.02.2027",
      abschnitte: {
        A: "Die Radhaus Pott GmbH ist ein <b>modernes</b> Fahrradfachgeschäft mit zwei Filialen in Oberhausen und Bottrop. In unserem <b>kleinen, eingespielten Team</b> arbeiten 18 fahrradbegeisterte Kolleginnen und Kollegen.",
        B: "Du berätst unsere Kundschaft beim Fahrradkauf, baust Zubehör auf, gestaltest die Ausstellungsfläche und bedienst die Kasse. Bei Bedarf hilfst du auch in unserer Filiale in Bottrop aus.",
        C: "Wir bieten dir eine <b>familiäre Atmosphäre</b>, eine <b>leistungsgerechte Vergütung</b>, 20 % Personalrabatt und gute Chancen auf eine Übernahme.",
        D: "Hauptschulabschluss nach Klasse 10 erforderlich · die Bereitschaft zur Arbeit an Samstagen setzen wir voraus · <b>hohe Belastbarkeit und Flexibilität</b> · <b>selbstständiges Arbeiten</b> · Grundkenntnisse am PC · Erfahrung im Kundenkontakt von Vorteil · idealerweise interessierst du dich für Fahrräder und E-Bikes",
        E: "Sende deine vollständigen Bewerbungsunterlagen bis zum 15.02.2027 per E-Mail an Frau Lindner: bewerbung@radhaus-pott.example"
      },
      a5Karten: [
        { text: "Abschnitt A: Radhaus Pott GmbH – modernes Fahrradfachgeschäft mit kleinem Team (18 Personen).", cat: 0 },
        { text: "Abschnitt B: Kundschaft beraten, Zubehör aufbauen, Ausstellungsfläche gestalten, Kasse bedienen.", cat: 1 },
        { text: "Abschnitt C: Familiäre Atmosphäre, leistungsgerechte Vergütung, 20 % Rabatt, gute Übernahmechancen.", cat: 2 },
        { text: "Abschnitt D: Hauptschulabschluss 10 erforderlich, Arbeit samstags, PC-Kenntnisse, E-Bike-Interesse.", cat: 3 },
        { text: "Abschnitt E: Vollständige Bewerbung bis zum 15.02.2027 per E-Mail an Frau Lindner senden.", cat: 4 }
      ],
      a6Items: [
        { text: "Hauptschulabschluss nach Klasse 10 erforderlich", cat: 0 },
        { text: "Bereitschaft zur Arbeit an Samstagen (setzen wir voraus)", cat: 0 },
        { text: "Hohe Belastbarkeit und Flexibilität", cat: 0 },
        { text: "Selbstständiges Arbeiten", cat: 0 },
        { text: "Grundkenntnisse am PC", cat: 0 },
        { text: "Erfahrung im Kundenkontakt von Vorteil", cat: 1 },
        { text: "Idealerweise Interesse an Fahrrädern und E-Bikes", cat: 1 }
      ],
      grenzfall: {
        wort: "Grundkenntnisse am PC",
        kontext: "… selbstständiges Arbeiten · Grundkenntnisse am PC · Erfahrung im Kundenkontakt von Vorteil …",
        wrongSignal: "wünschenswert",
        wrongGrund: "PC-Kenntnisse im Einzelhandel nie genutzt werden"
      },
      floskeln: [
        {
          term: "leistungsgerechte Vergütung",
          pos: "man bei guter Leistung besser bezahlt wird",
          posWrong: "man ohne Leistung sofort das höchste Gehalt bekommt",
          neg: "keine konkrete Zahl genannt wird oder das Grundgehalt niedrig ist",
          negWrong: "man im Urlaub gar keine Vergütung erhält"
        },
        {
          term: "hohe Belastbarkeit und Flexibilität",
          pos: "die Arbeit abwechslungsreich und vielseitig ist",
          posWrong: "man im Betrieb nie unter Zeitdruck arbeitet",
          neg: "Stress und kurzfristige Schicht- oder Filialwechsel nach Bottrop drohen",
          negWrong: "man garantiert immer nur vormittags arbeitet"
        },
        {
          term: "modernes",
          pos: "der Betrieb mit aktueller Technik arbeitet und Entwicklungschancen bietet",
          posWrong: "man im Betrieb keine neuen Programme lernen muss",
          neg: "häufige Umstellungen und hoher Anpassungsdruck auftreten können",
          negWrong: "gar keine Kassen und Computer genutzt werden"
        },
        {
          term: "kleinen, eingespielten Team",
          pos: "der Kontakt persönlich ist und ein guter Zusammenhalt herrscht",
          posWrong: "hunderte Filialen gleichzeitig betreut werden",
          neg: "bei Krankheit oder Urlaub schnell Mehrarbeit für alle entsteht",
          negWrong: "nie jemand im Laden eingearbeitet wird"
        },
        {
          term: "familiäre Atmosphäre",
          pos: "ein freundlicher und herzlicher Umgang im Team gepflegt wird",
          posWrong: "nur eigene Familienmitglieder eingestellt werden",
          neg: "dies eine unverbindliche Floskel ist oder Überstunden erwartet werden",
          negWrong: "die Bezahlung nur über Rabatte läuft"
        },
        {
          term: "selbstständiges Arbeiten",
          pos: "man früh Vertrauen und eigene Aufgabenbereiche bekommt",
          posWrong: "man überhaupt nichts im Betrieb entscheiden muss",
          neg: "wenig Einarbeitung und kaum Unterstützung am Anfang geboten werden",
          negWrong: "man komplett allein im ganzen Laden arbeitet"
        }
      ],
      a7ExplainAll: "Alle 6 fett gedruckten Formulierungen: modernes (aktuelle Technik vs. häufige Umstellungen) · kleines Team (guter Zusammenhalt vs. Mehrarbeit bei Ausfall) · familiäre Atmosphäre (freundlicher Umgang vs. Floskel/Überstunden) · leistungsgerechte Vergütung (gute Bezahlung bei Leistung vs. keine Zahl/niedriges Grundgehalt) · Belastbarkeit und Flexibilität (Abwechslung vs. Stress/Filialwechsel) · selbstständiges Arbeiten (frühes Vertrauen vs. wenig Einarbeitung).",
      bewerber: {
        name: "Leon Kovács",
        vorname: "Leon",
        w: false,
        alter: 17,
        ort: "Oberhausen",
        profilHTML: `<b>Leons Profil: Leon Kovács, 17 Jahre, Oberhausen</b><br>
• <b>Schulabschluss:</b> Hauptschulabschluss nach Klasse 10 (Notendurchschnitt 2,4); besucht zurzeit die Handelsschule<br>
• <b>Praktikum:</b> 3 Wochen in einem Baumarkt (Kundenberatung, Ware auspacken, Kasse)<br>
• <b>PC-Kenntnisse:</b> Word und Internet sicher, Tabellenkalkulation Grundkenntnisse<br>
• <b>Führerschein:</b> nein<br>
• <b>Freizeit:</b> Handball im Verein, zweimal pro Woche Training; Punktspiele fast immer <b>samstags</b>; schraubt gern an Fahrrädern`,
        zitat: "„Die Ausbildung klingt super: Ich schraube gern an Fahrrädern und die Arbeit mit Kundschaft hat mir im Praktikum echt Spaß gemacht. Aber samstags habe ich fast immer Handballspiele. Soll ich mich trotzdem bewerben?“",
        anfordKurz: "<b>Anforderungen der Anzeige (Kurzcheck):</b> Muss = HS10 erforderlich, Arbeit an Samstagen, Belastbarkeit, selbstständiges Arbeiten, PC-Grundkenntnisse · Kann = Kundenkontakt von Vorteil, Interesse an Fahrrädern idealerweise.",
        mussErfuellt: "Hauptschulabschluss 10 und PC-Kenntnisse",
        mussFalsch: "Führerschein und Englisch B2",
        kannErfuellt: "Kundenkontakt (Praktikum) und Fahrrad-Interesse",
        kannFalsch: "eigener Lkw-Führerschein",
        kritisch: "Arbeit an Samstagen, weil dann fast immer seine Handballspiele sind",
        kritischFalsch: "Training zweimal pro Woche abends, weil das den Abschluss löscht",
        stoer: "Führerschein",
        stoerFalsch: "Schulabschluss",
        pro: "Leon den Hauptschulabschluss 10, PC-Kenntnisse, Kundenkontakt aus dem Praktikum und echtes Fahrrad-Interesse mitbringt",
        proFalsch: "er schon einen Führerschein Klasse B für Lieferfahrten hat",
        contra: "die Samstagsarbeit, weil sie oft mit seinen Handballspielen kollidiert",
        contraFalsch: "die fehlende Fahrrad-Begeisterung in seiner Freizeit",
        rat: "sich trotzdem zu bewerben und das Thema im Vorstellungsgespräch offen anzusprechen oder einen Kompromiss mit dem Verein zu suchen",
        ratFalsch: "das Samstagsproblem zu verschweigen und am ersten Samstag einfach zu fehlen",
        explainUrteil: "Klares Urteil nach Abwägung von Pro und Contra + realistischer Rat zu „Samstag“ (z. B. wechselnde freie Samstage im Dienstplan klären oder Kompromiss im Verein suchen). In der Papier-Klausur ist auch ein begründetes „Nein, Alternative ohne Samstagsarbeit suchen“ voll gültig."
      }
    },
    {
      firma: "Sound & Vision Ruhr GmbH",
      orte: "Essen und Bochum",
      beruf: "Kauffrau / Kaufmann im Einzelhandel (m/w/d)",
      beginn: "01.08.2027",
      ansprech: "Frau Demir",
      mail: "karriere@sound-vision.example",
      frist: "20.02.2027",
      abschnitte: {
        A: "Die Sound & Vision Ruhr GmbH ist ein <b>wachsendes</b> Technik-Fachgeschäft mit Standorten in Essen und Bochum. In unserem <b>jungen, dynamischen Team</b> arbeiten 20 technikbegeisterte Kolleginnen und Kollegen.",
        B: "Du berätst Kundinnen und Kunden bei TV, Audio und Smartphones, präsentierst Aktionsware im Laden und arbeitest an der Kasse. Zweimal pro Woche unterstützt du bis 20:00 Uhr in der Spätschicht.",
        C: "Wir bieten dir ein <b>offenes Arbeitsklima</b>, <b>attraktive Zusatzleistungen</b>, Mitarbeiterrabatt auf Technik und gute Chancen auf eine Übernahme.",
        D: "Hauptschulabschluss nach Klasse 10 erforderlich · die Bereitschaft zur Spätschicht bis 20:00 Uhr setzen wir voraus · <b>hohe Einsatzbereitschaft</b> · <b>eigenverantwortliches Arbeiten</b> · Grundkenntnisse am PC · Erfahrung an der Kasse von Vorteil · idealerweise interessierst du dich für Unterhaltungselektronik",
        E: "Sende deine vollständigen Bewerbungsunterlagen bis zum 20.02.2027 per E-Mail an Frau Demir: karriere@sound-vision.example"
      },
      a5Karten: [
        { text: "Abschnitt A: Sound & Vision Ruhr GmbH – wachsendes Technik-Fachgeschäft mit jungem Team (20 Personen).", cat: 0 },
        { text: "Abschnitt B: Kundschaft bei TV und Smartphones beraten, Aktionsware aufbauen, Kasse bedienen.", cat: 1 },
        { text: "Abschnitt C: Offenes Arbeitsklima, attraktive Zusatzleistungen, Mitarbeiterrabatt und Übernahmechancen.", cat: 2 },
        { text: "Abschnitt D: Hauptschulabschluss 10 erforderlich, Spätschicht bis 20 Uhr, PC-Kenntnisse, Kassenerfahrung.", cat: 3 },
        { text: "Abschnitt E: Vollständige Bewerbung bis zum 20.02.2027 per E-Mail an Frau Demir senden.", cat: 4 }
      ],
      a6Items: [
        { text: "Hauptschulabschluss nach Klasse 10 erforderlich", cat: 0 },
        { text: "Bereitschaft zur Spätschicht bis 20:00 Uhr (setzen wir voraus)", cat: 0 },
        { text: "Hohe Einsatzbereitschaft", cat: 0 },
        { text: "Eigenverantwortliches Arbeiten", cat: 0 },
        { text: "Grundkenntnisse am PC", cat: 0 },
        { text: "Erfahrung an der Kasse von Vorteil", cat: 1 },
        { text: "Idealerweise Interesse an Unterhaltungselektronik", cat: 1 }
      ],
      grenzfall: {
        wort: "Grundkenntnisse am PC",
        kontext: "… eigenverantwortliches Arbeiten · Grundkenntnisse am PC · Erfahrung an der Kasse von Vorteil …",
        wrongSignal: "von Vorteil",
        wrongGrund: "PC-Kenntnisse in einem Elektronikgeschäft verboten sind"
      },
      floskeln: [
        {
          term: "attraktive Zusatzleistungen",
          pos: "es Extras wie Mitarbeiterrabatt oder Ticketzuschuss gibt",
          posWrong: "die Ausbildungsvergütung doppelt so hoch ist wie üblich",
          neg: "offen bleibt, was genau gemeint ist, oder vom niedrigen Grundgehalt ablenkt",
          negWrong: "man automatisch einen Firmenwagen bekommt"
        },
        {
          term: "hohe Einsatzbereitschaft",
          pos: "man engagiert mitarbeitet und Verantwortung übernimmt",
          posWrong: "man keine Pausen im Dienstplan hat",
          neg: "oft Überstunden und kurzfristiges Einspringen erwartet werden",
          negWrong: "man schon um 14:00 Uhr täglich Feierabend hat"
        },
        {
          term: "junges, dynamisches Team",
          pos: "ein lockerer Austausch auf Augenhöhe im Team herrscht",
          posWrong: "nur Personen unter 18 Jahren arbeiten",
          neg: "häufiger Personalwechsel oder Hektik dahinterstecken können",
          negWrong: "es im Laden gar keine Führungskräfte gibt"
        },
        {
          term: "offenes Arbeitsklima",
          pos: "Wünsche und Fragen freundlich angesprochen werden können",
          posWrong: "alle Türen des Ladens im Winter offen stehen",
          neg: "dies eine allgemeine Floskel ohne klare Regeln bleibt",
          negWrong: "Arbeitsverträge mündlich bleiben"
        },
        {
          term: "eigenverantwortliches Arbeiten",
          pos: "man früh eigene Aufgaben selbstständig erledigen darf",
          posWrong: "man seine Arbeitszeiten völlig frei wählt",
          neg: "wenig Anleitung und Unterstützung in der Einarbeitung drohen",
          negWrong: "man überhaupt nicht im Team arbeitet"
        },
        {
          term: "wachsendes",
          pos: "der Betrieb wirtschaftlich gesund ist und Perspektiven bietet",
          posWrong: "man keine neuen Aufgaben lernen muss",
          neg: "sich Abläufe ständig ändern und Chaos entstehen kann",
          negWrong: "Filialen geschlossen werden"
        }
      ],
      a7ExplainAll: "Beispiele für die doppelte Deutung: attraktive Zusatzleistungen (Extras vs. unklar/ablenkend vom Grundgehalt) · hohe Einsatzbereitschaft (Engagement vs. Überstunden) · junges Team (lockerer Austausch vs. hohe Fluktuation) · offenes Arbeitsklima (freundlicher Umgang vs. Floskel) · eigenverantwortliches Arbeiten (Vertrauen vs. wenig Einarbeitung) · wachsendes Unternehmen (Perspektiven vs. ständige Umstellungen).",
      bewerber: {
        name: "Aylin Yilmaz",
        vorname: "Aylin",
        w: true,
        alter: 18,
        ort: "Essen",
        profilHTML: `<b>Aylins Profil: Aylin Yilmaz, 18 Jahre, Essen</b><br>
• <b>Schulabschluss:</b> Hauptschulabschluss nach Klasse 10 (Notendurchschnitt 2,1); besucht zurzeit die Handelsschule<br>
• <b>Praktikum:</b> 2 Wochen im Technik-Markt (Kasse bedienen, Ware auspacken)<br>
• <b>PC-Kenntnisse:</b> Word, Internet und Kassen-PC sicher<br>
• <b>Eigener E-Scooter:</b> nein<br>
• <b>Freizeit:</b> betreut an zwei Abenden bis 21 Uhr eine Kinder-Sportgruppe im Verein; baut gern PCs und Konsolen zusammen`,
        zitat: "„Technik und Kasse liegen mir total, und mein Praktikum hat echt Spaß gemacht. Aber an zwei Abenden pro Woche betreue ich bis 21 Uhr unsere Sportgruppe. Kollidiert das mit der Spätschicht bis 20:00 Uhr?“",
        anfordKurz: "<b>Anforderungen der Anzeige (Kurzcheck):</b> Muss = HS10 erforderlich, Spätschicht bis 20:00 Uhr, Einsatzbereitschaft, eigenverantwortliches Arbeiten, PC-Grundkenntnisse · Kann = Kassenerfahrung von Vorteil, Interesse an Elektronik idealerweise.",
        mussErfuellt: "Hauptschulabschluss 10 und PC-Kenntnisse",
        mussFalsch: "eigener Pkw und Meisterbrief",
        kannErfuellt: "Kassenerfahrung (Praktikum) und Elektronik-Interesse",
        kannFalsch: "französische Sprachkenntnisse",
        kritisch: "Spätschicht bis 20:00 Uhr, weil sie an zwei Abenden eine Sportgruppe leitet",
        kritischFalsch: "Technik-Interesse, weil sie im Praktikum an der Kasse stand",
        stoer: "eigener E-Scooter",
        stoerFalsch: "Schulabschluss",
        pro: "Aylin den Abschluss 10, sichere PC- und Kassenerfahrung sowie großes Technik-Interesse mitbringt",
        proFalsch: "sie einen eigenen E-Scooter für Lieferfahrten besitzt",
        contra: "die Spätschicht bis 20:00 Uhr, weil sie zweimal pro Woche abends eine Sportgruppe betreut",
        contraFalsch: "die fehlende Kassenerfahrung aus dem Praktikum",
        rat: "sich trotzdem zu bewerben und im Gespräch feste Spätschicht-Tage abzusprechen oder eine Vertretung im Verein zu suchen",
        ratFalsch: "die Spätschicht direkt abzulehnen, ohne im Gespräch nach festen Tagen zu fragen",
        explainUrteil: "Aylin erfüllt alle wichtigen fachlichen und persönlichen Anforderungen (inkl. Kann-Punkten). Ein offenes Gespräch über feste Spätschicht-Tage oder ein Vereins-Kompromiss ist realistisch (ebenso begründetes Nein, falls die Zeiten unvereinbar sind)."
      }
    },
    {
      firma: "Outdoor Berg & Tal GmbH",
      orte: "Dortmund und Hagen",
      beruf: "Kauffrau / Kaufmann im Einzelhandel (m/w/d)",
      beginn: "01.08.2027",
      ansprech: "Herr Krüger",
      mail: "jobs@outdoor-berg.example",
      frist: "28.02.2027",
      abschnitte: {
        A: "Die Outdoor Berg & Tal GmbH ist ein <b>traditionsreiches</b> Sport- und Outdoorfachgeschäft mit Filialen in Dortmund und Hagen. Unser <b>eingespieltes, familiäres Team</b> umfasst 16 naturbegeisterte Kolleginnen und Kollegen.",
        B: "Du berätst Kundinnen und Kunden bei Wander- und Campingausrüstung, nimmst Warenlieferungen an und bedienst die Kasse. Bei Bedarf wechselst du zwischen den Filialen in Dortmund und Hagen.",
        C: "Wir bieten dir <b>flache Hierarchien</b>, eine <b>faire Vergütung</b>, 25 % Personalrabatt und gute Chancen auf eine Übernahme.",
        D: "Hauptschulabschluss nach Klasse 10 erforderlich · die Bereitschaft zum Wechsel zwischen beiden Filialen setzen wir voraus · <b>Belastbarkeit bei Warenlieferungen</b> · <b>selbstständige Arbeitsweise</b> · sichere Rechtschreibung für Kundenanfragen · Erfahrung im Sportverkauf von Vorteil · idealerweise Freude an Outdoor und Sport",
        E: "Sende deine vollständigen Bewerbungsunterlagen bis zum 28.02.2027 per E-Mail an Herrn Krüger: jobs@outdoor-berg.example"
      },
      a5Karten: [
        { text: "Abschnitt A: Outdoor Berg & Tal GmbH – traditionsreiches Fachgeschäft mit 16 Kolleginnen und Kollegen.", cat: 0 },
        { text: "Abschnitt B: Kundschaft zu Campingausrüstung beraten, Lieferungen annehmen, Kasse bedienen.", cat: 1 },
        { text: "Abschnitt C: Flache Hierarchien, faire Vergütung, 25 % Rabatt und gute Übernahmechancen.", cat: 2 },
        { text: "Abschnitt D: Hauptschulabschluss 10 erforderlich, Wechsel zwischen Filialen, Rechtschreibung, Sport-Freude.", cat: 3 },
        { text: "Abschnitt E: Vollständige Bewerbung bis zum 28.02.2027 per E-Mail an Herrn Krüger senden.", cat: 4 }
      ],
      a6Items: [
        { text: "Hauptschulabschluss nach Klasse 10 erforderlich", cat: 0 },
        { text: "Bereitschaft zum Wechsel zwischen beiden Filialen (setzen wir voraus)", cat: 0 },
        { text: "Belastbarkeit bei Warenlieferungen", cat: 0 },
        { text: "Selbstständige Arbeitsweise", cat: 0 },
        { text: "Sichere Rechtschreibung für Kundenanfragen", cat: 0 },
        { text: "Erfahrung im Sportverkauf von Vorteil", cat: 1 },
        { text: "Idealerweise Freude an Outdoor und Sport", cat: 1 }
      ],
      grenzfall: {
        wort: "Sichere Rechtschreibung",
        kontext: "… selbstständige Arbeitsweise · sichere Rechtschreibung für Kundenanfragen · Erfahrung im Sportverkauf von Vorteil …",
        wrongSignal: "idealerweise",
        wrongGrund: "Rechtschreibung in Kundenanfragen überhaupt nicht zählt"
      },
      floskeln: [
        {
          term: "faire Vergütung",
          pos: "das Gehalt angemessen und verlässlich gezahlt wird",
          posWrong: "man sich das Gehalt jeden Monat selbst aussucht",
          neg: "keine konkrete Zahl genannt wird und unter Tarif liegen könnte",
          negWrong: "man gar kein Geld, sondern nur Rabatte bekommt"
        },
        {
          term: "flache Hierarchien",
          pos: "Entscheidungswege kurz sind und man direkt mit der Leitung spricht",
          posWrong: "niemand im Betrieb Verantwortung trägt",
          neg: "unklare Zuständigkeiten oder viel Selbstorganisation nötig sein können",
          negWrong: "man automatisch Filialleiter wird"
        },
        {
          term: "traditionsreiches",
          pos: "der Betrieb lange Erfahrung und einen festen Kundenstamm hat",
          posWrong: "der Betrieb erst gestern eröffnet wurde",
          neg: "veraltete Abläufe oder wenig digitale Technik genutzt werden könnten",
          negWrong: "jedes Jahr der Besitzer wechselt"
        },
        {
          term: "eingespieltes, familiäres Team",
          pos: "gute Zusammenarbeit und Hilfsbereitschaft herrschen",
          posWrong: "alle Beschäftigten denselben Nachnamen tragen",
          neg: "es für Neue schwer sein kann, Anschluss zu finden",
          negWrong: "im Team niemals gesprochen wird"
        },
        {
          term: "Belastbarkeit bei Warenlieferungen",
          pos: "man aktiv mit anpackt und körperlich fit bleibt",
          posWrong: "man den ganzen Tag nur am Schreibtisch sitzt",
          neg: "schweres Heben und Zeitdruck im Lageralltag bedeuten kann",
          negWrong: "man keine Ware annehmen muss"
        },
        {
          term: "selbstständige Arbeitsweise",
          pos: "man früh Verantwortung und freie Hand bei Aufgaben erhält",
          posWrong: "man gar nicht im Verkauf arbeiten darf",
          neg: "anfangs wenig Begleitung und Rückmeldung durch Ausbilder stattfindet",
          negWrong: "man ohne Ausbildung eingestellt wird"
        }
      ],
      a7ExplainAll: "Doppelte Deutung im Überblick: faire Vergütung (angemessen vs. keine feste Zahl) · flache Hierarchien (kurze Wege vs. unklare Zuständigkeiten) · traditionsreich (Erfahrung vs. alte Abläufe) · eingespieltes Team (Zusammenhalt vs. schwerer Einstieg für Neue) · Belastbarkeit (Anpacken vs. schweres Heben/Druck) · selbstständige Arbeitsweise (Vertrauen vs. wenig Begleitung).",
      bewerber: {
        name: "Noah Becker",
        vorname: "Noah",
        w: false,
        alter: 17,
        ort: "Dortmund",
        profilHTML: `<b>Noahs Profil: Noah Becker, 17 Jahre, Dortmund</b><br>
• <b>Schulabschluss:</b> Hauptschulabschluss nach Klasse 10 (Notendurchschnitt 2,3); besucht zurzeit die Handelsschule<br>
• <b>Praktikum:</b> 3 Wochen im Sportgeschäft (Kundenberatung und Lager)<br>
• <b>Deutsch/Rechtschreibung:</b> Note 2, schreibt E-Mails fehlerfrei<br>
• <b>Englisch-Zertifikat B1:</b> nein<br>
• <b>Weg & Freizeit:</b> kein eigenes Auto, Fahrt mit Bus/Bahn zur zweiten Filiale in Hagen dauert über 75 Minuten pro Strecke; wandert und klettert im Verein`,
        zitat: "„Sportberatung hat mir im Praktikum riesig Spaß gemacht und ich gehe gern wandern. Aber nach Hagen brauche ich mit Bus und Bahn über 75 Minuten pro Strecke. Soll ich mich trotzdem bewerben?“",
        anfordKurz: "<b>Anforderungen der Anzeige (Kurzcheck):</b> Muss = HS10 erforderlich, Wechsel zwischen Dortmund und Hagen, Belastbarkeit, selbstständiges Arbeiten, Rechtschreibung · Kann = Sportverkauf von Vorteil, Freude an Outdoor idealerweise.",
        mussErfuellt: "Hauptschulabschluss 10 und sichere Rechtschreibung",
        mussFalsch: "Englisch-Zertifikat B1 und Lkw-Schein",
        kannErfuellt: "Sportverkauf (Praktikum) und Freude an Outdoor",
        kannFalsch: "eigener Lieferwagen",
        kritisch: "Wechsel in die Filiale Hagen, weil der Arbeitsweg mit Bus und Bahn sehr lang ist",
        kritischFalsch: "Freude am Wandern, weil er nur Campingartikel verkaufen soll",
        stoer: "Englisch-Zertifikat B1",
        stoerFalsch: "Schulabschluss",
        pro: "Noah den Abschluss 10, sichere Rechtschreibung, Praktikumserfahrung im Sportverkauf und echte Outdoor-Freude mitbringt",
        proFalsch: "er ein eigenes Auto für den Filialwechsel besitzt",
        contra: "der Einsatz in der Filiale Hagen, weil der Fahrtweg mit Bus und Bahn über 75 Minuten dauert",
        contraFalsch: "seine fehlenden Sportkenntnisse im Praktikum",
        rat: "sich trotzdem zu bewerben und im Gespräch zu klären, wie oft ein Einsatz in Hagen überhaupt nötig ist",
        ratFalsch: "im Gespräch zu behaupten, er habe ein Auto für den schnellen Wechsel nach Hagen",
        explainUrteil: "Pro und Contra abwägen + realistischer Rat zum Filialweg (im Gespräch Häufigkeit der Einsätze in Hagen erfragen oder wohnortnahe Stelle suchen). Auch ein begründetes „Nein“ ist in der Papier-Klausur gültig."
      }
    }
  ]
};

/* ============================================================
   KLAUSUR-GENERATOR · Probeklausur HS1Z (40 P., 45 Min., A1–A8)
   Startwert 0 = Original der Probeklausur (Technik-Markt Rhein-Ruhr GmbH,
   Jonas, Schnäppchen-Handy-Shop, Radhaus Pott GmbH, Leon Kovács).
   Jeder andere Startwert liefert eine feste Variante mit gleichem Aufbau.
   ============================================================ */
function pbzKlausur(seed) {
  const R = pbzRng(seed || 1);
  const orig = !seed;
  const rint = (a, b) => a + Math.floor(R() * (b - a + 1));
  const pick = (a) => a[Math.floor(R() * a.length)];
  const shuffle = (a) => {
    a = [...a];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(R() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const take = (a, n) => shuffle(a).slice(0, n);
  const mix = (a) => (orig ? a : shuffle(a));

  const F = orig ? PBZ.firmen[0] : pick(PBZ.firmen);
  const E = orig ? PBZ.entwuerfe[0] : pick(PBZ.entwuerfe);
  const A4 = orig ? PBZ.a4Faelle[0] : pick(PBZ.a4Faelle);
  const T2 = orig ? PBZ.t2[0] : pick(PBZ.t2);
  const B = T2.bewerber;

  const situation = `<p><strong>Teil 1 (A1–A4 · Betriebssicht):</strong> Du unterstützt die <strong>${F.firma}</strong> in ${F.ort} (${F.n} Beschäftigte, Geschäftsführung: ${F.gf}) bei der Besetzung offener Stellen.</p>
    <p><strong>Teil 2 (A5–A8 · Bewerbungssicht):</strong> Du berätst im Bewerbungs-Coaching ${B.w ? "die Handelsschülerin" : "den Handelsschüler"} <strong>${B.name}</strong>, ob eine Stellenanzeige im Einzelhandel bei der <strong>${T2.firma}</strong> (${T2.orte}) zu ${B.w ? "ihr" : "ihm"} passt.</p>
    <p><strong>Stellenanzeige (${T2.beruf} ab ${T2.beginn}):</strong><br>
    <b>A:</b> ${T2.abschnitte.A}<br>
    <b>B:</b> ${T2.abschnitte.B}<br>
    <b>C:</b> ${T2.abschnitte.C}<br>
    <b>D:</b> ${T2.abschnitte.D}<br>
    <b>E:</b> ${T2.abschnitte.E}</p>`;

  /* ── A1: Interne und externe Personalbeschaffung (6 P.) ──── */
  const intPool = PBZ.internFn.map((fn) => fn(F));
  const extPool = PBZ.externFn.map((fn) => fn(F));
  const ints = orig ? [intPool[0], intPool[1]] : take(intPool, 2);
  const exts = orig ? [extPool[0], extPool[1]] : take(extPool, 2);
  const massn = mix([[ints[0], 0], [exts[0], 1], [ints[1], 0], [exts[1], 1]]);
  const katOrder = orig ? [0, 1, 2, 3] : shuffle([0, 1, 2, 3]);
  const a1bItems = katOrder.map((k) => [PBZ.aussagen[k][orig ? 0 : rint(0, 2)], k]);
  const loch = orig ? PBZ.loch[0] : pick(PBZ.loch);

  const a1 = [
    {
      type: "sort",
      title: "A1 a) · Intern oder extern? (2 P.)",
      points: 2,
      review: "training-a1",
      prompt: `Ordne jede Maßnahme der ${F.firma} der internen oder externen Personalbeschaffung zu.`,
      categories: ["intern", "extern"],
      items: massn.map(([text, cat]) => ({ text, cat }))
    },
    {
      type: "sort",
      title: "A1 b) · Vorteil oder Nachteil? (2 P.)",
      points: 2,
      review: "training-a1",
      prompt: "Ordne jede Aussage dem passenden Feld zu.",
      categories: PBZ.katA1b,
      items: a1bItems.map(([text, cat]) => ({ text, cat }))
    },
    {
      type: "sentence",
      title: "A1 c) · „Das Loch wandert“ (2 P.)",
      points: 2,
      review: "training-a1",
      case: `${loch.caseFn(F)}<br><br>Erkläre in 1–2 Sätzen, was mit dem Merksatz <b>„Das Loch wandert“</b> gemeint ist.`,
      text: `Durch den internen Wechsel wird {*${loch.besetzt}|eine neue Stelle gestrichen|extern jemand eingestellt}, aber {*${loch.luecke}|${loch.falschLuecke1}|${loch.falschLuecke2}}.`,
      explain: "Durch den internen Wechsel wird die neue Stelle besetzt, aber an der alten Stelle entsteht sofort eine neue freie Stelle/Lücke, die wieder besetzt werden muss."
    }
  ];

  /* ── A2: Anforderungsprofil & K.-o.-Kriterium (4 P.) ─────── */
  const fach = orig ? PBZ.fachlich.slice(0, 2) : take(PBZ.fachlich, 2);
  const pers = orig ? PBZ.persoenlich.slice(0, 2) : take(PBZ.persoenlich, 2);
  const fpItems = mix([[fach[0], 0], [pers[0], 1], [fach[1], 0], [pers[1], 1]]);
  const ko = orig ? PBZ.koFaelle[0] : pick(PBZ.koFaelle);

  const a2 = [
    {
      type: "sort",
      title: "A2 a) · Fachlich oder persönlich? (2 P.)",
      points: 2,
      review: "training-a2",
      prompt: `Ordne jede Anforderung der ${F.firma} als fachlich oder persönlich zu.`,
      categories: ["fachlich", "persönlich"],
      items: fpItems.map(([text, cat]) => ({ text, cat }))
    },
    {
      type: "sentence",
      title: "A2 b) · Fall & K.-o.-Kriterium (2 P.)",
      points: 2,
      review: "training-a2",
      case: `${ko.caseText}<br><br>Entscheide und begründe deine Entscheidung mit dem Fachbegriff <b>K.-o.-Kriterium</b>.`,
      text: `Entscheidung: {*Nein, absagen|Ja, einladen}. Begründung: ${ko.kriterium} ist „zwingend erforderlich“, also ein {*K.-o.-Kriterium|Kann-Kriterium|kleiner Bonus}; fehlt es, scheidet die Bewerbung trotz ${ko.gut} aus.`,
      explain: "Nein, absagen. Eine zwingend erforderliche Anforderung ist ein K.-o.-Kriterium (Muss-Anforderung); fehlt sie, scheidet die Bewerbung sofort aus."
    }
  ];

  /* ── A3: Stellenanzeige prüfen: AGG & Warnsignale (6 P.) ─── */
  const laws = orig
    ? ["Jugendarbeitsschutzgesetz (JArbSchG)", "Allgemeines Gleichbehandlungsgesetz (AGG)", "Bundesurlaubsgesetz (BUrlG)", "Kündigungsschutzgesetz (KSchG)"]
    : shuffle(["Jugendarbeitsschutzgesetz (JArbSchG)", "Allgemeines Gleichbehandlungsgesetz (AGG)", "Bundesurlaubsgesetz (BUrlG)", "Kündigungsschutzgesetz (KSchG)"]);
  const kuerzel = orig ? ["(m/w/d)", "(w/m)", "(m/w)", "(o/A)"] : shuffle(["(m/w/d)", "(w/m)", "(m/w)", "(o/A)"]);
  const wPair = orig ? [E.warns[0], E.warns[1]] : take(E.warns, 2);
  const draftHTML = `<b>Fiktiver Entwurf: „${E.titel}“</b><br>${E.zeile1}<br>• <b>Aufgaben:</b> ${E.aufgaben}<br>• <b>Wir bieten:</b> ${E.bieten}<br>• <b>Kontakt:</b> ${E.kontakt}`;

  const a3 = [
    {
      type: "quiz",
      title: "A3 a) · Gesetz & Kürzel (2 P.)",
      points: 2,
      review: "training-a3",
      questions: [
        {
          q: `Entwurf <b>„${E.titel}“</b> (${E.zeile1}) – Gegen welches Gesetz verstößt die Vorgabe ${E.aggZitat}?`,
          options: laws,
          answer: laws.indexOf("Allgemeines Gleichbehandlungsgesetz (AGG)"),
          explain: "Das Allgemeine Gleichbehandlungsgesetz (AGG) verbietet Benachteiligungen wegen Geschlecht oder Alter."
        },
        {
          q: `Welches geschlechtsneutrale Kürzel muss statt <b>${E.altKuerzel}</b> in der Überschrift stehen?`,
          options: kuerzel,
          answer: kuerzel.indexOf("(m/w/d)"),
          explain: "Das Pflichtkürzel lautet (m/w/d) für männlich, weiblich, divers."
        }
      ]
    },
    {
      type: "sentence",
      title: "A3 b) · Zwei weitere Warnsignale (4 P.)",
      points: 4,
      review: "training-a3",
      case: `${draftHTML}<br><br>Nenne und erläutere <b>zwei weitere</b> Warnsignale aus dem Entwurf (außer Alter und Geschlecht).`,
      text: `1. ${wPair[0].stelle}: Das Warnsignal ist {*${wPair[0].name}|${wPair[0].wrongNames[0]}|${wPair[0].wrongNames[1]}}, weil {*${wPair[0].grund}|${wPair[0].wrongGruende[0]}|${wPair[0].wrongGruende[1]}}. 2. ${wPair[1].stelle}: Das Warnsignal ist {*${wPair[1].name}|${wPair[1].wrongNames[0]}|${wPair[1].wrongNames[1]}}, weil {*${wPair[1].grund}|${wPair[1].wrongGruende[0]}|${wPair[1].wrongGruende[1]}}.`,
      explain: `Alle drei Warnsignale im Entwurf (außer AGG): 1. unklare Aufgabenbeschreibung (${E.aufgaben}) · 2. keine konkrete Lohnangabe, übertriebenes Versprechen und unbezahltes Probearbeiten · 3. unseriöser, anonymer Kontakt ohne Firmenname und Adresse.`
    }
  ];

  /* ── A4: Personalentscheidung im Betrieb (4 P.) ──────────── */
  const a4 = [
    {
      type: "sentence",
      title: "A4 a) · Personalentscheidung (2 P.)",
      points: 2,
      review: "training-a4",
      case: `<b>${A4.titel}:</b> ${A4.textFn(F)}<br><br>Entscheide (intern / extern) und begründe mit Bezug zum Fall.`,
      text: `Ich empfehle, die Stelle {*${A4.ext ? "extern" : "intern"}|${A4.ext ? "intern" : "extern"}} zu besetzen, weil {*${A4.grundRichtig}|${A4.grundFalsch1}|${A4.grundFalsch2}}.`,
      explain: A4.explain
    },
    {
      type: "sentence",
      title: "A4 b) · Risiko / Nachteil (2 P.)",
      points: 2,
      review: "training-a4",
      case: `Nenne und erkläre <b>einen</b> möglichen <b>Nachteil</b> (ein Risiko) deines gewählten Beschaffungswegs für die ${F.firma}.`,
      text: `Ein möglicher Nachteil dieses Wegs ist, dass {*${A4.nachteilRichtig}|${A4.nachteilFalsch1}|${A4.nachteilFalsch2}}, weil {*${A4.nachteilGrundRichtig}|${A4.nachteilGrundFalsch1}|${A4.nachteilGrundFalsch2}}.`,
      explain: A4.explain
    }
  ];

  /* ── A5: Bausteine einer Stellenanzeige (5 P.) ───────────── */
  const a5Cards = mix(T2.a5Karten);
  const a5 = [
    {
      type: "sort",
      title: "A5 · Bausteine einer Stellenanzeige (5 P.)",
      points: 5,
      review: "training-a5",
      prompt: `Ordne jeden Abschnitt A–E der Stellenanzeige (${T2.firma}) dem passenden Baustein zu.`,
      categories: ["Unternehmensvorstellung", "Aufgabenbereich", "Leistungen/Angebote", "Anforderungsprofil", "Kontakt/Bewerbungshinweise"],
      items: a5Cards.map((c) => ({ text: c.text, cat: c.cat }))
    }
  ];

  /* ── A6: Muss- und Kann-Anforderungen (6 P.) ─────────────── */
  const a6Items = mix(T2.a6Items);
  const a6 = [
    {
      type: "sort",
      title: "A6 a) · Muss oder Kann? (4 P.)",
      points: 4,
      review: "training-a6",
      prompt: `Ordne alle 7 Anforderungen aus Abschnitt D (${T2.firma}) zu. Regel: Fehlt ein abschwächendes Signalwort („von Vorteil“, „idealerweise“), zählt die Anforderung als Muss.`,
      categories: ["Muss-Anforderung", "Kann-Anforderung"],
      items: a6Items.map((it) => ({ text: it.text, cat: it.cat }))
    },
    {
      type: "sentence",
      title: "A6 b) · Einordnung begründen (2 P.)",
      points: 2,
      review: "training-a6",
      case: `Abschnitt D lautet u. a.: „${T2.grenzfall.kontext}“<br><br>Begründe, warum <b>„${T2.grenzfall.wort}“</b> als Muss-Anforderung (Standardregel) eingeordnet wird.`,
      text: `„${T2.grenzfall.wort}“ ordne ich hier als {*Muss-Anforderung|Kann-Anforderung} ein, weil {*kein abschwächendes Signalwort wie „von Vorteil“ oder „idealerweise“ dabeisteht|das Signalwort „${T2.grenzfall.wrongSignal}“ dahintersteht|${T2.grenzfall.wrongGrund}}.`,
      explain: `Standardregel: Steht kein abschwächendes Signalwort („von Vorteil“, „idealerweise“) dabei, gilt die Anforderung als Muss. Hinweis für die Papier-Klausur: Auch „Kann-Anforderung / Grenzfall“ ist voll gültig, wenn es zu a) passt und schlüssig begründet wird (z. B. kein starkes Muss-Signalwort wie „erforderlich“, in der Ausbildung leicht erlernbar).`
    }
  ];

  /* ── A7: Zwischen den Zeilen lesen (4 P.) ────────────────── */
  const fPair = orig ? [T2.floskeln[0], T2.floskeln[1]] : take(T2.floskeln, 2);
  const f1pos = mix([fPair[0].pos, fPair[0].posWrong]);
  const f1neg = mix([fPair[0].neg, fPair[0].negWrong]);
  const f2pos = mix([fPair[1].pos, fPair[1].posWrong]);
  const f2neg = mix([fPair[1].neg, fPair[1].negWrong]);
  const boldListHTML = `<b>Auszug aus der Anzeige (${T2.firma}):</b><br>• Abschnitt A: ${T2.abschnitte.A}<br>• Abschnitt C: ${T2.abschnitte.C}<br>• Abschnitt D: ${T2.abschnitte.D}`;

  const a7 = [
    {
      type: "sentence",
      title: "A7 · Zwischen den Zeilen lesen (4 P.)",
      points: 4,
      review: "training-a7",
      case: `${boldListHTML}<br><br>Erläutere zwei fett gedruckte Formulierungen aus der Anzeige positiv und kritisch.`,
      text: `1. „${fPair[0].term}“: Das kann gut sein, weil {*${fPair[0].pos}|${f1pos.find((x) => x !== fPair[0].pos)}}. Aber eventuell steckt dahinter, dass {*${fPair[0].neg}|${f1neg.find((x) => x !== fPair[0].neg)}}. 2. „${fPair[1].term}“: Das kann gut sein, weil {*${fPair[1].pos}|${f2pos.find((x) => x !== fPair[1].pos)}}. Aber eventuell steckt dahinter, dass {*${fPair[1].neg}|${f2neg.find((x) => x !== fPair[1].neg)}}.`,
      explain: T2.a7ExplainAll
    }
  ];

  /* ── A8: Profilabgleich und Bewerbungsempfehlung (5 P.) ───── */
  const a8 = [
    {
      type: "sentence",
      title: "A8 a) · Profilabgleich (2 P.)",
      points: 2,
      review: "training-a8",
      case: `${T2.bewerber.anfordKurz}<br><br>${B.profilHTML}<br><br>Gleiche die Anforderungen der Anzeige mit dem Profil von ${B.vorname} ab.`,
      text: `${B.vorname} erfüllt die Muss-Anforderungen {*${B.mussErfuellt}|${B.mussFalsch}} sowie die Kann-Anforderungen {*${B.kannErfuellt}|${B.kannFalsch}}. Kritisch ist die Muss-Anforderung {*${B.kritisch}|${B.kritischFalsch}}. Die Angabe „${B.stoer}: nein“ ist eine Störinformation, weil ein {*${B.stoer}|${B.stoerFalsch}} gar nicht verlangt wird.`,
      explain: `Profilabgleich: Muss erfüllt (${B.mussErfuellt}), Kann erfüllt (${B.kannErfuellt}), Konflikt (${B.kritisch}). Störinformation: „${B.stoer}: nein“ spielt keine Rolle, weil dies in der Anzeige nicht gefordert ist.`
    },
    {
      type: "sentence",
      title: "A8 b) · Urteil & Rat (3 P.)",
      points: 3,
      review: "training-a8",
      case: `${B.profilHTML}<br><br><b>Aussage:</b> ${B.zitat}<br><br>Beurteile, ob ${B.vorname} sich bewerben sollte, und gib einen realistischen Rat zum Hauptproblem.`,
      text: `Für eine Bewerbung spricht, dass {*${B.pro}|${B.proFalsch}}. Kritisch ist {*${B.contra}|${B.contraFalsch}}. Ich würde ${B.vorname} raten, {*${B.rat}|${B.ratFalsch}}.`,
      explain: B.explainUrteil
    }
  ];

  return {
    situation,
    steps: [...a1, ...a2, ...a3, ...a4, ...a5, ...a6, ...a7, ...a8],
    params: { firma: F.firma, bewerber: B.name }
  };
}

/* Erklär-Folien für die geführte Probeklausur (vor der ersten Teilaufgabe jeder Aufgabe A1–A8).
   Eigene Beispiele, andere Namen/Betriebe als in der Klausur; verrät nie die Lösung der Aufgabe. */
const PBZ_GUIDE = {
  "A1 a)": [
    {
      style: "dark",
      kicker: "A1 · Intern und extern",
      title: "Woher kommt die neue Person?",
      body: `<p><strong>Intern</strong> heißt: Die Person ist schon im eigenen Betrieb (z. B. Aushang im Pausenraum, Intranet, Versetzung, Übernahme eines Azubis).</p>
             <p><strong>Extern</strong> heißt: Der Betrieb sucht außerhalb (z. B. Agentur für Arbeit, Jobportal, eigene Website, Zeitung).</p>
             <p><strong>Beispiel:</strong> Ein Café sucht per Aushang in der Personalküche → intern. Eine Anzeige auf dem Portal → extern.</p>`
    },
    {
      kicker: "A1 · So gehst du vor",
      title: "Vorteile, Nachteile & „Das Loch wandert“",
      body: `<ul><li><strong>Intern +:</strong> motiviert Mitarbeitende, kaum Einarbeitung, geringe Kosten.</li>
             <li><strong>Intern −:</strong> kleine Auswahl, mögliche Eifersucht, <strong>das Loch wandert</strong> (an der alten Stelle entsteht sofort eine neue Lücke).</li>
             <li><strong>Extern +:</strong> große Auswahl, frisches Wissen, keine neue Lücke im Betrieb.</li>
             <li><strong>Extern −:</strong> höhere Kosten, längere Einarbeitung, Person unbekannt.</li></ul>`
    }
  ],
  "A2 a)": [
    {
      style: "dark",
      kicker: "A2 · Anforderungsprofil",
      title: "Fachlich oder persönlich?",
      body: `<dl class="terms">
               <dt>fachlich</dt><dd>gelernt und nachweisbar: Schulabschluss, PC-Kenntnisse, Geräte sicher bedienen, Führerschein, Rechtschreibung.</dd>
               <dt>persönlich</dt><dd>Verhalten und Charakter: Freundlichkeit, Geduld, Teamfähigkeit, Hilfsbereitschaft, Zuverlässigkeit.</dd>
             </dl>
             <p><strong>Beispiel:</strong> „Kasse bedienen“ ist fachlich. „Geduldig bei Beschwerden bleiben“ ist persönlich.</p>`
    },
    {
      kicker: "A2 · Typische Falle",
      title: "Was ist ein K.-o.-Kriterium?",
      body: `<p>Steht bei einer Anforderung <strong>„zwingend erforderlich“</strong> oder <strong>„unbedingt nötig“</strong>, ist sie ein <strong>K.-o.-Kriterium</strong> (harte Muss-Anforderung).</p>
             <p class="note">Fehlt ein K.-o.-Kriterium, scheidet die Bewerbung aus – auch wenn die Person sonst sehr nett und zuverlässig wirkt.</p>`
    }
  ],
  "A3 a)": [
    {
      style: "dark",
      kicker: "A3 · Stellenanzeige prüfen",
      title: "AGG und das Kürzel (m/w/d)",
      body: `<p>Das <strong>Allgemeine Gleichbehandlungsgesetz (AGG)</strong> verbietet Benachteiligungen wegen Geschlecht, Alter oder Herkunft.</p>
             <p>In seriösen Anzeigen steht deshalb das geschlechtsneutrale Kürzel <strong>(m/w/d)</strong> für männlich, weiblich, divers – und <strong>keine Altersgrenze</strong>.</p>
             <p class="note">Abgrenzung: JArbSchG regelt Jugendarbeit, BUrlG den Urlaub, KSchG den Kündigungsschutz.</p>`
    },
    {
      kicker: "A3 · So gehst du vor",
      title: "Drei weitere Warnsignale erkennen",
      body: `<ul><li><strong>Unklare Aufgaben:</strong> Es steht nicht konkret drin, was man arbeitet („einfach mithelfen“).</li>
             <li><strong>Geld &amp; Probearbeit:</strong> Übertriebene Versprechen ohne Zahl oder langes unbezahltes Probearbeiten.</li>
             <li><strong>Anonymer Kontakt:</strong> Nur Handynummer/Chat ohne echten Firmennamen und ohne Adresse.</li></ul>`
    }
  ],
  "A4 a)": [
    {
      style: "dark",
      kicker: "A4 · Personalentscheidung",
      title: "Erst prüfen, dann begründen",
      body: `<p>Stell dir bei der Entscheidung die Frage: <strong>Hat schon jemand im Team dieses Wissen?</strong></p>
             <ul><li>Hat niemand das Spezialwissen im Betrieb → <strong>extern</strong> suchen.</li>
             <li>Kennt jemand im Haus alles und soll schnell übernehmen → <strong>intern</strong> besetzen.</li></ul>`
    },
    {
      kicker: "A4 · Für volle Punkte",
      title: "Fallbezug und Risiko nennen",
      body: `<ol><li>In <strong>a)</strong> klar entscheiden und mit einem konkreten Hinweis aus dem Fall begründen.</li>
             <li>In <strong>b)</strong> einen passenden <strong>Nachteil</strong> genau dieses Wegs nennen und für den Betrieb erklären (z. B. extern: Kosten/Einarbeitung/Fehlbesetzung; intern: neue Lücke wandert weiter).</li></ol>`
    }
  ],
  "A5": [
    {
      style: "dark",
      kicker: "A5 · Stellenanzeige",
      title: "Die fünf Bausteine A–E",
      body: `<dl class="terms">
               <dt>Unternehmensvorstellung</dt><dd>Wer sucht? Name, Branche, Ort, Teamgröße.</dd>
               <dt>Aufgabenbereich</dt><dd>Was tust du im Job? Tätigkeiten.</dd>
               <dt>Leistungen/Angebote</dt><dd>Was bekommst du? Geld, Rabatt, Übernahme.</dd>
               <dt>Anforderungsprofil</dt><dd>Was musst/kannst du mitbringen?</dd>
               <dt>Kontakt/Bewerbung</dt><dd>Wohin, bis wann, an wen bewerben?</dd>
             </dl>`
    },
    {
      kicker: "A5 · Tipp",
      title: "Leistungen vs. Anforderungen nicht verwechseln",
      body: `<p><strong>Leistungen</strong> = Was der Betrieb <em>dir gibt</em> (z. B. Vergütung, Rabatt).<br><strong>Anforderungen</strong> = Was der Betrieb <em>von dir erwartet</em> (z. B. Abschluss, Arbeitszeiten).</p>`
    }
  ],
  "A6 a)": [
    {
      style: "dark",
      kicker: "A6 · Muss oder Kann?",
      title: "Auf die Signalwörter achten",
      body: `<dl class="terms">
               <dt>Muss-Anforderung</dt><dd>Signalwörter wie „erforderlich“, „setzen wir voraus“ – oder <strong>kein</strong> abschwächendes Signalwort.</dd>
               <dt>Kann-Anforderung</dt><dd>Signalwörter wie <strong>„von Vorteil“</strong>, <strong>„idealerweise“</strong>, „wünschenswert“, „gern“.</dd>
             </dl>`
    },
    {
      kicker: "A6 · Grenzfall in b)",
      title: "Ohne Signalwort: Wie begründen?",
      body: `<p>Fehlt bei einem Punkt ein abschwächendes Signalwort („von Vorteil“, „idealerweise“), ordnet man ihn nach der <strong>Standardregel als Muss</strong> ein.</p>
             <p class="note">Auf dem Papier gilt auch „Kann“ als Grenzfall, solange du es konsistent mit a) begründest (kein starkes Wort wie „erforderlich“, leicht erlernbar).</p>`
    }
  ],
  "A7": [
    {
      style: "dark",
      kicker: "A7 · Zwischen den Zeilen",
      title: "Immer beide Seiten sehen",
      body: `<p>Viele Begriffe in Anzeigen klingen nett, haben aber eine <strong>positive</strong> und eine <strong>kritische</strong> Seite.</p>
             <p><strong>Beispiel „junges, dynamisches Team“:</strong><br>
             Positiv: lockerer Umgang auf Augenhöhe.<br>
             Kritisch: häufiger Personalwechsel oder Hektik.</p>`
    },
    {
      kicker: "A7 · So schreibst du es",
      title: "Zwei Satzmuster helfen",
      body: `<ul><li><strong>Positiv:</strong> „Das kann gut sein, weil …“</li>
             <li><strong>Kritisch:</strong> „Aber eventuell steckt dahinter, dass …“</li></ul>
             <p class="note">In der Klausur immer beide Deutungen zu jeder gewählten Formulierung nennen.</p>`
    }
  ],
  "A8 a)": [
    {
      style: "dark",
      kicker: "A8 · Profilabgleich & Rat",
      title: "Punkt für Punkt abgleichen",
      body: `<ol><li>Welche <strong>Muss</strong>-Punkte sind erfüllt (✓), welcher ist kritisch (✗)?</li>
             <li>Welche <strong>Kann</strong>-Punkte passen zusätzlich?</li>
             <li><strong>Achtung Störinfo!</strong> Manchmal steht im Profil etwas (z. B. „Mofa-Schein: nein“), wonach die Anzeige gar nicht fragt – das zählt nicht als Problem!</li></ol>`
    },
    {
      kicker: "A8 · Urteil & Rat in b)",
      title: "Abwägen und realistisch beraten",
      body: `<p>Nenne zuerst, was <strong>für</strong> eine Bewerbung spricht, dann was <strong>kritisch</strong> ist. Gib zum Schluss einen konkreten, machbaren Rat für das Hauptproblem (z. B. im Gespräch offen nach dem Dienstplan fragen oder Kompromiss im Verein suchen).</p>`
    }
  ]
};

const pbzMitGuide = (steps) => steps.map((s) => {
  const k = Object.keys(PBZ_GUIDE).find((x) => s.title.startsWith(x));
  return k ? { ...s, guide: PBZ_GUIDE[k] } : s;
});

/* Notenschlüssel HS: 1 ab 90 % (36–40) · 2 ab 76 % (31–35) · 3 ab 63 % (26–30) · 4 ab 50 % (20–25) · 5 ab 30 % (12–19) · 6 unter 30 % (0–11) */
const PBZ_GRADING = [[90, "1", "sehr gut"], [76, "2", "gut"], [63, "3", "befriedigend"], [50, "4", "ausreichend"], [30, "5", "mangelhaft"], [0, "6", "ungenügend"]];

/* ============================================================
   KURSDEFINITION
   ============================================================ */
LERNRAUM.subjects.push({
  id: "pbp-klausurtrainer-hs1z",
  fach: "PBP",
  added: "2026-12-09",
  name: "Klausur-Trainer",
  course: "PBP · HS1Z",
  glyph: "K",
  color: "#F386A1",
  company: "Technik-Markt Rhein-Ruhr GmbH",
  description: "Klausurtraining Personalbeschaffung, Stellenanzeigen und Bewerbungseignung für die HS1Z: Merkblatt, Training zu A1–A8, Lernkarten, geführte Probeklausur mit Erklärungen und Klausur-Simulation mit wechselnden Fällen (40 Punkte, 45 Minuten).",
  topics: [

    /* ---------------------------------------------------------- */
    /* 0 · MERKBLATT                                              */
    /* ---------------------------------------------------------- */
    {
      id: "merkblatt",
      group: "Start",
      title: "Merkblatt",
      kicker: "Merkblatt · alles für die HS1Z-Klausur",
      minutes: 14,
      help: `<h3>Das Wichtigste auf einen Blick</h3>
             <p><strong>Teil 1 (Betrieb, 20 P.):</strong> Intern/Extern, „Das Loch wandert“, fachlich/persönlich, K.-o.-Kriterium, AGG &amp; (m/w/d), Warnsignale, Personalentscheidung.</p>
             <p><strong>Teil 2 (Bewerbung, 20 P.):</strong> 5 Bausteine A–E, Muss/Kann (Signalwörter), Zwischen den Zeilen lesen, Profilabgleich &amp; Rat.</p>
             <p class="formula">40 Punkte · 45 Minuten · 1 ab 36 P. · 2 ab 31 P. · 3 ab 26 P. · 4 ab 20 P. · 5 ab 12 P.</p>`,
      steps: [
        {
          type: "slides",
          title: "Das Merkblatt in dreizehn Folien",
          slides: [
            {
              style: "dark",
              kicker: "Überblick · 40 Punkte",
              title: "Zwei Blickwinkel in der Klausur",
              body: `<div class="pair"><div><b>Teil 1 · Betrieb (20 P.)</b>A1 Intern/Extern · A2 Profil &amp; K.-o. · A3 AGG &amp; Warnsignale · A4 Entscheidung</div>
                     <div><b>Teil 2 · Bewerbung (20 P.)</b>A5 Bausteine A–E · A6 Muss/Kann · A7 Zwischen den Zeilen · A8 Profilabgleich &amp; Rat</div></div>`
            },
            {
              kicker: "A1 · Zwei Wege",
              title: "Interne und externe Beschaffung",
              body: `<div class="pair"><div><b>Intern</b>im eigenen Betrieb: Schwarzes Brett im Pausenraum, Intranet, Azubi übernehmen, Versetzung, Beförderung</div>
                     <div><b>Extern</b>von außerhalb: Agentur für Arbeit, eigene Website, Jobportal, Zeitung, Berufsmesse</div></div>`
            },
            {
              kicker: "A1 · Vor- und Nachteile",
              title: "Abwägen und „Das Loch wandert“",
              body: `<p><strong>Intern:</strong></p>
                     <ul class="pm"><li class="p">Motivation durch Aufstiegschancen, kurze Einarbeitung, geringe Kosten</li><li class="m">kleine Auswahl im Betrieb, Neid möglich, „Das Loch wandert“</li></ul>
                     <p><strong>Extern:</strong></p>
                     <ul class="pm"><li class="p">große Auswahl, neues Fachwissen, keine neue Lücke in einer anderen Abteilung</li><li class="m">höhere Kosten, längere Einarbeitung, Risiko einer Fehlbesetzung</li></ul>
                     <p class="note">„Das Loch wandert“: Wechselt jemand intern, wird die neue Stelle voll, aber an der alten Stelle entsteht sofort eine neue Lücke.</p>`
            },
            {
              kicker: "A2 · Anforderungsprofil",
              title: "Fachlich oder persönlich?",
              body: `<dl class="terms">
                       <dt>fachlich</dt><dd>gelernt und nachweisbar: Schulabschluss, Geräte/Warenscanner bedienen, Rechtschreibung, PC-Kenntnisse, Gabelstaplerschein</dd>
                       <dt>persönlich</dt><dd>Verhalten und Charakter: Höflichkeit, Geduld, Teamfähigkeit, Hilfsbereitschaft, Zuverlässigkeit</dd>
                     </dl>`
            },
            {
              style: "accent",
              kicker: "A2 · K.-o.-Kriterium",
              title: "„Zwingend erforderlich“ = K.-o.-Kriterium",
              body: `<p>Eine Anforderung mit <strong>„zwingend erforderlich“</strong> ist ein <strong>K.-o.-Kriterium</strong> (strenge Muss-Anforderung).</p>
                     <p>Fehlt sie, lautet die Entscheidung <strong>„Nein, absagen“</strong> – auch wenn die Person sehr zuverlässig und nett wirkt.</p>`
            },
            {
              kicker: "A3 · Recht & Kürzel",
              title: "AGG und das Kürzel (m/w/d)",
              body: `<p>Das <strong>Allgemeine Gleichbehandlungsgesetz (AGG)</strong> verbietet Benachteiligungen wegen Geschlecht, Alter, Herkunft oder Religion.</p>
                     <p>Deshalb ist eine Vorgabe wie „Verkäuferin (w), unter 25 Jahre“ rechtswidrig. In jede seriöse Anzeige gehört das neutrale Kürzel <strong>(m/w/d)</strong> (männlich, weiblich, divers).</p>
                     <p class="note">Andere Gesetze: JArbSchG = Jugendarbeitsschutz · BUrlG = Urlaub · KSchG = Kündigungsschutz.</p>`
            },
            {
              kicker: "A3 · Warnsignale",
              title: "Unseriöse Stellenanzeigen entlarven",
              body: `<ul><li><strong>Unklare Aufgaben:</strong> „Einfach alles machen, was der Chef sagt“ – keine klaren Tätigkeiten.</li>
                     <li><strong>Geld &amp; Probearbeit:</strong> „Super Geld“, keine konkrete Angabe, langes unbezahltes Probearbeiten → Ausnutzungsgefahr.</li>
                     <li><strong>Anonymer Kontakt:</strong> nur WhatsApp/Handynummer ohne Firmenname und ohne Adresse → nicht überprüfbar.</li></ul>`
            },
            {
              kicker: "A4 · Personalentscheidung",
              title: "Entscheidung und Nachteil am Fall",
              body: `<ol><li><strong>Entscheiden &amp; begründen:</strong> Fehlt dem gesamten Team das Spezialwissen → <strong>extern</strong> (mit Fallbezug!). Passt jemand aus dem Team und es soll schnell/günstig gehen → <strong>intern</strong>.</li>
                     <li><strong>Nachteil erklären:</strong> Extern = höhere Kosten, längere Einarbeitung oder Risiko einer Fehlbesetzung. Intern = „Das Loch wandert“ (neue Lücke an alter Stelle).</li></ol>`
            },
            {
              style: "dark",
              kicker: "A5 · Stellenanzeige lesen",
              title: "Die fünf Bausteine A–E",
              body: `<ol><li><strong>A · Unternehmensvorstellung:</strong> Wer sucht? Branche, Ort, Team.</li>
                     <li><strong>B · Aufgabenbereich:</strong> Was macht man im Beruf?</li>
                     <li><strong>C · Leistungen/Angebote:</strong> Was bietet der Betrieb?</li>
                     <li><strong>D · Anforderungsprofil:</strong> Was muss/kann man mitbringen?</li>
                     <li><strong>E · Kontakt/Bewerbungshinweise:</strong> An wen, wie und bis wann?</li></ol>`
            },
            {
              kicker: "A6 · Muss und Kann",
              title: "Signalwörter & der Grenzfall",
              body: `<dl class="terms">
                       <dt>Muss-Anforderung</dt><dd>„erforderlich“, „setzen wir voraus“ – oder <strong>kein</strong> abschwächendes Signalwort.</dd>
                       <dt>Kann-Anforderung</dt><dd>„<strong>von Vorteil</strong>“, „<strong>idealerweise</strong>“, „wünschenswert“.</dd>
                     </dl>
                     <p class="note">Fehlt bei einem Punkt ein Signalwort (z. B. „Grundkenntnisse am PC“), zählt er nach der Standardregel als Muss – auf Papier ist bei guter Begründung auch Kann/Grenzfall gültig.</p>`
            },
            {
              kicker: "A7 · Zwischen den Zeilen",
              title: "Positiv und kritisch deuten",
              body: `<p>Lies bei fett gedruckten Werbewörtern immer doppelt:</p>
                     <ul><li><strong>modernes:</strong> aktuelle Technik vs. häufige Umstellungen</li>
                     <li><strong>kleines Team:</strong> Zusammenhalt vs. schnelle Mehrarbeit bei Ausfall</li>
                     <li><strong>familiäre Atmosphäre:</strong> freundlich vs. Erwartung von Überstunden</li>
                     <li><strong>leistungsgerechte Vergütung:</strong> guter Lohn bei Leistung vs. keine feste Zahl</li>
                     <li><strong>Belastbarkeit &amp; Flexibilität:</strong> abwechslungsreich vs. Stress/Filialwechsel</li>
                     <li><strong>selbstständiges Arbeiten:</strong> frühes Vertrauen vs. wenig Einarbeitung</li></ul>`
            },
            {
              kicker: "A8 · Bewerbungseignung",
              title: "Profilabgleich, Störinfos & Rat",
              body: `<ol><li><strong>Abgleichen:</strong> Welche Muss- und Kann-Anforderungen sind erfüllt? Wo gibt es einen Konflikt?</li>
                     <li><strong>Störinfos rausfiltern:</strong> Fehlt etwas (z. B. ein Führerschein), das die Anzeige gar nicht verlangt? Das ist kein Problem!</li>
                     <li><strong>Urteil + Rat:</strong> Pro und Contra abwägen und konkret beraten (z. B. Konfliktthema im Gespräch offen klären).</li></ol>`
            },
            {
              style: "accent",
              kicker: "Zeitplan & Noten · 45 Min.",
              title: "40 Punkte in zwei Teilen",
              body: `<ul><li><strong>Teil 1 (20 P. · ca. 22 Min.):</strong> A1 (6 P.) · A2 (4 P.) · A3 (6 P.) · A4 (4 P.)</li>
                     <li><strong>Teil 2 (20 P. · ca. 23 Min.):</strong> A5 (5 P.) · A6 (6 P.) · A7 (4 P.) · A8 (5 P.)</li></ul>
                     <p><strong>Notenschlüssel (HS):</strong> 36–40 = 1 · 31–35 = 2 · 26–30 = 3 · 20–25 = 4 · 12–19 = 5 · 0–11 = 6.</p>`
            }
          ]
        }
      ]
    },

    /* ---------------------------------------------------------- */
    /* 1 · SO LÄUFT DIE KLAUSUR                                   */
    /* ---------------------------------------------------------- */
    {
      id: "klausur-start",
      group: "Start",
      title: "So läuft die Klausur",
      kicker: "Klausur · Format, Operatoren & Noten",
      minutes: 6,
      help: `<h3>Klausurformat HS1Z</h3>
             <p><strong>40 Punkte · 45 Minuten · keine Hilfsmittel.</strong> Teil 1 Betriebssicht (20 P.) + Teil 2 Bewerbungssicht (20 P.).</p>
             <h3>Notenschlüssel (HS)</h3>
             <p class="formula">36–40 = 1 · 31–35 = 2 · 26–30 = 3 · 20–25 = 4 · 12–19 = 5 · 0–11 = 6</p>`,
      steps: [
        {
          type: "slides",
          title: "Die Klausur in 45 Minuten",
          slides: [
            {
              style: "dark",
              kicker: "PBP · HS1Z",
              title: "40 Punkte. 45 Minuten. Acht Aufgaben.",
              body: `<p>Die Klausur prüft Personalbeschaffung aus zwei Perspektiven:</p>
                     <ul><li><strong>Teil 1 (A1–A4 · 20 P. · ca. 22 Min.):</strong> Du unterstützt einen Betrieb bei offenen Stellen.</li>
                     <li><strong>Teil 2 (A5–A8 · 20 P. · ca. 23 Min.):</strong> Du berätst eine Schülerin oder einen Schüler bei einer Stellenanzeige.</li></ul>
                     <p class="note">Hilfsmittel: keine. Achte auf ganze Sätze bei Begründungen.</p>`
            },
            {
              kicker: "Operatoren",
              title: "Was die Aufgabe verlangt",
              body: `<dl class="terms">
                       <dt>ordnen Sie zu</dt><dd>Jeden Punkt der passenden Kategorie zuweisen.</dd>
                       <dt>nennen</dt><dd>Kurz und präzise angeben (z. B. das Kürzel oder Muss/Kann).</dd>
                       <dt>erklären / erläutern</dt><dd>In 1–2 Sätzen verständlich machen (bei A7 positiv + kritisch!).</dd>
                       <dt>entscheiden &amp; begründen</dt><dd>Klares Urteil + Grund mit Fachbegriff und Fallbezug.</dd>
                       <dt>beurteilen &amp; raten</dt><dd>Pro/Contra abwägen und einen realistischen Rat geben.</dd>
                     </dl>`
            },
            {
              style: "accent",
              kicker: "Notenschlüssel Handelsschule",
              title: "Ab 20 Punkten bestanden, ab 36 Punkten eine 1.",
              body: `<ul><li><strong>Note 1:</strong> 36–40 Punkte (ab 90 %)</li>
                     <li><strong>Note 2:</strong> 31–35 Punkte (ab 76 %)</li>
                     <li><strong>Note 3:</strong> 26–30 Punkte (ab 63 %)</li>
                     <li><strong>Note 4:</strong> 20–25 Punkte (ab 50 %)</li>
                     <li><strong>Note 5:</strong> 12–19 Punkte (ab 30 %)</li>
                     <li><strong>Note 6:</strong> 0–11 Punkte</li></ul>
                     <p class="note">Keine Teilaufgabe leer lassen: Jeder Punkt zählt!</p>`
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
      group: "Training · Teil 1 (Betrieb)",
      title: "A1 · Intern und extern",
      kicker: "Training · 6 Punkte",
      minutes: 10,
      video: "pbp-intern-extern",
      videoTitle: "Intern oder extern?",
      help: `<h3>Intern oder extern?</h3>
             <ul><li><strong>Intern:</strong> Aushang im Pausenraum, Intranet, Azubi übernehmen, Versetzung, Beförderung</li>
             <li><strong>Extern:</strong> Agentur für Arbeit, eigene Website, Jobportal, Zeitung, Berufsmesse</li></ul>
             <h3>Merksatz</h3>
             <p>„Das Loch wandert“: Die neue Stelle wird besetzt, aber am alten Platz entsteht sofort eine neue Lücke.</p>`,
      steps: [
        {
          type: "slides",
          title: "Woher kommt das Personal?",
          slides: [
            {
              style: "dark",
              kicker: "Zwei Wege",
              title: "Intern oder extern",
              body: `<div class="pair"><div><b>Intern</b>aus dem eigenen Betrieb</div><div><b>Extern</b>von außerhalb</div></div>
                     <p><strong>Beispiel intern:</strong> Aushang am Schwarzen Brett oder Übernahme nach der Ausbildung.<br><strong>Beispiel extern:</strong> Ausschreibung auf der Website oder über die Agentur für Arbeit.</p>`
            },
            {
              kicker: "Abwägen",
              title: "Vorteile und Nachteile",
              body: `<p><strong>Intern:</strong> Aufstiegschancen motivieren, kurze Einarbeitung, geringe Kosten. Aber: kleine Auswahl im Betrieb, Eifersucht möglich, neue Lücke.</p>
                     <p><strong>Extern:</strong> große Auswahl, frisches Wissen, keine neue Lücke im Haus. Aber: höhere Kosten, längere Einarbeitung, Person unbekannt.</p>`
            },
            {
              style: "accent",
              kicker: "Merksatz",
              title: "„Das Loch wandert“",
              body: `<p>Ein Mitarbeiter aus der Kasse wechselt in das Büro. Die Bürostelle ist voll – aber sofort fehlt jemand an der Kasse. Das Loch ist nur weitergewandert.</p>`
            }
          ]
        },
        {
          type: "sort",
          title: "Intern oder extern?",
          prompt: "Ordne jede Maßnahme eines Betriebs zu.",
          categories: ["intern", "extern"],
          items: [
            { text: "Die freie Stelle im Intranet für alle Beschäftigten aushängen", cat: 0 },
            { text: "Einen Auszubildenden nach der Prüfung fest übernehmen", cat: 0 },
            { text: "Eine Teilzeitkraft auf eine Vollzeitstelle aufstocken", cat: 0 },
            { text: "Die Stelle auf der eigenen Website ausschreiben", cat: 1 },
            { text: "Die Agentur für Arbeit mit der Suche beauftragen", cat: 1 },
            { text: "Eine Stellenanzeige in einem Online-Jobportal schalten", cat: 1 }
          ],
          hints: ["Frag dich: Wer sieht die Ausschreibung? Nur Leute im Betrieb → intern."]
        },
        {
          type: "sort",
          title: "Vorteil oder Nachteil?",
          prompt: "Ordne jede Aussage dem passenden Feld zu.",
          categories: PBZ.katA1b,
          items: PBZ.aussagen.flatMap((g, k) => g.slice(0, 2).map((text) => ({ text, cat: k })))
        },
        {
          type: "sentence",
          title: "„Das Loch wandert“ erklären",
          case: "Eine Mitarbeiterin des Modehauses König wechselt intern von der Kasse ins Lager. Erkläre den Merksatz „Das Loch wandert“.",
          text: "Durch den internen Wechsel wird {*die freie Stelle im Lager besetzt|extern jemand Neues eingestellt|die Arbeit komplett abgeschafft}, aber {*an der Kasse entsteht sofort eine neue Lücke, die wieder besetzt werden muss|an der Kasse bleibt die Stelle doppelt besetzt|im Betrieb entsteht nirgendwo eine freie Stelle}.",
          explain: "Intern wechseln löst eine Lücke, reißt aber am bisherigen Arbeitsplatz sofort eine neue Lücke auf."
        }
      ]
    },

    /* ---------------------------------------------------------- */
    /* 3 · TRAINING A2                                            */
    /* ---------------------------------------------------------- */
    {
      id: "training-a2",
      group: "Training · Teil 1 (Betrieb)",
      title: "A2 · Anforderungsprofil & K.-o.",
      kicker: "Training · 4 Punkte",
      minutes: 10,
      video: "pbp-anforderungsprofil",
      videoTitle: "Muss erfüllen – mit Kann punkten",
      help: `<h3>Fachlich oder persönlich?</h3>
             <p><strong>Fachlich:</strong> gelernt/nachweisbar (Warenscanner bedienen, Rechtschreibung, Abschluss, Führerschein).<br><strong>Persönlich:</strong> Verhalten/Charakter (Höflichkeit, Geduld, Teamfähigkeit, Hilfsbereitschaft, Zuverlässigkeit).</p>
             <h3>K.-o.-Kriterium</h3>
             <p>„Zwingend erforderlich“ = K.-o.-Kriterium (Muss). Fehlt es → Nein, absagen.</p>`,
      steps: [
        {
          type: "slides",
          title: "Anforderungen richtig einordnen",
          slides: [
            {
              style: "dark",
              kicker: "Zwei Bereiche",
              title: "Fachlich oder persönlich?",
              body: `<dl class="terms">
                       <dt>fachlich</dt><dd>Was man gelernt hat oder nachweisen kann: Geräte bedienen, Rechtschreibung, Schulabschluss, Führerschein.</dd>
                       <dt>persönlich</dt><dd>Wie man sich verhält: höflich und geduldig bei Reklamationen, teamfähig, hilfsbereit, pünktlich.</dd>
                     </dl>`
            },
            {
              kicker: "Beispiel",
              title: "So unterscheidest du sicher",
              body: `<ul><li>„Kasse sicher bedienen“ → <strong>fachlich</strong> (erlernte Fertigkeit).</li>
                     <li>„Freundlich zu Kundinnen und Kunden“ → <strong>persönlich</strong> (Verhalten).</li></ul>`
            },
            {
              style: "accent",
              kicker: "K.-o.-Kriterium",
              title: "„Zwingend erforderlich“ duldet keine Ausnahme",
              body: `<p>Ein <strong>K.-o.-Kriterium</strong> ist eine harte Muss-Anforderung, ohne die man den Job nicht machen darf oder kann.</p>
                     <p><strong>Beispiel:</strong> Ein Auslieferungsfahrer ist sehr pünktlich, hat aber keinen Führerschein („zwingend erforderlich“) → <strong>Nein, absagen!</strong></p>`
            }
          ]
        },
        {
          type: "sort",
          title: "Fachlich oder persönlich?",
          prompt: "Ordne jede Anforderung zu.",
          categories: ["fachlich", "persönlich"],
          items: [
            { text: "Sichere Kenntnisse in Tabellenkalkulation", cat: 0 },
            { text: "Führerschein Klasse B", cat: 0 },
            { text: "Fehlerfreie Rechtschreibung in E-Mails", cat: 0 },
            { text: "Warenscanner sicher bedienen", cat: 0 },
            { text: "Geduld bei schwierigen Kundengesprächen", cat: 1 },
            { text: "Hilfsbereitschaft im Team", cat: 1 },
            { text: "Pünktlichkeit und Zuverlässigkeit", cat: 1 },
            { text: "Freundliches Auftreten", cat: 1 }
          ]
        },
        {
          type: "quiz",
          title: "K.-o.-Kriterium im Test",
          questions: [
            {
              q: "Im Profil steht: „Gesundheitszeugnis zwingend erforderlich“. Bewerberin Mira ist sehr freundlich, hat aber kein Gesundheitszeugnis. Wie entscheidest du?",
              options: ["Nein, absagen – das Gesundheitszeugnis ist ein K.-o.-Kriterium", "Ja, einladen – Freundlichkeit ist wichtiger", "Ja, einladen – zwingend bedeutet nur ein Wunsch"],
              answer: 0,
              explain: "Fehlt ein zwingendes K.-o.-Kriterium, scheidet die Bewerbung sofort aus."
            },
            {
              q: "Welche Anforderung ist ein typisches K.-o.-Kriterium für eine Kurierfahrt?",
              options: ["Sportlichkeit im Hobby", "Gültiger Führerschein zwingend erforderlich", "Freundliches Lächeln wünschenswert"],
              answer: 1,
              explain: "„Zwingend erforderlich“ kennzeichnet das K.-o.-Kriterium."
            }
          ]
        },
        {
          type: "sentence",
          title: "Fall mit K.-o.-Kriterium begründen",
          case: "Bewerber Paul ist äußerst pünktlich und packt kräftig mit an, erfüllt aber für die Arbeit in der Frischetheke die Anforderung „Hygieneschulung zwingend erforderlich“ nicht.",
          text: "Entscheidung: {*Nein, absagen|Ja, einladen}. Begründung: Die Hygieneschulung ist „zwingend erforderlich“ und damit ein {*K.-o.-Kriterium|Kann-Kriterium|Bonus}; fehlt sie, scheidet die Bewerbung trotz {*Pünktlichkeit|Fehlzeiten} aus.",
          explain: "Bei einem fehlenden K.-o.-Kriterium wird abgesagt – auch wenn persönliche Stärken vorliegen."
        }
      ]
    },

    /* ---------------------------------------------------------- */
    /* 4 · TRAINING A3                                            */
    /* ---------------------------------------------------------- */
    {
      id: "training-a3",
      group: "Training · Teil 1 (Betrieb)",
      title: "A3 · Stellenanzeige & AGG",
      kicker: "Training · 6 Punkte",
      minutes: 12,
      help: `<h3>AGG und (m/w/d)</h3>
             <p>Das <strong>Allgemeine Gleichbehandlungsgesetz (AGG)</strong> schützt vor Diskriminierung (Geschlecht, Alter, Herkunft). In der Überschrift muss <strong>(m/w/d)</strong> stehen.</p>
             <h3>Warnsignale</h3>
             <p>Unklare Aufgaben · fehlende Lohnangabe + unbezahltes Probearbeiten · anonymer Kontakt (nur Handy/Chat ohne Firmenname/Adresse).</p>`,
      steps: [
        {
          type: "slides",
          title: "Anzeigen rechtlich und kritisch prüfen",
          slides: [
            {
              style: "dark",
              kicker: "Recht in der Anzeige",
              title: "Das AGG schützt vor Diskriminierung",
              body: `<p>Nach dem <strong>Allgemeinen Gleichbehandlungsgesetz (AGG)</strong> darf niemand wegen Geschlecht, Alter, Herkunft oder Religion ausgeschlossen werden.</p>
                     <ul><li>Verboten: „nur Frauen“, „unter 25 Jahre“, „nur Muttersprachler“.</li>
                     <li>Pflicht: geschlechtsneutrales Kürzel <strong>(m/w/d)</strong> (männlich, weiblich, divers).</li></ul>`
            },
            {
              kicker: "Abgrenzung",
              title: "Verwechsle die vier Gesetze nicht",
              body: `<dl class="terms">
                       <dt>AGG</dt><dd>Gleichbehandlung (gegen Diskriminierung wegen Alter, Geschlecht usw.).</dd>
                       <dt>JArbSchG</dt><dd>Arbeitszeiten und Pausen für Jugendliche unter 18 Jahren.</dd>
                       <dt>BUrlG</dt><dd>Mindesturlaub für Beschäftigte.</dd>
                       <dt>KSchG</dt><dd>Schutz vor sozial ungerechtfertigter Kündigung.</dd>
                     </dl>`
            },
            {
              style: "accent",
              kicker: "Drei weitere Warnsignale",
              title: "Woran du unseriöse Entwürfe erkennst",
              body: `<ul><li><strong>Unklare Aufgaben:</strong> „Einfach alles machen, was anfällt.“</li>
                     <li><strong>Unbezahltes Probearbeiten &amp; kein Lohn:</strong> „Mega Geld – Höhe erst nach 2 Wochen gratis arbeiten.“</li>
                     <li><strong>Anonymer Kontakt:</strong> Nur WhatsApp oder Handynummer ohne Firmennamen und ohne Adresse.</li></ul>`
            }
          ]
        },
        {
          type: "quiz",
          title: "AGG und Kürzel erkennen",
          questions: [
            {
              q: "Eine Anzeige sucht „Aushilfe (m) – nicht älter als 22 Jahre“. Gegen welches Gesetz verstößt sie?",
              options: ["Jugendarbeitsschutzgesetz (JArbSchG)", "Allgemeines Gleichbehandlungsgesetz (AGG)", "Bundesurlaubsgesetz (BUrlG)", "Kündigungsschutzgesetz (KSchG)"],
              answer: 1,
              explain: "Geschlecht (m) und Altersgrenze (bis 22) verstoßen gegen das AGG."
            },
            {
              q: "Welches Kürzel macht den Berufstitel rechtlich sauber?",
              options: ["(m/w)", "(w)", "(m/w/d)", "(a/b/c)"],
              answer: 2,
              explain: "(m/w/d) steht für männlich, weiblich, divers."
            }
          ]
        },
        {
          type: "sort",
          title: "Seriös oder Warnsignal?",
          prompt: "Ordne jede Aussage aus einer Stellenanzeige zu.",
          categories: ["seriös", "Warnsignal (unseriös)"],
          items: [
            { text: "Kunden beraten, Regale pflegen und Kasse bedienen", cat: 0 },
            { text: "Ausbildungsvergütung nach Tarif im Einzelhandel", cat: 0 },
            { text: "Bewerbung per E-Mail an Frau Sander, Muster-GmbH, Markt 5", cat: 0 },
            { text: "Einfach alles machen, was der Chef gerade will", cat: 1 },
            { text: "Super Geld – genaue Höhe erst nach zwei Wochen Gratis-Arbeit", cat: 1 },
            { text: "Nur kurz per Chat schreiben – kein Firmenname nötig", cat: 1 }
          ]
        },
        {
          type: "quiz",
          title: "Warnsignale genau erklären",
          questions: [
            {
              q: "Warum ist „Super Geld – Betrag erst nach zwei Wochen unbezahltem Probearbeiten“ problematisch?",
              options: ["Keine konkrete Lohnangabe, übertriebenes Versprechen und Gefahr von Ausnutzung durch Gratis-Arbeit", "Weil man vor einer Zusage niemals Probe arbeiten darf", "Weil Tarifverträge verboten sind"],
              answer: 0,
              explain: "Unbezahltes mehrwöchiges Arbeiten ohne konkrete Lohnangabe ist ein klassisches Ausnutzungs-Warnsignal."
            },
            {
              q: "Warum ist „Nur WhatsApp an 0176-123456 (ohne Firma, ohne Adresse)“ ein Warnsignal?",
              options: ["Anonymer Kontakt: Man kann die Identität des Betriebs nicht überprüfen", "WhatsApp ist für Azubis verboten", "Telefonnummern dürfen nicht in Anzeigen stehen"],
              answer: 0,
              explain: "Seriöse Betriebe nennen immer Firmenname, Anschrift und eine echte Ansprechperson."
            }
          ]
        }
      ]
    },

    /* ---------------------------------------------------------- */
    /* 5 · TRAINING A4                                            */
    /* ---------------------------------------------------------- */
    {
      id: "training-a4",
      group: "Training · Teil 1 (Betrieb)",
      title: "A4 · Personalentscheidung",
      kicker: "Training · 4 Punkte",
      minutes: 10,
      help: `<h3>Entscheidung mit Fallbezug</h3>
             <ol><li>Entscheiden: intern oder extern?</li>
             <li>Fakten aus dem Fall mit „weil“ verbinden (z. B. „niemand hat IT-Erfahrung“).</li>
             <li>Passenden Nachteil genau dieses Wegs nennen und erklären.</li></ol>`,
      steps: [
        {
          type: "slides",
          title: "Entscheiden und Risiken abwägen",
          slides: [
            {
              style: "dark",
              kicker: "Teil a) Entscheiden",
              title: "Wann extern, wann intern?",
              body: `<ul><li><strong>Extern wählen:</strong> Eine neue Aufgabe entsteht und im bestehenden Team kennt sich niemand damit aus (Spezialwissen fehlt).</li>
                     <li><strong>Intern wählen:</strong> Jemand aus dem Team kennt die Abläufe schon gut und soll schnell und kostensparend übernehmen.</li></ul>`
            },
            {
              style: "accent",
              kicker: "Teil b) Nachteil erklären",
              title: "Kein Weg ist ohne Risiko",
              body: `<ul><li><strong>Nachteil extern:</strong> höhere Kosten für Anzeigen/Auswahl, längere Einarbeitung, Risiko einer Fehlbesetzung (Betrieb kennt die Person noch nicht).</li>
                     <li><strong>Nachteil intern:</strong> „Das Loch wandert“ (an der alten Stelle entsteht eine neue Lücke), Neid im Team möglich.</li></ul>`
            }
          ]
        },
        {
          type: "sentence",
          title: "Fall 1 · Entscheidung (extern)",
          case: "Die Buchhandlung Seite 1 (15 Beschäftigte) eröffnet eine Abteilung für Hörbuch-Produktion. Im aktuellen Team hat noch niemand Erfahrung mit Tonstudios oder Audio-Technik. Empfiehl einen Beschaffungsweg.",
          text: "Ich empfehle, die Stelle {*extern|intern} zu besetzen, weil {*im bisherigen Team niemand Erfahrung mit Audio-Technik hat und das Spezialwissen von außen kommt|alle Beschäftigten schon im Tonstudio gearbeitet haben|intern dafür keine neue Lücke entstehen würde}.",
          explain: "Fehlt das Spezialwissen im Team völlig, muss extern gesucht werden."
        },
        {
          type: "sentence",
          title: "Fall 1 · Nachteil erklären",
          case: "Nenne und erkläre einen Nachteil deiner externen Empfehlung für die Buchhandlung Seite 1.",
          text: "Ein möglicher Nachteil sind {*höhere Kosten für Stellenanzeigen oder eine längere Einarbeitung|sofortige Lücken an der Kasse}, weil {*die neue Person den Betrieb noch nicht kennt und das Risiko einer Fehlbesetzung besteht|die Buchhandlung alle Bewerbenden seit Jahren kennt}.",
          explain: "Bei externen Einstellungen steigen Kosten und Einarbeitungszeit, zudem kennt man die Person noch nicht."
        },
        {
          type: "sentence",
          title: "Fall 2 · Entscheidung & Nachteil (intern)",
          case: "In der Bäckerei Mühle geht der Filialleiter der Hauptfiliale in den Ruhestand. Eine Verkäuferin arbeitet dort seit 8 Jahren, kennt alle Abläufe und möchte aufrücken. Der Betrieb will Kosten sparen.",
          text: "Ich empfehle die {*interne|externe} Besetzung, weil {*die Verkäuferin den Betrieb schon kennt und kaum Einarbeitung braucht|im Team niemand den Betrieb kennt}. Ein Nachteil ist, dass {*an ihrer alten Verkaufsstelle sofort eine neue Lücke entsteht („Das Loch wandert“)|teure Jobportal-Anzeigen geschaltet werden müssen}.",
          explain: "Intern spart Kosten und Einarbeitung – aber das Loch wandert an die frühere Stelle."
        }
      ]
    },

    /* ---------------------------------------------------------- */
    /* 6 · TRAINING A5                                            */
    /* ---------------------------------------------------------- */
    {
      id: "training-a5",
      group: "Training · Teil 2 (Bewerbung)",
      title: "A5 · Bausteine A–E",
      kicker: "Training · 5 Punkte",
      minutes: 10,
      help: `<h3>Die 5 Bausteine einer Stellenanzeige</h3>
             <ol><li><strong>Unternehmensvorstellung:</strong> Wer sucht?</li>
             <li><strong>Aufgabenbereich:</strong> Was macht man dort?</li>
             <li><strong>Leistungen/Angebote:</strong> Was bietet der Betrieb?</li>
             <li><strong>Anforderungsprofil:</strong> Was muss/kann man mitbringen?</li>
             <li><strong>Kontakt/Bewerbungshinweise:</strong> Wohin und bis wann?</li></ol>`,
      steps: [
        {
          type: "slides",
          title: "Wie jede Stellenanzeige aufgebaut ist",
          slides: [
            {
              style: "dark",
              kicker: "Teil 2 · Baustein für Baustein",
              title: "Die fünf Bausteine A–E",
              body: `<ol><li><strong>Unternehmensvorstellung</strong> (Wer ist die Firma?)</li>
                     <li><strong>Aufgabenbereich</strong> (Was sind deine Aufgaben?)</li>
                     <li><strong>Leistungen/Angebote</strong> (Was bekommst du?)</li>
                     <li><strong>Anforderungsprofil</strong> (Was erwartet der Betrieb?)</li>
                     <li><strong>Kontakt/Bewerbungshinweise</strong> (Wie, wohin, Frist?)</li></ol>`
            },
            {
              kicker: "Genau unterscheiden",
              title: "Leistungen vs. Anforderungen",
              body: `<div class="pair"><div><b>Leistungen / Angebote</b>Was der Betrieb dir gibt: Vergütung, Personalrabatt, gute Übernahmechancen</div>
                     <div><b>Anforderungsprofil</b>Was du mitbringen musst/sollst: Schulabschluss, Arbeitszeiten, PC-Kenntnisse</div></div>`
            },
            {
              style: "accent",
              kicker: "Kurz-Check",
              title: "Signalwörter helfen beim Zuordnen",
              body: `<ul><li>„Wir sind ein …“ → <strong>Unternehmensvorstellung</strong></li>
                     <li>„Du berätst … / Du bedienst …“ → <strong>Aufgabenbereich</strong></li>
                     <li>„Wir bieten dir …“ → <strong>Leistungen/Angebote</strong></li>
                     <li>„… erforderlich / von Vorteil“ → <strong>Anforderungsprofil</strong></li>
                     <li>„Sende deine Unterlagen bis …“ → <strong>Kontakt/Bewerbungshinweise</strong></li></ul>`
            }
          ]
        },
        {
          type: "sort",
          title: "Übungsanzeige zuordnen (5 Bausteine)",
          prompt: "Ordne jeden Abschnitt der Übungsanzeige „Sportshop West“ dem passenden Baustein zu.",
          categories: ["Unternehmensvorstellung", "Aufgabenbereich", "Leistungen/Angebote", "Anforderungsprofil", "Kontakt/Bewerbungshinweise"],
          items: [
            { text: "A: Sportshop West ist ein modernes Sportgeschäft in Essen mit 14 Mitarbeitenden.", cat: 0 },
            { text: "B: Du berätst Kundschaft bei Laufschuhen, räumst Ware ein und bedienst die Kasse.", cat: 1 },
            { text: "C: Wir bieten dir eine faire Vergütung, 20 % Personalrabatt und ein Deutschlandticket.", cat: 2 },
            { text: "D: Hauptschulabschluss 10 erforderlich, Arbeit samstags, Freude am Sport von Vorteil.", cat: 3 },
            { text: "E: Bewirb dich bis zum 10.03.2027 per E-Mail an Frau Kurz.", cat: 4 }
          ]
        },
        {
          type: "quiz",
          title: "Typische Verwechslungen prüfen",
          questions: [
            {
              q: "Zu welchem Baustein gehört der Satz: „Wir bieten dir 30 Tage Urlaub und Personalrabatt“?",
              options: ["Unternehmensvorstellung", "Aufgabenbereich", "Leistungen/Angebote", "Anforderungsprofil"],
              answer: 2,
              explain: "Urlaub und Rabatt sind Leistungen, die der Betrieb der Person anbietet."
            },
            {
              q: "Zu welchem Baustein gehört: „Du gestaltest die Ausstellungsfläche und berätst Kundinnen“?",
              options: ["Aufgabenbereich", "Leistungen/Angebote", "Anforderungsprofil", "Kontakt/Bewerbungshinweise"],
              answer: 0,
              explain: "Hier wird beschrieben, welche Tätigkeiten im Arbeitsalltag anfallen."
            }
          ]
        }
      ]
    },

    /* ---------------------------------------------------------- */
    /* 7 · TRAINING A6                                            */
    /* ---------------------------------------------------------- */
    {
      id: "training-a6",
      group: "Training · Teil 2 (Bewerbung)",
      title: "A6 · Muss und Kann",
      kicker: "Training · 6 Punkte",
      minutes: 10,
      help: `<h3>Signalwörter</h3>
             <p><strong>Muss:</strong> „erforderlich“, „setzen wir voraus“, „zwingend“ – oder kein abschwächendes Signalwort.</p>
             <p><strong>Kann:</strong> „von Vorteil“, „idealerweise“, „wünschenswert“.</p>
             <h3>Grenzfall begründen</h3>
             <p>Kein abschwächendes Signalwort → Standardregel: Muss. (In Papierklausur ist auch „Kann“ bei schlüssiger Begründung möglich.)</p>`,
      steps: [
        {
          type: "slides",
          title: "Muss und Kann an Signalwörtern erkennen",
          slides: [
            {
              style: "dark",
              kicker: "Signalwörter",
              title: "Muss oder Kann?",
              body: `<dl class="terms">
                       <dt>Muss</dt><dd>Signalwörter wie <strong>„erforderlich“</strong>, <strong>„setzen wir voraus“</strong> – oder es fehlt ein abschwächendes Signalwort.</dd>
                       <dt>Kann</dt><dd>Abschwächende Signalwörter wie <strong>„von Vorteil“</strong>, <strong>„idealerweise“</strong>, „wünschenswert“, „gern gesehen“.</dd>
                     </dl>`
            },
            {
              kicker: "Der Grenzfall",
              title: "Was gilt ohne Signalwort?",
              body: `<p>Manche Punkte stehen ohne Signalwort in der Anzeige, z. B. <strong>„Grundkenntnisse in Englisch“</strong>.</p>
                     <ul><li><strong>Standardregel (Muss):</strong> Es steht kein abschwächendes Wort („von Vorteil“, „idealerweise“) dabei → deshalb als Muss einordnen.</li>
                     <li><strong>Auf Papier auch möglich:</strong> Als Kann/Grenzfall, wenn man begründet, dass kein starkes Muss-Wort dabei steht und es leicht erlernbar ist.</li></ul>`
            },
            {
              style: "accent",
              kicker: "Wichtig für die Klausur",
              title: "Immer einheitlich bleiben!",
              body: `<p>Deine Einordnung in <strong>a)</strong> und deine Begründung in <strong>b)</strong> müssen zusammenpassen. In der App zählt die Standardregel (ohne Signalwort = Muss).</p>`
            }
          ]
        },
        {
          type: "sort",
          title: "Muss oder Kann zuordnen",
          prompt: "Ordne zu (ohne abschwächendes Signalwort = Muss).",
          categories: ["Muss-Anforderung", "Kann-Anforderung"],
          items: [
            { text: "Mittlerer Schulabschluss erforderlich", cat: 0 },
            { text: "Bereitschaft zur Samstagsarbeit setzen wir voraus", cat: 0 },
            { text: "Sorgfältiges Arbeiten", cat: 0 },
            { text: "Sichere Deutschkenntnisse", cat: 0 },
            { text: "Erste Kassenpraxis von Vorteil", cat: 1 },
            { text: "Idealerweise Interesse an Mode", cat: 1 },
            { text: "Führerschein Klasse B wünschenswert", cat: 1 }
          ]
        },
        {
          type: "quiz",
          title: "Signalwörter erkennen",
          questions: [
            {
              q: "Welche Formulierung macht aus einer Anforderung eindeutig eine Kann-Anforderung?",
              options: ["„setzen wir voraus“", "„erforderlich“", "„idealerweise“", "„zwingend nötig“"],
              answer: 2,
              explain: "„idealerweise“ und „von Vorteil“ schwächen die Anforderung zum Bonus (Kann) ab."
            },
            {
              q: "In Abschnitt D steht: „… Belastbarkeit · Grundkenntnisse in Word · Erfahrung im Verkauf von Vorteil“. Was ist ein Kann?",
              options: ["Belastbarkeit", "Grundkenntnisse in Word", "Erfahrung im Verkauf von Vorteil"],
              answer: 2,
              explain: "Nur bei der Verkaufserfahrung steht das abschwächende Signalwort „von Vorteil“."
            }
          ]
        },
        {
          type: "sentence",
          title: "Grenzfall ohne Signalwort begründen",
          case: "In der Anzeige steht ohne weiteres Signalwort: „Sichere Grundkenntnisse in Englisch“.",
          text: "Ich ordne diesen Punkt nach der Standardregel als {*Muss-Anforderung|Kann-Anforderung} ein, weil {*kein abschwächendes Signalwort wie „von Vorteil“ oder „idealerweise“ dabeisteht|ausdrücklich „wünschenswert“ dahintersteht|Sprachen im Einzelhandel nie vorkommen}.",
          explain: "Kein abschwächendes Signalwort → Standardregel: Muss. (In Papierklausuren gilt auch Kann, wenn man es dort konsequent so markiert und mit der Erlernbarkeit begründet.)"
        }
      ]
    },

    /* ---------------------------------------------------------- */
    /* 8 · TRAINING A7                                            */
    /* ---------------------------------------------------------- */
    {
      id: "training-a7",
      group: "Training · Teil 2 (Bewerbung)",
      title: "A7 · Zwischen den Zeilen",
      kicker: "Training · 4 Punkte",
      minutes: 10,
      help: `<h3>Doppelblick auf Werbefloskeln</h3>
             <p>Jede Formulierung hat zwei Seiten:</p>
             <ul><li><strong>Positiv:</strong> „Das kann gut sein, weil …“</li>
             <li><strong>Kritisch:</strong> „Aber eventuell steckt dahinter, dass …“</li></ul>`,
      steps: [
        {
          type: "slides",
          title: "Was hinter netten Worten stecken kann",
          slides: [
            {
              style: "dark",
              kicker: "Doppelte Deutung",
              title: "Nicht alles blind glauben",
              body: `<p>Stellenanzeigen werben um Bewerbende. Darum lohnt sich der Doppelblick:</p>
                     <ul><li><strong>Positiv:</strong> „Das kann gut sein …“</li>
                     <li><strong>Kritisch:</strong> „Aber eventuell steckt dahinter …“</li></ul>`
            },
            {
              kicker: "Beispiele 1–3",
              title: "Unternehmen, Team und Klima",
              body: `<dl class="terms">
                       <dt>modernes Geschäft</dt><dd>+ aktuelle Technik · − ständige Umstellungen/Druck</dd>
                       <dt>kleines Team</dt><dd>+ persönlicher Zusammenhalt · − Mehrarbeit bei Krankheit</dd>
                       <dt>familiäre Atmosphäre</dt><dd>+ freundlicher Umgang · − unklare Grenzen/Überstunden</dd>
                     </dl>`
            },
            {
              style: "accent",
              kicker: "Beispiele 4–6",
              title: "Geld, Belastbarkeit & Selbstständigkeit",
              body: `<dl class="terms">
                       <dt>leistungsgerechte Vergütung</dt><dd>+ mehr Lohn bei Einsatz · − keine feste Zahl/niedriges Grundgehalt</dd>
                       <dt>Belastbarkeit &amp; Flexibilität</dt><dd>+ abwechslungsreich · − Stress &amp; kurzfristige Schichtwechsel</dd>
                       <dt>selbstständiges Arbeiten</dt><dd>+ frühes Vertrauen · − wenig Einarbeitung</dd>
                     </dl>`
            }
          ]
        },
        {
          type: "sort",
          title: "Positiv oder kritisch gedeutet?",
          prompt: "Ordne jede Deutung zur passenden Perspektive zu.",
          categories: ["positive Deutung", "kritische Deutung"],
          items: [
            { text: "Persönlicher Kontakt und guter Zusammenhalt im kleinen Team", cat: 0 },
            { text: "Bei Krankheit oder Urlaub droht schnell Mehrarbeit", cat: 1 },
            { text: "Abwechslungsreiche Aufgaben durch Flexibilität", cat: 0 },
            { text: "Stress und kurzfristige Filial- oder Schichtwechsel", cat: 1 },
            { text: "Frühes Vertrauen durch selbstständige Aufgaben", cat: 0 },
            { text: "Wenig Einarbeitung und kaum Unterstützung am Start", cat: 1 }
          ]
        },
        {
          type: "quiz",
          title: "Floskeln sicher entschlüsseln",
          questions: [
            {
              q: "Was kann kritisch hinter „leistungsgerechte Vergütung“ stecken?",
              options: ["Es wird keine konkrete Summe genannt und das Grundgehalt könnte niedrig sein", "Alle verdienen automatisch den Höchstsatz", "Es gibt überhaupt keinen Lohn"],
              answer: 0,
              explain: "Ohne konkrete Zahl ist schwer prüfbar, wie hoch das sichere Grundgehalt wirklich ist."
            },
            {
              q: "Was ist die positive Seite von „familiäre Atmosphäre“?",
              options: ["Ein freundlicher, persönlicher Umgang im Team", "Dass man samstags unbezahlt länger bleiben muss", "Dass nur Familienmitglieder arbeiten dürfen"],
              answer: 0,
              explain: "Positiv bedeutet es einen herzlichen, unkomplizierten Umgang."
            }
          ]
        },
        {
          type: "sentence",
          title: "Beide Seiten selbst formulieren",
          case: "Erläutere die Formulierung „selbstständiges Arbeiten“ positiv und kritisch.",
          text: "Das kann gut sein, weil {*man früh Vertrauen und eigene Aufgaben bekommt|man überhaupt keine Aufgaben erledigen muss}. Aber eventuell steckt dahinter, dass {*man wenig Einarbeitung und kaum Unterstützung erhält|der Betrieb immer zu zweit an einer Aufgabe arbeitet}.",
          explain: "Immer positiv und kritisch zusammen denken!"
        }
      ]
    },

    /* ---------------------------------------------------------- */
    /* 9 · TRAINING A8                                            */
    /* ---------------------------------------------------------- */
    {
      id: "training-a8",
      group: "Training · Teil 2 (Bewerbung)",
      title: "A8 · Profilabgleich & Rat",
      kicker: "Training · 5 Punkte",
      minutes: 10,
      help: `<h3>Profilabgleich in 3 Schritten</h3>
             <ol><li><strong>Muss &amp; Kann prüfen:</strong> Was ist erfüllt (✓), was hakt (✗)?</li>
             <li><strong>Störinfos ignorieren:</strong> Was im Profil fehlt, aber gar nicht gefordert wird (z. B. Führerschein), zählt nicht!</li>
             <li><strong>Urteil &amp; Rat:</strong> Pro/Contra abwägen + konkreten Lösungsvorschlag geben.</li></ol>`,
      steps: [
        {
          type: "slides",
          title: "Passt die Stelle zur Person?",
          slides: [
            {
              style: "dark",
              kicker: "Schritt 1 · Abgleich",
              title: "Haken und Konflikte sammeln",
              body: `<p>Vergleiche jede Anforderung der Anzeige mit dem Profil des Bewerbers:</p>
                     <ul><li>✓ <strong>Erfüllte Muss-Punkte</strong> (z. B. Schulabschluss)</li>
                     <li>✓ <strong>Erfüllte Kann-Punkte</strong> (z. B. passendes Praktikum, Hobby)</li>
                     <li>✗ <strong>Kritischer Punkt</strong> (z. B. Schichtzeit kollidiert mit festem Termin)</li></ul>`
            },
            {
              kicker: "Schritt 2 · Störinformationen",
              title: "Falle: Was gar nicht gefragt ist!",
              body: `<p>Im Profil stehen oft Angaben wie <strong>„Mofa-Führerschein: nein“</strong> oder <strong>„Spanisch: nein“</strong>.</p>
                     <p class="note">Prüfe zuerst: Verlangt die Stellenanzeige das überhaupt? Wenn nein, ist es eine reine Störinformation und <strong>kein Nachteil</strong>!</p>`
            },
            {
              style: "accent",
              kicker: "Schritt 3 · Urteil & Rat",
              title: "Sprachhilfen nutzen",
              body: `<ul><li>„Für eine Bewerbung spricht, dass …“</li>
                     <li>„Kritisch ist …, weil …“</li>
                     <li>„Ich würde raten, …, weil …“</li></ul>
                     <p><strong>Guter Rat:</strong> Konflikt offen im Vorstellungsgespräch ansprechen (Dienstplan klären) oder Kompromiss im Verein suchen.</p>`
            }
          ]
        },
        {
          type: "quiz",
          title: "Störinformationen und Abgleich prüfen",
          questions: [
            {
              q: "Eine Anzeige für eine Buchhandlung verlangt HS10 und Freude am Lesen. Im Profil steht: „Führerschein: nein“. Wie bewertest du das?",
              options: ["Kein Problem (Störinformation), da die Anzeige keinen Führerschein verlangt", "Sofortiges Aus, weil kein Führerschein vorhanden ist", "Ein Verstoß gegen das AGG"],
              answer: 0,
              explain: "Nur Anforderungen aus der Anzeige zählen beim Profilabgleich."
            },
            {
              q: "Bewerberin Sara erfüllt alle Muss- und Kann-Punkte, hat aber samstags oft ein Fußballspiel und die Anzeige verlangt Samstagsarbeit. Welcher Rat ist realistisch?",
              options: ["Im Vorstellungsgespräch offen wechselnde freie Samstage im Dienstplan klären oder Kompromiss im Verein suchen", "Einfach ohne Bescheid zu sagen samstags fehlen", "Auf keinen Fall über Arbeitszeiten sprechen"],
              answer: 0,
              explain: "Offenheit im Gespräch und ein realistischer Kompromiss helfen weiter."
            }
          ]
        },
        {
          type: "sentence",
          title: "Abgleich und Rat formulieren",
          case: "Übungsfall: Timo (17) hat den HS10, machte ein Praktikum in einer Bäckerei und liebt Backen. Die Bäckerei verlangt HS10 und Arbeitsbeginn um 6:00 Uhr. Timo hat kein eigenes Auto (Bus fährt aber um 5:20 Uhr) und fragt, ob 6:00 Uhr früh klappt.",
          text: "Dass Timo kein eigenes Auto hat, ist eine {*Störinformation, weil kein Pkw verlangt wird|Muss-Anforderung, die zur Absage führt}. Für eine Bewerbung spricht, dass {*er Abschluss, Praktikum und Back-Interesse mitbringt|er bereits Bäckermeister ist}. Ich rate Timo, {*sich zu bewerben und die frühe Busverbindung zu testen oder im Gespräch zu klären|das Gespräch ohne Begründung abzusagen}.",
          explain: "Kein Auto ist bei guter Busverbindung und fehlender Führerschein-Pflicht eine reine Störinfo."
        }
      ]
    },

    /* ---------------------------------------------------------- */
    /* 10 · LERNKARTEN                                            */
    /* ---------------------------------------------------------- */
    {
      id: "lernkarten",
      group: "Wiederholen",
      title: "Lernkarten",
      kicker: "Wiederholen · 24 Karteikarten",
      minutes: 10,
      steps: [
        {
          type: "cards",
          title: "Lernkarten (A1–A8)",
          cards: [
            { front: "Interne Personalbeschaffung", back: "Die Stelle wird im eigenen Betrieb besetzt: Schwarzes Brett, Intranet, Azubi-Übernahme, Versetzung, Beförderung." },
            { front: "Externe Personalbeschaffung", back: "Die Stelle wird außerhalb besetzt: Agentur für Arbeit, eigene Website, Online-Jobportal, Zeitung, Berufsmesse." },
            { front: "Vorteile intern", back: "Aufstiegschancen motivieren das Team, kurze Einarbeitung, geringe Kosten, Person ist bekannt." },
            { front: "Nachteile intern", back: "Kleine Auswahl im Betrieb, „Das Loch wandert“ (neue Lücke an alter Stelle), möglicher Neid im Team." },
            { front: "Vorteile extern", back: "Große Auswahl, neues Fachwissen und frische Ideen, keine neue Lücke in einer anderen Abteilung." },
            { front: "Nachteile extern", back: "Höhere Kosten für Anzeigen und Auswahl, längere Einarbeitung, Risiko einer Fehlbesetzung." },
            { front: "Merksatz „Das Loch wandert“", back: "Wechselt jemand intern, wird die eine Stelle voll, aber an der alten Stelle entsteht sofort eine neue freie Lücke." },
            { front: "Fachliche Anforderungen", back: "Gelernt und nachweisbar: Schulabschluss, Warenscanner bedienen, sichere Rechtschreibung, PC-Kenntnisse, Gabelstaplerschein." },
            { front: "Persönliche Anforderungen", back: "Verhalten und Charakter: Höflichkeit und Geduld bei Reklamationen, Teamfähigkeit, Hilfsbereitschaft, Zuverlässigkeit." },
            { front: "K.-o.-Kriterium", back: "Zwingend erforderliche Muss-Anforderung (z. B. Gabelstaplerschein). Fehlt sie, scheidet die Bewerbung sofort aus." },
            { front: "AGG (Allgemeines Gleichbehandlungsgesetz)", back: "Verbietet Diskriminierung wegen Geschlecht, Alter, Herkunft oder Religion in Stellenanzeigen." },
            { front: "Geschlechtsneutrales Kürzel", back: "(m/w/d) = männlich, weiblich, divers. Pflicht statt „(w)“ oder „(m)“." },
            { front: "Warnsignal: Unklare Aufgaben", back: "z. B. „Alles machen, was der Chef sagt“ – Bewerbende wissen nicht, was wirklich verlangt wird." },
            { front: "Warnsignal: Lohn & Probearbeiten", back: "Keine konkrete Lohnangabe, übertriebenes Versprechen („Super Geld“) und langes unbezahltes Probearbeiten = Ausnutzungsgefahr." },
            { front: "Warnsignal: Anonymer Kontakt", back: "Nur WhatsApp/Handynummer ohne Firmennamen und ohne Adresse → keine überprüfbare Identität." },
            { front: "Fünf Bausteine einer Stellenanzeige", back: "A Unternehmensvorstellung · B Aufgabenbereich · C Leistungen/Angebote · D Anforderungsprofil · E Kontakt/Bewerbungshinweise." },
            { front: "Muss-Anforderung (Signalwörter)", back: "„erforderlich“, „setzen wir voraus“, „zwingend“ – oder kein abschwächendes Signalwort vorhanden." },
            { front: "Kann-Anforderung (Signalwörter)", back: "„von Vorteil“, „idealerweise“, „wünschenswert“, „gern gesehen“." },
            { front: "Grenzfall ohne Signalwort", back: "Standardregel: Steht kein abschwächendes Wort dabei, gilt es als Muss. (Auf Papier auch als Kann/Grenzfall gültig bei guter Begründung.)" },
            { front: "Zwischen den Zeilen: „modernes“", back: "Positiv: aktuelle Technik / Entwicklung · Kritisch: häufige Umstellungen / Anpassungsdruck." },
            { front: "Zwischen den Zeilen: „kleines Team“", back: "Positiv: persönlicher Kontakt, Zusammenhalt · Kritisch: schnelle Mehrarbeit bei Krankheit oder Urlaub." },
            { front: "Zwischen den Zeilen: „leistungsgerechte Vergütung“", back: "Positiv: gute Bezahlung bei guter Leistung · Kritisch: keine konkrete Zahl, evtl. niedriges Grundgehalt." },
            { front: "Störinformation im Profilabgleich", back: "Eine fehlende Eigenschaft im Profil (z. B. kein Führerschein), die in der Stellenanzeige gar nicht gefordert wird – kein Problem!" },
            { front: "Notenschlüssel HS1Z (40 Punkte)", back: "1: 36–40 P. · 2: 31–35 P. · 3: 26–30 P. · 4: 20–25 P. · 5: 12–19 P. · 6: 0–11 P." }
          ]
        }
      ]
    },

    /* ---------------------------------------------------------- */
    /* 11 · PROBEKLAUSUR (geführt, mit Erklärungen)               */
    /* ---------------------------------------------------------- */
    {
      id: "probeklausur",
      group: "Probeklausur (geführt)",
      title: "Probeklausur · mit Erklärungen",
      kicker: "Geführt · 40 P. · mit Erklärungen",
      minutes: 45,
      exam: {
        guided: true,
        minutes: 45,
        tools: "keine",
        situation: pbzKlausur(0).situation,
        grading: PBZ_GRADING
      },
      help: `<h3>Notenschlüssel HS1Z (40 Punkte)</h3>
             <p class="formula">36–40 = 1 · 31–35 = 2 · 26–30 = 3 · 20–25 = 4 · 12–19 = 5 · 0–11 = 6</p>
             <h3>Wichtige Merksätze</h3>
             <p>Intern: „Das Loch wandert“. Zwingend erforderlich = K.-o.-Kriterium. AGG = (m/w/d), kein Alter/Geschlecht. Kann = „von Vorteil“ / „idealerweise“. A7 = positiv UND kritisch deuten. A8 = Störinfos erkennen.</p>`,
      steps: pbzMitGuide(pbzKlausur(0).steps)
    },

    /* ---------------------------------------------------------- */
    /* 12 · KLAUSUR-SIMULATION · wechselnde Fälle                 */
    /* ---------------------------------------------------------- */
    {
      id: "klausur-simulation",
      group: "Klausur-Simulation",
      title: "Klausur-Simulation",
      kicker: "Wie die echte Klausur · neuer Fall",
      minutes: 45,
      gen: pbzKlausur,
      exam: {
        minutes: 45,
        tools: "keine",
        situation: pbzKlausur(0).situation,
        grading: PBZ_GRADING
      },
      steps: pbzKlausur(0).steps
    }

  ]
});
