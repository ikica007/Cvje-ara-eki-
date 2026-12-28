import React, { useEffect, useState } from 'react';
import { odbijKolacice, prihvatiKolacice, pristanak } from '../utils/analytics';

export const OTVORI_KOLACICE = 'otvori-kolacice';

export function CookieConsent() {
  const [vidljivo, setVidljivo] = useState(() => pristanak() === null);

  useEffect(() => {
    const otvori = () => setVidljivo(true);
    window.addEventListener(OTVORI_KOLACICE, otvori);
    return () => window.removeEventListener(OTVORI_KOLACICE, otvori);
  }, []);

  if (!vidljivo) return null;

  const izaberi = (prihvata: boolean) => {
    if (prihvata) prihvatiKolacice();
    else odbijKolacice();
    setVidljivo(false);
  };

  return (
    <section
      aria-label="Obavještenje o kolačićima"
      className="fixed z-40 bottom-3 inset-x-3 sm:left-auto sm:right-5 sm:bottom-5 sm:w-96 bg-white text-brand-dark rounded-2xl shadow-2xl border border-brand-beige p-4"
    >
      <p className="text-sm leading-relaxed">
        Koristimo kolačiće za statistiku posjeta, da vidimo šta vam je na sajtu korisno.{' '}
        <a href="/politika-privatnosti.html" className="underline hover:text-brand-pink">
          Saznajte više
        </a>
      </p>
      <div className="grid grid-cols-2 gap-2 mt-3">
        <button
          type="button"
          onClick={() => izaberi(false)}
          className="min-h-11 rounded-full border border-brand-dark text-sm font-semibold hover:bg-brand-beige transition-colors"
        >
          Odbijam
        </button>
        <button
          type="button"
          onClick={() => izaberi(true)}
          className="min-h-11 rounded-full border border-brand-dark bg-brand-dark text-white text-sm font-semibold hover:bg-brand-dark/85 transition-colors"
        >
          Prihvatam
        </button>
      </div>
    </section>
  );
}
