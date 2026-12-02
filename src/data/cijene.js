// ============================================================
//  CIJENE — JEDINO MJESTO GDJE SE MIJENJAJU CIJENE
//  Ovaj fajl koristi i sajt (prikaz) i server (naplata karticom),
//  pa je cijena na sajtu uvijek ista kao ona koja se naplati.
//  Redoslijed cijena = redoslijed slika u src/components/categories/*.tsx
// ============================================================

const p = (price, suffix) => ({ price, suffix });

export const CATEGORY_PRICES = {
  "XL-XXXL Buketi": [
    // --- STARE CIJENE (od 1 do 26) ---
    100, 80, 90, 115, 80, 195, 105, 90, 100, 100, 155, 65, 80, 115, 65, 90, 115, 150, 105, 145,
    80, 115, 80, 115, 90, 80,
    // --- NOVE CIJENE KOJE SI TRAŽIO (od 27 do 84) ---
    115, 155, 90, 90, 80, 90, 80, 90, 80, 100, 85, 80, 70, 85,
    85, 130, 80, 80, 115, 80, 130, 105, 105, 80, 115, 70, 65, 85, 90, 90, 210, 215, 70, 215,
    65, 65, 155, 80, 110, 145, 85, 145, 80, 145, 130, 210, 90, 85, 85, 80, 115, 65, 90, 155,
    90, 150, 65, 85
  ].map(n => p(n)),

  "Buketi": [
    // --- STARE CIJENE (od 1 do 18) ---
    20, 20, 50, 60, 65, 115, 60, 110, 40, 50, 45, 45, 50, 50, 45, 45, 65, 35,
    // --- NOVE CIJENE KOJE SI TRAŽIO (od 19 do 34; obrisani dupli br. 20 i 21) ---
    65, 45, 50, 50, 50, 60, 50, 60, 85, 70, 100, 65, 80, 50, 45, 45
  ].map(n => p(n)),

  "Aranžmani u Korpama": [
    p(50), p(60), p(20), p(35), p(35),
    p(105, "(komad)"), p(90), p(170), p(60), p(100),
    p(45, "(korpa)"), p(45), p(50), p(60), p(100),
    p(40), p(70), p(80), p(40), p(85),
    p(65), p(45), p(115), p(105), p(40)
  ],

  "Box Aranžmani": [
    // --- STARE CIJENE (od 1 do 25) ---
    p(90), p(35), p(35), p(85), p(125),
    p(65), p(60), p(80), p(45), p(85, "Set (1+1)"),
    p(145, "Set (1+1)"), p(60), p(85), p(40), p(50, "Set (1+1)"),
    p(145), p(80), p(65), p(40), p(80),
    p(90), p(65), p(60), p(35), p(60),
    // --- NOVE CIJENE KOJE SI TRAŽIO (od 26 do 50, obrisan broj 37) ---
    p(80), p(60), p(130), p(145), p(70),
    p(40), p(45), p(50), p(50), p(65),
    p(50), p(80), p(50), p(60), p(65),
    p(130), p(60), p(85), p(45, "+ poklon po želji"), p(90),
    p(60), p(115), p(60), p(60)
  ],

  "Aranžmani 101 Ruža": [
    p(340), p(470, "Set 101"), p(340), p(340), p(350),
    p(340), p(360), p(520, "(plišana kutija)"), p(405), p(375),
    p(340), p(415), p(415), p(480, "(plišana kutija)"), p(430),
    p(340)
  ],

  "Slatki Aranžmani": [
    p(80), p(85, "(Set)"), p(60), p(60), p(65),
    p(65), p(50), p(60), p(80), p(70),
    p(85), p(65), p(60), p(65)
  ],

  "Kinder Aranžmani": [
    p(40), p(85), p(25), p(60), p(60),
    p(130), p(85), p(50), p(60), p(110),
    p(35, "(Komad)"), p(35), p(45), p(80), p(85),
    p(50), p(40), p(50)
  ]
};
