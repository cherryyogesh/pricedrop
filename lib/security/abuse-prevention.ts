import crypto from 'crypto';

const clickCache = new Map<string, number>();

// Clean stale click records every 5 minutes
setInterval(() => {
  const now = Date.now();
  clickCache.forEach((timestamp, key) => {
    if (now - timestamp > 300000) {
      clickCache.delete(key);
    }
  });
}, 300000);

/**
 * Checks if the request is an automated bot trap (Honeypot field populated)
 */
export function isBotSubmission(body: any): boolean {
  if (!body || typeof body !== 'object') return false;
  // If the honeypot field has any value, a bot filled it
  if (body.website_hp && String(body.website_hp).trim().length > 0) {
    return true;
  }
  if (body.hp_token && String(body.hp_token).trim().length > 0) {
    return true;
  }
  return false;
}

/**
 * Creates privacy-preserving one-way SHA-256 IP hash
 */
export function hashClientIp(ip: string): string {
  const salt = process.env.AUTH_SECRET || 'pricedrop_default_salt';
  return crypto.createHmac('sha256', salt).update(ip).digest('hex').substring(0, 24);
}

/**
 * Prevents rapid automated affiliate click spam on the same product/offer
 */
export function isDuplicateClick(ipHash: string, offerId: string, windowSeconds: number = 120): boolean {
  const key = `${ipHash}_${offerId}`;
  const now = Date.now();
  const lastClick = clickCache.get(key);

  if (lastClick && now - lastClick < windowSeconds * 1000) {
    return true;
  }

  clickCache.set(key, now);
  return false;
}

/**
 * Strips dangerous HTML & script tags from user inputs to prevent stored and reflected XSS
 */
export function sanitizeUserInput(input?: string | null): string {
  if (!input || typeof input !== 'string') return '';
  return input
    .replace(/[<>]/g, '') // remove brackets
    .replace(/javascript:/gi, '') // remove javascript: protocols
    .replace(/data:/gi, '')
    .replace(/onload=/gi, '')
    .replace(/onerror=/gi, '')
    .replace(/onclick=/gi, '')
    .trim();
}

export const ABUSE_LIMITS = {
  MAX_ALERTS_PER_USER: 50,
  MAX_WATCHLIST_PRODUCTS: 100,
  MAX_CUSTOM_SEARCH_LEN: 100,
};
