// Google Analytics 4 — učitava se TEK kad posjetilac prihvati kolačiće.
// Nikad ne šaljemo ime, telefon, email, adresu ni tekst poruke kupca.

const GA_ID = 'G-8ME8DG5WEZ';
const PRISTANAK_KEY = 'cvjecara_kolacici';
const NARUDZBA_KEY = 'cvjecara_ga_narudzba';

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (...args: unknown[]) => void;
  }
}

export interface GaStavka {
  id: string;
  name: string;
  category: string;
  price: number;
  quantity: number;
}

const STRANICE: Record<string, [string, string]> = {
  home: ['/', 'Početna'],
  gallery: ['/galerija', 'Galerija'],
  svadbene: ['/svadbene-dekoracije', 'Svadbene dekoracije'],
  'xl-buketi': ['/xl-xxxl-buketi', 'XL-XXXL buketi'],
  buketi: ['/buketi', 'Buketi'],
  korpe: ['/aranzmani-u-korpama', 'Aranžmani u korpama'],
  box: ['/box-aranzmani', 'Box aranžmani'],
  '101-ruza': ['/101-ruza', 'Aranžmani 101 ruža'],
  rodjendani: ['/rodjendanske-dekoracije', 'Rođendanske dekoracije'],
  events: ['/events', 'Events'],
  slatki: ['/slatki-aranzmani', 'Slatki aranžmani'],
  kinder: ['/kinder-aranzmani', 'Kinder aranžmani'],
};

// Zapamti odakle je posjetilac došao prije nego što App očisti adresu
const pocetniParametri = new URLSearchParams(window.location.search);
const povratakSaBanke = pocetniParametri.get('payment');
pocetniParametri.delete('payment');
pocetniParametri.delete('ref');

let ucitano = false;
let trenutna = 'home';
let zadnjaPoslata = '';

function citaj(kljuc: string): string | null {
  try {
    return localStorage.getItem(kljuc);
  } catch {
    return null;
  }
}

function upisi(kljuc: string, vrijednost: string | null) {
  try {
    if (vrijednost === null) localStorage.removeItem(kljuc);
    else localStorage.setItem(kljuc, vrijednost);
  } catch {
    /* privatni režim — nije bitno */
  }
}

export function pristanak(): 'da' | 'ne' | null {
  const v = citaj(PRISTANAK_KEY);
  return v === 'da' || v === 'ne' ? v : null;
}

function posalji(dogadjaj: string, podaci: Record<string, unknown> = {}) {
  if (!ucitano || pristanak() !== 'da') return;
  try {
    window.gtag('event', dogadjaj, podaci);
  } catch {
    /* analitika nikad ne smije da obori sajt */
  }
}

function ucitajGA() {
  if (ucitano) return;
  ucitano = true;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // gtag.js traži baš "arguments" objekat, ne niz
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer.push(arguments);
  };
  window.gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'granted',
  });
  window.gtag('js', new Date());
  window.gtag('config', GA_ID, {
    send_page_view: false,
    // Povratak sa stranice banke nije nova posjeta "sa banke"
    ...(povratakSaBanke ? { ignore_referrer: 'true' } : {}),
  });

  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(s);

  posaljiStranicu();
  posaljiPovratakSaBanke();
}

function posaljiStranicu() {
  if (!ucitano || zadnjaPoslata === trenutna) return;
  const [putanja, naslov] = STRANICE[trenutna] ?? [`/${trenutna}`, trenutna];
  const upit = zadnjaPoslata === '' ? pocetniParametri.toString() : '';
  zadnjaPoslata = trenutna;
  posalji('page_view', {
    page_location: `${window.location.origin}${putanja}${upit ? `?${upit}` : ''}`,
    page_title: naslov,
  });
}

function gaStavke(stavke: GaStavka[]) {
  return stavke.map((s) => ({
    item_id: s.id,
    item_name: s.name,
    item_category: s.category,
    price: s.price,
    quantity: s.quantity,
  }));
}

