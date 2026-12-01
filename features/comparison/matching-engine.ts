export type MatchConfidence = 'EXACT' | 'HIGH' | 'MEDIUM' | 'LOW' | 'UNKNOWN';

export interface ProductIdentity {
  brand?: string;
  model?: string;
  mpn?: string;
  sku?: string;
  upc?: string;
  title: string;
  storage?: string;
  ram?: string;
  color?: string;
  size?: string;
}

export interface MatchResult {
  isMatch: boolean;
  confidence: MatchConfidence;
  score: number; // 0 to 100
  reason: string;
}

export class ProductMatchingEngine {
  /**
   * Extracts storage specifications from product title (e.g. 128GB, 256 GB, 1TB)
   */
  static extractStorage(text: string): string | null {
    const match = text.match(/\b(64|128|256|512)\s*(?:gb|gigabytes)\b|\b(1|2)\s*(?:tb|terabytes)\b/i);
    return match ? match[0].toUpperCase().replace(/\s+/g, '') : null;
  }

  /**
   * Extracts RAM specifications from product title (e.g. 8GB RAM, 12 GB)
   */
  static extractRam(text: string): string | null {
    const match = text.match(/\b(4|6|8|12|16|24|32|64)\s*(?:gb)?\s*ram\b/i);
    return match ? match[0].toUpperCase().replace(/\s+/g, '') : null;
  }

  /**
   * Evaluates match between two products across deterministic identifiers and variant constraints
   */
  static evaluateMatch(candidate: ProductIdentity, target: ProductIdentity): MatchResult {
    // 1. Check Exact Identifiers (UPC / MPN / SKU)
    if (candidate.upc && target.upc && candidate.upc === target.upc) {
      return { isMatch: true, confidence: 'EXACT', score: 100, reason: 'Exact UPC/Barcode match' };
    }

    if (candidate.mpn && target.mpn && candidate.mpn.toUpperCase() === target.mpn.toUpperCase()) {
      return { isMatch: true, confidence: 'EXACT', score: 100, reason: 'Exact MPN/Part number match' };
    }

    if (candidate.sku && target.sku && candidate.sku.toUpperCase() === target.sku.toUpperCase()) {
      return { isMatch: true, confidence: 'EXACT', score: 98, reason: 'Exact SKU match' };
    }

    // 2. Strict Brand Check
    if (candidate.brand && target.brand) {
      if (candidate.brand.toLowerCase() !== target.brand.toLowerCase()) {
        return { isMatch: false, confidence: 'UNKNOWN', score: 0, reason: 'Different brands' };
      }
    }

    // 3. Variant Attribute Disqualifiers (Storage / RAM / Model mismatch)
    const targetStorage = target.storage || this.extractStorage(target.title);
    const candidateStorage = candidate.storage || this.extractStorage(candidate.title);
    if (targetStorage && candidateStorage && targetStorage !== candidateStorage) {
      return {
        isMatch: false,
        confidence: 'LOW',
        score: 20,
        reason: `Storage mismatch: ${targetStorage} vs ${candidateStorage}`,
      };
    }

    const targetRam = target.ram || this.extractRam(target.title);
    const candidateRam = candidate.ram || this.extractRam(candidate.title);
    if (targetRam && candidateRam && targetRam !== candidateRam) {
      return {
        isMatch: false,
        confidence: 'LOW',
        score: 25,
        reason: `RAM mismatch: ${targetRam} vs ${candidateRam}`,
      };
    }

    // 4. Tokenized Title Similarity
    const normalize = (t: string) =>
      t
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length > 2);

    const targetTokens = new Set(normalize(target.title));
    const candidateTokens = normalize(candidate.title);

    let matchCount = 0;
    for (const token of candidateTokens) {
      if (targetTokens.has(token)) {
        matchCount++;
      }
    }

    const totalTokens = Math.max(targetTokens.size, candidateTokens.length);
    const similarity = totalTokens > 0 ? (matchCount / totalTokens) * 100 : 0;

    if (similarity >= 75) {
      return {
        isMatch: true,
        confidence: 'HIGH',
        score: Math.round(similarity),
        reason: 'Strong multi-token model and spec alignment',
      };
    }

    if (similarity >= 55) {
      return {
        isMatch: true,
        confidence: 'MEDIUM',
        score: Math.round(similarity),
        reason: 'Partial title match - review variant specs',
      };
    }

    return {
      isMatch: false,
      confidence: 'LOW',
      score: Math.round(similarity),
      reason: 'Low title similarity and no deterministic identifier',
    };
  }
}
