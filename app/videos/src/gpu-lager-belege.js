/* Erklärvideo · GPU · AB 5 „Warenverkehr mit Belegen“
   Modellunternehmen: Böckler-Office GmbH, Ware: Heftklammern-Packungen (nicht Ordner A4 der Kursaufgaben; andere Zahlen).
   Begriffe wie im Thema: Lieferschein (Zugang) · Kommissionierliste / Entnahmeschein (Abgang, nur einmal) · Rechnung = kein Lagerbeleg · Lagerkartei
   Rechnung: 30 + 20 = 50; 50 − 12 = 38 */
LV.video({
  id: "gpu-lager-belege",
  title: "Jede Bewegung nur einmal buchen",
  poster: 26,
  bpm: 96, mood: "calm",
  scenes: [
    LV.title({ kicker: "GPU · Warenverkehr", title: "Welcher Beleg bucht was?", sub: "Belege im Lager in einer Minute.", dur: 4.5 }),

    LV.scene({
      kicker: "01 · Zugang", dur: 8,
      items: [
        LV.text("Die Lieferung kommt an.", { size: "l", at: 0.5 }),
        LV.text("Geprüft? Dann bucht der <mark>Lieferschein</mark>.", { size: "l", at: 2.5 }),
        LV.text("Der Bestand steigt: <em>Zugang</em>.", { size: "m", at: 5 })
      ]
    }),

    LV.scene({
      kicker: "02 · Abgang", dur: 10,
      items: [
        LV.stack([
          { label: "Kommissionierliste", text: "löst die Entnahme aus", tone: "pink" },
          { label: "Entnahmeschein", text: "belegt sie", tone: "green" }
        ], { at: 0.5, stagger: 1.4 }),
        LV.text("Zwei Belege. <b>Ein</b> Abgang.", { size: "l", at: 5 })
      ]
    }),

    LV.scene({
      kicker: "03 · Die Falle", dur: 8,
      items: [
        LV.text("Die <mark>Rechnung</mark> fordert zur Zahlung auf.", { size: "l", at: 0.5 }),
        LV.text("Sie ist <b>kein</b> Lagerbeleg.", { size: "l", at: 3 }),
        LV.text("Sie ändert den Bestand nicht.", { size: "m", at: 5, tone: "mut" })
      ]
    }),

    LV.scene({
      kicker: "04 · Die Lagerkartei", dur: 10.5,
      items: [
        LV.scheme([
          { label: "Anfangsbestand", value: "30" },
          { op: "+", label: "Lieferschein", value: "20" },
          { op: "−", label: "Entnahme (einmal!)", value: "12" },
          { op: "=", label: "Endbestand", value: "38", line: true, hi: true }
        ], { title: "Lagerkartei", at: 0.5, gap: 0.9 }),
        LV.text("Mit Datum, Beleg und Menge.", { size: "m", at: 5.8 })
      ]
    }),

    LV.scene({
      kicker: "05 · Kurz testen", dur: 9,
      items: [
        LV.quiz("Was ändert den Bestand <b>nicht</b>?", ["Lieferschein", "Rechnung", "Entnahmeschein"], 1, { at: 0.4, reveal: 6.2 })
      ]
    }),

    LV.outro({ text: "Jetzt <mark>selbst</mark> buchen.", url: "lernen.yannikbrand.eu", dur: 3.5 })
  ]
});