function korpaPodaci(stavke: GaStavka[]) {
  const value = stavke.reduce((z, s) => z + s.price * s.quantity, 0);
  return { currency: 'EUR', value: Math.round(value * 100) / 100, items: gaStavke(stavke) };
}

function posaljiPovratakSaBanke() {
  if (!povratakSaBanke) return;
  const sacuvano = citaj(NARUDZBA_KEY);
  // Bez sačuvane narudžbe (osvježena stranica, ručno ukucana adresa) ne brojimo ništa
  if (!sacuvano) return;
  upisi(NARUDZBA_KEY, null);
  try {
    const { ref, podaci } = JSON.parse(sacuvano);
    if (povratakSaBanke === 'success') {
      posalji('purchase', { transaction_id: ref, payment_type: 'kartica', ...podaci });
    } else {
      posalji('placanje_neuspjesno', { razlog: povratakSaBanke, value: podaci?.value, currency: 'EUR' });
    }
  } catch {
    /* oštećen zapis — preskoči */
  }
}

// --- Javne funkcije ---

export function pokreniAnalitiku() {
  if (pristanak() === 'da') ucitajGA();
}

export function prihvatiKolacice() {
  upisi(PRISTANAK_KEY, 'da');
  (window as unknown as Record<string, unknown>)[`ga-disable-${GA_ID}`] = false;
  ucitajGA();
}

export function odbijKolacice() {
  upisi(PRISTANAK_KEY, 'ne');
  upisi(NARUDZBA_KEY, null);
  (window as unknown as Record<string, unknown>)[`ga-disable-${GA_ID}`] = true;
  // Obriši GA kolačiće ako su ranije postavljeni
  const domen = window.location.hostname.replace(/^www\./, '');
  document.cookie.split(';').forEach((c) => {
    const ime = c.split('=')[0].trim();
    if (ime.startsWith('_ga')) {
      document.cookie = `${ime}=; Max-Age=0; path=/; domain=.${domen}`;
      document.cookie = `${ime}=; Max-Age=0; path=/`;
    }
  });
}

export function prikaziStranicu(kategorija: string) {
  trenutna = kategorija;
  posaljiStranicu();
}

export function dodatoUKorpu(stavka: Omit<GaStavka, 'quantity'>) {
  posalji('add_to_cart', korpaPodaci([{ ...stavka, quantity: 1 }]));
}

export function pocetakNarudzbe(stavke: GaStavka[]) {
  posalji('begin_checkout', korpaPodaci(stavke));
}

// Kupac ide na stranicu banke; purchase se šalje tek kad se vrati sa uspješnim plaćanjem
export function placanjeKarticom(ref: string, stavke: GaStavka[]) {
  if (pristanak() !== 'da') return;
  const podaci = korpaPodaci(stavke);
  upisi(NARUDZBA_KEY, JSON.stringify({ ref, podaci }));
  posalji('add_payment_info', { payment_type: 'kartica', ...podaci });
}

// Otvorena je WhatsApp poruka; da li ju je kupac i poslao zna samo cvjećara
export function narudzbaPouzecem(stavke: GaStavka[]) {
  posalji('narudzba_pouzecem', korpaPodaci(stavke));
}

// Klikovi na telefon, Viber, WhatsApp i email bilo gdje na sajtu
export function pratiKontaktKlikove(): () => void {
  const naKlik = (e: MouseEvent) => {
    const link = (e.target as Element | null)?.closest?.('a[href]');
    const href = link?.getAttribute('href') ?? '';
    const kanal = href.startsWith('tel:')
      ? 'telefon'
      : href.startsWith('viber:')
        ? 'viber'
        : href.includes('wa.me')
          ? 'whatsapp'
          : href.startsWith('mailto:')
            ? 'email'
            : '';
    if (kanal) posalji('kontakt_klik', { kanal });
  };
  document.addEventListener('click', naKlik);
  return () => document.removeEventListener('click', naKlik);
}
