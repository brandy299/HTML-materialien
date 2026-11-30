/* Erklärvideo · GPU · AB 1 „Waren schützen“
   Modellunternehmen: Böckler-Office GmbH, Ware: Briefumschläge (nicht das Kopierpapier der Kursaufgaben; andere Zahlen).
   Begriffe wie im Thema: Menge erhalten · Qualität erhalten · Sicherheit · Übersicht · Wertverlust = Anzahl unverkäuflicher × Preis je Karton
   Rechnung: 6 Kartons × 8,00 € = 48,00 € */
LV.video({
  id: "gpu-lager-schuetzen",
  title: "Was kann dem Lager schaden?",
  poster: 24,
  bpm: 92, mood: "calm",
  scenes: [
    LV.title({ kicker: "GPU · Lagerung", title: "Was schadet der Ware?", sub: "Böckler-Office, in einer Minute.", dur: 4.5 }),

    LV.scene({
      kicker: "01 · Die Frage", dur: 7,
      items: [
        LV.text("Ein Karton <mark>Briefumschläge</mark>.", { size: "xl", at: 0.5 }),
        LV.text("Er steht über Nacht im Regen.", { size: "l", at: 2.3 }),
        LV.text("Am Morgen: <b>nass</b> und <b>unverkäuflich</b>.", { size: "l", at: 4.2 })
      ]
    }),

    LV.scene({
      kicker: "02 · Vier Ziele", dur: 8.5,
      items: [
        LV.text("Ein gutes Lager sichert …", { size: "m", at: 0.5, tone: "mut" }),
        LV.stack([
          { label: "Menge", text: "nichts geht verloren", tone: "pink" },
          { label: "Qualität", text: "sauber und trocken", tone: "green" },
          { label: "Sicherheit", text: "Wege frei, nicht überladen" },
          { label: "Übersicht", text: "alles auffindbar" }
        ], { at: 2, stagger: 1.0 })
      ]
    }),

    LV.scene({
      kicker: "03 · Die Gefahren", dur: 8,
      items: [
        LV.text("Nicht nur <mark>Diebstahl</mark> kostet Geld.", { size: "l", at: 0.5 }),
        LV.chips(["Feuchtigkeit", "Hitze", "Sonne", "Staub", "falsch gestapelt"], { at: 2.8, stagger: 0.6 })
      ]
    }),

    LV.scene({
      kicker: "04 · Der Wertverlust", dur: 9.5,
      items: [
        LV.scheme([
          { label: "Unverkäufliche Kartons", value: "6" },
          { op: "×", label: "Preis je Karton", value: "8,00 €" },
          { op: "=", label: "Wertverlust", value: "48,00 €", line: true, hi: true }
        ], { title: "Wertverlust", at: 0.5, gap: 1.0 }),
        LV.text("Schutz kostet <em>weniger</em> als Verlust.", { size: "m", at: 5.2 })
      ]
    }),

    LV.scene({
      kicker: "05 · Kurz testen", dur: 9,
      items: [
        LV.quiz("Wie schützt du Ware vor <b>nassem Boden</b>?", ["Erhöht lagern", "Daneben stellen", "Weiter stapeln"], 0, { at: 0.4, reveal: 6.2 })
      ]
    }),

    LV.outro({ text: "Jetzt <mark>selbst</mark> schützen.", url: "lernen.yannikbrand.eu", dur: 3.5 })
  ]
});
