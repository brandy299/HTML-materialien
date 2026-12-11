/* ============================================================
   KURS: GPU · HS1Y – Klausurtrainer Preisbildung
   Lernfeld 1.2 · Modellunternehmen Mediaworld e. K.
   Quelle: Arbeitsblatt „Klausurtrainer: Preisbildung“ (Lehrkraft Brand), 4 Stationen:
     A1 Grundrichtungen · A2 Zuschlag & Faktor · A3 Preissenkung · A4 Preisauszeichnung
   Ergänzt den Kurs „Preisbildung“ (gpu-preisbildung): dort wird erklärt, hier wird für die Klausur geübt.
   Abschluss-Check: eigene Aufgaben mit anderen Zahlen (die Punkte sind ein Vorschlag, 25 P.)
   ============================================================ */

LERNRAUM.subjects.push({
  id: "gpu-klausurtrainer-preisbildung",
  fach: "GPU",
  added: "2026-12-11",
  name: "Klausurtrainer Preisbildung",
  course: "GPU · HS1Y",
  glyph: "K",
  color: "#0ea5e9",
  company: "Mediaworld e. K.",
  description: "Klausurtraining zur Preisbildung: vier Stationen (Grundrichtungen, Zuschlag und Faktor, Preissenkung, Preisauszeichnung), Lernkarten und ein Abschluss-Check mit Note.",
  topics: [

    /* ---------------------------------------------------------- */
    {
      id: "start",
      group: "Start",
      title: "So nutzt du den Trainer",
      kicker: "Klausurtrainer · Überblick",
      minutes: 4,
      help: `<h3>Dein Weg</h3>
             <p>Fang mit der Station an, bei der du dich am unsichersten fühlst. Zum Schluss kommt der Abschluss-Check.</p>
             <p class="note">Noch mal alles erklärt? Im Kurs „Preisbildung“ (Mediaworld) findest du die ausführlichen Lektionen.</p>`,
      steps: [
        {
          type: "slides",
          title: "Vier Stationen für die Klausur",
          slides: [
            {
              style: "dark",
              kicker: "Klausurtrainer · Preisbildung",
              title: "Vier Aufgaben, vier Stationen",
              body: `<p>Dieser Trainer folgt der Klausur. Jede Klausuraufgabe hat eine Station, in der du sie übst.</p>
                     <dl class="terms">
                       <dt>A1 · Station 1</dt><dd>Grundrichtungen: kosten-, nachfrage- oder konkurrenzorientiert</dd>
                       <dt>A2 · Station 2</dt><dd>Zuschlag und Faktor: vorwärts und rückwärts rechnen</dd>
                       <dt>A3 · Station 3</dt><dd>Preissenkung: Umsatz und Gewinn vergleichen, entscheiden</dd>
                       <dt>A4 · Station 4</dt><dd>Preisauszeichnung: Schilder prüfen, Grundpreis berechnen</dd>
                     </dl>`
            },
            {
              kicker: "So gehst du vor",
              title: "Erst die schwächste Station",
              body: `<ul><li>Starte mit der Station, die im Live-Quiz am schlechtesten lief.</li>
                     <li>Jede Station: kurz erklärt, dann Aufgaben wie in der Klausur, dann Aufgaben mit neuen Zahlen.</li>
                     <li>Mit ★ markierte Aufgaben sind schwerer.</li>
                     <li>Der ?-Knopf zeigt Tipps. Probiere erst allein.</li></ul>
                     <p class="note">Am Ende jeder Station: Kann-Liste ehrlich ausfüllen.</p>`
            },
            {
              style: "accent",
              kicker: "Zum Schluss",
              title: "Abschluss-Check",
              body: `<p>25 Punkte, neue Zahlen, am Ende mit Note. Erst machen, wenn alle vier Stationen sitzen.</p>`
            }
          ]
        }
      ]
    },

    /* ---------------------------------------------------------- */
    /* STATION 1 · GRUNDRICHTUNGEN                                 */
    /* ---------------------------------------------------------- */
    {
      id: "station-1-grundrichtungen",
      group: "Stationen",
      title: "Station 1 · Grundrichtungen",
      kicker: "A1 · Niveau I · ca. 5 Min.",
      minutes: 10,
      help: `<h3>Wer bestimmt den Preis?</h3>
             <ul><li><strong>kostenorientiert:</strong> die eigenen Kosten (Einkauf, Miete, Löhne) plus Gewinn</li>
             <li><strong>nachfrageorientiert:</strong> die Kunden – viele wollen etwas, dann darf es mehr kosten</li>
             <li><strong>konkurrenzorientiert:</strong> die anderen Händler – ihr Preis ist der Maßstab</li></ul>
             <p class="note">Frage dich immer: Woran orientiert sich der Preis?</p>`,
      steps: [
        {
          type: "slides",
          title: "Drei Grundrichtungen",
          slides: [
            {
              kicker: "Grundwissen",
              title: "Woran orientiert sich der Preis?",
              body: `<dl class="terms">
                       <dt>kostenorientiert</dt><dd>Der Betrieb rechnet seine Kosten zusammen und schlägt Gewinn auf.</dd>
                       <dt>nachfrageorientiert</dt><dd>Der Betrieb schaut auf die Kunden: Wie gefragt ist die Ware?</dd>
                       <dt>konkurrenzorientiert</dt><dd>Der Betrieb schaut auf die Preise der anderen Händler.</dd>
                     </dl>`
            },
            {
              kicker: "Signalwörter",
              title: "So erkennst du es",
              body: `<div class="pair">
                       <div><b>Kosten</b>Einkaufspreis, Miete, Löhne, Gewinn aufschlagen</div>
                       <div><b>Nachfrage</b>beliebt, gefragt, kaum Interessenten, Saison</div>
                       <div><b>Konkurrenz</b>der Shop gegenüber, Mitbewerber, ziehen mit, nicht teurer als</div>
                     </div>
                     <p class="note">Ein Beispiel: „Zu Ostern sind Schokohasen sehr gefragt, wir erhöhen den Preis.“ → nachfrageorientiert.</p>`
            }
          ]
        },
        {
          type: "sort",
          title: "A1 · Aussagen bei Mediaworld e. K.",
          prompt: "Welche Grundrichtung steckt in der Aussage?",
          hints: ["Wer bestimmt den Preis? Die eigenen Kosten, die Kunden oder die anderen Händler?", "Achte auf Signalwörter wie „Shop gegenüber“, „beliebt“ oder „Einkaufspreis, Miete, Löhne“."],
          categories: ["kostenorientiert", "nachfrageorientiert", "konkurrenzorientiert"],
          items: [
            { text: "„Der Shop gegenüber senkt den Preis für Ladekabel. Wir ziehen mit.“", cat: 2 },
            { text: "„Kurz vor Weihnachten sind Gaming-Headsets sehr beliebt. Wir können mehr verlangen.“", cat: 1 },
            { text: "„Wir rechnen Einkaufspreis, Miete und Löhne zusammen und schlagen 20 % Gewinn auf.“", cat: 0 },
            { text: "„Unser Preis darf nicht höher sein als der Preis im Online-Shop.“", cat: 2 }
          ]
        },
        {
          type: "sort",
          title: "Noch mehr Aussagen",
          prompt: "Welche Grundrichtung steckt in der Aussage?",
          hints: ["Suche das Signalwort: Kosten, Kunden oder Konkurrenz?"],
          categories: ["kostenorientiert", "nachfrageorientiert", "konkurrenzorientiert"],
          items: [
            { text: "„Powerbanks sind im Sommerurlaub sehr gefragt. Wir erhöhen den Preis.“", cat: 1 },
            { text: "„Bezugspreis plus 35 % Zuschlag, so legen wir den Preis fest.“", cat: 0 },
            { text: "„Der Mitbewerber verkauft die Maus für 19,99 €. Wir gehen auf 19,99 €.“", cat: 2 },
            { text: "„Kaum jemand will den alten Drucker. Wir senken den Preis.“", cat: 1 },
            { text: "„Unsere Kosten pro Stück liegen bei 8 €. Wir verlangen 10 €.“", cat: 0 },
            { text: "„Bei der Konkurrenz kostet das Kabel weniger. Wir passen uns an.“", cat: 2 }
          ]
        },
        {
          type: "quiz",
          title: "Kurz-Check",
          questions: [
            {
              q: "Mediaworld rechnet: Einkaufspreis 12 € + Kosten 3 € + Gewinn 2 € = 17 €. Welche Richtung ist das?",
              hint: "Wer bestimmt den Preis hier?",
              options: ["kostenorientiert", "nachfrageorientiert", "konkurrenzorientiert"],
              answer: 0,
              explain: "Der Preis entsteht aus den eigenen Kosten plus Gewinn."
            },
            {
              q: "Warum steigen Preise für Sonnenbrillen im Sommer oft?",
              hint: "Wer will die Ware gerade?",
              options: ["Die Nachfrage ist hoch.", "Die Konkurrenz schließt.", "Die Miete steigt jeden Monat."],
              answer: 0,
              explain: "Viele Kunden wollen Sonnenbrillen: Die Nachfrage bestimmt den Preis."
            }
          ]
        },
        {
          type: "selfcheck",
          title: "Kann-Liste",
          items: ["Ich kann die drei Grundrichtungen erkennen.", "Ich kann Signalwörter in Aussagen finden."]
        }
      ]
    },

    /* ---------------------------------------------------------- */
    /* STATION 2 · ZUSCHLAG & FAKTOR                               */
    /* ---------------------------------------------------------- */
    {
      id: "station-2-zuschlag-faktor",
      group: "Stationen",
      title: "Station 2 · Zuschlag und Faktor",
      kicker: "A2 · Niveau I–II · ca. 8 Min.",
      minutes: 15,
      help: `<h3>Umrechnen</h3>
             <p class="formula">Faktor = 1 + Zuschlag ÷ 100<br>Zuschlag = (Faktor − 1) × 100</p>
             <h3>Preise berechnen</h3>
             <p class="formula">Verkaufspreis = Bezugspreis × Faktor<br>Bezugspreis = Verkaufspreis ÷ Faktor</p>
             <p class="note">Die 1 im Faktor ist der Bezugspreis selbst. Faktor 1,50 heißt 50 % Zuschlag. „Mal“ macht man mit „geteilt durch“ rückgängig.</p>`,
      steps: [
        {
          type: "slides",
          title: "Zuschlag und Faktor",
          slides: [
            {
              kicker: "Grundwissen",
              title: "Zwei Wege zum gleichen Preis",
              body: `<p>Beispiel mit anderen Zahlen: Zuschlag <strong>20 %</strong>.</p>
                     <table class="scheme">
                       <tr><td>Zuschlag → Faktor: 1 + 20 ÷ 100</td><td>1,20</td></tr>
                       <tr><td>Faktor → Zuschlag: (1,20 − 1) × 100</td><td>20 %</td></tr>
                     </table>
                     <p class="note">Die 1 steht für den Bezugspreis selbst.</p>`
            },
            {
              kicker: "Vorwärts und rückwärts",
              title: "Mal – und das Gegenteil",
              body: `<div class="pair">
                       <div><b>vorwärts</b>Bezugspreis 50 € × Faktor 1,20 = <strong>60 €</strong> Verkaufspreis</div>
                       <div><b>rückwärts</b>Verkaufspreis 60 € ÷ Faktor 1,20 = <strong>50 €</strong> Bezugspreis</div>
                     </div>`
            },
            {
              style: "accent",
              kicker: "Typische Falle",
              title: "Nicht einfach Prozent abziehen",
              body: `<p>Rückwärts nie „Verkaufspreis − Zuschlag in %“ rechnen. Der Zuschlag gehört zum <strong>Bezugspreis</strong>, nicht zum Verkaufspreis. Darum immer durch den Faktor teilen.</p>`
            }
          ]
        },
        {
          type: "calc",
          title: "A2 a) · Fehlende Werte",
          decimals: 2,
          case: `Rechne um. Faktor mit zwei Nachkommastellen, Zuschlag in ganzen Prozent.`,
          rows: [
            { label: "Zuschlag 30 % → Faktor", value: 1.3 },
            { label: "Zuschlag 75 % → Faktor", value: 1.75 },
            { label: "Faktor 1,45 → Zuschlag in %", value: 45, dec: 0 },
            { label: "Faktor 1,80 → Zuschlag in %", value: 80, dec: 0 }
          ],
          hints: ["Zuschlag → Faktor: 30 % sind 0,30. Dazu kommt die 1.", "Faktor → Zuschlag: erst 1 abziehen, dann mal 100."],
          result: "30 % → 1,30 · 75 % → 1,75 · 1,45 → 45 % · 1,80 → 80 %."
        },
        {
          type: "calc",
          title: "A2 b) · Verkaufspreis Kopfhörer",
          decimals: 2,
          case: `Kopfhörer: Bezugspreis <b>35,00 €</b>, Faktor <b>1,40</b>.`,
          rows: [
            { label: "Bezugspreis", value: 35 },
            { label: "× Faktor 1,40 = Verkaufspreis", value: 49, sum: true }
          ],
          hints: ["Verkaufspreis = Bezugspreis × Faktor."],
          result: "35,00 € × 1,40 = 49,00 €."
        },
        {
          type: "calc",
          title: "A2 c) · Bezugspreis Tablet",
          decimals: 2,
          case: `Tablet: Verkaufspreis <b>270,00 €</b>, Faktor <b>1,50</b>. Wie hoch ist der Bezugspreis?`,
          rows: [
            { label: "Verkaufspreis", value: 270 },
            { label: "÷ Faktor 1,50 = Bezugspreis", value: 180, sum: true }
          ],
          hints: ["Welche Rechenart macht „mal“ rückgängig?", "Verkaufspreis ÷ Faktor."],
          result: "270,00 € ÷ 1,50 = 180,00 €."
        },
        {
          type: "sentence",
          title: "A2 d) ★ · Bastians Fehler",
          case: `Bastian rechnet bei c): 270,00 € − 50 % = 135,00 €. Erkläre seinen Fehler.`,
          text: "Der Zuschlag von 50 % bezieht sich auf den {*Bezugspreis|Verkaufspreis}. Bastian hat die 50 % aber vom {*Verkaufspreis|Bezugspreis} abgezogen. Richtig ist: Verkaufspreis {*geteilt durch|mal} Faktor 1,50. Das ergibt {*180,00 €|135,00 €}.",
          hints: ["Wofür steht die 1 im Faktor?", "Rückwärts rechnest du mit dem Faktor, nicht mit Prozent."],
          explain: "Der Verkaufspreis ist 150 % des Bezugspreises. Darum wird durch 1,50 geteilt. Bastians 135,00 € wären nur die Hälfte des Verkaufspreises."
        },
        {
          type: "calc",
          title: "Noch eine Runde · neue Zahlen",
          decimals: 2,
          case: `Maus: Bezugspreis <b>16,00 €</b>, Faktor <b>1,25</b>.<br>Monitor: Verkaufspreis <b>180,00 €</b>, Faktor <b>1,20</b>.`,
          rows: [
            { label: "Maus: Verkaufspreis", value: 20, sum: true },
            { label: "Monitor: Bezugspreis", value: 150, sum: true },
            { label: "Faktor 1,25 → Zuschlag in %", value: 25, dec: 0 }
          ],
          hints: ["Maus: 16,00 × 1,25.", "Monitor: 180,00 ÷ 1,20.", "Faktor 1,25: 1 abziehen, mal 100."],
          result: "Maus 20,00 € · Monitor 150,00 € · Zuschlag 25 %."
        },
        {
          type: "selfcheck",
          title: "Kann-Liste",
          items: ["Ich kann Zuschlag und Faktor ineinander umrechnen.", "Ich kann vorwärts rechnen: Bezugspreis × Faktor.", "Ich kann rückwärts rechnen: Verkaufspreis ÷ Faktor."]
        }
      ]
    },

    /* ---------------------------------------------------------- */
    /* STATION 3 · PREISSENKUNG                                    */
    /* ---------------------------------------------------------- */
    {
      id: "station-3-preissenkung",
      group: "Stationen",
      title: "Station 3 · Preissenkung",
      kicker: "A3 · Niveau II–III · ca. 8 Min.",
      minutes: 15,
      help: `<h3>Rechnen</h3>
             <p class="formula">Umsatz = Preis × Menge<br>Stückgewinn = Preis − Bezugspreis<br>Gesamtgewinn = Stückgewinn × Menge<br>Mindestmenge = alter Gewinn ÷ neuer Stückgewinn (aufrunden)</p>
             <p class="note">Entscheidend ist der Gewinn, nicht der Umsatz. Mehr Umsatz kann trotzdem weniger Gewinn heißen.</p>`,
      steps: [
        {
          type: "slides",
          title: "Lohnt sich die Preissenkung?",
          slides: [
            {
              kicker: "Beispiel mit anderen Zahlen",
              title: "Powerbank: Einkauf 10 €",
              body: `<table class="scheme">
                       <tr><td></td><td><b>alt 15 €</b></td><td><b>neu 13 €</b></td></tr>
                       <tr><td>Menge pro Woche</td><td>40</td><td>45</td></tr>
                       <tr><td>Umsatz</td><td>600 €</td><td>585 €</td></tr>
                       <tr><td>Stückgewinn</td><td>5 €</td><td>3 €</td></tr>
                       <tr class="sum"><td>Gesamtgewinn</td><td>200 €</td><td>135 €</td></tr>
                     </table>`
            },
            {
              kicker: "Entscheiden",
              title: "Der Gewinn zählt",
              body: `<p>Im Beispiel verkauft der Betrieb mehr Stück, aber der Gewinn sinkt von 200 € auf 135 €. Die Preissenkung lohnt sich <strong>nicht</strong>.</p>
                     <p class="note">Antwortsatz: „Die Preissenkung lohnt sich (nicht), weil der Gesamtgewinn von … auf … steigt (sinkt).“</p>`
            },
            {
              style: "accent",
              kicker: "Merke",
              title: "Stückgewinn × Menge",
              body: `<p>Pro Stück bleibt weniger. Die Menge muss das ausgleichen.</p>`
            }
          ]
        },
        {
          type: "calc",
          title: "A3 a) · USB-C-Ladegerät",
          decimals: 2,
          case: `Einkauf <b>12,00 €</b>. Bisher: <b>20,00 €</b>, <b>50</b> Stück pro Woche. Geplant: <b>18,00 €</b>, dann <b>60</b> Stück pro Woche.`,
          rows: [
            { label: "Alter Preis: Umsatz", value: 1000 },
            { label: "Alter Preis: Stückgewinn", value: 8 },
            { label: "Alter Preis: Gesamtgewinn", value: 400, sum: true },
            { label: "Neuer Preis: Umsatz", value: 1080 },
            { label: "Neuer Preis: Stückgewinn", value: 6 },
            { label: "Neuer Preis: Gesamtgewinn", value: 360, sum: true }
          ],
          hints: ["Umsatz = Preis × Stück. 20 × 50 und 18 × 60.", "Stückgewinn = Preis minus Bezugspreis (12,00 €).", "Gesamtgewinn = Stückgewinn × Stück."],
          result: "Alt: 1.000 € Umsatz, 400 € Gewinn. Neu: 1.080 € Umsatz, 360 € Gewinn."
        },
        {
          type: "sentence",
          title: "A3 b) · Entscheidung",
          case: `Lohnt sich die Preissenkung? Begründe mit dem Gewinn.`,
          text: "Die Preissenkung lohnt sich {*nicht|doch}, weil der Gesamtgewinn von 400,00 € auf 360,00 € {*sinkt|steigt}. Der Umsatz ist zwar {*höher|niedriger}, aber pro Stück bleiben nur noch {*6,00 €|8,00 €}.",
          hints: ["Vergleiche die beiden Gesamtgewinne.", "Entscheidend ist der Gewinn, nicht der Umsatz."],
          explain: "Der Gewinn sinkt um 40,00 €. Mehr Umsatz allein hilft nicht."
        },
        {
          type: "calc",
          title: "A3 c) ★ · Mindestmenge",
          decimals: 2,
          case: `Wie viele Ladegeräte müsste Mediaworld e. K. zum neuen Preis (18,00 €) <b>mindestens</b> pro Woche verkaufen, damit der Gewinn größer ist als vorher? Runde auf ganze Stück <b>auf</b>.`,
          rows: [
            { label: "Alter Gesamtgewinn", value: 400 },
            { label: "Neuer Stückgewinn", value: 6 },
            { label: "400 ÷ 6 =", value: 66.67 },
            { label: "Mindestmenge in Stück (aufrunden)", value: 67, dec: 0, sum: true }
          ],
          hints: ["Welchen Gewinn willst du übertreffen? Teile ihn durch den neuen Stückgewinn.", "Aufrunden: 66,67 Stück gibt es nicht, 66 Stück reichen noch nicht."],
          result: "67 Stück bringen 402,00 € Gewinn, mehr als 400,00 €."
        },
        {
          type: "calc",
          title: "Noch eine Runde · neue Zahlen",
          decimals: 2,
          case: `Headset, Einkauf <b>20,00 €</b>. Bisher: <b>30,00 €</b>, <b>40</b> Stück pro Woche. Geplant: <b>27,00 €</b>, dann <b>50</b> Stück pro Woche.`,
          rows: [
            { label: "Alter Gesamtgewinn", value: 400, sum: true },
            { label: "Neuer Gesamtgewinn", value: 350, sum: true },
            { label: "Mindestmenge zum neuen Preis (aufrunden)", value: 58, dec: 0 }
          ],
          hints: ["Alt: (30 − 20) × 40. Neu: (27 − 20) × 50.", "400 ÷ 7 = 57,14. Aufrunden."],
          result: "Lohnt sich nicht (350 € < 400 €). Es müssten mindestens 58 Stück sein."
        },
        {
          type: "selfcheck",
          title: "Kann-Liste",
          items: ["Ich kann Umsatz, Stückgewinn und Gesamtgewinn berechnen.", "Ich kann über eine Preissenkung entscheiden und mit dem Gewinn begründen.", "Ich kann die Mindestmenge ausrechnen."]
        }
      ]
    },

    /* ---------------------------------------------------------- */
    /* STATION 4 · PREISAUSZEICHNUNG                               */
    /* ---------------------------------------------------------- */
    {
      id: "station-4-preisauszeichnung",
      group: "Stationen",
      title: "Station 4 · Preisauszeichnung",
      kicker: "A4 · Niveau II · ca. 8 Min.",
      minutes: 15,
      help: `<h3>Das gehört aufs Schild</h3>
             <ul><li><strong>Endpreis:</strong> inklusive Mehrwertsteuer. „zzgl. MwSt.“ ist falsch.</li>
             <li><strong>Grundpreis:</strong> bei Waren nach Menge (ml, g, l, kg) zusätzlich: Preis je Liter oder je kg.</li></ul>
             <p class="formula">Grundpreis je Liter = Preis × (1.000 ml ÷ Menge in ml)<br>Grundpreis je kg = Preis × (1.000 g ÷ Menge in g)</p>
             <p class="note">Bei einer Tastatur oder einer Maus gibt es keinen Grundpreis.</p>`,
      steps: [
        {
          type: "slides",
          title: "Preisschilder",
          slides: [
            {
              kicker: "Grundwissen",
              title: "Endpreis und Grundpreis",
              body: `<dl class="terms">
                       <dt>Endpreis</dt><dd>Das zahlt die Kundin an der Kasse, inklusive Mehrwertsteuer.</dd>
                       <dt>Grundpreis</dt><dd>Preis für 1 Liter oder 1 kg. So kann man Packungen vergleichen.</dd>
                     </dl>
                     <p class="note">Nur bei Waren, die nach Menge verkauft werden (Flüssigkeiten, Pulver …).</p>`
            },
            {
              kicker: "Beispiel mit anderen Zahlen",
              title: "Spülmittel, 500 ml, 2,00 €",
              body: `<table class="scheme">
                       <tr><td>Wie oft passen 500 ml in 1.000 ml?</td><td>2-mal</td></tr>
                       <tr class="sum"><td>2,00 € × 2 =</td><td>4,00 € je Liter</td></tr>
                     </table>
                     <p class="note">Bei 400 ml: 1.000 ÷ 400 = 2,5. Dann Preis × 2,5.</p>`
            }
          ]
        },
        {
          type: "quiz",
          title: "A4 a) · Sind die Schilder richtig?",
          questions: [
            {
              q: "Schild A: „Funkmaus · 19,90 € zzgl. MwSt.“",
              hint: "Was zahlt die Kundin an der Kasse?",
              options: ["richtig", "falsch: Der Endpreis inklusive MwSt. fehlt (so: 19,90 € inkl. MwSt. oder der höhere Endpreis).", "falsch: Es fehlt der Grundpreis."],
              answer: 1,
              explain: "Auf ein Schild gehört der Endpreis inklusive Mehrwertsteuer. „zzgl. MwSt.“ nennt nur den Nettopreis. Einen Grundpreis gibt es bei einer Maus nicht."
            },
            {
              q: "Schild B: „Glasreiniger, 500 ml · 4,50 € inkl. MwSt.“",
              hint: "Glasreiniger wird nach Menge verkauft.",
              options: ["richtig", "falsch: Der Endpreis fehlt.", "falsch: Der Grundpreis fehlt (9,00 € je Liter)."],
              answer: 2,
              explain: "Bei Flüssigkeiten muss der Grundpreis stehen: 4,50 € × 2 = 9,00 € je Liter."
            },
            {
              q: "Schild C: „Tastatur · 29,99 € inkl. MwSt.“",
              hint: "Prüfe Endpreis und Grundpreis.",
              options: ["richtig: Endpreis steht da, ein Grundpreis ist hier nicht nötig.", "falsch: Es fehlt der Grundpreis.", "falsch: Es fehlt der Nettopreis."],
              answer: 0,
              explain: "Eine Tastatur wird als Stück verkauft, deshalb kein Grundpreis. Der Endpreis inklusive MwSt. steht auf dem Schild."
            }
          ]
        },
        {
          type: "calc",
          title: "A4 b) · Grundpreise",
          decimals: 2,
          case: `Berechne den Grundpreis.<br>Kontaktspray, <b>400 ml</b>: <b>6,00 €</b> → je Liter<br>Reinigungsgel, <b>250 g</b>: <b>3,00 €</b> → je kg`,
          rows: [
            { label: "Kontaktspray: 1.000 ÷ 400 =", value: 2.5 },
            { label: "Kontaktspray: € je Liter", value: 15, sum: true },
            { label: "Reinigungsgel: 1.000 ÷ 250 =", value: 4 },
            { label: "Reinigungsgel: € je kg", value: 12, sum: true }
          ],
          hints: ["Wie oft passen 400 ml in 1.000 ml?", "Preis mal diese Zahl.", "250 g sind ein Viertel von 1 kg."],
          result: "Kontaktspray 15,00 € je Liter, Reinigungsgel 12,00 € je kg."
        },
        {
          type: "calc",
          title: "Noch eine Runde · neue Zahlen",
          decimals: 2,
          case: `Shampoo, <b>250 ml</b>: <b>2,50 €</b> → je Liter<br>Reis, <b>500 g</b>: <b>1,80 €</b> → je kg`,
          rows: [
            { label: "Shampoo: € je Liter", value: 10, sum: true },
            { label: "Reis: € je kg", value: 3.6, sum: true }
          ],
          hints: ["250 ml: 4-mal in 1 Liter.", "500 g: 2-mal in 1 kg."],
          result: "Shampoo 10,00 € je Liter, Reis 3,60 € je kg."
        },
        {
          type: "selfcheck",
          title: "Kann-Liste",
          items: ["Ich kann Preisschilder prüfen.", "Ich weiß, wann ein Grundpreis nötig ist.", "Ich kann Grundpreise je Liter und je kg berechnen."]
        }
      ]
    },

    /* ---------------------------------------------------------- */
    {
      id: "lernkarten",
      group: "Wiederholen",
      title: "Lernkarten",
      kicker: "Begriffe und Formeln",
      minutes: 6,
      steps: [
        {
          type: "cards",
          title: "Preisbildung · Karten",
          cards: [
            { front: "kostenorientierte Preisbildung", back: "Der Preis entsteht aus den eigenen Kosten plus Gewinn." },
            { front: "nachfrageorientierte Preisbildung", back: "Der Preis richtet sich danach, wie gefragt die Ware ist." },
            { front: "konkurrenzorientierte Preisbildung", back: "Der Preis richtet sich nach den Preisen der anderen Händler." },
            { front: "Kalkulationsfaktor", back: "Verkaufspreis ÷ Bezugspreis. Verkaufspreis = Bezugspreis × Faktor." },
            { front: "Zuschlag → Faktor", back: "Faktor = 1 + Zuschlag ÷ 100. Aus 30 % wird 1,30." },
            { front: "Faktor → Zuschlag", back: "Zuschlag = (Faktor − 1) × 100. Aus 1,45 werden 45 %." },
            { front: "Bezugspreis rückwärts", back: "Verkaufspreis ÷ Faktor. Nicht einfach Prozent abziehen." },
            { front: "Umsatz", back: "Preis × Menge." },
            { front: "Stückgewinn", back: "Verkaufspreis − Bezugspreis." },
            { front: "Mindestmenge nach Preissenkung", back: "Alter Gewinn ÷ neuer Stückgewinn, aufrunden." },
            { front: "Endpreis", back: "Preis inklusive Mehrwertsteuer. Das zahlt man an der Kasse." },
            { front: "Grundpreis", back: "Preis je Liter oder je kg. Macht Packungen vergleichbar." }
          ]
        }
      ]
    },

    /* ---------------------------------------------------------- */
    /* ABSCHLUSS-CHECK                                             */
    /* ---------------------------------------------------------- */
    {
      id: "abschluss-check",
      group: "Abschluss",
      title: "Abschluss-Check · mit Erklärungen",
      kicker: "Geführt · 25 P. · mit Note",
      minutes: 25,
      exam: {
        guided: true,
        minutes: 25,
        tools: "Taschenrechner",
        situation: `<p>Mediaworld e. K. legt Preise fest. In vier Aufgaben zeigst du, was du aus den Stationen kannst.</p>
                    <p>Du bekommst nach jeder Aufgabe eine Rückmeldung und am Ende Punkte und eine Note.</p>`,
        grading: [[90, "1", "sehr gut"], [76, "2", "gut"], [63, "3", "befriedigend"], [50, "4", "ausreichend"], [30, "5", "mangelhaft"], [0, "6", "ungenügend"]]
      },
      help: `<h3>Das brauchst du</h3>
             <ul><li>Drei Grundrichtungen: kosten-, nachfrage-, konkurrenzorientiert</li>
             <li>Faktor = 1 + Zuschlag ÷ 100 · Verkaufspreis = Bezugspreis × Faktor · rückwärts durch den Faktor teilen</li>
             <li>Gewinn = Stückgewinn × Menge · Mindestmenge aufrunden</li>
             <li>Endpreis inkl. MwSt. · Grundpreis je Liter / je kg</li></ul>`,
      steps: [
        {
          type: "sort",
          title: "A1 · Grundrichtungen (4 P.)",
          points: 4,
          review: "station-1-grundrichtungen",
          prompt: "Welche Grundrichtung steckt in der Aussage?",
          guide: [
            { kicker: "Aufgabe 1", title: "Woran orientiert sich der Preis?", body: `<p>Beispiel: „Zu Weihnachten sind Spielkonsolen sehr beliebt, wir verlangen mehr.“ Die Kunden bestimmen den Preis: <strong>nachfrageorientiert</strong>.</p>` },
            { style: "accent", kicker: "So gehst du vor", title: "Signalwort suchen", body: `<p>Kosten, Kunden oder Konkurrenz? Typische Fallen: „ziehen mit“ ist Konkurrenz, nicht Nachfrage.</p>` }
          ],
          categories: ["kostenorientiert", "nachfrageorientiert", "konkurrenzorientiert"],
          items: [
            { text: "„Der Online-Shop verkauft das Netzteil 5 € billiger. Wir passen unseren Preis an.“", cat: 2 },
            { text: "„Unsere Selbstkosten betragen 40 €. Wir schlagen 25 % Gewinn auf.“", cat: 0 },
            { text: "„Zum Schulstart sind Rucksäcke gefragt. Wir erhöhen den Preis.“", cat: 1 },
            { text: "„Unsere Preise liegen immer auf dem Niveau des Mitbewerbers.“", cat: 2 }
          ]
        },
        {
          type: "calc",
          title: "A2 · Zuschlag und Faktor (6 P.)",
          points: 6,
          review: "station-2-zuschlag-faktor",
          decimals: 2,
          guide: [
            { kicker: "Aufgabe 2", title: "Umrechnen und Preise berechnen", body: `<p>Beispiel: Zuschlag 20 % → Faktor 1,20. Bezugspreis 50 € × 1,20 = 60 € Verkaufspreis. Rückwärts: 60 € ÷ 1,20 = 50 €.</p>` },
            { style: "accent", kicker: "Typische Falle", title: "Nicht Prozent abziehen", body: `<p>Rückwärts immer durch den Faktor teilen, nicht „minus Zuschlag in Prozent“.</p>` }
          ],
          case: `Zuschlag 60 % → Faktor? Zuschlag 35 % → Faktor? Faktor 1,25 → Zuschlag? Faktor 1,90 → Zuschlag?<br>Dann: Bezugspreis <b>40,00 €</b>, Faktor <b>1,30</b> → Verkaufspreis? Verkaufspreis <b>156,00 €</b>, Faktor <b>1,30</b> → Bezugspreis?`,
          rows: [
            { label: "60 % → Faktor", value: 1.6 },
            { label: "35 % → Faktor", value: 1.35 },
            { label: "Faktor 1,25 → Zuschlag in %", value: 25, dec: 0 },
            { label: "Faktor 1,90 → Zuschlag in %", value: 90, dec: 0 },
            { label: "Verkaufspreis (40,00 € × 1,30)", value: 52, sum: true },
            { label: "Bezugspreis (156,00 € ÷ 1,30)", value: 120, sum: true }
          ],
          hints: ["Zuschlag → Faktor: 1 + Zuschlag ÷ 100.", "Faktor → Zuschlag: (Faktor − 1) × 100.", "Verkaufspreis = Bezugspreis × Faktor.", "Bezugspreis = Verkaufspreis ÷ Faktor."]
        },
        {
          type: "calc",
          title: "A3 a) · Preissenkung berechnen (6 P.)",
          points: 6,
          review: "station-3-preissenkung",
          decimals: 2,
          guide: [
            { kicker: "Aufgabe 3", title: "Umsatz und Gewinn", body: `<p>Beispiel: Einkauf 10 €, Verkauf 15 €, 40 Stück. Umsatz 600 €. Stückgewinn 5 €. Gesamtgewinn 200 €.</p>` },
            { style: "accent", kicker: "Typische Falle", title: "Gewinn ≠ Umsatz", body: `<p>Beim Stückgewinn den Bezugspreis abziehen. Erst dann mit der Menge malnehmen.</p>` }
          ],
          case: `Ein Headset kostet im Einkauf <b>15,00 €</b>. Bisher: <b>25,00 €</b>, <b>40</b> Stück pro Woche. Geplant: <b>22,00 €</b>, dann <b>50</b> Stück pro Woche.`,
          rows: [
            { label: "Alt: Umsatz", value: 1000 },
            { label: "Alt: Stückgewinn", value: 10 },
            { label: "Alt: Gesamtgewinn", value: 400, sum: true },
            { label: "Neu: Umsatz", value: 1100 },
            { label: "Neu: Stückgewinn", value: 7 },
            { label: "Neu: Gesamtgewinn", value: 350, sum: true }
          ],
          hints: ["Umsatz = Preis × Menge.", "Stückgewinn = Preis − 15,00 €.", "Gesamtgewinn = Stückgewinn × Menge."]
        },
        {
          type: "sentence",
          title: "A3 b) · Entscheidung (2 P.)",
          points: 2,
          review: "station-3-preissenkung",
          guide: [{ kicker: "Aufgabe 3 b)", title: "Mit dem Gewinn begründen", body: `<p>Vergleiche die beiden Gesamtgewinne. Ist der neue Gewinn kleiner, lohnt es sich nicht, auch wenn der Umsatz höher ist.</p>` }],
          case: `Lohnt sich die Preissenkung? Begründe mit dem Gewinn.`,
          text: "Die Preissenkung lohnt sich {*nicht|doch}, weil der Gesamtgewinn von 400,00 € auf 350,00 € {*sinkt|steigt}. Der Umsatz ist zwar {*höher|niedriger}.",
          hints: ["Vergleiche 400 € und 350 €."]
        },
        {
          type: "calc",
          title: "A3 c) ★ · Mindestmenge (2 P.)",
          points: 2,
          review: "station-3-preissenkung",
          decimals: 2,
          guide: [{ kicker: "Aufgabe 3 c)", title: "Wie viele Stück sind nötig?", body: `<p>Beispiel: alter Gewinn 200 €, neuer Stückgewinn 3 €. 200 ÷ 3 = 66,67. Es müssen mindestens <strong>67</strong> Stück sein (aufrunden).</p>` }],
          case: `Wie viele Headsets müsste Mediaworld zum neuen Preis (22,00 €) mindestens verkaufen, damit der Gewinn größer ist als vorher? Runde auf ganze Stück auf.`,
          rows: [
            { label: "400 ÷ 7 =", value: 57.14 },
            { label: "Mindestmenge in Stück", value: 58, dec: 0, sum: true }
          ],
          hints: ["Alter Gewinn ÷ neuer Stückgewinn.", "Aufrunden."]
        },
        {
          type: "quiz",
          title: "A4 a) · Preisschilder prüfen (3 P.)",
          points: 3,
          review: "station-4-preisauszeichnung",
          guide: [
            { kicker: "Aufgabe 4", title: "Endpreis und Grundpreis", body: `<p>Beispiel: „Mixer 49,00 € zzgl. MwSt.“ ist falsch (Endpreis fehlt). „Orangensaft 1 l · 1,50 € inkl. MwSt.“ passt: 1 Liter ist schon der Grundpreis.</p>` },
            { style: "accent", kicker: "So gehst du vor", title: "Zwei Fragen", body: `<p>1. Steht der Endpreis inklusive MwSt. da? 2. Wird die Ware nach Menge verkauft? Dann muss ein Grundpreis stehen.</p>` }
          ],
          questions: [
            {
              q: "Schild A: „Webcam · 34,90 € zzgl. MwSt.“",
              options: ["richtig", "falsch: Der Endpreis inklusive MwSt. fehlt.", "falsch: Es fehlt der Grundpreis."],
              answer: 1,
              explain: "„zzgl. MwSt.“ ist nur der Nettopreis. Auf das Schild gehört der Endpreis."
            },
            {
              q: "Schild B: „Spülmittel, 750 ml · 3,00 € inkl. MwSt.“",
              options: ["richtig", "falsch: Der Endpreis fehlt.", "falsch: Der Grundpreis fehlt (4,00 € je Liter)."],
              answer: 2,
              explain: "Spülmittel wird nach Menge verkauft, also muss der Grundpreis stehen."
            },
            {
              q: "Schild C: „USB-Stick · 9,99 € inkl. MwSt.“",
              options: ["richtig: Endpreis steht da, ein Grundpreis ist nicht nötig.", "falsch: Es fehlt der Grundpreis.", "falsch: Es fehlt der Nettopreis."],
              answer: 0,
              explain: "Ein USB-Stick wird als Stück verkauft. Der Endpreis steht auf dem Schild."
            }
          ]
        },
        {
          type: "calc",
          title: "A4 b) · Grundpreise (2 P.)",
          points: 2,
          review: "station-4-preisauszeichnung",
          decimals: 2,
          guide: [{ kicker: "Aufgabe 4 b)", title: "Auf 1 Liter oder 1 kg umrechnen", body: `<p>Beispiel: 500 g für 1,50 €. 500 g passen 2-mal in 1 kg. Grundpreis: 1,50 € × 2 = 3,00 € je kg.</p>` }],
          case: `Spülmittel <b>750 ml</b> für <b>3,00 €</b> → Grundpreis je Liter?<br>Müsli <b>500 g</b> für <b>2,20 €</b> → Grundpreis je kg?<br>Rechne den Grundpreis des Spülmittels so: Preis ÷ 750 × 1.000. Runde auf Cent.`,
          rows: [
            { label: "Spülmittel: € je Liter", value: 4 },
            { label: "Müsli: € je kg", value: 4.4 }
          ],
          hints: ["Müsli: 500 g passen 2-mal in 1 kg.", "Spülmittel: Preis ÷ 750 × 1.000."]
        }
      ]
    }
  ]
});
