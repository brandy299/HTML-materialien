/* ============================================================
   KURS: PBP · HS1X/HS1Y – Personaleinsatz
   Fach PBP · Lernfeld 8 · LS 3.1 · Modellunternehmen Mediaworld e. K.
   Grundlage: Einsatzplan (AB 1), Personaleinsatz üben (AB 2), Personaleinsatz vertiefen (AB 3)
   Aufbau und alle Aufgabentypen: app/README.md
   ============================================================ */

LERNRAUM.subjects.push({
  id: "pbp-personaleinsatz",
  fach: "PBP",
  added: "2026-12-17",
  name: "Personaleinsatz",
  course: "PBP · HS1X/HS1Y",
  glyph: "P",
  color: "#F386A1",
  company: "Mediaworld e. K.",
  description: "Lernfeld 8 · LS 3.1 · Arbeitszeitgesetz, Einsatzplan, Fehlersuche, Arbeitszeitmodelle und Störfälle im Verkauf der Mediaworld e. K. Mit Erklärvideo zu jedem Thema.",
  topics: [

    /* ══════════════ TEIL 1 · ARBEITSZEITGESETZ ══════════════ */
    {
      id: "arbeitszeitgesetz",
      group: "Grundlagen · Arbeitszeitgesetz",
      title: "Arbeitszeit, Pause und Ruhezeit",
      kicker: "LS 3.1 · Teil 1",
      minutes: 20,
      video: "pbp-einsatz-arbzg",
      videoTitle: "Arbeitszeit, Pause, Ruhezeit",
      videoMinutes: 1,
      help: `<h3>Arbeitszeitgesetz (ArbZG)</h3>
             <ul>
               <li><strong>§ 3 Arbeitszeit:</strong> Werktäglich höchstens <strong>8 Stunden</strong> ohne Pausen. Bis <strong>10 Stunden</strong> nur mit Ausgleich (im Schnitt 8 h in 6 Monaten).</li>
               <li><strong>§ 4 Ruhepausen:</strong> Bei <strong>mehr als 6 h</strong> mindestens <strong>30 Min.</strong> Pause. Bei <strong>mehr als 9 h</strong> mindestens <strong>45 Min.</strong> Pause.</li>
               <li><strong>§ 5 Ruhezeit:</strong> Zwischen Arbeitsende und nächstem Beginn mindestens <strong>11 Stunden</strong> ohne Unterbrechung.</li>
               <li><strong>§§ 9–10 Sonntag:</strong> Sonntagsarbeit ist grundsätzlich <strong>verboten</strong> (Ausnahmen in § 10 ArbZG).</li>
             </ul>
             <h3>Rechenformel im Betrieb</h3>
             <p class="formula">Arbeitszeit = Zeit im Laden − Pause</p>
             <p class="note"><strong>Falle:</strong> Bei genau 6,0 Stunden ist noch keine gesetzliche Pause Pflicht. Erst bei <strong>mehr als</strong> 6 Stunden.</p>`,
      steps: [
        {
          type: "slides",
          title: "Regeln zur Arbeitszeit",
          slides: [
            {
              style: "dark",
              kicker: "Mediaworld e. K. · Mail an Karl Herwig",
              title: "Nächste Woche wird es eng.",
              body: `<p>Monika Schmitz ist krank. Marco hat Urlaub. Am Samstag ist verkaufsoffen.</p>
                     <p>Moritz Wagner schreibt: Achten Sie auf die <strong>Pausen</strong>. Niemand darf zu lange arbeiten.</p>
                     <p>Du übernimmst die Aufgabe von Karl Herwig.</p>`
            },
            {
              kicker: "Grundwissen · 1 von 2",
              title: "Arbeitszeit und Sonntag (§§ 3, 9–10 ArbZG).",
              body: `<dl class="terms">
                       <dt>§ 3 Arbeitszeit</dt><dd>Werktäglich höchstens <strong>8 Stunden</strong> ohne Pausen. Bis <strong>10 Stunden</strong> nur mit Ausgleich innerhalb von 6 Monaten.</dd>
                       <dt>§§ 9–10 Sonntag</dt><dd>Sonntagsarbeit ist grundsätzlich <strong>verboten</strong>. Ausnahmen regelt § 10 ArbZG.</dd>
                     </dl>
                     <p class="note">Diskutierte Wochen&shy;höchst&shy;arbeitszeiten sind nur ein Entwurf und nicht in Kraft.</p>`
            },
            {
              kicker: "Grundwissen · 2 von 2",
              title: "Pausen und Ruhezeit (§§ 4–5 ArbZG).",
              body: `<dl class="terms">
                       <dt>§ 4 Pause (> 6 h)</dt><dd>Bei <strong>mehr als 6 Stunden</strong> Arbeit: mindestens <strong>30 Minuten</strong> Pause.</dd>
                       <dt>§ 4 Pause (> 9 h)</dt><dd>Bei <strong>mehr als 9 Stunden</strong> Arbeit: mindestens <strong>45 Minuten</strong> Pause.</dd>
                       <dt>§ 5 Ruhezeit</dt><dd>Nach Arbeitsende mindestens <strong>11 Stunden</strong> Ruhezeit bis zum nächsten Start.</dd>
                     </dl>
                     <p class="note">Bei genau 6 Stunden Arbeit schreibt das Gesetz keine Pause vor.</p>`
            },
            {
              kicker: "Gelöstes Beispiel 1",
              title: "Arbeitszeit berechnen.",
              body: `<p>Eine Kraft arbeitet von <strong>09:00 bis 17:00 Uhr</strong> mit 30 Minuten Pause.</p>` +
                    ablauf([
                      { text: "Zeit im Laden (09:00–17:00 Uhr)", value: "8,0 h" },
                      { op: "− Pause (30 Min.)", value: "0,5 h" },
                      { text: "Reine Arbeitszeit", value: "7,5 h", hi: true }
                    ], { title: "Rechnung" }) +
                    `<p class="note">7,5 h sind mehr als 6 h. Die 30 Minuten Pause sind Pflicht und erfüllt.</p>`
            },
            {
              kicker: "Gelöstes Beispiel 2",
              title: "Ruhezeit über Mitternacht.",
              body: `<p>Arbeitsende: <strong>21:30 Uhr</strong>. Nächster Beginn: <strong>08:30 Uhr</strong>.</p>` +
                    ablauf([
                      { text: "Bis Mitternacht (21:30–24:00 Uhr)", value: "2,5 h" },
                      { op: "+ Nächster Morgen (00:00–08:30 Uhr)", value: "8,5 h" },
                      { text: "Ruhezeit gesamt", value: "11,0 h", hi: true }
                    ], { title: "In zwei Schritten zählen" }) +
                    `<p class="note">Mindestens 11 Stunden sind erreicht. Die Ruhezeit ist erlaubt.</p>`
            },
            {
              style: "accent",
              kicker: "Merke",
              title: "8 h · 30 Min. · 45 Min. · 11 h.",
              body: `<p>Arbeitszeit ist immer die Zeit im Laden <strong>ohne Pausen</strong>. Erst bei <strong>mehr als</strong> 6 h wird Pause Pflicht.</p>`
            }
          ]
        },
        {
          type: "cloze",
          title: "A1 · Regeln im Gesetz ergänzen",
          prompt: "Fünf Wörter passen nicht.",
          hints: [
            "Werktäglich gilt die normale 8-Stunden-Grenze. Für mehr als 6 h sind es 30 Min., für mehr als 9 h sind es 45 Min.",
            "Die Ruhezeit zwischen zwei Arbeitstagen beträgt mindestens 11 Stunden.",
            "Sonntagsruhe ist der Grundsatz im Gesetz: Sonntagsarbeit ist also verboten."
          ],
          text: "1. Die Arbeitszeit darf werktäglich höchstens {8} Stunden betragen (bis 10 h nur mit Ausgleich). 2. Bei mehr als 6 Stunden Arbeit ist eine Pause von mindestens {30} Minuten Pflicht. 3. Bei mehr als 9 Stunden Arbeit sind mindestens {45} Minuten Pause Pflicht. 4. Zwischen zwei Arbeitstagen müssen mindestens {11} Stunden Ruhezeit liegen. 5. Sonntagsarbeit ist grundsätzlich {verboten} (Ausnahmen regelt § 10 ArbZG).",
          distractors: ["7", "20", "60", "14", "erlaubt"]
        },
        {
          type: "calc",
          title: "A2 · Pausen und Ruhezeit prüfen",
          decimals: 0,
          case: `Prüfe die fünf Fälle aus dem Betrieb (nur ganze Zahlen eingeben):<br><br>
                 <b>Fall A:</b> Arbeitszeit genau 6 Stunden (09:30–15:30 Uhr) → Pflichtpause in Min.?<br>
                 <b>Fall B:</b> Arbeitszeit 7 Stunden → Pflichtpause in Min.?<br>
                 <b>Fall C:</b> Arbeitszeit 9,5 Stunden → Pflichtpause in Min.?<br>
                 <b>Fall D:</b> Mittwoch Ende 21:00 Uhr (Inventur), Donnerstag Beginn 07:00 Uhr → Ruhezeit in h?<br>
                 <b>Fall E:</b> Ende 20:00 Uhr, nächster Beginn 07:00 Uhr → Ruhezeit in h?`,
          rows: [
            { label: "Fall A · Pflichtpause bei genau 6 h (Min.)", value: 0 },
            { label: "Fall B · Pflichtpause bei 7 h (Min.)", value: 30 },
            { label: "Fall C · Pflichtpause bei 9,5 h (Min.)", value: 45 },
            { label: "Fall D · Ruhezeit 21:00 → 07:00 Uhr (h)", value: 10, sep: true },
            { label: "Fall E · Ruhezeit 20:00 → 07:00 Uhr (h)", value: 11 }
          ],
          hints: [
            "Bei Fall A genau hinschauen: Pflicht gilt erst bei MEHR als 6 Stunden Arbeit.",
            "Fall B (7 h) liegt zwischen 6 h und 9 h. Fall C (9,5 h) liegt über 9 Stunden.",
            "Ruhezeit über Mitternacht rechnen: Fall D von 21:00 bis 24:00 = 3 h, plus 7 h = 10 h. Fall E von 20:00 bis 24:00 = 4 h, plus 7 h."
          ],
          result: "Fall A: 0 Min. · Fall B: 30 Min. · Fall C: 45 Min. · Fall D: 10 h (Verstoß) · Fall E: 11 h (erlaubt)."
        },
        {
          type: "calc",
          title: "A3 · Langschicht, Überstunden & Ruhezeit",
          decimals: 2,
          case: `Rechne wie im Betrieb: <b>Arbeitszeit = Zeit im Laden − Pause</b>.<br>
                 <i>Umrechnung: 30 Min. = 0,5 h · 45 Min. = 0,75 h · 15 Min. = 0,25 h.</i><br><br>
                 <b>1. Langschicht L:</b> 09:30–18:00 Uhr mit 30 Min. Pause<br>
                 <b>2. Aktions-Freitag:</b> 10:00–20:15 Uhr mit 45 Min. Pause<br>
                 <b>3. Ruhezeit:</b> Freitag Ende 20:30 Uhr, Samstag Warenannahme 07:00 Uhr`,
          rows: [
            { label: "1 · Zeit im Laden (09:30–18:00)", value: 8.5, dec: 1 },
            { label: "1 · − Pause (30 Min. in h)", value: 0.5, dec: 1 },
            { label: "1 · = Arbeitszeit Langschicht L (h)", value: 8, sum: true, dec: 1 },
            { label: "2 · Zeit im Laden (10:00–20:15)", value: 10.25, sep: true },
            { label: "2 · − Pause (45 Min. in h)", value: 0.75 },
            { label: "2 · = Arbeitszeit Aktions-Freitag (h)", value: 9.5, sum: true, dec: 1 },
            { label: "3 · Ruhezeit Fr 20:30 → Sa 07:00 (h)", value: 10.5, sep: true, sum: true, dec: 1 }
          ],
          hints: [
            "Langschicht L: Von 09:30 bis 18:00 Uhr sind es 8,5 Stunden im Laden. Davon 0,5 h Pause abziehen.",
            "Aktions-Freitag: Von 10:00 bis 20:00 sind es 10 h, plus 15 Min. (0,25 h) = 10,25 h. Minus 0,75 h Pause = 9,5 h.",
            "Ruhezeit: 20:30 bis 24:00 Uhr = 3,5 h. Von 00:00 bis 07:00 Uhr = 7 h. Zusammen 10,5 h (unter 11 h = Verstoß)."
          ],
          result: "Langschicht L = 8 h Arbeit (erlaubt) · Aktions-Freitag = 9,5 h Arbeit (nur mit Ausgleich) · Ruhezeit = 10,5 h (Verstoß)."
        },
        {
          type: "quiz",
          title: "A4 · Faktencheck: Stimmt das wirklich?",
          questions: [
            {
              q: "„Mein Chef darf mich einfach jede Woche auf 12 Stunden pro Tag einplanen.“",
              hint: "Was steht in § 3 ArbZG zur werktäglichen Höchstarbeitszeit?",
              options: [
                "Stimmt – im Handel gelten 12 Stunden als normal.",
                "Stimmt nicht – § 3 erlaubt höchstens 8 h (bis 10 h nur mit Ausgleich).",
                "Stimmt nicht – die Wochengrenze liegt fest bei 30 Stunden."
              ],
              answer: 1,
              explain: "Stimmt nicht. § 3 ArbZG erlaubt höchstens 8 Stunden werktäglich, bis 10 Stunden nur mit Ausgleich innerhalb von 6 Monaten."
            },
            {
              q: "„Bei Schicht L (09:30–18:00 Uhr mit 30 Min. Pause) arbeite ich 8 Stunden und halte die Pausenregel ein.“",
              hint: "Rechne 8,5 h im Laden minus 0,5 h Pause und prüfe § 4 ArbZG.",
              options: [
                "Stimmt – 8 h Arbeit sind erlaubt (§ 3) und ab über 6 h reichen 30 Min. Pause (§ 4).",
                "Stimmt nicht – ab 8 h Arbeit braucht man 45 Minuten Pause.",
                "Stimmt nicht – die Pause zählt als bezahlte Arbeitszeit mit."
              ],
              answer: 0,
              explain: "Stimmt. 8,5 h minus 0,5 h Pause sind genau 8 h Arbeitszeit (§ 3) und die 30 Minuten Pause erfüllen § 4 ArbZG."
            },
            {
              q: "„Wenn ich Freitag um 20:30 Uhr gehe und Samstag um 07:30 Uhr anfange, reicht die Ruhezeit genau.“",
              hint: "Zähle von 20:30 bis 24:00 Uhr und dann bis 07:30 Uhr.",
              options: [
                "Stimmt nicht – das sind nur 10 Stunden Ruhezeit.",
                "Stimmt nicht – zwischen Freitag und Samstag gelten 12 Stunden.",
                "Stimmt – 3,5 h + 7,5 h sind genau 11 Stunden (§ 5 ArbZG)."
              ],
              answer: 2,
              explain: "Stimmt. Von 20:30 bis 24:00 sind es 3,5 h, bis 07:30 weitere 7,5 h. Zusammen genau 11 Stunden."
            },
            {
              q: "„In der normalen 6-Stunden-Schicht F (09:30–15:30) schreibt das Gesetz 30 Minuten Pause vor.“",
              hint: "Achte auf das genaue Signalwort in § 4 ArbZG.",
              options: [
                "Stimmt – genau 6 Stunden brauchen immer 30 Minuten Pause.",
                "Stimmt nicht – § 4 verlangt die Pause erst bei mehr als 6 Stunden Arbeit.",
                "Stimmt nicht – bei 6 Stunden sind 45 Minuten Pflicht."
              ],
              answer: 1,
              explain: "Stimmt nicht. Bei genau 6 Stunden schreibt das Gesetz noch keine Pause vor – erst ab mehr als 6 Stunden."
            },
            {
              q: "Am Aktions-Freitag werden <b>9,5 Stunden</b> gearbeitet. Ist das ohne Ausgleich in den nächsten 6 Monaten erlaubt?",
              hint: "Schau in § 3 ArbZG: Wann sind mehr als 8 Stunden am Tag erlaubt?",
              options: [
                "Ja – solange man 45 Minuten Pause macht.",
                "Ja – am Freitag gilt keine Tagesgrenze.",
                "Nein – über 8 h ist nur mit Ausgleich innerhalb von 6 Monaten erlaubt."
              ],
              answer: 2,
              explain: "Nein. Über 8 Stunden (bis maximal 10 Stunden) sind nur erlaubt, wenn der Schnitt in 6 Monaten bei 8 Stunden bleibt."
            },
            {
              q: "Ein Mitarbeiter beendet die Schicht um <b>22:00 Uhr</b> und beginnt am nächsten Tag um <b>08:00 Uhr</b>. Wie bewertest du das?",
              hint: "22:00 bis 24:00 = 2 h, plus 8 h.",
              options: [
                "Verstoß – die Ruhezeit beträgt nur 10 Stunden (mind. 11 h nötig).",
                "Erlaubt – 10 Stunden Ruhezeit genügen im Einzelhandel.",
                "Erlaubt – mit 30 Min. Pause am nächsten Tag passt es."
              ],
              answer: 0,
              explain: "Verstoß gegen § 5 ArbZG. Zwischen 22:00 und 08:00 Uhr liegen nur 10 Stunden – mindestens 11 Stunden sind Pflicht."
            }
          ]
        },
        {
          type: "sentence",
          title: "A5 · Verstöße sauber begründen",
          case: `Zwei Situationen aus den Arbeitsblättern:<br>
                 • <b>Fall D:</b> Mittwoch Inventur bis 21:00 Uhr, Donnerstag Arbeitsbeginn um 07:00 Uhr.<br>
                 • <b>Fall C:</b> Arbeitszeit 9,5 Stunden ohne Zeitausgleich.<br><br>
                 Baue die rechtliche Begründung zusammen.`,
          text: "Im Fall D beträgt die Ruhezeit nur {*10|11|12} Stunden. Das ist ein {*Verstoß gegen § 5 ArbZG|erlaubter Sonderfall}, weil mindestens {*11|8|10} Stunden vorgeschrieben sind. Bei 9,5 Stunden Arbeit sind {*45|30|60} Minuten Pause Pflicht. Ohne Ausgleich sind mehr als 8 Stunden {*verboten|erlaubt}.",
          hints: [
            "Von 21:00 bis 07:00 Uhr sind es 3 h + 7 h = 10 h.",
            "Mindestruhezeit laut § 5: 11 Stunden. Pause bei mehr als 9 h: 45 Minuten."
          ],
          explain: "10 Stunden Ruhezeit verstoßen gegen § 5 ArbZG (mindestens 11 h). 9,5 Stunden Arbeit verlangen mindestens 45 Min. Pause und einen Ausgleich auf im Schnitt 8 h."
        }
      ]
    },

    /* ══════════════ TEIL 2 · EINSATZPLAN ERSTELLEN ══════════════ */
    {
      id: "einsatzplan-erstellen",
      group: "Einsatzplan · Grundlagen",
      title: "Einsatzplan für die Woche planen",
      kicker: "LS 3.1 · Teil 2",
      minutes: 20,
      video: "pbp-einsatz-planen",
      videoTitle: "Einsatzplan in 4 Schritten",
      videoMinutes: 1,
      help: `<h3>Schichten der Mediaworld e. K.</h3>
             <ul>
               <li><strong>Öffnungszeit:</strong> Mo–Sa 10:00–18:00 Uhr</li>
               <li><strong>F (Frühschicht):</strong> 09:30–15:30 Uhr (6 h Arbeit, keine gesetzliche Pause nötig)</li>
               <li><strong>S (Spätschicht):</strong> 12:30–18:30 Uhr (6 h Arbeit, keine gesetzliche Pause nötig)</li>
               <li><strong>Überlappung 12:30–15:30 Uhr:</strong> Beide Schichten sind gleichzeitig da.</li>
             </ul>
             <h3>Planungsregeln</h3>
             <ul>
               <li><strong>Besetzung:</strong> Mo–Fr mind. 2 Personen je Schicht, Samstag mind. 3 Personen je Schicht.</li>
               <li><strong>Azubis (BL, TO):</strong> Stehen nie ohne Fachkraft in derselben Schicht.</li>
               <li><strong>Tage pro Woche:</strong> Vollzeit &amp; Azubi max. 5 · Teilzeit max. 3 · Minijob max. 2 · max. 1 Schicht/Tag.</li>
             </ul>`,
      steps: [
        {
          type: "slides",
          title: "So entsteht der Einsatzplan",
          slides: [
            {
              style: "dark",
              kicker: "Woche 1 · Verfügbares Team",
              title: "Sieben von neun sind da.",
              body: `<p>Marco (Urlaub) und Monika Schmitz (krank) fehlen Mo–Sa.</p>
                     <table class="mini">
                       <tr><th>Kürzel</th><th>Name</th><th>Umfang</th><th>Max. Tage</th></tr>
                       <tr><td>KH</td><td>Karl Herwig (Leitung)</td><td>Vollzeit</td><td>5</td></tr>
                       <tr><td>EL</td><td>Elif</td><td>Vollzeit</td><td>5</td></tr>
                       <tr><td>JO</td><td>Jonas</td><td>Vollzeit</td><td>5</td></tr>
                       <tr><td>AY</td><td>Aylin</td><td>Teilzeit</td><td>3</td></tr>
                       <tr><td>NE</td><td>Nele</td><td>Minijob</td><td>2</td></tr>
                       <tr><td>BL</td><td>Bastian Lenz</td><td>Azubi</td><td>5</td></tr>
                       <tr><td>TO</td><td>Tom</td><td>Azubi</td><td>5</td></tr>
                     </table>`
            },
            {
              kicker: "Regeln der Mediaworld e. K.",
              title: "Vier feste Regeln für jede Schicht.",
              body: `<ul>
                       <li><strong>Mindestbesetzung:</strong> Mo–Fr mindestens 2 Personen je Schicht, Samstag mindestens 3.</li>
                       <li><strong>Azubi-Schutz:</strong> Bastian (BL) und Tom (TO) stehen nie ohne Fachkraft.</li>
                       <li><strong>Fachkraft:</strong> Alle Mitarbeitenden außer den zwei Azubis.</li>
                       <li><strong>Einsatzgrenzen:</strong> Höchstens 1 Schicht pro Tag. Vollzeit/Azubi max. 5, Teilzeit max. 3, Minijob max. 2 Tage.</li>
                     </ul>`
            },
            {
              kicker: "Warum genau F und S?",
              title: "Sechs Stunden pro Schicht sind klug gewählt.",
              body: `<div class="pair">
                       <div><b>Frühschicht F</b>09:30–15:30 Uhr. Genau 6 h Arbeit. Vorbereiten vor Öffnung um 10:00 Uhr.</div>
                       <div><b>Spätschicht S</b>12:30–18:30 Uhr. Genau 6 h Arbeit. Abschluss nach Schließung um 18:00 Uhr.</div>
                     </div>
                     <p class="note">Zwischen <strong>12:30 und 15:30 Uhr</strong> überlappen sich beide Schichten. In dieser Hauptzeit hilft das gesamte Tages-Team.</p>`
            },
            {
              kicker: "Planungsstrategie",
              title: "In vier Schritten ohne Fehler planen.",
              body: ablauf([
                { text: "1. Bedarf & Kapazität zählen", value: "26 Einsätze" },
                { op: "dann", text: "2. Mit dem Samstag starten", value: "≥ 3 je Schicht", hi: true },
                { op: "dann", text: "3. Mo–Fr zuerst Fachkraft setzen", value: "danach Azubis" },
                { op: "zum Schluss", text: "4. Prüfprotokoll durchgehen", value: "4 Punkte" }
              ], { title: "Reihenfolge beim Planen" })
            },
            {
              style: "accent",
              kicker: "Merke",
              title: "Erst Samstag, dann Fachkräfte, dann zählen.",
              body: `<p>Wer am Montag alles vollplant, hat am Samstag oft keine Fachkräfte mehr übrig.</p>`
            }
          ]
        },
        {
          type: "sort",
          title: "Team & Einsatzumfang zuordnen",
          prompt: "Welche Einsatzgrenze gilt für diese Person bei Mediaworld?",
          hints: [
            "Karl Herwig (KH), Elif (EL), Marco (MA) und Jonas (JO) arbeiten Vollzeit.",
            "Monika Schmitz (MS) und Aylin (AY) arbeiten Teilzeit, Nele (NE) hat einen Minijob.",
            "Bastian Lenz (BL) und Tom (TO) sind die beiden Auszubildenden."
          ],
          categories: ["Vollzeit (max. 5)", "Teilzeit (max. 3)", "Minijob (max. 2)", "Azubi (nie allein)"],
          items: [
            { text: "KH · Karl Herwig (Leitung Verkauf)", cat: 0 },
            { text: "EL · Elif", cat: 0 },
            { text: "MA · Marco", cat: 0 },
            { text: "JO · Jonas", cat: 0 },
            { text: "MS · Monika Schmitz", cat: 1 },
            { text: "AY · Aylin", cat: 1 },
            { text: "NE · Nele", cat: 2 },
            { text: "BL · Bastian Lenz", cat: 3 },
            { text: "TO · Tom", cat: 3 }
          ]
        },
        {
          type: "calc",
          title: "A3 · Wochenbedarf & Kapazität berechnen",
          decimals: 0,
          case: `Rechne vor dem Planen aus, wie viele Schichten gebraucht werden und wie viele Einsatztage das Team hat.<br><br>
                 <b>Bedarf:</b> Mo–Fr je 2 Schichten (F, S) mit mind. 2 Personen · Sa 2 Schichten mit mind. 3 Personen.<br>
                 <b>Woche 1 (MA Urlaub, MS krank):</b> KH (5), EL (5), JO (5), AY (3), NE (2), BL (5), TO (5).<br>
                 <b>Woche 2 (EL krank, JO Urlaub):</b> KH (5), MA (5), MS (3), AY (3), NE (2), BL (5), TO (5).`,
          rows: [
            { label: "Bedarf Mo–Fr (5 × 2 × 2 Einsätze)", value: 20 },
            { label: "Bedarf Samstag (2 × 3 Einsätze)", value: 6 },
            { label: "= Mindestbedarf Einsätze pro Woche", value: 26, sum: true },
            { label: "Verfügbare Einsatztage Woche 1", value: 30, sep: true },
            { label: "= Puffer Woche 1 (Tage − Bedarf)", value: 4, sum: true },
            { label: "Verfügbare Einsatztage Woche 2", value: 28, sep: true },
            { label: "= Puffer Woche 2 (Tage − Bedarf)", value: 2, sum: true }
          ],
          hints: [
            "Mo–Fr sind 5 Tage mit je 2 Schichten (F und S) = 10 Schichten × 2 Personen = 20 Einsätze.",
            "Samstag hat 2 Schichten × 3 Personen = 6 Einsätze. Zusammen 26 Einsätze pro Woche.",
            "Woche 1: 5+5+5+3+2+5+5 = 30 Tage. Woche 2: 5+5+3+3+2+5+5 = 28 Tage (nur 2 Tage Puffer!)."
          ],
          result: "Wochenbedarf: 26 Einsätze. Woche 1 hat 4 Tage Puffer, Woche 2 nur noch 2 Tage Puffer."
        },
        {
          type: "quiz",
          title: "A3b · Planungsregeln sicher anwenden",
          questions: [
            {
              q: "Mit welchem Tag startest du den Einsatzplan am besten?",
              hint: "An welchem Tag braucht jede Schicht eine Person mehr?",
              options: [
                "Mit dem Montag – und was übrig bleibt, kommt an den Samstag.",
                "Mit dem Samstag – weil dort jede Schicht mind. 3 Personen braucht.",
                "Immer mit der Spätschicht am Mittwoch."
              ],
              answer: 1,
              explain: "Der Samstag braucht 6 Personen (je 3 in F und S). Startest du mit dem Samstag, gehen dir am Wochenende nicht die Fachkräfte aus."
            },
            {
              q: "Wer gilt im Verkauf der Mediaworld e. K. als <b>Fachkraft</b>?",
              hint: "Schau in die Planungsregeln von Arbeitsblatt 2.",
              options: [
                "Nur die Leitung Verkauf (Karl Herwig).",
                "Nur Vollzeitkräfte – Teilzeit und Minijob zählen wie Azubis.",
                "Alle Mitarbeitenden, die keine Azubis sind (Vollzeit, Teilzeit, Minijob)."
              ],
              answer: 2,
              explain: "Fachkräfte sind alle Personen, die keine Azubis sind (KH, EL, MA, JO, MS, AY, NE). Nur BL und TO sind Azubis."
            },
            {
              q: "In der Frühschicht am Montag stehen <b>BL</b> und <b>TO</b>. Ist diese Besetzung erlaubt?",
              hint: "Prüfe Regel 2 und 3 zusammen.",
              options: [
                "Nein – zwei Azubis dürfen nie ohne Fachkraft in derselben Schicht stehen.",
                "Ja – Hauptsache es stehen zwei Personen in der Schicht.",
                "Ja – weil beide Auszubildenden bis zu 5 Tage arbeiten dürfen."
              ],
              answer: 0,
              explain: "Verstoß gegen den Azubi-Schutz: Azubis stehen nie ohne Fachkraft in derselben Schicht."
            },
            {
              q: "Darf Jonas am verkaufsoffenen Samstag zuerst in <b>F</b> und danach in <b>S</b> arbeiten?",
              hint: "Prüfe gleich zwei Regeln: Schicht pro Tag und Arbeitszeit ohne Pause!",
              options: [
                "Ja – am verkaufsoffenen Samstag darf man zwei Schichten machen.",
                "Nein – erlaubt ist höchstens 1 Schicht je Person pro Tag (und 12 h wären illegal).",
                "Ja – wenn er dazwischen 30 Minuten Pause macht."
              ],
              answer: 1,
              explain: "Höchstens 1 Schicht pro Tag je Person. Zwei Schichten wären außerdem 12 Stunden Arbeit – ein Verstoß gegen § 3 ArbZG."
            },
            {
              q: "Du bist mit dem Plan fertig. Wie prüfst du ihn mit dem <b>Prüfprotokoll (A3b)</b>?",
              hint: "Welche vier Prüfpunkte gehören laut Arbeitsblatt zum Protokoll?",
              options: [
                "Nur zählen, ob jeder Mitarbeiter genauso oft Früh- wie Spätschicht hat.",
                "Nur prüfen, ob der Samstag mindestens 2 Personen hat.",
                "Besetzung (Sa ≥ 3), Azubis + Fachkraft, Einsatztage im Rahmen, keine Schicht > 6 h ohne Pause."
              ],
              answer: 2,
              explain: "Alle 4 Prüfpunkte müssen erfüllt sein: Besetzung, Azubi-Schutz, maximale Einsatztage und Pausenregel."
            }
          ]
        },
        {
          type: "sentence",
          title: "A5 ★ · Kriterien und Samstag begründen",
          case: `<b>a)</b> Nenne zwei Kriterien, nach denen du die Personen verteilt hast.<br>
                 <b>b)</b> Am Samstag kommen viele Kunden. Wie besetzt ihr den Samstag besser, ohne die Regeln zu verletzen?`,
          text: "Beim Planen achte ich auf {*Fairness und Einsatzumfang|Zufall und Alter} sowie darauf, dass in jeder Schicht eine {*Fachkraft|Aushilfe allein} steht. Am Samstag setzen wir {*Teilzeit- und Minijobkräfte|zwei Azubis allein} gezielt mit ein. Durch die Überlappung von {*12:30 bis 15:30 Uhr|09:30 bis 10:00 Uhr} sind bei je 3 Kräften in F und S {*sechs|zwei} Personen gleichzeitig für Kunden da.",
          hints: [
            "Denk an faire Verteilung, die maximalen Einsatztage und den Azubi-Schutz.",
            "Wann laufen Frühschicht (09:30–15:30) und Spätschicht (12:30–18:30) gleichzeitig?"
          ],
          explain: "Gute Kriterien: Fairness, Einsatzumfang und Fachkraft in jeder Schicht. Am Samstag helfen Teilzeit-/Minijobkräfte mit – und während der Überlappung 12:30–15:30 Uhr sind 6 Personen im Laden."
        }
      ]
    },

    /* ══════════════ TEIL 3 · FEHLERSUCHE & AUSFALL ══════════════ */
    {
      id: "fehlersuche-einsatzplan",
      group: "Einsatzplan · Prüfen & Korrigieren",
      title: "Fehlersuche und Ausfall am Morgen",
      kicker: "LS 3.1 · Teil 3",
      minutes: 20,
      video: "pbp-einsatz-fehler",
      videoTitle: "Plan-Fehler sicher finden",
      videoMinutes: 1,
      help: `<h3>Systematisch prüfen in 4 Schritten</h3>
             <ol>
               <li><strong>Besetzung:</strong> Stehen Mo–Fr in jeder F und S mindestens 2 Personen? Am Samstag mindestens 3?</li>
               <li><strong>Azubis (BL, TO):</strong> Steht in jeder Schicht mindestens eine Fachkraft dabei?</li>
               <li><strong>Spalte „Tage“:</strong> Vollzeit &amp; Azubi max. 5 · Teilzeit max. 3 · Minijob max. 2?</li>
               <li><strong>Besondere Schichten (D):</strong> Ist bei mehr als 6 Stunden Arbeit (z. B. 8 h) eine Pause von 30 Min. eingeplant?</li>
             </ol>
             <h3>Spontane Krankmeldung am Morgen</h3>
             <p>1. Wer hat heute frei? 2. Wer hat noch Einsatztage übrig? 3. Ist die Person Fachkraft, falls ein Azubi in der Schicht steht?</p>`,
      steps: [
        {
          type: "slides",
          title: "Andreas Zimmers Pläne prüfen",
          slides: [
            {
              style: "dark",
              kicker: "Mediaworld e. K. · Auftrag an dich",
              title: "Vier Verstöße pro Plan finden.",
              body: `<p>Praktikant Andreas Zimmer hat für Woche 1 und Woche 2 Pläne geschrieben.</p>
                     <p>Auf den ersten Blick sehen sie ordentlich aus.</p>
                     <p>Karl Herwig bittet dich: Prüfe <strong>Tag für Tag</strong> und schau auf die Spalte <strong>Tage</strong>.</p>`
            },
            {
              kicker: "Prüfschema",
              title: "Immer in dieser Reihenfolge prüfen.",
              body: ablauf([
                { text: "1. Besetzung je Tag zählen", value: "Mo–Fr ≥ 2 · Sa ≥ 3" },
                { op: "dann", text: "2. Azubis prüfen", value: "BL/TO + Fachkraft", hi: true },
                { op: "dann", text: "3. Spalte „Tage“ vergleichen", value: "5 / 3 / 2" },
                { op: "dann", text: "4. Sonderschicht D prüfen", value: "> 6 h → 30 Min." }
              ], { title: "4-Punkte-Check" })
            },
            {
              kicker: "Plan 1 (Woche 1 · A4)",
              title: "Schau dir Plan 1 in Ruhe an.",
              body: `<p><strong>D</strong> = 09:30–17:30 Uhr (8 h, ohne Pause; zählt für F).</p>
                     <table class="mini">
                       <tr><th>Wer</th><th>Mo</th><th>Di</th><th>Mi</th><th>Do</th><th>Fr</th><th>Sa</th><th>Tg</th></tr>
                       <tr><td>KH (5)</td><td>F</td><td>–</td><td>S</td><td>F</td><td>–</td><td>F</td><td>4</td></tr>
                       <tr><td>EL (5)</td><td>S</td><td>F</td><td>–</td><td>F</td><td>F</td><td>F</td><td>5</td></tr>
                       <tr><td>JO (5)</td><td>–</td><td>S</td><td>D</td><td>–</td><td>S</td><td>S</td><td>4</td></tr>
                       <tr><td>AY (3)</td><td>–</td><td>S</td><td>–</td><td>–</td><td>–</td><td>S</td><td>2</td></tr>
                       <tr><td>NE (2)</td><td>–</td><td>–</td><td>S</td><td>–</td><td>S</td><td>S</td><td>3</td></tr>
                       <tr><td>BL (5)</td><td>F</td><td>–</td><td>F</td><td>S</td><td>F</td><td>–</td><td>4</td></tr>
                       <tr><td>TO (5)</td><td>S</td><td>F</td><td>–</td><td>S</td><td>–</td><td>S</td><td>4</td></tr>
                     </table>`
            },
            {
              kicker: "Plan 2 (Woche 2 · A2)",
              title: "Und hier ist Plan 2.",
              body: `<p>Woche 2: Elif ist krank, Jonas im Urlaub. <strong>D</strong> = 8 h ohne Pause (zählt für F).</p>
                     <table class="mini">
                       <tr><th>Wer</th><th>Mo</th><th>Di</th><th>Mi</th><th>Do</th><th>Fr</th><th>Sa</th><th>Tg</th></tr>
                       <tr><td>KH (5)</td><td>F</td><td>–</td><td>F</td><td>–</td><td>F</td><td>F</td><td>4</td></tr>
                       <tr><td>MA (5)</td><td>F</td><td>F</td><td>–</td><td>S</td><td>S</td><td>S</td><td>5</td></tr>
                       <tr><td>MS (3)</td><td>–</td><td>S</td><td>–</td><td>D</td><td>–</td><td>F</td><td>3</td></tr>
                       <tr><td>AY (3)</td><td>–</td><td>–</td><td>–</td><td>–</td><td>S</td><td>–</td><td>1</td></tr>
                       <tr><td>NE (2)</td><td>–</td><td>–</td><td>S</td><td>S</td><td>–</td><td>S</td><td>3</td></tr>
                       <tr><td>BL (5)</td><td>S</td><td>S</td><td>F</td><td>–</td><td>F</td><td>–</td><td>4</td></tr>
                       <tr><td>TO (5)</td><td>S</td><td>F</td><td>S</td><td>F</td><td>–</td><td>S</td><td>5</td></tr>
                     </table>`
            }
          ]
        },
        {
          type: "quiz",
          title: "Plan 1 (Woche 1) · Vier Verstöße finden",
          questions: [
            {
              q: "<b>Verstoß 1 in Plan 1:</b> Am Mittwoch arbeitet Jonas (JO) in Schicht <b>D</b> (09:30–17:30 Uhr, 8 h) ohne Pause. Welche Regel ist verletzt?",
              hint: "Prüfe § 4 ArbZG: Wie viel Pause ist bei mehr als 6 Stunden Pflicht?",
              options: [
                "Jonas hat seine maximalen 5 Einsatztage überschritten.",
                "Jonas darf am Mittwoch nicht in der Frühschicht stehen.",
                "§ 4 ArbZG (Ruhepause) – bei 8 h Arbeit sind mind. 30 Min. Pause Pflicht."
              ],
              answer: 2,
              explain: "8 Stunden ohne Pause verstoßen gegen § 4 ArbZG. Nötig wären mindestens 30 Minuten Pause (oder eine normale F-Schicht)."
            },
            {
              q: "<b>Verstoß 2 in Plan 1:</b> Schau auf den Donnerstag. In welcher Schicht fehlt etwas Entscheidendes?",
              hint: "Wer steht am Donnerstag in der Spätschicht S?",
              options: [
                "Donnerstag Spätschicht S (BL und TO): Zwei Azubis stehen ohne Fachkraft.",
                "Donnerstag Frühschicht F (KH und EL): Zu wenige Personen.",
                "Donnerstag hat gar keinen Fehler."
              ],
              answer: 0,
              explain: "In Do S stehen nur BL und TO – beides Azubis. Eine Fachkraft fehlt."
            },
            {
              q: "<b>Verstoß 3 in Plan 1:</b> Zähle die Besetzung am Samstag. Wo fehlt eine Person?",
              hint: "Wie viele stehen am Samstag in F (KH, EL) und in S (JO, AY, NE, TO)?",
              options: [
                "Samstag Spätschicht S: 4 Personen sind zu viel und verboten.",
                "Samstag Frühschicht F: Nur 2 Personen (KH, EL) – am Samstag sind mind. 3 Pflicht.",
                "Freitag Frühschicht F: Nur 2 Personen sind zu wenig."
              ],
              answer: 1,
              explain: "Am verkaufsoffenen Samstag braucht jede Schicht mindestens 3 Personen. In Sa F stehen nur KH und EL."
            },
            {
              q: "<b>Verstoß 4 in Plan 1:</b> Schau in die Spalte „Tage“ von Plan 1. Wer überschreitet sein Maximum?",
              hint: "Vergleiche die Spalte Tage mit dem Wert in Klammern hinter dem Kürzel.",
              options: [
                "Elif (EL, Vollzeit): Sie hat 5 Einsatztage, erlaubt sind max. 4.",
                "Aylin (AY, Teilzeit): Sie hat 2 Einsatztage, das ist verboten.",
                "Nele (NE, Minijob): Sie hat 3 Einsatztage (Mi, Fr, Sa), erlaubt sind max. 2."
              ],
              answer: 2,
              explain: "Nele ist Minijobberin und darf höchstens 2 Tage pro Woche arbeiten. Im Plan stehen 3 Tage (Mi, Fr, Sa)."
            }
          ]
        },
        {
          type: "sentence",
          title: "Plan 1 · Alle vier Verstöße beheben",
          case: `Hier noch einmal die fehlerhaften Stellen aus <b>Plan 1</b>:<br>
                 <table class="mini">
                   <tr><th>Wer</th><th>Mo</th><th>Di</th><th>Mi</th><th>Do</th><th>Fr</th><th>Sa</th><th>Tg</th></tr>
                   <tr><td>KH (5)</td><td>F</td><td>–</td><td>S</td><td>F</td><td>–</td><td>F</td><td>4</td></tr>
                   <tr><td>EL (5)</td><td>S</td><td>F</td><td>–</td><td>F</td><td>F</td><td>F</td><td>5</td></tr>
                   <tr><td>JO (5)</td><td>–</td><td>S</td><td><b>D</b></td><td>–</td><td>S</td><td>S</td><td>4</td></tr>
                   <tr><td>AY (3)</td><td>–</td><td>S</td><td>–</td><td>–</td><td>–</td><td>S</td><td>2</td></tr>
                   <tr><td>NE (2)</td><td>–</td><td>–</td><td>S</td><td>–</td><td>S</td><td><b>S</b></td><td><b>3</b></td></tr>
                   <tr><td>BL (5)</td><td>F</td><td>–</td><td>F</td><td><b>S</b></td><td>F</td><td>–</td><td>4</td></tr>
                   <tr><td>TO (5)</td><td>S</td><td>F</td><td>–</td><td><b>S</b></td><td>–</td><td>S</td><td>4</td></tr>
                 </table>
                 Wähle für jede der vier Stellen die passende Korrektur.`,
          text: "Bei Jonas am Mittwoch (D) wird eine Pause von mindestens {*30|15|0} Minuten eingetragen oder er macht eine normale F-Schicht. Am Donnerstag in S wird ein Azubi mit einer {*Fachkraft|zweiten Pause} getauscht. Nele bekommt am Samstag S {*frei|eine Doppelschicht}, sodass sie bei 2 Tagen bleibt. Für die dritte Stelle am Samstag F kommt {*Bastian (BL)|Marco (Urlaub)} ins Team.",
          hints: [
            "Wer ist am Samstag F noch frei und hat unter 5 Tagen? Bastian (BL) steht bei 4 Tagen, und in Sa F sind schon zwei Fachkräfte (KH, EL).",
            "Wenn Nele am Samstag S frei bekommt, bleiben in Sa S noch JO, AY und TO (= 3 Personen!)."
          ],
          explain: "So passen alle vier Stellen zusammen: JO bekommt 30 Min. Pause (oder F), Do S erhält eine Fachkraft, NE gibt Sa S ab (bleibt bei 2 Tagen; Sa S bleibt bei 3 Personen) und BL füllt Sa F auf 3."
        },
        {
          type: "quiz",
          title: "Plan 2 (Woche 2) · Vier Verstöße finden",
          questions: [
            {
              q: "<b>Verstoß 1 in Plan 2:</b> Schau auf den Montag in Plan 2 (KH, MA in F · BL, TO in S). Was stimmt nicht?",
              hint: "Sind BL und TO Fachkräfte?",
              options: [
                "Montag Frühschicht F: KH und MA dürfen nicht zusammen arbeiten.",
                "Montag Spätschicht S: BL und TO sind Azubis und stehen ohne Fachkraft.",
                "Am Montag stehen insgesamt nur 4 Personen im Laden."
              ],
              answer: 1,
              explain: "Am Montag in S stehen nur BL und TO – beide sind Azubis. Eine Fachkraft muss mit in die Schicht."
            },
            {
              q: "<b>Verstoß 2 in Plan 2:</b> Am Donnerstag arbeitet Monika Schmitz (MS) in Schicht <b>D</b> (8 h ohne Pause). Was ist verletzt?",
              hint: "Welcher Paragraf regelt die Pause bei über 6 Stunden Arbeit?",
              options: [
                "MS darf als Teilzeitkraft gar nicht am Donnerstag arbeiten.",
                "In Do F stehen zu viele Personen.",
                "§ 4 ArbZG – bei 8 h Arbeit fehlt die Pflichtpause von mind. 30 Minuten."
              ],
              answer: 2,
              explain: "Schicht D hat 8 h Arbeitszeit ohne Pause – das verstößt gegen § 4 ArbZG (mindestens 30 Min. Pause Pflicht)."
            },
            {
              q: "<b>Verstoß 3 in Plan 2:</b> Prüfe den Samstag in Plan 2 (F: KH, MS · S: MA, TO, NE). Wo ist die Lücke?",
              hint: "Wie viele Personen braucht jede Samstagsschicht?",
              options: [
                "Samstag Frühschicht F hat nur 2 Personen (KH, MS) statt mindestens 3.",
                "Samstag Spätschicht S hat zu wenig Personen.",
                "Am Samstag darf TO nicht mit MA und NE stehen."
              ],
              answer: 0,
              explain: "Am Samstag sind je Schicht mindestens 3 Personen Pflicht. In Sa F stehen nur KH und MS (2 Personen)."
            },
            {
              q: "<b>Verstoß 4 in Plan 2:</b> Wer überschreitet in Plan 2 die Einsatztage – und wer hätte noch freie Tage?",
              hint: "Vergleiche NE (max. 2) und AY (max. 3) in der Spalte Tage.",
              options: [
                "TO steht bei 5 Tagen (max. 5) – das ist ein Verstoß.",
                "NE steht bei 3 Tagen (max. 2); Aylin (AY) hat erst 1 Tag und noch 2 Tage frei.",
                "KH steht bei 4 Tagen – er muss immer 5 Tage arbeiten."
              ],
              answer: 1,
              explain: "Nele (NE) arbeitet 3 Tage (Mi, Do, Sa) statt max. 2. Aylin (AY) hat erst 1 Tag (Fr) und kann einen der beiden Fehler gleich mitlösen!"
            }
          ]
        },
        {
          type: "sentence",
          title: "A5 ★ · Anruf am Dienstagmorgen",
          case: `Es ist Dienstag, 07:45 Uhr. <b>Marco (MA) meldet sich für heute krank.</b><br>
                 Ausschnitt aus deinem Einsatzplan für den Dienstag:<br>
                 <table class="mini">
                   <tr><th>Person</th><th>Dienstag</th><th>Bisher verplant</th></tr>
                   <tr><td>MA (max. 5)</td><td><b>F (KRANK!)</b></td><td>–</td></tr>
                   <tr><td>TO (Azubi, max. 5)</td><td>F</td><td>5 von 5 Tagen</td></tr>
                   <tr><td>MS (Fachkraft, max. 3)</td><td>S</td><td>3 von 3 Tagen</td></tr>
                   <tr><td>BL (Azubi, max. 5)</td><td>S</td><td>5 von 5 Tagen</td></tr>
                   <tr><td>AY (Fachkraft, max. 3)</td><td><b>frei</b></td><td><b>1 von 3 Tagen</b></td></tr>
                   <tr><td>KH (Fachkraft, max. 5)</td><td>frei</td><td>5 von 5 Tagen</td></tr>
                   <tr><td>NE (Minijob, max. 2)</td><td>frei</td><td>2 von 2 Tagen</td></tr>
                 </table>
                 Wen setzt du statt Marco in Di F ein? Begründe mit zwei Regeln.`,
          text: "Für Marco springt {*Aylin (AY)|Karl Herwig (KH)|Nele (NE)} in der Frühschicht ein. Erstens hat sie am Dienstag frei und liegt mit {*1 von 3|5 von 5|2 von 2} Einsatztagen noch unter ihrem Maximum. Zweitens ist sie {*Fachkraft|Auszubildende}, sodass Azubi {*Tom (TO)|Bastian (BL)} in der Frühschicht nicht allein steht.",
          hints: [
            "Schau in die Spalte „Bisher verplant“: KH (5/5) und NE (2/2) haben keine freien Einsatztage mehr.",
            "In Di F steht sonst nur Azubi Tom (TO) – wer einrückt, muss also Fachkraft sein."
          ],
          explain: "Aylin (AY) ist frei, liegt mit 1 von 3 Tagen deutlich unter ihrem Maximum und schützt als Fachkraft den Azubi Tom (TO) in der Frühschicht."
        }
      ]
    },

    /* ══════════════ TEIL 4 · MODELLE & STÖRFALL ══════════════ */
    {
      id: "modelle-und-stoerfall",
      group: "Vertiefung · Modelle & Konflikte",
      title: "Arbeitszeitmodelle, Wünsche & Konflikte",
      kicker: "LS 3.1 · Teil 4",
      minutes: 20,
      video: "pbp-einsatz-konflikt",
      videoTitle: "Modelle & Pflicht vor Wunsch",
      videoMinutes: 1,
      help: `<h3>Vier Arbeitszeitmodelle</h3>
             <ul>
               <li><strong>Vollzeit:</strong> volle Arbeitszeit (bis 5 Tage), kann auch Langschicht L übernehmen.</li>
               <li><strong>Teilzeit:</strong> weniger Stunden (max. 3 Tage), oft feste Zeiten (z. B. Kinderbetreuung).</li>
               <li><strong>Minijob:</strong> geringfügige Beschäftigung (max. 2 Tage), oft Hilfe am Wochenende.</li>
               <li><strong>Ausbildung:</strong> Betrieb + Berufsschule (BS zählt als Tag → max. 4 Betriebstage); nie ohne Fachkraft.</li>
             </ul>
             <h3>Langschicht L (nur Vollzeit)</h3>
             <p class="formula">09:30–18:00 Uhr = 8,5 h im Laden − 30 Min. Pause = 8 h Arbeit</p>
             <p class="note">Deckt in der Zählung F und S ab, endet aber schon um <strong>18:00 Uhr</strong> (Spätschicht S läuft bis 18:30 Uhr).</p>
             <h3>Pflicht vor Wunsch</h3>
             <p>Gesetz (§§ 3–5 ArbZG), Berufsschule und feste Absprachen sind <strong>Pflicht</strong>. Wünsche (z. B. freier Samstag) gelten nur, wenn alle Pflichten erfüllt sind.</p>`,
      steps: [
        {
          type: "slides",
          title: "Aktionswoche Heimkino-Tage",
          slides: [
            {
              style: "dark",
              kicker: "Mediaworld e. K. · Betreff: Heimkino-Tage",
              title: "Diesmal gibt es Sonderregeln.",
              body: `<p>Jonas hat Urlaub, Aylin ist krank. Außerdem gelten diesmal feste Absprachen und <strong>Berufsschultage</strong>.</p>
                     <p>Karl Herwig wünscht sich den <strong>Samstag frei</strong>, weil er letzten Samstag gearbeitet hat.</p>
                     <p>Für Engpässe können Vollzeitkräfte die <strong>Langschicht L</strong> übernehmen.</p>`
            },
            {
              kicker: "Grundwissen · Arbeitszeitmodelle",
              title: "Vier Modelle im Betrieb.",
              body: `<dl class="terms">
                       <dt>Vollzeit</dt><dd>Bis 5 Tage pro Woche. Übernimmt bei Bedarf auch die Langschicht L.</dd>
                       <dt>Teilzeit</dt><dd>Weniger Stunden (max. 3 Tage). Oft feste Zeiten, z. B. für Kinderbetreuung.</dd>
                       <dt>Minijob</dt><dd>Geringfügige Beschäftigung (max. 2 Tage). Häufig am Wochenende.</dd>
                       <dt>Ausbildung</dt><dd>Betrieb + Berufsschule (BS). Mit 1 BS-Tag bleiben max. 4 Betriebstage.</dd>
                     </dl>`
            },
            {
              kicker: "Neu: Langschicht L",
              title: "Deckt F und S ab – mit 30 Minuten Pause.",
              body: ablauf([
                { text: "Im Laden (09:30–18:00 Uhr)", value: "8,5 h" },
                { op: "− Pflichtpause (§ 4 ArbZG)", value: "0,5 h (30 Min.)" },
                { text: "Arbeitszeit Langschicht L", value: "8,0 h", hi: true }
              ], { title: "Nur für Vollzeitkräfte" }) +
              `<p class="note"><strong>Wichtig:</strong> L zählt in F und S mit – endet aber um <strong>18:00 Uhr</strong> statt 18:30 Uhr.</p>`
            },
            {
              kicker: "Entscheidungsregel",
              title: "Pflicht kommt immer vor Wunsch.",
              body: `<div class="pair">
                       <div><b>Pflicht (gilt immer)</b>Gesetz (ArbZG), Berufsschule (BS), feste Absprachen, Mindestbesetzung.</div>
                       <div><b>Wunsch (wenn Platz ist)</b>Freier Samstag für Karl, Wunsch nach Langschicht L.</div>
                     </div>`
            },
            {
              kicker: "Aktionswoche · Team-Übersicht",
              title: "Alle Bedingungen auf einen Blick.",
              body: `<table class="mini">
                       <tr><th>Wer</th><th>Modell (Max)</th><th>Bedingung nächste Woche</th></tr>
                       <tr><td>KH</td><td>Vollzeit (5)</td><td>Wunsch: Sa frei</td></tr>
                       <tr><td>EL</td><td>Vollzeit (5)</td><td>fest: Do nur F oder frei</td></tr>
                       <tr><td>MA</td><td>Vollzeit (5)</td><td>flexibel · gern Langschicht L</td></tr>
                       <tr><td>MS</td><td>Teilzeit (3)</td><td>fest: nur F (Kinder)</td></tr>
                       <tr><td>NE</td><td>Minijob (2)</td><td>fest: nur Fr und Sa möglich</td></tr>
                       <tr><td>BL</td><td>Azubi (4)</td><td>Di Berufsschule (BS)</td></tr>
                       <tr><td>TO</td><td>Azubi (4)</td><td>Do Berufsschule (BS)</td></tr>
                     </table>`
            },
            {
              style: "accent",
              kicker: "Merke",
              title: "Erst Sperren und Pflichten, dann Wünsche.",
              body: `<p>Trage zuerst BS und feste Sperren ein. Danach den Samstag besetzen. Erst dann prüfen, ob Wünsche passen.</p>`
            }
          ]
        },
        {
          type: "cloze",
          title: "A1 · Vier Modelle unterscheiden",
          prompt: "Vier Wörter passen nicht.",
          hints: [
            "Wer bis 5 Tage arbeitet und auch L übernimmt, arbeitet in Vollzeit.",
            "Wer wegen der Berufsschule maximal 4 Betriebstage hat und nie ohne Fachkraft steht, macht eine Ausbildung."
          ],
          text: "Die vier Arbeitszeitmodelle im Team: {Vollzeit} bedeutet volle Arbeitszeit (bis 5 Tage) und übernimmt auch die Langschicht L. {Teilzeit} arbeitet weniger Stunden (max. 3 Tage) und hat oft feste Zeiten. Der {Minijob} ist eine geringfügige Beschäftigung (max. 2 Tage) für die Hilfe am Wochenende. Wer in der {Ausbildung} ist, lernt im Betrieb sowie in der Berufsschule (BS) und steht nie ohne Fachkraft.",
          distractors: ["Werkvertrag", "Probezeit", "Schichtzulage", "Überstunden"]
        },
        {
          type: "sort",
          title: "Pflicht oder Wunsch?",
          prompt: "Was ist im Einsatzplan zwingende Pflicht und was nur ein Wunsch?",
          hints: [
            "Gesetzliche Regeln (Pausen), Berufsschultage und feste Vertrags-/Betreuungsabsprachen sind Pflicht.",
            "Ein freier Samstag als Ausgleich oder eine Vorliebe für bestimmte Schichten sind zunächst Wünsche."
          ],
          categories: ["Pflicht (zwingend)", "Wunsch (wenn möglich)"],
          items: [
            { text: "Bastian (BL) geht dienstags zur Berufsschule (BS).", cat: 0 },
            { text: "Monika (MS) arbeitet wegen Kinderbetreuung nur F.", cat: 0 },
            { text: "Elif (EL) hat Donnerstag 16:00 Uhr einen festen Arzttermin.", cat: 0 },
            { text: "Nele (NE) kann nur freitags und samstags arbeiten.", cat: 0 },
            { text: "Bei Langschicht L sind 30 Min. Pause einzuhalten.", cat: 0 },
            { text: "Karl Herwig (KH) möchte am Samstag gern frei haben.", cat: 1 },
            { text: "Marco (MA) übernimmt gern eine Langschicht L.", cat: 1 }
          ]
        },
        {
          type: "quiz",
          title: "A5 a) · Störfall am Donnerstag",
          questions: [
            {
              q: "Am Donnerstag um 07:30 Uhr meldet sich Elif (EL) bis Samstag krank. Geplant war sie am <b>Do in F</b>. Mo–Mi hat MA (max. 5) 2 Tage gearbeitet, am Fr steht er in F, am Sa in S und am Do hat er frei. Wer übernimmt Do F?",
              hint: "Prüfe, wer Do noch frei hat, keine Sperre hat und unter max. 5 Tagen liegt.",
              options: [
                "Tom (TO) – als Azubi kann er einfach für Elif einspringen.",
                "Marco (MA) – er hat Donnerstag frei und kommt mit Do erst auf 5 von 5 Tagen.",
                "Nele (NE) – sie hat Donnerstag frei und noch freie Stunden."
              ],
              answer: 1,
              explain: "Marco (MA) hat Donnerstag frei, keine Absprache dagegen und liegt bei 4 verplanten Tagen (Mo, Mi, Fr, Sa) – mit Donnerstag erreicht er genau 5 Tage."
            },
            {
              q: "Warum darf Azubi <b>Tom (TO)</b> am Donnerstag nicht in F einspringen?",
              hint: "Was steht im Plan von Tom am Donnerstag (und in seiner Tage-Summe)?",
              options: [
                "Tom hat donnerstags Berufsschule (BS = Pflicht) und schon 4 von 4 Betriebstagen.",
                "Tom darf grundsätzlich nie in der Frühschicht arbeiten.",
                "In Do F stünde dann neben MS kein zweiter Azubi."
              ],
              answer: 0,
              explain: "Tom hat am Donnerstag Berufsschule (Pflicht) und bereits 4 Betriebstage (Mo, Di, Fr, Sa). Zwei Gründe sprechen gegen einen Einsatz."
            },
            {
              q: "Warum kommt <b>Nele (NE)</b> am Donnerstag nicht als Ersatz infrage?",
              hint: "Prüfe ihre feste Absprache und ihre Einsatztage am Fr und Sa.",
              options: [
                "Als Minijobberin darf sie nicht mit Monika Schmitz arbeiten.",
                "Weil Minijobber nur in der Spätschicht arbeiten dürfen.",
                "Feste Absprache „nur Fr/Sa möglich“ und mit Fr + Sa sind ihre 2 Tage bereits voll."
              ],
              answer: 2,
              explain: "Nele kann laut fester Absprache nur freitags und samstags und hat an Fr + Sa ihre maximal 2 Tage schon verplant."
            },
            {
              q: "Elif fehlt auch am <b>Samstag in F</b> (geplant waren dort nur EL, MS und BL). Was entsteht dadurch?",
              hint: "Wie viele Personen bleiben in Sa F und wie viele sind am Samstag Pflicht?",
              options: [
                "In Sa F fehlt die Fachkraft, weil MS ein Azubi ist.",
                "In Sa F bleiben nur 2 Personen (MS, BL) – am Samstag sind aber mind. 3 Pflicht.",
                "Gar nichts, 2 Personen genügen am Samstag."
              ],
              answer: 1,
              explain: "Ohne EL stehen nur noch MS und BL in Sa F (= 2 Personen). Am Samstag sind mindestens 3 Personen Pflicht."
            }
          ]
        },
        {
          type: "sentence",
          title: "A5 b) · Pflicht vor Wunsch erklären",
          case: `Durch Elifs Krankmeldung fehlt am Samstag eine 3. Person in F.<br>
                 Zwei Lösungen ohne Gesetzesverstoß stehen zur Wahl:<br>
                 • <b>Variante A:</b> Karl Herwig (KH) übernimmt Sa F (verzichtet auf seinen freien Samstag; dann 5 von 5 Tagen).<br>
                 • <b>Variante B:</b> Marco (MA) wechselt am Samstag von S auf <b>L</b> (09:30–18:00 Uhr, damit sind F und S jeweils zu dritt; KH bleibt frei).<br><br>
                 Erkläre den Unterschied zwischen Pflicht und Wunsch an diesem Beispiel.`,
          text: "Die Mindestbesetzung von {*3|2|4} Personen am Samstag ist eine zwingende {*Pflicht|Gefälligkeit}. Karl Herwigs freier Samstag ist dagegen nur ein {*Wunsch|Gesetz}. Wenn ein Störfall eintritt, geht die {*Pflicht|Vorliebe} immer vor. Ein Wunsch gilt nur, solange alle {*Planungsregeln|Extras} trotzdem erfüllt bleiben.",
          hints: [
            "Was muss am Samstag auf jeden Fall erreicht werden? 3 Personen pro Schicht = Pflicht.",
            "Karls freier Samstag war ein Wunsch – im Notfall muss er zurückstehen, wenn es sonst nicht klappt."
          ],
          explain: "Pflichten (Mindestbesetzung, Gesetz, feste Absprachen) sind unverhandelbar. Wünsche (freier Samstag) werden erfüllt, wenn sie die Pflichten nicht gefährden."
        },
        {
          type: "sentence",
          title: "A6 ★ · Empfehlung an Moritz Wagner",
          case: `Vergleiche beide Lösungen für den Samstag genau:<br>
                 • <b>Variante A:</b> Karl Herwig (KH) übernimmt Sa F (KH: 5 Tage, F: KH, MS, BL; S: MA, NE, TO bis 18:30 Uhr).<br>
                 • <b>Variante B:</b> Marco (MA) wechselt Sa S → Langschicht L (09:30–18:00 Uhr; MA hatte bereits am Mittwoch L!).<br><br>
                 Welche Variante empfiehlst du mit Blick auf <b>Arbeitsschutz, Kundenservice und Fairness</b>?`,
          text: "Für den Samstag empfehle ich {*Variante A (KH übernimmt Sa F)|Variante B (MA macht nochmal L)}. Beim Arbeitsschutz fällt auf, dass Marco in Variante B {*zwei Langschichten (Mi und Sa)|gar keine Pause} in einer Woche hätte. Beim Kundenservice bleiben in Variante B von 18:00 bis 18:30 Uhr nur {*zwei Kräfte (NE und Azubi TO)|alle sechs Kräfte} im Laden, weil L schon um {*18:00|18:30} Uhr endet. Für die Fairness bekommt Karl als Ausgleich {*nächsten Samstag frei|zwei Schichten am Stück}.",
          hints: [
            "Prüfe Variante B genau: Marco hatte am Mittwoch schon L (8 h Arbeit). Am Samstag bis 18:30 Uhr bleibt MA in L nur bis 18:00 Uhr.",
            "In Variante A sind bis Schichtende um 18:30 Uhr drei Personen in S (MA, NE, TO) voll im Verkauf."
          ],
          explain: "Variante A schützt Marco vor Überlastung (keine 2× Langschicht L), sichert bis 18:30 Uhr drei Verkaufskräfte im Laden und lässt sich fair über einen freien Samstag in der nächsten Woche ausgleichen."
        }
      ]
    },

    /* ══════════════ LERNKARTEN ══════════════ */
    {
      id: "lernkarten",
      group: "Wiederholen",
      title: "Lernkarten",
      kicker: "LS 3.1 · Begriffe",
      minutes: 10,
      steps: [
        {
          type: "cards",
          title: "Lernkarten · Personaleinsatz",
          cards: [
            { front: "§ 3 ArbZG (Arbeitszeit pro Tag)", back: "Werktäglich höchstens 8 Stunden (ohne Pausen). Bis 10 Stunden nur mit Ausgleich auf im Schnitt 8 h in 6 Monaten." },
            { front: "§ 4 ArbZG (Ruhepausen)", back: "Bei mehr als 6 Stunden Arbeit mind. 30 Min. Pause. Bei mehr als 9 Stunden mind. 45 Min. Pause. Genau 6 h = 0 Min. Pflicht." },
            { front: "§ 5 ArbZG (Ruhezeit)", back: "Nach Arbeitsende mindestens 11 Stunden ununterbrochene Ruhezeit bis zum nächsten Arbeitsbeginn." },
            { front: "§§ 9–10 ArbZG (Sonntag)", back: "Sonntagsarbeit ist grundsätzlich verboten. Ausnahmen regelt § 10 ArbZG." },
            { front: "Arbeitszeit berechnen", back: "Arbeitszeit = Zeit im Laden minus Pause. Pausen zählen nicht als Arbeitszeit." },
            { front: "Frühschicht F & Spätschicht S", back: "F = 09:30–15:30 Uhr (6 h) · S = 12:30–18:30 Uhr (6 h). Überlappung von 12:30–15:30 Uhr. Höchstens 1 Schicht je Tag." },
            { front: "Langschicht L", back: "09:30–18:00 Uhr: 8,5 h im Laden − 30 Min. Pause = 8 h Arbeit. Nur für Vollzeit; zählt in F und S mit, endet aber um 18:00 Uhr." },
            { front: "Besetzung im Verkauf", back: "Montag bis Freitag mindestens 2 Personen je Schicht. Am verkaufsoffenen Samstag mindestens 3 Personen je Schicht." },
            { front: "Azubi-Schutz im Einsatzplan", back: "Auszubildende (BL, TO) stehen nie ohne Fachkraft in derselben Schicht. Fachkräfte sind alle außer den Azubis." },
            { front: "Vier Modelle der Arbeit", back: "Vollzeit (max. 5 Tage), Teilzeit (max. 3 Tage), Minijob (max. 2 Tage), Ausbildung (Betrieb + Berufsschule BS, hier max. 4 Betriebstage)." },
            { front: "Pflicht vs. Wunsch", back: "Pflicht (Gesetz, Berufsschule, feste Absprachen, Mindestbesetzung) geht immer vor Wunsch (z. B. freier Samstag)." },
            { front: "Prüfprotokoll (4 Punkte)", back: "1. Besetzung je Schicht · 2. Azubis mit Fachkraft · 3. Einsatztage im Rahmen · 4. Keine Schicht über 6 h ohne Pause." },
            { front: "Störfall / Krankmeldung", back: "Prüfen: 1. Wer hat frei? 2. Wer hat noch Einsatztage frei? 3. Ist ein Azubi betroffen → Fachkraft nötig!" },
            { front: "Kriterien für Abwägung (A6)", back: "Bei Varianten im Störfall abwägen nach Arbeitsschutz (Belastung), Kundenservice (Besetzung bis Schichtende) und Fairness." }
          ]
        }
      ]
    }
  ]
});
