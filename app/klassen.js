/* ============================================================
   LERNRAUM – Klassenplan (eine Datei für alle Klassen)
   Hier steht, welche Kurse eine Klasse sieht, in welcher Reihenfolge
   und was gerade „dran“ ist. Kurse werden NICHT in Klassenordner
   verschoben: Kurs-Nummern, QR-Links und Fortschritt bleiben gültig,
   wenn sich die Klassen im neuen Schuljahr ändern.

   Je Klasse:
     kurse      Kurs-IDs in Reihenfolge. Der erste Kurs mit offenen Themen
                ist „Starte mit“ auf der Startseite.
     jetzt      optional: { kurs: "kurs-id", thema: "thema-id" } – das ist gerade dran
                und steht ganz oben („Jetzt dran“). Ohne Angabe gilt die Reihenfolge.
     klausuren  optional: [{ kurs: "kurs-id", datum: "2027-01-20", thema: "thema-id" }]
                Ab 28 Tage vor dem Termin erscheint „Nächste KA“ mit Link zum Training.

   Kurse, die hier bei keiner Klasse stehen, erscheinen nur unter „Alle Fächer“
   (z. B. Telephoning und Förderkurs). Neue Kurse ohne Eintrag werden wie bisher
   über das Kürzel im Kursnamen („GPU · HS1Y“) einer Klasse zugeordnet.
   Prüfen: node app/tools/check-kurse.js
   ============================================================ */
window.LERNRAUM_KLASSEN = {
  /* HS1X und HS1Z sehen dieselben Inhalte (yb, 24.12.2026) */
  HS1X: {
    kurse: ["pbp-personaleinsatz", "pbp", "pbp-lebenslauf", "pbp-klausurtrainer", "pbp-klausurtrainer-hs1z"],
    jetzt: null,
    klausuren: []
  },
  HS1Z: {
    kurse: ["pbp-personaleinsatz", "pbp", "pbp-lebenslauf", "pbp-klausurtrainer", "pbp-klausurtrainer-hs1z"],
    jetzt: null,
    klausuren: []
  },
  HS1Y: {
    kurse: ["gpu-preisbildung", "gpu-preiskalkulation", "gpu-klausurtrainer-preisbildung", "pbp-personaleinsatz"],
    jetzt: null,
    klausuren: []
  },
  HS2C: { kurse: ["gpu-lagerung"], jetzt: null, klausuren: [] },
  HHU: { kurse: ["inwi-geschaeftsbrief", "inwi-windows", "inwi-powerpoint", "inwi-excel"], jetzt: null, klausuren: [] },
  HHOF: { kurse: ["vw-sechseck-sozialpolitik", "vw-klausurtrainer"], jetzt: null, klausuren: [] },
  KAOA: { kurse: ["vw-sechseck-sozialpolitik", "vw-klausurtrainer"], jetzt: null, klausuren: [] }
};
