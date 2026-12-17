/* Erklärvideo · PBP · LS 3.1, Teil 4 „Arbeitszeitmodelle, Wünsche & Konflikte“
   Modellunternehmen: Mediaworld e. K. – erklärt die 4 Arbeitszeitmodelle, Langschicht L (09:30–18:00, 30 Min. Pause = 8 h) und Pflicht vor Wunsch. */
LV.video({
  id: "pbp-einsatz-konflikt",
  title: "Modelle & Pflicht vor Wunsch",
  poster: 29.5,
  bpm: 92, mood: "bright",
  scenes: [
    LV.title({
      kicker: "PBP · Vertiefung",
      title: "Wunsch oder Pflicht?",
      sub: "Mediaworld · Modelle und Störfälle.",
      dur: 4.5
    }),

    LV.scene({
      kicker: "01 · Vier Modelle", dur: 9.5,
      items: [
        LV.text("Im Team gibt es <mark>vier Modelle</mark>.", { size: "l", at: 0.5 }),
        LV.chips(["Vollzeit · max. 5", "Teilzeit · max. 3", "Minijob · max. 2", "Ausbildung · + BS"], { at: 2.1, stagger: 0.7 }),
        LV.text("Mit 1 BS-Tag: max. <b>4 Betriebstage</b>.", { size: "m", at: 6.0 })
      ]
    }),

    LV.scene({
      kicker: "02 · Die Langschicht L", dur: 9.5,
      items: [
        LV.scheme([
          { label: "Im Laden (09:30–18:00)", value: "8,5 h" },
          { op: "−", label: "Pause (30 Min.)", value: "0,5 h" },
          { op: "=", label: "Arbeitszeit", value: "8 h", line: true, hi: true }
        ], { title: "Langschicht L (nur Vollzeit)", at: 0.5, gap: 0.9 }),
        LV.text("Deckt <em>F und S</em> ab.", { size: "m", at: 5.5 })
      ]
    }),

    LV.scene({
      kicker: "03 · Pflicht vor Wunsch", dur: 8.5,
      items: [
        LV.stack([
          { label: "Pflicht · gilt immer", text: "Gesetz · BS · Fest", tone: "pink" },
          { label: "Wunsch · wenn Platz", text: "Freier Samstag", tone: "green" }
        ], { at: 0.6, stagger: 1.0 }),
        LV.text("Bei Ausfall: <mark>Pflicht zuerst</mark>.", { size: "m", at: 4.5 })
      ]
    }),

    LV.scene({
      kicker: "04 · Die Falle bei L", dur: 8.0,
      items: [
        LV.text("Immer <mark>Langschicht L</mark> nehmen?", { size: "xl", at: 0.5 }),
        LV.text("Hohe Belastung für das Team.", { size: "l", at: 2.6 }),
        LV.text("Und L endet <b>18:00</b> – S bis 18:30.", { size: "m", at: 4.6 })
      ]
    }),

    LV.scene({
      kicker: "05 · Kurz testen", dur: 9.0,
      items: [
        LV.quiz("Berufsschule oder Wunsch nach freiem Tag. <b>Was hat Vorrang?</b>", ["Der Wunsch", "Berufsschule (Pflicht)", "Immer losen"], 1, { at: 0.4, reveal: 6.2 })
      ]
    }),

    LV.outro({ text: "Jetzt <mark>abwägen</mark>.", url: "lernen.yannikbrand.eu", dur: 3.5 })
  ]
});
