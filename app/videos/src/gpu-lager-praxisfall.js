/* Erklärvideo · GPU · AB 4 „Lagerung und Pflege im Praxisfall“
   Modellunternehmen: Böckler-Office GmbH. Szenario: Kontrolle am Montag mit anderen Mängeln (Kiste vor dem Notausgang, tropfendes Dach).
   Begriffe wie im Thema: Gefahren beseitigen · Ware schützen · Ordnung und Bestände sichern · Ursache → Maßnahme → verhinderte Folge
   Rechnung Lagerkarte: Anfangsbestand 20 + Zugang 10 − Abgang 6 = 24 */
LV.video({
  id: "gpu-lager-praxisfall",
  title: "Was zuerst? Der Kontrollgang",
  poster: 25,
  bpm: 94, mood: "calm",
  scenes: [
    LV.title({ kicker: "GPU · Lagerung", title: "Viele Probleme. Was zuerst?", sub: "Der Kontrollgang in einer Minute.", dur: 4.5 }),

    LV.scene({
      kicker: "01 · Der Fall", dur: 8,
      items: [
        LV.text("Ein Rundgang im Lager.", { size: "l", at: 0.5 }),
        LV.chips(["Kiste vor dem Notausgang", "Wasser tropft aufs Papier", "Ordner ohne Etikett"], { at: 2.4, stagger: 1.0 }),
        LV.text("Alles gleichzeitig? <b>Nein.</b>", { size: "m", at: 6 })
      ]
    }),

    LV.scene({
      kicker: "02 · Die Reihenfolge", dur: 9.5,
      items: [
        LV.stack([
          { label: "1 · Gefahr beseitigen", text: "Menschen schützen", tone: "pink" },
          { label: "2 · Ware schützen", text: "trocken, sauber" },
          { label: "3 · Ordnung sichern", text: "Bestand nachvollziehbar", tone: "green" }
        ], { at: 0.6, stagger: 1.4 })
      ]
    }),

    LV.scene({
      kicker: "03 · Gut begründen", dur: 9,
      items: [
        LV.text("<mark>Ursache</mark> nennen.", { size: "l", at: 0.5 }),
        LV.text("Dann die <b>Maßnahme</b>.", { size: "l", at: 2.5 }),
        LV.text("Dann die verhinderte <em>Folge</em>.", { size: "l", at: 4.5 })
      ]
    }),

    LV.scene({
      kicker: "04 · Die Lagerkarte", dur: 10,
      items: [
        LV.scheme([
          { label: "Anfangsbestand", value: "20" },
          { op: "+", label: "Zugang laut Lieferschein", value: "10" },
          { op: "−", label: "Abgang laut Kommissionierliste", value: "6" },
          { op: "=", label: "Endbestand", value: "24", line: true, hi: true }
        ], { title: "Lagerkarte", at: 0.5, gap: 0.9 }),
        LV.text("Kein Beleg: <b>keine</b> Buchung.", { size: "m", at: 5.6 })
      ]
    }),

    LV.scene({
      kicker: "05 · Kurz testen", dur: 9,
      items: [
        LV.quiz("Was machst du <b>zuerst</b>?", ["Etiketten kleben", "Gefahr beseitigen", "Bestand zählen"], 1, { at: 0.4, reveal: 6.2 })
      ]
    }),

    LV.outro({ text: "Jetzt <mark>selbst</mark> entscheiden.", url: "lernen.yannikbrand.eu", dur: 3.5 })
  ]
});
