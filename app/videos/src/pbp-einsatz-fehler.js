/* Erklärvideo · PBP · LS 3.1, Teil 3 „Fehlersuche & Ersatz bei Ausfall“
   Modellunternehmen: Mediaworld e. K. – zeigt die Systematik mit eigenem Beispiel (09:00–17:00 = 8 h ohne Pause), ohne die Pläne aus A4/A2 vorwegzunehmen. */
LV.video({
  id: "pbp-einsatz-fehler",
  title: "Plan-Fehler sicher finden",
  poster: 19.2,
  bpm: 94, mood: "calm",
  scenes: [
    LV.title({
      kicker: "PBP · Fehlersuche",
      title: "Vier Fehler im Plan. Wo?",
      sub: "Mediaworld · Prüfen mit System.",
      dur: 4.5
    }),

    LV.scene({
      kicker: "01 · Nicht raten", dur: 7.0,
      items: [
        LV.text("Ein fertiger Plan liegt vor dir.", { size: "l", at: 0.5 }),
        LV.text("Auf den ersten Blick wirkt er <em>gut</em>.", { size: "l", at: 2.2 }),
        LV.text("Prüfe <b>vier Punkte</b> nacheinander.", { size: "m", at: 4.2 })
      ]
    }),

    LV.scene({
      kicker: "02 · Die Prüfliste", dur: 9.5,
      items: [
        LV.chips(["1. Besetzung", "2. Azubis", "3. Tage-Spalte", "4. Pausen"], { at: 0.5, stagger: 0.75 }),
        LV.text("Prüfe <mark>Tag für Tag</mark> jede Schicht.", { size: "l", at: 4.5 }),
        LV.text("Am Schluss die Spalte <b>Tage</b>.", { size: "m", at: 6.4 })
      ]
    }),

    LV.scene({
      kicker: "03 · Die Pausen-Falle", dur: 9.0,
      items: [
        LV.scheme([
          { label: "Sonderschicht 09:00–17:00", value: "8 h" },
          { op: "!", label: "Pause im Plan", value: "0 Min.", hi: true }
        ], { title: "Verstoß § 4 ArbZG", at: 0.5, gap: 1.0 }),
        LV.text("Ab <b>mehr als 6 h</b>: 30 Min. Pause.", { size: "m", at: 4.5 })
      ]
    }),

    LV.scene({
      kicker: "04 · Ersatz bei Ausfall", dur: 8.0,
      items: [
        LV.text("Jemand meldet sich <mark>krank</mark>.", { size: "l", at: 0.5 }),
        LV.stack([
          { label: "Prüfe zuerst", text: "Wer hat frei?", tone: "pink" },
          { label: "Prüfe danach", text: "Fachkraft & Tage?", tone: "green" }
        ], { at: 2.3, stagger: 0.9 })
      ]
    }),

    LV.scene({
      kicker: "05 · Kurz testen", dur: 9.0,
      items: [
        LV.quiz("Eine Teilzeitkraft (max. 3) arbeitet 4 Tage. <b>Welche Regel?</b>", ["Ruhezeit verletzt", "Einsatztage überschritten", "Azubi allein"], 1, { at: 0.4, reveal: 6.2 })
      ]
    }),

    LV.outro({ text: "Jetzt <mark>Fehler</mark> finden.", url: "lernen.yannikbrand.eu", dur: 3.5 })
  ]
});
