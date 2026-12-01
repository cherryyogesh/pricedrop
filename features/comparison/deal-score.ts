export interface DealAnalysis {
  dealScore: number; // 0 to 100
  verdict: 'BEST TIME TO BUY' | 'GOOD DEAL' | 'FAIR PRICE' | 'WAIT FOR LOWER PRICE' | 'INSUFFICIENT DATA';
  verdictColor: 'emerald' | 'indigo' | 'amber' | 'slate';
  explanation: string;
  isAllTimeLow: boolean;
  priceBelowAveragePercent: number;
  averageHistoricalPrice: number;
  savingsVsMax: number;
}

export function analyzeDeal(
  currentLowestPrice: number,
  offers: Array<{ price: number; originalPrice?: number | null }>,
  history: Array<{ price: number; recordedAt: Date | string }>
): DealAnalysis {
  if (!currentLowestPrice || offers.length === 0) {
    return {
      dealScore: 50,
      verdict: 'INSUFFICIENT DATA',
      verdictColor: 'slate',
      explanation: 'Not enough price history or competitor offers to determine a confident score.',
      isAllTimeLow: false,
      priceBelowAveragePercent: 0,
      averageHistoricalPrice: currentLowestPrice,
      savingsVsMax: 0,
    };
  }

  // 1. Calculate historical stats
  let allRecordedPrices = history.map((h) => h.price);
  if (allRecordedPrices.length === 0) {
    allRecordedPrices = offers.map((o) => o.price);
  }

  const minHistorical = Math.min(...allRecordedPrices);
  const avgHistorical =
    allRecordedPrices.reduce((sum, p) => sum + p, 0) / allRecordedPrices.length;
  const isAllTimeLow = currentLowestPrice <= minHistorical;

  const maxOfferPrice = Math.max(...offers.map((o) => o.price));
  const savingsVsMax = Math.max(0, maxOfferPrice - currentLowestPrice);

  // 2. Compute Deal Score Factors
  // Baseline 50 points
  let score = 50;

  // Factor A: Drop relative to historical average (up to +30 or -20)
  const diffFromAvg = avgHistorical - currentLowestPrice;
  const diffPercent = (diffFromAvg / avgHistorical) * 100;

  if (diffPercent > 10) {
    score += 30;
  } else if (diffPercent > 5) {
    score += 20;
  } else if (diffPercent > 0) {
    score += 10;
  } else if (diffPercent < -10) {
    score -= 20;
  }

  // Factor B: Spread among competitor stores today (up to +15)
  if (savingsVsMax > 0 && maxOfferPrice > 0) {
    const storeSpreadPercent = (savingsVsMax / maxOfferPrice) * 100;
    if (storeSpreadPercent > 10) score += 15;
    else if (storeSpreadPercent > 5) score += 10;
  }

  // Factor C: All-time low bonus (+10)
  if (isAllTimeLow) {
    score += 10;
  }

  // Clamp 0 to 99 (100 reserved for verified rare historic flash drops)
  score = Math.min(98, Math.max(15, Math.round(score)));

  // 3. Formulate Verdict
  let verdict: DealAnalysis['verdict'] = 'FAIR PRICE';
  let verdictColor: DealAnalysis['verdictColor'] = 'indigo';
  let explanation = '';

  if (score >= 85) {
    verdict = 'BEST TIME TO BUY';
    verdictColor = 'emerald';
    explanation = isAllTimeLow
      ? `Lowest observed price to date! Current price is ₹${Math.round(savingsVsMax).toLocaleString()} cheaper than the highest store.`
      : `Outstanding deal! Current price is ${diffPercent.toFixed(1)}% below the 30-day average.`;
  } else if (score >= 70) {
    verdict = 'GOOD DEAL';
    verdictColor = 'emerald';
    explanation = `Competitive pricing. You save ₹${Math.round(savingsVsMax).toLocaleString()} compared to other retailers.`;
  } else if (score >= 50) {
    verdict = 'FAIR PRICE';
    verdictColor = 'indigo';
    explanation = 'Price is in line with regular retail averages across major stores.';
  } else {
    verdict = 'WAIT FOR LOWER PRICE';
    verdictColor = 'amber';
    explanation = `Currently near peak pricing (${Math.abs(diffPercent).toFixed(1)}% above recent dip). Consider tracking for a drop.`;
  }

  return {
    dealScore: score,
    verdict,
    verdictColor,
    explanation,
    isAllTimeLow,
    priceBelowAveragePercent: Number(diffPercent.toFixed(1)),
    averageHistoricalPrice: Math.round(avgHistorical),
    savingsVsMax,
  };
}
