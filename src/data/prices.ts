// Cijene se mijenjaju u src/data/cijene.js (isti fajl koristi i server za naplatu karticom).
import { CATEGORY_PRICES as SVE_CIJENE } from './cijene.js';

export interface PriceData {
  price: number;
  suffix?: string;
}

export const CATEGORY_PRICES: Record<string, PriceData[]> = SVE_CIJENE;
