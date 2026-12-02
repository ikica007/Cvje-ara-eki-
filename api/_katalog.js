// ============================================================
//  KATALOG CIJENA — SERVER-SIDE ISTINA
//  Server NE vjeruje cijeni ni iznosu koji pošalje browser.
//  Cijena svake stavke se uzima iz src/data/cijene.js
//  (isti fajl iz kojeg sajt prikazuje cijene).
// ============================================================

import { CATEGORY_PRICES } from '../src/data/cijene.js';

const MAX_KOLICINA = 50;

function cistTekst(vrijednost, maxDuzina) {
  return String(vrijednost || '')
    .replace(/[<>"'`\\]/g, '')
    .trim()
    .slice(0, maxDuzina);
}

// ID stavke u korpi izgleda ovako: "<kategorija>-<index>[-slovo][-poklon]"
// npr. "Buketi-0", "Aranžmani 101 Ruža-0-A", "Box Aranžmani-43-Čokolada"
function nadjiCijenu(stavka) {
  const kategorija = String(stavka?.category || '');
  const id = String(stavka?.id || '');
  const cijene = CATEGORY_PRICES[kategorija];

  if (!cijene || !id.startsWith(`${kategorija}-`)) return null;

  const m = id.slice(kategorija.length + 1).match(/^(\d+)(?:-|$)/);
  if (!m) return null;

  const cijena = cijene[Number(m[1])]?.price;
  return Number.isFinite(cijena) && cijena > 0 ? cijena : null;
}

/**
 * Računa ukupan iznos narudžbe isključivo iz kataloga.
 * Baca grešku ako je bilo koja stavka nepoznata ili ima neispravnu količinu.
 * Vraća { centi, stavke: [{ naziv, kolicina, cijena }] }.
 */
export function izracunajNarudzbu(items) {
  if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
    throw new Error('Korpa je prazna ili neispravna.');
  }

  let centi = 0;
  const stavke = items.map((stavka) => {
    const kolicina = Number(stavka?.quantity);
    if (!Number.isInteger(kolicina) || kolicina < 1 || kolicina > MAX_KOLICINA) {
      throw new Error('Neispravna količina u korpi.');
    }

    const cijena = nadjiCijenu(stavka);
    if (cijena === null) {
      throw new Error('Jedan od proizvoda u korpi više nije dostupan. Osvježite stranicu i dodajte ga ponovo.');
    }

    centi += Math.round(cijena * 100) * kolicina;
    return {
      naziv: cistTekst(stavka?.name, 150) || kategorijaIzId(stavka),
      kolicina,
      cijena,
    };
  });

  return { centi, stavke };
}

function kategorijaIzId(stavka) {
  return cistTekst(stavka?.category, 60) || 'Proizvod';
}
