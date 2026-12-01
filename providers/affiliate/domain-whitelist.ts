export const ALLOWED_MERCHANT_DOMAINS = [
  'amazon.in',
  'amazon.com',
  'flipkart.com',
  'croma.com',
  'reliancedigital.in',
  'tatacliq.com',
  'myntra.com',
  'linksredirect.com', // Cuelinks affiliate redirector
  'tatacliq.sjv.io',    // Impact Radius network
];

export function isAllowedMerchantDomain(urlStr: string): boolean {
  try {
    const parsed = new URL(urlStr);
    const hostname = parsed.hostname.toLowerCase().replace(/^www\./, '');
    return ALLOWED_MERCHANT_DOMAINS.some(
      (allowed) => hostname === allowed || hostname.endsWith(`.${allowed}`)
    );
  } catch {
    return false;
  }
}
