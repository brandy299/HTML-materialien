/* Erklärvideo · PBP · LS 3.1, Teil 2 „Einsatzplan erstellen“
   Modellunternehmen: Mediaworld e. K. – eigenes Beispiel, ohne fertige Wochenpläne aus den Aufgaben zu verraten.
   Begriffe wie im Thema: Frühschicht F (09:30–15:30) · Spätschicht S (12:30–18:30) · Fachkraft · Azubis · Einsatztage · Prüfprotokoll. */
LV.video({
  id: "pbp-einsatz-planen",
  title: "Einsatzplan in 4 Schritten",
  poster: 29.0,
  bpm: 94, mood: "calm",
  scenes: [
    LV.title({
      kicker: "PBP · Einsatzplan",
      title: "Wie plant man eine Woche?",
      sub: "Mediaworld · 4 Schritte ohne Fehler.",
      dur: 4.5
    }),

    LV.scene({
      kicker: "01 · Zwei Schichten", dur: 8.0,
      items: [
        LV.text("Der Shop öffnet <mark>10 bis 18 Uhr</mark>.", { size: "l", at: 0.5 }),
        LV.stack([
          { label: "Frühschicht F · 6 h Arbeit", text: "09:30–15:30" },
          { label: "Spätschicht S · 6 h Arbeit", text: "12:30–18:30", tone: "pink" }
        ], { at: 2.2, stagger: 0.8 }),
        LV.text("Höchstens <b>1 Schicht</b> pro Tag.", { size: "m", at: 5.0 })
      ]
    }),

    LV.scene({
      kicker: "02 · Vier Regeln", dur: 9.5,
      items: [
        LV.chips(["Mo–Fr mind. 2", "Sa mind. 3", "Azubi + Fachkraft", "Max. Tage"], { at: 0.5, stagger: 0.7 }),
        LV.text("Vollzeit & Azubi: max. <b>5 Tage</b>.", { size: "m", at: 4.5 }),
        LV.text("Teilzeit: max. <b>3</b> · Minijob: max. <b>2</b>.", { size: "m", at: 6.2 })
      ]
    }),

    LV.scene({
      kicker: "03 · Die Reihenfolge", dur: 9.0,
      items: [
        LV.stack([
          { label: "Schritt 1", text: "Samstag zuerst", tone: "pink" },
          { label: "Schritt 2", text: "Fachkraft zuerst" },
          { label: "Schritt 3", text: "Tage zählen", tone: "green" }
        ], { at: 0.6, stagger: 1.1 }),
        LV.text("Dann erst das <mark>Prüfprotokoll</mark>.", { size: "m", at: 5.2 })
      ]
    }),

    LV.scene({
      kicker: "04 · Die Falle", dur: 8.0,
      items: [
        LV.text("Zwei <mark>Azubis</mark> in einer Schicht?", { size: "xl", at: 0.5 }),
        LV.text("Zwei Personen sind da.", { size: "l", at: 2.5 }),
        LV.text("Trotzdem <b>Verstoß</b>: Fachkraft fehlt.", { size: "m", at: 4.4 })
      ]
    }),

    LV.scene({
      kicker: "05 · Kurz testen", dur: 9.0,
      items: [
        LV.quiz("Samstag Frühschicht: 2 Fachkräfte stehen im Plan. <b>Reicht das?</b>", ["Ja, 2 reichen", "Nein, Samstag mind. 3", "Nur mit Pause"], 1, { at: 0.4, reveal: 6.2 })
      ]
    }),

    LV.outro({ text: "Jetzt <mark>selbst</mark> planen.", url: "lernen.yannikbrand.eu", dur: 3.5 })
  ]
});
