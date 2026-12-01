import { analyzeDeal, DealAnalysis } from '@/features/comparison/deal-score';

export interface DealQualityInput {
  currentPrice: number;
  originalPrice?: number | null;
  priceHistory?: Array<{ price: number; date?: Date | string; recordedAt?: Date | string }>;
  offers?: Array<{ price: number; originalPrice?: number | null; storeSlug?: string; rating?: number }>;
}

export function analyzeDealQuality(input: DealQualityInput): DealAnalysis {
  const { currentPrice, originalPrice, priceHistory = [], offers = [] } = input;

  const normalizedOffers = offers.length > 0 
    ? offers.map((o) => ({ price: o.price, originalPrice: o.originalPrice }))
    : [{ price: currentPrice, originalPrice }];

  const normalizedHistory = priceHistory.map((h) => ({
    price: h.price,
    recordedAt: h.date || h.recordedAt || new Date(),
  }));

  return analyzeDeal(currentPrice, normalizedOffers, normalizedHistory);
}

export { analyzeDeal };
export type { DealAnalysis };
