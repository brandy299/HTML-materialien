/* ============================================================
   KURS: GPU I · HS2C – Lagerung und Pflege
   Lernfeld 5 · Modellunternehmen Böckler-Office GmbH
   AB 1–4 „Sachgerechte Lagerung und Pflege der Waren“ + AB 5 „Warenverkehr mit Belegen“
   Aufbau und alle Aufgabentypen: app/README.md
   ============================================================ */

LERNRAUM.subjects.push({
  id: "gpu-lagerung",
  fach: "GPU",
  added: "2026-11-30",
  name: "Lagerung und Pflege",
  course: "GPU I · HS2C",
  glyph: "L",
  color: "#f59e0b",
  company: "Böckler-Office GmbH",
  description: "Lernfeld 5 · Ware schützen, richtig lagern, pflegen (FIFO und FEFO), Lagerprobleme lösen und den Warenverkehr mit Belegen führen. Mit Erklärvideo zu jedem Thema.",
  topics: [
    /* ══════════════ AB 1 · WAREN SCHÜTZEN ══════════════ */
    {
      id: "waren-schuetzen",
      group: "AB 1 · Waren schützen",
      title: "Waren schützen",
      kicker: "Lernfeld 5 · Arbeitsblatt 1",
      minutes: 20,
      video: "gpu-lager-schuetzen",
      videoTitle: "Was kann dem Lager schaden?",
      help: `<h3>Vier Ziele der Lagerung</h3>
             <ul><li><strong>Menge erhalten:</strong> Nichts geht verloren oder wird verwechselt.</li>
             <li><strong>Qualität erhalten:</strong> Ware bleibt sauber, trocken, unbeschädigt.</li>
             <li><strong>Sicherheit:</strong> Menschen und Ware werden nicht gefährdet.</li>
             <li><strong>Übersicht:</strong> Ware ist auffindbar, Bestände sind nachvollziehbar.</li></ul>
             <h3>Gefahren für die Ware</h3>
             <p>Nicht nur Diebstahl: auch <strong>Feuchtigkeit, Hitze, Sonnenlicht, Staub, Schmutz</strong> und <strong>falsches Stapeln</strong>.</p>
             <h3>Wertverlust</h3>
             <p class="formula">Wertverlust = Anzahl unverkäuflicher Pakete × Preis je Paket</p>`,
      steps: [
        {
          type: "slides",
          title: "Der Fall: Pakete im Regen",
          slides: [
            {
              style: "dark",
              kicker: "Böckler-Office GmbH · Arbeitsblatt 1",
              title: "Pakete im Regen",
              body: `<p>Vor der Lagerhalle stehen geöffnete Pakete. Es beginnt zu regnen.</p>
                     <p>Ein Karton mit <strong>Kopierpapier</strong> wird nass. Die Ware ist <strong>nicht mehr verkäuflich</strong>.</p>
                     <p>Was hätte das verhindert?</p>`
            },
            {
              kicker: "Grundwissen · 1 von 3",
              title: "Was bedeutet sachgerechte Lagerung?",
              body: `<p>Die Ware bleibt in <strong>Menge</strong> und <strong>Qualität</strong> erhalten, ist <strong>sicher</strong> untergebracht und lässt sich <strong>schnell finden</strong>.</p>
                     <p class="note">Das Lager überbrückt die Zeit zwischen Wareneingang und Verkauf oder Verbrauch.</p>`
            },
            {
              kicker: "Grundwissen · 2 von 3",
              title: "Vier Ziele der Lagerung.",
              body: `<dl class="terms">
                       <dt>Menge erhalten</dt><dd>Nichts geht verloren oder wird verwechselt. Beispiel: Pakete zählen, Plätze kennzeichnen.</dd>
                       <dt>Qualität erhalten</dt><dd>Ware bleibt sauber, trocken, unbeschädigt. Beispiel: Papier nicht auf feuchten Boden.</dd>
                       <dt>Sicherheit</dt><dd>Menschen und Ware werden nicht gefährdet. Beispiel: Regale nicht überladen, Wege frei.</dd>
                       <dt>Übersicht</dt><dd>Ware ist auffindbar, Bestände sind nachvollziehbar. Beispiel: Artikel und Lagerplatz eindeutig.</dd>
                     </dl>`
            },
            {
              kicker: "Grundwissen · 3 von 3",
              title: "Gefahren für die Ware.",
              body: `<div class="pair">
                       <div><b>Von unten und oben</b>Nasser Boden, Regen, Feuchtigkeit.</div>
                       <div><b>Von außen</b>Hitze, Sonnenlicht, Staub und Schmutz.</div>
                     </div>
                     <p class="note">Auch <strong>falsches Stapeln</strong> macht Ware kaputt: Schwere Kartons drücken leichte ein.</p>`
            },
            {
              style: "accent",
              kicker: "Merke",
              title: "Nicht nur Diebstahl verursacht Verluste.",
              body: `<p>Auch Feuchtigkeit, Hitze, Sonne, Staub, Schmutz und falsches Stapeln machen Ware minderwertig oder unverkäuflich.</p>`
            }
          ]
        },
        {
          type: "sort",
          title: "A1 · Gefahr und Schutzmaßnahme",
          prompt: "Welche Maßnahme passt zur Gefahr?",
          hints: ["Feuchtigkeit kommt oft von unten: Wohin stellst du die Ware dann?", "Staub fällt von oben auf offene Ware.", "Schwer und leicht: Was gehört nach unten?"],
          categories: ["abdecken", "erhöht lagern", "schwere Ware nach unten", "Sonnenschutz nutzen"],
          items: [
            { text: "Nasser Boden", cat: 1 },
            { text: "Schwere Kartons auf leichten", cat: 2 },
            { text: "Direkte Sonne am Fenster", cat: 3 },
            { text: "Staub auf offener Ware", cat: 0 },
            { text: "Pfütze vor dem Lagertor", cat: 1 },
            { text: "Bauschmutz neben offenen Kartons", cat: 0 },
            { text: "Schwerer Karton steht oben im Regal", cat: 2 },
            { text: "Papierstapel am Südfenster", cat: 3 }
          ]
        },
        {
          type: "quiz",
          title: "A1 b) · Verpackung",
          questions: [
            {
              q: "Warum gehört schon die äußere Verpackung zur Qualitätssicherung?",
              hint: "Was passiert mit Ware, wenn die Verpackung kaputt ist?",
              options: ["Sie schützt die Ware vor Nässe, Schmutz und Stößen.", "Sie macht die Ware schwerer.", "Sie ersetzt den Lagerplatz."],
              answer: 0,
              explain: "Die Verpackung schützt die Ware vor Nässe, Schmutz und Stößen. Ist sie beschädigt, leidet oft auch die Ware."
            },
            {
              q: "Eine Palette Briefumschläge steht in der Pfütze. Welche Folge ist am wahrscheinlichsten?",
              hint: "Papier saugt Wasser auf.",
              options: ["Die Ware wird feucht und unverkäuflich.", "Die Ware wird wertvoller.", "Es ändert sich nichts."],
              answer: 0,
              explain: "Papier saugt Feuchtigkeit auf. Feuchte Ware lässt sich nicht mehr verkaufen."
            }
          ]
        },
        {
          type: "calc",
          title: "A2 · Wertverlust berechnen",
          decimals: 2,
          case: `Von <b>20 Paketen</b> Kopierpapier zu je <b>4,50 €</b> werden <b>4 Pakete</b> durch Feuchtigkeit unverkäuflich.<br><br>Rechne: Wertverlust = Anzahl unverkäuflicher Pakete × Preis je Paket.`,
          rows: [
            { label: "Wertverlust (4 × 4,50 €)", value: 18 },
            { label: "Gesamtwert der Lieferung (20 × 4,50 €)", value: 90 },
            { label: "Verkäufliche Pakete (Stück)", value: 16, dec: 0 },
            { label: "Wert der verkäuflichen Ware (16 × 4,50 €)", value: 72, sum: true }
          ],
          hints: [
            "Wertverlust: nur die kaputten Pakete mal Preis je Paket.",
            "Verkäufliche Pakete = 20 minus 4.",
            "Probe: Gesamtwert minus Wertverlust muss den Wert der verkäuflichen Ware ergeben."
          ],
          result: "Wertverlust: 18,00 €. 16 Pakete bleiben verkäuflich (72,00 €)."
        },
        {
          type: "sentence",
          title: "A3 ★ · Lagerfehler beurteilen",
          case: `Eine Mitarbeiterin stellt Kartons mit Druckerpapier für zwei Tage vor das geöffnete Lagertor. „So sparen wir den Weg ins Regal.“<br>Beurteile das Vorgehen. Bau den Antwortsatz aus den Bausteinen.`,
          text: "Das Vorgehen ist {*falsch|richtig}. Regen oder Staub machen das Papier {*unverkäuflich|besser}. Das Unternehmen hat dann einen {*Wertverlust|Gewinn}. Besser ist: Die Kartons gleich ins {*gedeckte Lager|Freie} bringen.",
          hints: ["Was passiert mit Papier, wenn es zwei Tage draußen steht?", "Wohin gehört Ware, die nicht nass werden darf?"],
          explain: "Guter Antwortsatz: Urteil nennen, Folge für die Ware (nass, verschmutzt), Folge für das Unternehmen (Wertverlust), bessere Lösung (sofort einlagern)."
        },
        {
          type: "selfcheck",
          title: "Kann-Liste",
          items: [
            "Ich kann die Ziele der Lagerung nennen.",
            "Ich kann Gefahren und passende Schutzmaßnahmen zuordnen.",
            "Ich kann einen Wertverlust berechnen.",
            "Ich kann ein falsches Vorgehen im Lager beurteilen."
          ]
        }
      ]
    },

    /* ══════════════ AB 2 · RICHTIG LAGERN ══════════════ */
    {
      id: "richtig-lagern",
      group: "AB 2 · Richtig lagern",
      title: "Ware richtig lagern",
      kicker: "Lernfeld 5 · Arbeitsblatt 2",
      minutes: 20,
      video: "gpu-lager-lagerplatz",
      videoTitle: "Welcher Platz passt zur Ware?",
      help: `<h3>Vier Fragen für den Lagerplatz</h3>
             <ul><li><strong>Witterung?</strong> Muss die Ware trocken stehen?</li>
             <li><strong>Gewicht?</strong> Schwer oder leicht, sperrig oder klein?</li>
             <li><strong>Häufigkeit?</strong> Wie oft wird die Ware gebraucht?</li>
             <li><strong>Auffindbarkeit?</strong> Ist der Platz gekennzeichnet?</li></ul>
             <h3>Lagergrundsätze</h3>
             <p>Schwere Ware unten, leichte oben. Wege und Notausgänge frei. Gleiche Artikel zusammen, Plätze kennzeichnen.</p>
             <h3>Belastung prüfen</h3>
             <p class="formula">Gesamtgewicht = Anzahl × Gewicht je Paket</p>
             <p class="note">Dann mit der zulässigen Last vergleichen.</p>`,
      steps: [
        {
          type: "slides",
          title: "Die Lagerplatzfrage",
          slides: [
            {
              style: "dark",
              kicker: "Böckler-Office GmbH · Arbeitsblatt 2",
              title: "Nach der Prüfung: Wohin damit?",
              body: `<p>Die Wareneingangsprüfung ist erledigt. Die Arbeit ist <strong>noch nicht fertig</strong>.</p>
                     <p>Die Ware braucht einen Platz, der zu <strong>Empfindlichkeit, Größe, Gewicht</strong> und <strong>Umschlag</strong> passt.</p>`
            },
            {
              kicker: "Grundwissen · 1 von 3",
              title: "Lagerarten.",
              body: `<div class="pair">
                       <div><b>offenes Lager</b>Nicht überdacht. Nur für wetterunempfindliche Güter.</div>
                       <div><b>gedecktes Lager</b>Dach und Wände schützen die Ware.</div>
                     </div>
                     <p class="note">Im Betrieb: Boden-/Palettenlager, Regallager, Kleinteilelager.</p>`
            },
            {
              kicker: "Grundwissen · 2 von 3",
              title: "Welche Ware gehört wohin?",
              body: `<dl class="terms">
                       <dt>Kopierpapier</dt><dd>Palette oder Regal im trockenen, gedeckten Lager. Schutz vor Nässe und Schmutz.</dd>
                       <dt>Briefumschläge</dt><dd>Kleinteileregal mit Fachetikett. Klein, leicht, schnell auffindbar.</dd>
                       <dt>Schreibtisch</dt><dd>Boden- oder Palettenstellplatz. Sperrig und schwer, sicher bewegen.</dd>
                     </dl>`
            },
            {
              kicker: "Grundwissen · 3 von 3",
              title: "Lagergrundsätze: sicher und übersichtlich.",
              body: `<ul>
                       <li><strong>Schwer unten, leicht oben.</strong> Zulässige Belastung beachten.</li>
                       <li><strong>Wege und Notausgänge frei.</strong> Lasten sichern, Hebehilfen nutzen.</li>
                       <li><strong>Gleiche Artikel zusammen.</strong> Plätze kennzeichnen, Etiketten nach außen.</li>
                     </ul>`
            },
            {
              style: "accent",
              kicker: "Merke",
              title: "Vier Fragen: Witterung? Gewicht? Häufigkeit? Auffindbarkeit?",
              body: `<p>Wer diese vier Fragen beantwortet, findet den passenden Lagerplatz.</p>`
            }
          ]
        },
        {
          type: "cloze",
          title: "A1 · Lagerarten unterscheiden",
          prompt: "Zwei Wörter passen nicht.",
          hints: ["Ein Lager mit Dach und Wänden: Wie heißt es?", "Wetterunempfindlich: Welches Lager braucht kein Dach?"],
          text: "Ein {offenes} Lager ist nicht überdacht und eignet sich nur für wetterunempfindliche Güter. Ein {gedecktes} Lager schützt durch Dach und Wände. Kopierpapier gehört nicht ins Freie, weil Nässe und Schmutz es {unverkäuflich} machen können.",
          distractors: ["verschlossenes", "wertvoller"]
        },
        {
          type: "quiz",
          title: "A1 · Wohin gehört die Ware?",
          questions: [
            {
              q: "Briefumschläge: klein, leicht, werden oft gebraucht. Welcher Platz passt?",
              hint: "Klein und schnell auffindbar: Welcher Platz hat ein Fachetikett?",
              options: ["Kleinteileregal mit Fachetikett", "Boden-/Palettenstellplatz", "Offenes Lager im Freien"],
              answer: 0,
              explain: "Kleine, leichte Ware gehört in ein Kleinteileregal. Das Fachetikett macht sie schnell auffindbar."
            },
            {
              q: "Ein Schreibtisch ist sperrig und schwer. Welcher Platz passt?",
              hint: "Schwere Ware soll sicher bewegt werden. Wo steht sie am besten?",
              options: ["Ganz oben im Kleinteileregal", "Boden-/Palettenstellplatz", "Im Verkehrsweg"],
              answer: 1,
              explain: "Schwere, sperrige Ware steht am Boden oder auf einer Palette. So lässt sie sich sicher bewegen."
            },
            {
              q: "Welcher Vorteil gehört zu einem gekennzeichneten Platz?",
              hint: "Denk an Auffinden und Verwechseln.",
              options: ["Die Ware ist schnell auffindbar und wird nicht verwechselt.", "Die Ware wird billiger.", "Die Ware braucht keine Pflege mehr."],
              answer: 0,
              explain: "Ein gekennzeichneter Platz spart Suchzeit und verhindert Verwechslungen."
            }
          ]
        },
        {
          type: "calc",
          title: "A2 · Stellplatz und Belastung prüfen",
          decimals: 0,
          case: `Im Übungsfall dürfen auf einer Palette höchstens <b>500 kg</b> gelagert werden. Es stehen <b>16 Pakete</b> Papier zu je <b>20 kg</b> bereit.<br><br>Rechne: Gesamtgewicht = Anzahl Pakete × Gewicht je Paket.`,
          rows: [
            { label: "Gesamtgewicht in kg (16 × 20)", value: 320 },
            { label: "Zulässige Last in kg", value: 500 },
            { label: "Noch frei bis zur Grenze in kg", value: 180, sum: true }
          ],
          hints: [
            "16 mal 20 kg.",
            "Die zulässige Last steht im Text.",
            "Grenze minus Gesamtgewicht."
          ],
          result: "320 kg sind weniger als 500 kg. Die Palette darf so beladen werden, 180 kg sind noch frei."
        },
        {
          type: "sentence",
          title: "A2 b) · Entscheiden und begründen",
          case: "Darf die Palette mit den 16 Paketen beladen werden? Bau die Begründung aus den Bausteinen.",
          text: "Die Palette {*darf|darf nicht} beladen werden. Das Gesamtgewicht ist {*320 kg|500 kg|580 kg}. Das ist {*weniger|mehr} als die zulässigen 500 kg.",
          hints: ["Vergleiche dein Gesamtgewicht mit 500 kg.", "Passt das Gewicht unter die Grenze, darf beladen werden."],
          explain: "Guter Antwortsatz: Entscheidung, Gesamtgewicht nennen, mit der zulässigen Last vergleichen."
        },
        {
          type: "quiz",
          title: "A3 · Lagerplatzplan verbessern",
          questions: [
            {
              q: "Schwere Papierkartons liegen auf leichten Umschlagkartons. Welche Maßnahme passt?",
              hint: "Denk an den Grundsatz: schwer ↔ leicht.",
              options: ["Schwere Kartons nach unten, leichte nach oben stellen.", "Noch einen schweren Karton darauflegen.", "Alles mit einer Plane abdecken."],
              answer: 0,
              explain: "Grundsatz: schwere Ware unten, leichte oben. Sonst werden leichte Kartons eingedrückt."
            },
            {
              q: "Ein voller Hubwagen steht im gekennzeichneten Verkehrsweg. Welche Maßnahme passt?",
              hint: "Verkehrswege und Notausgänge müssen frei bleiben.",
              options: ["Hubwagen sofort an seinen Platz bringen.", "Hubwagen stehen lassen, bis Feierabend.", "Ein Schild an den Hubwagen kleben."],
              answer: 0,
              explain: "Verkehrswege müssen frei sein. Sonst stolpert oder stürzt jemand, und im Notfall fehlt der Fluchtweg."
            },
            {
              q: "Ordner stehen in drei unbeschrifteten Ecken. Welche Maßnahme passt?",
              hint: "Gleiche Artikel zusammen und gekennzeichnet.",
              options: ["Alle Ordner an einem gekennzeichneten Platz sammeln.", "Die Ordner verstecken.", "Noch eine vierte Ecke nutzen."],
              answer: 0,
              explain: "Gleiche Artikel gehören zusammen an einen gekennzeichneten Platz. So bleibt der Bestand übersichtlich."
            }
          ]
        },
        {
          type: "sentence",
          title: "★ Zusatz · Wirtschaftlich lagern",
          case: "Häufig verkaufte Ordner sollen nahe am Kommissionierplatz liegen. Erkläre den Vorteil und eine Grenze der Regel.",
          text: "Häufig gebrauchte Ware liegt nah am Kommissionierplatz, damit die Wege {*kurz|lang} sind. Das spart {*Zeit|Platz} beim Kundenauftrag. Eine Grenze: Der Platz nahe am Ausgang ist {*knapp|unbegrenzt}, und sehr schwere Ware muss trotzdem {*unten|oben} stehen.",
          hints: ["Warum spart man Zeit, wenn die Ware nah liegt?", "Bleibt am Kommissionierplatz unbegrenzt viel Platz?"],
          explain: "Vorteil: kurze Wege, schnelle Aufträge. Grenze: begrenzter Platz und die Sicherheitsregeln (schwer nach unten) gelten weiter."
        },
        {
          type: "selfcheck",
          title: "Kann-Liste",
          items: [
            "Ich kann Lagerarten und Lagerplätze unterscheiden.",
            "Ich kann Lagergrundsätze sicher anwenden.",
            "Ich kann ein Gesamtgewicht berechnen und die Belastung beurteilen."
          ]
        }
      ]
    },

    /* ══════════════ AB 3 · PFLEGEN UND ROTIEREN ══════════════ */
    {
      id: "pflegen-rotieren",
      group: "AB 3 · Pflegen und rotieren",
      title: "Ware pflegen und Bestände sichern",
      kicker: "Lernfeld 5 · Arbeitsblatt 3",
      minutes: 25,
      video: "gpu-lager-fifo-fefo",
      videoTitle: "Was zuerst raus muss",
      help: `<h3>Warenpflege</h3>
             <p>Kontrollgänge, saubere und trockene Plätze, intakte Verpackungen, lesbare Etiketten.</p>
             <p>Schäden nicht verstecken: <strong>kennzeichnen, absondern, melden</strong>.</p>
             <h3>FIFO und FEFO</h3>
             <ul><li><strong>FIFO</strong> (first in, first out): Was zuerst eingelagert wurde, geht zuerst raus. Woran? <strong>Eingangsdatum</strong>.</li>
             <li><strong>FEFO</strong> (first expired, first out): Was zuerst abläuft, geht zuerst raus. Woran? <strong>Haltbarkeitsdatum (MHD)</strong>.</li></ul>
             <p class="note">Mit Haltbarkeitsdatum entscheidet FEFO. Auch wenn die Charge später ankam.</p>
             <h3>Bestand</h3>
             <p class="formula">Endbestand = Anfangsbestand − Abgang</p>`,
      steps: [
        {
          type: "slides",
          title: "Warum Einlagern nicht reicht",
          slides: [
            {
              style: "dark",
              kicker: "Böckler-Office GmbH · Arbeitsblatt 3",
              title: "Auch im Regal kann Ware alt werden.",
              body: `<p>Ware kann im Regal <strong>Schaden nehmen</strong> oder <strong>ablaufen</strong>.</p>
                     <p>Darum reicht Einlagern nicht: Die Ware braucht <strong>Pflege</strong> und <strong>klare Regeln</strong> für die Entnahme.</p>`
            },
            {
              kicker: "Grundwissen · 1 von 3",
              title: "Das gehört zur Warenpflege.",
              body: `<ul>
                       <li>Kontrollgänge im Lager</li>
                       <li>Saubere, trockene Lagerplätze</li>
                       <li>Intakte Verpackungen, lesbare Etiketten</li>
                       <li>Passende Entnahmeregeln</li>
                     </ul>`
            },
            {
              kicker: "Grundwissen · 2 von 3",
              title: "Schäden werden nicht versteckt.",
              body: `<p>Betroffene Ware wird in drei Schritten behandelt:</p>
                     <ul class="pm"><li class="p">kennzeichnen</li><li class="p">absondern</li><li class="p">an die zuständige Stelle melden</li></ul>`
            },
            {
              kicker: "Grundwissen · 3 von 3",
              title: "FIFO und FEFO.",
              body: `<dl class="terms">
                       <dt>FIFO · first in, first out</dt><dd>Was zuerst eingelagert wurde, geht zuerst raus. Erkennbar am Eingangsdatum.</dd>
                       <dt>FEFO · first expired, first out</dt><dd>Was zuerst das Haltbarkeitsende (MHD) erreicht, geht zuerst raus.</dd>
                     </dl>`
            },
            {
              style: "accent",
              kicker: "Nicht verwechseln",
              title: "Mit Haltbarkeitsdatum entscheidet FEFO.",
              body: `<p>Die Charge, die zuerst abläuft, geht zuerst raus. Auch wenn sie später angekommen ist.</p>`
            }
          ]
        },
        {
          type: "sort",
          title: "A1 · FIFO oder FEFO?",
          prompt: "Welche Regel passt zu der Aussage?",
          hints: ["FIFO schaut auf das Eingangsdatum, FEFO auf das Haltbarkeitsdatum.", "Bei Waren mit MHD entscheidet FEFO."],
          categories: ["FIFO", "FEFO"],
          items: [
            { text: "Der älteste Bestand geht zuerst raus.", cat: 0 },
            { text: "Entscheidend ist das Eingangsdatum.", cat: 0 },
            { text: "Entscheidend ist das Haltbarkeitsdatum (MHD).", cat: 1 },
            { text: "Die Charge, die zuerst abläuft, geht zuerst raus.", cat: 1 },
            { text: "Toner ohne Betrachtung eines MHD", cat: 0 },
            { text: "Waren mit Haltbarkeitsdatum, auch wenn sie später kamen", cat: 1 }
          ]
        },
        {
          type: "calc",
          title: "A2 · FIFO anwenden und Bestand berechnen",
          decimals: 0,
          case: `Bei Toner ohne Betrachtung eines MHD liegen zwei Eingänge vor: <b>24 Stück</b> aus dem älteren Eingang und <b>18 Stück</b> aus dem neueren Eingang. Für Kundenaufträge werden <b>30 Stück</b> entnommen.<br><br>FIFO: zuerst den älteren Bestand entnehmen, nur wenn nötig den Rest aus dem neueren.`,
          rows: [
            { label: "Anfangsbestand (24 + 18)", value: 42 },
            { label: "Endbestand (42 − 30)", value: 12 },
            { label: "Entnahme aus dem älteren Eingang", value: 24 },
            { label: "Entnahme aus dem neueren Eingang", value: 6 },
            { label: "Rest im neueren Eingang", value: 12, sum: true }
          ],
          hints: [
            "Anfangsbestand: beide Eingänge zusammen.",
            "Älteren Bestand ganz aufbrauchen: Wie viele Stück sind das? Der Rest der 30 kommt aus dem neueren.",
            "Probe: Entnahmen + Rest = Anfangsbestand. 24 + 6 + 12 = 42."
          ],
          result: "Anfangsbestand 42, Endbestand 12. Entnommen: 24 aus alt und 6 aus neu. Im neueren Eingang bleiben 12 Stück."
        },
        {
          type: "quiz",
          title: "A3 · FEFO im Chargenfall",
          questions: [
            {
              q: "Toner Charge A: Eingang 02.11.2026, MHD 31.03.2027. Charge B: Eingang 09.11.2026, MHD 31.01.2027. Welche Charge wird nach FEFO zuerst entnommen?",
              hint: "Bei FEFO zählt das Haltbarkeitsdatum, nicht der Eingang.",
              options: ["Charge A, weil sie zuerst ankam.", "Charge B, weil sie zuerst abläuft.", "Beide gleichzeitig."],
              answer: 1,
              explain: "FEFO: Charge B läuft am 31.01.2027 ab, Charge A erst am 31.03.2027. Darum geht B zuerst raus, obwohl A früher ankam."
            },
            {
              q: "Nach FIFO (ohne MHD) wäre bei denselben Chargen welche zuerst dran?",
              hint: "FIFO schaut auf das Eingangsdatum.",
              options: ["Charge A (Eingang 02.11.2026)", "Charge B (Eingang 09.11.2026)", "Das Haltbarkeitsdatum entscheidet."],
              answer: 0,
              explain: "FIFO: Charge A kam am 02.11.2026 zuerst. Darum würde sie zuerst entnommen. Bei Waren mit MHD gilt aber FEFO."
            }
          ]
        },
        {
          type: "sentence",
          title: "A3 b) · FEFO begründen",
          case: "Begründe die Entscheidung für Charge B. Bau den Antwortsatz aus den Bausteinen.",
          text: "Charge {*B|A} wird zuerst entnommen. Nach FEFO zählt das {*Haltbarkeitsdatum|Eingangsdatum}. Charge B läuft am {*31.01.2027|31.03.2027} ab und damit {*früher|später} als Charge A.",
          hints: ["Welche Charge läuft zuerst ab?", "Vergleiche 31.01.2027 mit 31.03.2027."],
          explain: "Guter Antwortsatz: Entscheidung (Charge B), Regel (FEFO schaut aufs MHD), beide Daten vergleichen."
        },
        {
          type: "quiz",
          title: "★ Zusatz · Kontrollgang planen",
          questions: [
            {
              q: "Welcher Punkt gehört in eine gute Checkliste für den Kontrollgang?",
              hint: "Ein guter Punkt nennt eine Beobachtung oder Maßnahme.",
              options: ["Lager prüfen", "Auf Nässe und beschädigte Verpackungen achten, betroffene Ware kennzeichnen", "Alles in Ordnung?"],
              answer: 1,
              explain: "Ein guter Punkt sagt, worauf du achtest und was du tust. „Lager prüfen“ ist zu allgemein."
            }
          ]
        },
        {
          type: "selfcheck",
          title: "Kann-Liste",
          items: [
            "Ich kann Pflege- und Kontrollmaßnahmen nennen.",
            "Ich kann FIFO und FEFO unterscheiden.",
            "Ich kann Entnahmen und Restbestände berechnen."
          ]
        }
      ]
    },

    /* ══════════════ AB 4 · PRAXISFALL ══════════════ */
    {
      id: "praxisfall",
      group: "AB 4 · Praxisfall",
      title: "Lagerung und Pflege im Praxisfall",
      kicker: "Lernfeld 5 · Arbeitsblatt 4",
      minutes: 25,
      video: "gpu-lager-praxisfall",
      videoTitle: "Was zuerst? Der Kontrollgang",
      help: `<h3>Reihenfolge bei Problemen</h3>
             <ol><li>Zuerst <strong>Gefahren beseitigen</strong> (Menschen schützen).</li>
             <li>Dann <strong>Ware schützen</strong>.</li>
             <li>Dann <strong>Ordnung und Bestände</strong> sichern.</li></ol>
             <h3>So begründest du</h3>
             <p><strong>Ursache → Maßnahme → verhinderte Folge.</strong></p>
             <h3>Lagerkarte</h3>
             <p class="formula">Endbestand = Anfangsbestand + Zugänge − Abgänge</p>
             <p class="note">Zugang plus, Abgang minus. Kein Beleg: keine erfundene Bestandsveränderung.</p>`,
      steps: [
        {
          type: "slides",
          title: "Der Praxisfall: Kontrolle am Freitag",
          slides: [
            {
              style: "dark",
              kicker: "Böckler-Office GmbH · Arbeitsblatt 4",
              title: "Kontrolle am Freitag",
              body: `<p>Beim Kontrollgang findest du:</p>
                     <ul><li>Kopierpapier steht auf nassem Boden.</li>
                     <li>Schwere Kartons drücken leichte ein.</li>
                     <li>Ein Hubwagen blockiert den Verkehrsweg.</li>
                     <li>Alte Ordner stehen hinter neuen.</li></ul>`
            },
            {
              kicker: "Dein Auftrag",
              title: "Nicht nur aufräumen.",
              body: `<p>Du sollst <strong>Ursachen beseitigen</strong>, Bestände <strong>nachvollziehbar</strong> machen und gefährliche Situationen <strong>sofort entschärfen</strong>.</p>`
            },
            {
              kicker: "Grundwissen · 1 von 2",
              title: "Erst Menschen, dann Ware, dann Ordnung.",
              body: `<ul class="pm"><li class="p"><strong>1. Gefahren beseitigen:</strong> z. B. Hubwagen aus dem Weg.</li><li class="p"><strong>2. Ware schützen:</strong> z. B. Papier vom nassen Boden.</li><li class="p"><strong>3. Ordnung und Bestände sichern:</strong> z. B. alte Ordner nach vorn.</li></ul>`
            },
            {
              kicker: "Grundwissen · 2 von 2",
              title: "Die Lagerkarte führt den Bestand.",
              body: `<p>Aus Belegen wird Bestand:</p>
                     <dl class="terms">
                       <dt>Lieferschein</dt><dd>Liefert die Grundlage für den Zugang nach der Prüfung.</dd>
                       <dt>Kommissionierliste</dt><dd>Grundlage für die Entnahme.</dd>
                       <dt>Entnahmeschein</dt><dd>Belegt den Abgang.</dd>
                       <dt>Lagerkarte</dt><dd>Zeigt den rechnerischen Bestand.</dd>
                     </dl>`
            },
            {
              style: "accent",
              kicker: "Belege nicht verwechseln",
              title: "Die Rechnung ersetzt keine Lagerkarte.",
              body: `<p>Die Rechnung fordert zur Zahlung auf. Der Bestand der Lagerkarte wird mit dem <strong>tatsächlichen Bestand</strong> verglichen.</p>`
            }
          ]
        },
        {
          type: "quiz",
          title: "A1 · Was zuerst?",
          questions: [
            {
              q: "Hubwagen im Verkehrsweg, nasser Karton, alte Ordner hinten. Was machst du zuerst?",
              hint: "Erst Gefahren beseitigen, dann Ware schützen, dann Ordnung.",
              options: ["Den Hubwagen aus dem Weg fahren.", "Die alten Ordner nach vorn stellen.", "Den Bestand zählen."],
              answer: 0,
              explain: "Gefahren für Menschen kommen zuerst. Danach Ware schützen, dann Ordnung und Bestände."
            },
            {
              q: "Und danach?",
              hint: "Nach den Gefahren kommt die Ware.",
              options: ["Den nassen Karton vom Boden nehmen und die Ware prüfen.", "Feierabend machen.", "Die Lagerkarte löschen."],
              answer: 0,
              explain: "Zweiter Schritt: Ware schützen. Nasse Ware vom Boden nehmen, prüfen und kennzeichnen."
            }
          ]
        },
        {
          type: "sort",
          title: "A1 · Maßnahmen zu Problemen",
          prompt: "Zu welchem Problem gehört die Maßnahme oder Regel?",
          hints: ["Frage dich bei jeder Aussage: Welches Problem löst sie?", "Alt vor neu: Welche Ordner meint das?"],
          categories: ["Papier auf nassem Boden", "Schwere Kartons auf leichten", "Hubwagen im Verkehrsweg", "Alte Ordner hinter neuen"],
          items: [
            { text: "Karton sofort hochstellen, Ware prüfen", cat: 0 },
            { text: "Regel: Ware nie direkt auf den Boden", cat: 0 },
            { text: "Schwere Kartons nach unten räumen", cat: 1 },
            { text: "Regel: schwer unten, leicht oben", cat: 1 },
            { text: "Hubwagen sofort an seinen Platz bringen", cat: 2 },
            { text: "Regel: Verkehrswege immer frei", cat: 2 },
            { text: "Alte Ordner nach vorn stellen", cat: 3 },
            { text: "Regel: älteste Ware zuerst entnehmen (FIFO)", cat: 3 }
          ]
        },
        {
          type: "calc",
          title: "A2 · Lagerkarte aus Belegen führen",
          decimals: 0,
          case: `Artikel <b>Ordner A4</b>, Lagerplatz R-03: Anfangsbestand <b>36 Stück</b>. Nach der Wareneingangsprüfung werden laut <b>Lieferschein</b> 24 Stück eingelagert. Für einen Kundenauftrag werden laut <b>Kommissionierliste</b> 18 Stück entnommen.<br><br>Zugang plus, Abgang minus.`,
          rows: [
            { label: "Bestand nach Lieferschein (36 + 24)", value: 60 },
            { label: "Bestand nach Entnahme (60 − 18)", value: 42 },
            { label: "Endbestand in Stück", value: 42, sum: true }
          ],
          hints: [
            "Der Lieferschein bringt einen Zugang: plus.",
            "Die Kommissionierliste löst einen Abgang aus: minus.",
            "Endbestand = Anfangsbestand + Zugänge − Abgänge."
          ],
          result: "36 + 24 − 18 = 42 Stück."
        },
        {
          type: "sentence",
          title: "A3 ★ · Arbeitsschutz beurteilen",
          case: `Eine Auszubildende sagt: „Den Hubwagen lasse ich im Weg, ich bin ja gleich fertig.“<br>Beurteile die Aussage und begründe die Sofortmaßnahme.`,
          text: "Das Verhalten ist {*falsch|richtig}. Der Hubwagen im Verkehrsweg ist eine {*Gefahr|Hilfe}, weil jemand {*stolpern oder anfahren|besser vorbeikommen} kann. Darum muss der Hubwagen {*sofort|später} weg.",
          hints: ["Wer kann sich an einem Hubwagen im Weg verletzen?", "Gefahren werden zuerst beseitigt."],
          explain: "Guter Antwortsatz: Ursache (Hubwagen im Weg) → Folge (Unfallgefahr, Notausgang blockiert) → Maßnahme (sofort wegräumen)."
        },
        {
          type: "quiz",
          title: "A3 b) · Abfall richtig entsorgen",
          questions: [
            {
              q: "„Für den Umweltschutz werfe ich einfach alles in eine Tonne.“ Was ist besser?",
              hint: "Papier, Verpackung und Restmüll gehören nicht zusammen.",
              options: ["Abfall trennen: Papier, Verpackung und Restmüll getrennt entsorgen.", "Alles verbrennen.", "Den Abfall im Lager liegen lassen."],
              answer: 0,
              explain: "Abfall wird getrennt entsorgt. So können Stoffe wieder verwertet werden, und der Müll landet an der richtigen Stelle."
            }
          ]
        },
        {
          type: "sentence",
          title: "★ Zusatz · Bestandsdifferenz erklären",
          case: "Die Lagerkarte zeigt 42 Ordner, gezählt werden 40. Erkläre, was du tust.",
          text: "Die Differenz beträgt {*2 Stück|42 Stück}. Mögliche Ursachen: eine {*falsche Buchung oder Schwund|neue Lieferung ohne Beleg}. Ich schreibe nicht einfach 40 in die Karte, sondern {*suche die Ursache und melde den Vorgang|vergesse den Vorgang}.",
          hints: ["42 minus 40: Wie viele fehlen?", "Warum darf ein Fehlbestand nicht einfach verschwinden?"],
          explain: "Eine Differenz wird nicht überschrieben. Man sucht die Ursache (z. B. Fehlbuchung, Schwund) und meldet den Vorgang, damit der Fehler nicht wieder passiert."
        },
        {
          type: "selfcheck",
          title: "Kann-Liste",
          items: [
            "Ich kann Lagerprobleme priorisieren und begründen.",
            "Ich kann die Belege des Warenverkehrs unterscheiden.",
            "Ich kann eine Lagerkarte und einen Endbestand führen."
          ]
        }
      ]
    },

    /* ══════════════ AB 5 · WARENVERKEHR MIT BELEGEN ══════════════ */
    {
      id: "belege",
      group: "AB 5 · Warenverkehr mit Belegen",
      title: "Warenverkehr mit Belegen",
      kicker: "Lernfeld 5 · Arbeitsblatt 5",
      minutes: 25,
      video: "gpu-lager-belege",
      videoTitle: "Jede Bewegung nur einmal buchen",
      help: `<h3>Wer bucht was?</h3>
             <ul><li><strong>Zugang:</strong> Lieferschein, nach der Prüfung.</li>
             <li><strong>Abgang:</strong> Kommissionierliste löst die Entnahme aus, der Entnahmeschein belegt sie. <strong>Nur einmal</strong> buchen!</li>
             <li><strong>Rechnung:</strong> kein Lagerbeleg, ändert den Bestand nicht.</li>
             <li><strong>Lagerkartei:</strong> eine Karte je Artikel mit Anfangsbestand, Zugängen, Abgängen, Endbestand.</li></ul>
             <h3>Bestand</h3>
             <p class="formula">Endbestand = Anfangsbestand + Zugänge − Abgänge</p>
             <p class="note">Rechne Zeile für Zeile: alter Bestand + Zugang − Abgang.</p>`,
      steps: [
        {
          type: "slides",
          title: "Montagmorgen im Lager",
          slides: [
            {
              style: "dark",
              kicker: "Böckler-Office GmbH · Arbeitsblatt 5",
              title: "Vier Papiere auf dem Tisch",
              body: `<p>Im Lager liegen: ein <strong>Lieferschein</strong> über 24 Ordner A4, eine <strong>Kommissionierliste</strong> und ein <strong>Entnahmeschein</strong> für den Auftrag K-441 (18 Ordner) und eine <strong>Rechnung</strong> über 24 Ordner.</p>`
            },
            {
              kicker: "Frau Berger sagt",
              title: "„Buch jede Bewegung nur einmal.“",
              body: `<p>„Wer Lieferschein und Rechnung beide als Zugang bucht, hat am Ende den <strong>doppelten Bestand</strong>.“</p>`
            },
            {
              kicker: "Grundwissen · 1 von 3",
              title: "Zugang und Abgang.",
              body: `<div class="pair">
                       <div><b>Zugang</b>Ware kommt ins Lager. Gebucht nach der Prüfung mit dem <strong>Lieferschein</strong>.</div>
                       <div><b>Abgang</b>Ware verlässt das Lager. Die <strong>Kommissionierliste</strong> löst die Entnahme aus, der <strong>Entnahmeschein</strong> belegt sie.</div>
                     </div>`
            },
            {
              kicker: "Grundwissen · 2 von 3",
              title: "Lagerkartei und Rechnung.",
              body: `<dl class="terms">
                       <dt>Lagerkartei</dt><dd>Eine Karte je Artikel: Anfangsbestand, Zugänge, Abgänge, Endbestand.</dd>
                       <dt>Rechnung</dt><dd>Sie fordert zur Zahlung auf. Sie ist <strong>kein Lagerbeleg</strong> und ändert den Bestand nicht.</dd>
                     </dl>`
            },
            {
              kicker: "Grundwissen · 3 von 3",
              title: "So rechnest du den Bestand.",
              body: `<p class="formula">Bestand = alter Bestand + Zugang − Abgang</p>
                     <p class="note">Rechne nach jeder Buchung eine Zeile. Jede Bewegung steht mit Datum, Beleg und Menge in der Karte.</p>`
            },
            {
              style: "accent",
              kicker: "Merke",
              title: "Jede Bewegung wird genau einmal gebucht.",
              body: `<p>Mit Datum, Beleg und Menge. Die Rechnung ist kein Lagerbeleg. Die Lagerkartei wird regelmäßig mit dem tatsächlichen Bestand verglichen.</p>`
            }
          ]
        },
        {
          type: "quiz",
          title: "A1 · Welcher Beleg gehört zu welchem Schritt?",
          questions: [
            {
              q: "Die Lieferung kommt an. Die Ware wird geprüft und eingelagert.",
              hint: "Dieser Beleg begleitet die Ware und dokumentiert die gelieferten Mengen.",
              options: ["Lieferschein", "Rechnung", "Bestellung"],
              answer: 0,
              explain: "Der Lieferschein dokumentiert die gelieferten Positionen und Mengen. Nach der Prüfung bucht er den Zugang."
            },
            {
              q: "Für den Kundenauftrag K-441 werden 18 Ordner zusammengestellt.",
              hint: "Welche Liste zeigt, was für einen Auftrag zusammengestellt wird?",
              options: ["Kommissionierliste", "Auftragsbestätigung", "Lagerkartei"],
              answer: 0,
              explain: "Die Kommissionierliste zeigt, welche Artikel für einen Auftrag zusammenzustellen sind. Sie löst die Entnahme aus."
            },
            {
              q: "Die 18 Ordner verlassen das Lager. Der Abgang wird belegt.",
              hint: "Welcher Beleg hält die Entnahme mit Menge fest?",
              options: ["Entnahmeschein", "Rechnung", "Bestellung"],
              answer: 0,
              explain: "Der Entnahmeschein belegt den Abgang."
            },
            {
              q: "Der Lieferant fordert die Zahlung für die gelieferte Ware.",
              hint: "Welcher Beleg fordert zur Zahlung auf?",
              options: ["Rechnung", "Lieferschein", "Entnahmeschein"],
              answer: 0,
              explain: "Die Rechnung fordert zur Zahlung auf. Sie ist kein Lagerbeleg."
            },
            {
              q: "Der Bestand von „Ordner A4“ soll jederzeit nachvollziehbar sein.",
              hint: "Eine Karte je Artikel, mit Zugängen und Abgängen.",
              options: ["Lagerkartei", "Auftragsbestätigung", "Rechnung"],
              answer: 0,
              explain: "Die Lagerkartei führt den Bestand je Artikel mit Zugängen und Abgängen."
            }
          ]
        },
        {
          type: "calc",
          title: "A2 · Die Lagerkartei führen",
          decimals: 0,
          case: `Artikel <b>Ordner A4</b>, Lagerplatz R-03. Anfangsbestand am Montag: <b>48 Stück</b>. Vier Vorgänge liegen im Belegstapel:<br>
                 • Mo: Lieferschein L-118, Wareneingang geprüft: <b>+ 24</b><br>
                 • Di: Kommissionierliste K-441 / Entnahmeschein E-77: <b>− 18</b><br>
                 • Do: Lieferschein L-124, Wareneingang geprüft: <b>+ 12</b><br>
                 • Fr: Kommissionierliste K-455: <b>− 30</b><br><br>Berechne den Bestand nach jeder Buchung.`,
          rows: [
            { label: "Bestand nach L-118 (48 + 24)", value: 72 },
            { label: "Bestand nach K-441 / E-77 (72 − 18)", value: 54 },
            { label: "Bestand nach L-124 (54 + 12)", value: 66 },
            { label: "Endbestand nach K-455 (66 − 30)", value: 36, sum: true }
          ],
          hints: [
            "Lieferschein: Zugang, also plus.",
            "Kommissionierliste und Entnahmeschein zu K-441 sind ein Abgang: nur einmal minus 18.",
            "Rechne Zeile für Zeile: alter Bestand + Zugang − Abgang."
          ],
          result: "Endbestand: 36 Stück."
        },
        {
          type: "quiz",
          title: "A3 · Richtig oder falsch?",
          questions: [
            {
              q: "Der Lieferschein begleitet die Ware. Er enthält keine Preise.",
              hint: "Der Lieferschein dokumentiert Positionen und Mengen.",
              options: ["richtig", "falsch"],
              answer: 0,
              explain: "Richtig. Der Lieferschein zeigt Positionen und Mengen, keine Preise."
            },
            {
              q: "Die Rechnung bucht den Zugang in der Lagerkartei.",
              hint: "Ist die Rechnung ein Lagerbeleg?",
              options: ["richtig", "falsch"],
              answer: 1,
              explain: "Falsch. Richtig ist: Den Zugang bucht der Lieferschein nach der Prüfung. Die Rechnung ist kein Lagerbeleg und ändert den Bestand nicht."
            },
            {
              q: "Die Kommissionierliste löst die Entnahme aus. Der Entnahmeschein belegt sie.",
              hint: "Wer löst aus, wer belegt?",
              options: ["richtig", "falsch"],
              answer: 0,
              explain: "Richtig. Die Kommissionierliste löst die Entnahme aus, der Entnahmeschein belegt sie."
            },
            {
              q: "Kommissionierliste und Entnahmeschein werden beide als Abgang gebucht.",
              hint: "Darf man dieselbe Bewegung zweimal buchen?",
              options: ["richtig", "falsch"],
              answer: 1,
              explain: "Falsch. Richtig ist: Beide Belege gehören zu derselben Entnahme. Der Abgang wird nur einmal gebucht."
            }
          ]
        },
        {
          type: "calc",
          title: "A4 ★ · Doppelbuchung prüfen",
          decimals: 0,
          case: `Ein Mitarbeiter hat den Abgang für K-441 <b>zweimal</b> gebucht: mit der Kommissionierliste und mit dem Entnahmeschein. Rechne mit den Zahlen aus A2.`,
          rows: [
            { label: "Falscher Endbestand mit doppeltem Abgang (36 − 18)", value: 18 },
            { label: "Richtiger Endbestand", value: 36, sum: true }
          ],
          hints: [
            "Der Endbestand aus A2 war richtig: Hier ist K-441 nur einmal gebucht.",
            "Doppelt gebucht heißt: weitere 18 Stück Abgang. Rechne 36 minus 18."
          ],
          result: "Mit Doppelbuchung stünden 18 Stück in der Karte, richtig sind 36."
        },
        {
          type: "sentence",
          title: "A4 b) · Den Fehler erklären",
          case: "Erkläre den Fehler in einem Satz. Bau ihn aus den Bausteinen.",
          text: "Der Abgang für K-441 wurde {*zweimal|einmal} gebucht, obwohl Kommissionierliste und Entnahmeschein zu {*derselben|zwei verschiedenen} Entnahme gehören. Darum ist der Bestand in der Karte {*zu niedrig|zu hoch}.",
          hints: ["Gehören die beiden Belege zu einer oder zu zwei Entnahmen?", "Ein Abgang zu viel: Ist der Bestand dann höher oder niedriger?"],
          explain: "Eine Entnahme darf nur einmal gebucht werden. Wird sie doppelt abgezogen, ist der Bestand zu niedrig."
        },
        {
          type: "selfcheck",
          title: "Kann-Liste",
          items: [
            "Ich kann Belege den Schritten im Warenverkehr zuordnen.",
            "Ich kann eine Lagerkartei führen.",
            "Ich kann Zugänge und Abgänge berechnen.",
            "Ich kann erklären, warum die Rechnung keinen Bestand bucht."
          ]
        }
      ]
    },

    /* ══════════════ LERNKARTEN ══════════════ */
    {
      id: "lernkarten",
      group: "Wiederholen",
      title: "Lernkarten",
      kicker: "Lernfeld 5 · Begriffe",
      minutes: 10,
      steps: [
        {
          type: "cards",
          title: "Lernkarten · Lagerung und Pflege",
          cards: [
            { front: "Vier Ziele der Lagerung", back: "Menge erhalten, Qualität erhalten, Sicherheit, Übersicht." },
            { front: "Offenes Lager", back: "Nicht überdacht. Nur für wetterunempfindliche Güter." },
            { front: "Gedecktes Lager", back: "Dach und Wände schützen die Ware." },
            { front: "Lagergrundsatz Gewicht", back: "Schwere Ware unten, leichte oben." },
            { front: "Wertverlust", back: "Anzahl unverkäuflicher Pakete × Preis je Paket." },
            { front: "FIFO", back: "First in, first out: Der älteste Bestand geht zuerst raus (Eingangsdatum)." },
            { front: "FEFO", back: "First expired, first out: Was zuerst abläuft, geht zuerst raus (MHD)." },
            { front: "Schaden entdeckt", back: "Kennzeichnen, absondern, an die zuständige Stelle melden." },
            { front: "Lieferschein", back: "Dokumentiert gelieferte Positionen und Mengen. Grundlage für den Zugang nach der Prüfung." },
            { front: "Kommissionierliste", back: "Zeigt, welche Artikel für einen Auftrag zusammenzustellen sind. Löst die Entnahme aus." },
            { front: "Entnahmeschein", back: "Hält eine Warenentnahme mit Menge fest. Belegt den Abgang." },
            { front: "Lagerkartei / Lagerkarte", back: "Eine Karte je Artikel: Anfangsbestand, Zugänge, Abgänge, Endbestand." },
            { front: "Rechnung", back: "Fordert zur Zahlung auf. Kein Lagerbeleg, ändert den Bestand nicht." },
            { front: "Endbestand", back: "Anfangsbestand + Zugänge − Abgänge." }
          ]
        }
      ]
    }
  ]
});
