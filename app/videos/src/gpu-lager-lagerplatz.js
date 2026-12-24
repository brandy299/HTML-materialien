/* Erklärvideo · GPU · AB 2 „Ware richtig lagern“
   Modellunternehmen: Böckler-Office GmbH, Ware: Tonerkartons (nicht das Papier der Kursaufgaben; andere Zahlen).
   Begriffe wie im Thema: offenes Lager · gedecktes Lager · Gesamtgewicht = Anzahl × Gewicht je Paket · schwer unten, leicht oben
   Rechnung: 12 Kartons × 25 kg = 300 kg, zulässig 400 kg, frei 100 kg */
LV.video({
  id: "gpu-lager-lagerplatz",
  title: "Welcher Platz passt zur Ware?",
  poster: 28,
  bpm: 94, mood: "calm",
  scenes: [
    LV.title({ kicker: "GPU · Lagerung", title: "Wohin mit der Ware?", sub: "Böckler-Office, in einer Minute.", dur: 4.5 }),

    LV.scene({
      kicker: "01 · Die Frage", dur: 7,
      items: [
        LV.text("Die Lieferung ist <mark>geprüft</mark>.", { size: "xl", at: 0.5 }),
        LV.text("Doch die Arbeit ist nicht fertig.", { size: "l", at: 2.4 }),
        LV.text("Jetzt braucht die Ware einen <b>Platz</b>.", { size: "l", at: 4.2 })
      ]
    }),

    LV.scene({
      kicker: "02 · Vier Fragen", dur: 9,
      items: [
        LV.text("Stelle diese Fragen:", { size: "m", at: 0.5, tone: "mut" }),
        LV.stack([
          { label: "1", text: "Witterung?", tone: "pink" },
          { label: "2", text: "Gewicht?" },
          { label: "3", text: "Häufigkeit?" },
          { label: "4", text: "Auffindbarkeit?", tone: "green" }
        ], { at: 2, stagger: 1.0 })
      ]
    }),

    LV.scene({
      kicker: "03 · Zwei Lagerarten", dur: 8.5,
      items: [
        LV.stack([
          { label: "offenes Lager", text: "ohne Dach", tone: "pink" },
          { label: "gedecktes Lager", text: "Dach und Wände", tone: "green" }
        ], { at: 0.5, stagger: 1.2 }),
        LV.text("Nässe: immer <mark>gedeckt</mark>.", { size: "m", at: 4.8 })
      ]
    }),

    LV.scene({
      kicker: "04 · Die Last prüfen", dur: 10,
      items: [
        LV.scheme([
          { label: "Kartons", value: "12" },
          { op: "×", label: "Gewicht je Karton", value: "25 kg" },
          { op: "=", label: "Gesamtgewicht", value: "300 kg", line: true, hi: true }
        ], { title: "Belastung", at: 0.5, gap: 1.0 }),
        LV.text("Grenze der Palette: <b>400 kg</b>.", { size: "m", at: 4.8 }),
        LV.text("300 ist weniger: <em>passt</em>.", { size: "m", at: 6.8 })
      ]
    }),

    LV.scene({
      kicker: "05 · Kurz testen", dur: 9,
      items: [
        LV.quiz("Wohin gehört <b>schwere</b> Ware im Regal?", ["Nach oben", "Nach unten", "In den Gang"], 1, { at: 0.4, reveal: 6.2 })
      ]
    }),

    LV.outro({ text: "Jetzt <mark>selbst</mark> einlagern.", url: "lernen.yannikbrand.eu", dur: 3.5 })
  ]
});
