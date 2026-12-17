/* Erklärvideo · PBP · LS 3.1, Teil 1 „Arbeitszeitgesetz: Regeln & Prüfung“
   Modellunternehmen: Mediaworld e. K. – bewusst andere Zeiten/Zahlen als in den Kursaufgaben (A1–A5).
   Begriffe wie im Thema: Arbeitszeit · Pause · Ruhezeit · Sonntagsarbeit · Zeit im Laden − Pause.
   Rechnung: 09:00–17:00 Uhr mit 30 Min. Pause = 8,0 h − 0,5 h = 7,5 h Arbeitszeit · Kurztest: 21:30 → 07:30 = 10 h (Verstoß) */
LV.video({
  id: "pbp-einsatz-arbzg",
  title: "Arbeitszeit, Pause, Ruhezeit",
  poster: 18.0,
  bpm: 92, mood: "calm",
  scenes: [
    LV.title({
      kicker: "PBP · Arbeitszeitgesetz",
      title: "Wie lange darf man arbeiten?",
      sub: "Mediaworld · 4 Regeln in einer Minute.",
      dur: 4.5
    }),

    LV.scene({
      kicker: "01 · Der Fall", dur: 7.0,
      items: [
        LV.text("Im Verkauf von <mark>Mediaworld</mark> ist viel los.", { size: "xl", at: 0.5 }),
        LV.text("Darf jemand <b>12 Stunden</b> durcharbeiten?", { size: "l", at: 2.3 }),
        LV.text("Nein. Das Gesetz setzt Grenzen.", { size: "m", at: 4.3, tone: "mut" })
      ]
    }),

    LV.scene({
      kicker: "02 · Vier Kernregeln", dur: 10.0,
      items: [
        LV.stack([
          { label: "§ 3 Arbeitszeit · bis 10 h mit Ausgleich", text: "Max. 8 Stunden", tone: "pink" },
          { label: "§ 4 Pause · > 6 h / > 9 h", text: "30 / 45 Min." },
          { label: "§ 5 Ruhezeit · bis nächster Tag", text: "Mind. 11 Stunden", tone: "green" }
        ], { at: 0.5, stagger: 0.9 }),
        LV.text("Sonntagsarbeit ist grundsätzlich <b>verboten</b>.", { size: "m", at: 4.8 })
      ]
    }),

    LV.scene({
      kicker: "03 · So rechnest du", dur: 9.0,
      items: [
        LV.scheme([
          { label: "Im Laden (09:00–17:00)", value: "8,0 h" },
          { op: "−", label: "Pause (30 Min.)", value: "0,5 h" },
          { op: "=", label: "Arbeitszeit", value: "7,5 h", line: true, hi: true }
        ], { title: "Arbeitszeit = im Laden − Pause", at: 0.5, gap: 0.9 }),
        LV.text("Ruhezeit zählt <em>über Mitternacht</em>.", { size: "m", at: 5.2 })
      ]
    }),

    LV.scene({
      kicker: "04 · Die Falle", dur: 8.0,
      items: [
        LV.text("Genau <mark>6 Stunden</mark> Arbeit.", { size: "xl", at: 0.5 }),
        LV.text("Ist eine Pause Pflicht? <b>Nein.</b>", { size: "l", at: 2.5 }),
        LV.text("Erst bei <em>mehr als</em> 6 Stunden: 30 Minuten.", { size: "m", at: 4.6 })
      ]
    }),

    LV.scene({
      kicker: "05 · Kurz testen", dur: 9.0,
      items: [
        LV.quiz("Ende 21:30 Uhr, Beginn 07:30 Uhr. <b>Ruhezeit ok?</b>", ["Ja, 11 Stunden", "Nein, nur 10 Stunden", "Ja, 12 Stunden"], 1, { at: 0.4, reveal: 6.2 })
      ]
    }),

    LV.outro({ text: "Jetzt <mark>selbst</mark> prüfen.", url: "lernen.yannikbrand.eu", dur: 3.5 })
  ]
});
