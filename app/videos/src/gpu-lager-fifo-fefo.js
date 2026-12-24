/* Erklärvideo · GPU · AB 3 „Ware pflegen und Bestände sichern“
   Modellunternehmen: Böckler-Office GmbH, Ware: Kleber (FIFO, ohne MHD) und Tinte (FEFO) – nicht der Toner der Kursaufgaben; andere Zahlen.
   Begriffe wie im Thema: FIFO · FEFO · Eingangsdatum · Haltbarkeitsdatum (MHD) · Anfangsbestand · Entnahme · Endbestand
   Rechnung: alt 15 + neu 20 = 35; Entnahme 20 → 15 aus alt, 5 aus neu; Rest 15 */
LV.video({
  id: "gpu-lager-fifo-fefo",
  title: "Was zuerst raus muss",
  poster: 27,
  bpm: 96, mood: "calm",
  scenes: [
    LV.title({ kicker: "GPU · Lagerung", title: "Was geht zuerst raus?", sub: "FIFO und FEFO in einer Minute.", dur: 4.5 }),

    LV.scene({
      kicker: "01 · Die Frage", dur: 7,
      items: [
        LV.text("Zwei Lieferungen <mark>Kleber</mark>.", { size: "xl", at: 0.5 }),
        LV.text("Eine alte, eine neue.", { size: "l", at: 2.3 }),
        LV.text("Welche nimmst du <b>zuerst</b>?", { size: "l", at: 4.1 })
      ]
    }),

    LV.scene({
      kicker: "02 · FIFO", dur: 10,
      items: [
        LV.text("<b>FIFO</b>: first in, first out.", { size: "l", at: 0.5 }),
        LV.text("Wer zuerst kam, geht zuerst.", { size: "m", at: 2.3 }),
        LV.scheme([
          { label: "älterer Eingang", value: "15" },
          { op: "+", label: "neuerer Eingang", value: "20" },
          { op: "=", label: "Anfangsbestand", value: "35", line: true }
        ], { at: 4, gap: 0.9 })
      ]
    }),

    LV.scene({
      kicker: "03 · Entnahme", dur: 10,
      items: [
        LV.text("20 Stück werden entnommen.", { size: "m", at: 0.5 }),
        LV.scheme([
          { label: "aus dem älteren", value: "15" },
          { op: "+", label: "aus dem neueren", value: "5" },
          { op: "=", label: "Entnahme", value: "20", line: true, hi: true }
        ], { at: 2.4, gap: 1.0 }),
        LV.text("Erst <mark>alt</mark> aufbrauchen.", { size: "m", at: 7 })
      ]
    }),

    LV.scene({
      kicker: "04 · FEFO", dur: 10,
      items: [
        LV.text("<b>FEFO</b>: first expired, first out.", { size: "l", at: 0.5 }),
        LV.text("Tinte hat ein <mark>Haltbarkeitsdatum</mark>.", { size: "m", at: 2.5 }),
        LV.stack([
          { label: "Charge 1 · kam früher", text: "MHD Dezember", tone: "pink" },
          { label: "Charge 2 · kam später", text: "MHD Oktober", tone: "green" }
        ], { at: 4.6, stagger: 1.2 }),
        LV.text("Charge 2 geht <em>zuerst</em>.", { size: "m", at: 7.8 })
      ]
    }),

    LV.scene({
      kicker: "05 · Kurz testen", dur: 9,
      items: [
        LV.quiz("Bei FEFO zählt das …", ["Eingangsdatum", "Haltbarkeitsdatum", "Preisschild"], 1, { at: 0.4, reveal: 6.2 })
      ]
    }),

    LV.outro({ text: "Jetzt <mark>selbst</mark> entnehmen.", url: "lernen.yannikbrand.eu", dur: 3.5 })
  ]
});
