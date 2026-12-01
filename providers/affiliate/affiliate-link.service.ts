import { isAllowedMerchantDomain } from './domain-whitelist';

export interface AffiliateTransformOptions {
  merchantUrl: string;
  storeSlug: string;
  network?: string;
  trackingTemplate?: string;
  subIdParam?: string;
  clickId: string;
}

export class AffiliateLinkService {
  /**
   * Generates a secure, tracked affiliate destination URL with clickId
   */
  static generateTrackingUrl(options: AffiliateTransformOptions): string {
    const { merchantUrl, storeSlug, trackingTemplate, clickId } = options;

    if (!merchantUrl) {
      throw new Error('Merchant URL is required');
    }

    // If no custom template is configured, use standard store parameter injection
    if (!trackingTemplate || trackingTemplate.trim() === '') {
      return this.applyDefaultStoreParams(merchantUrl, storeSlug, clickId);
    }

    // Apply template replacements: {url}, {clickId}, {tag}
    let finalUrl = trackingTemplate
      .replace(/\{url\}/g, encodeURIComponent(merchantUrl))
      .replace(/\{clickId\}/g, encodeURIComponent(clickId))
      .replace(/\{tag\}/g, process.env.AMAZON_ASSOCIATE_TAG || 'pricedrop-21');

    // If template didn't URL-encode the url placeholder, check validity
    if (!finalUrl.startsWith('http://') && !finalUrl.startsWith('https://')) {
      finalUrl = `https://${finalUrl}`;
    }

    // Validate against open-redirect
    if (!isAllowedMerchantDomain(finalUrl) && !isAllowedMerchantDomain(merchantUrl)) {
      throw new Error('Destination domain is not on the verified merchant whitelist');
    }

    return finalUrl;
  }

  /**
   * Converts any raw product URL directly into our affiliate link
   */
  static convertToAffiliateUrl(rawUrl: string, storeSlug?: string): { affiliateUrl: string; storeName: string; storeSlug: string } {
    try {
      const parsed = new URL(rawUrl.startsWith('http') ? rawUrl : `https://${rawUrl}`);
      const hostname = parsed.hostname.toLowerCase();
      let detectedSlug = storeSlug || 'unknown';
      let storeName = 'Verified Retailer';

      if (hostname.includes('amazon.')) {
        detectedSlug = 'amazon';
        storeName = 'Amazon India';
        parsed.searchParams.set('tag', process.env.AMAZON_ASSOCIATE_TAG || 'pricedrop-21');
        parsed.searchParams.set('ascsubtag', `direct_${Date.now()}`);
      } else if (hostname.includes('flipkart.')) {
        detectedSlug = 'flipkart';
        storeName = 'Flipkart';
        parsed.searchParams.set('affid', process.env.FLIPKART_AFFILIATE_ID || 'pricedrop_in');
        parsed.searchParams.set('affExtParam1', `direct_${Date.now()}`);
      } else if (hostname.includes('croma.')) {
        detectedSlug = 'croma';
        storeName = 'Croma';
        parsed.searchParams.set('utm_source', 'pricedrop_affiliate');
        parsed.searchParams.set('utm_medium', 'affiliate');
      } else if (hostname.includes('reliancedigital.')) {
        detectedSlug = 'reliance-digital';
        storeName = 'Reliance Digital';
        parsed.searchParams.set('utm_source', 'pricedrop_affiliate');
        parsed.searchParams.set('utm_medium', 'affiliate');
      } else if (hostname.includes('tatacliq.')) {
        detectedSlug = 'tata-cliq';
        storeName = 'Tata CLiQ';
        parsed.searchParams.set('utm_source', 'pricedrop_affiliate');
        parsed.searchParams.set('utm_medium', 'affiliate');
      }

      return {
        affiliateUrl: parsed.toString(),
        storeName,
        storeSlug: detectedSlug,
      };
    } catch {
      return {
        affiliateUrl: rawUrl,
        storeName: 'Merchant Store',
        storeSlug: storeSlug || 'unknown',
      };
    }
  }

  private static applyDefaultStoreParams(url: string, storeSlug: string, clickId: string): string {
    try {
      const parsed = new URL(url);

      if (storeSlug === 'amazon') {
        parsed.searchParams.set('tag', process.env.AMAZON_ASSOCIATE_TAG || 'pricedrop-21');
        parsed.searchParams.set('ascsubtag', clickId);
      } else if (storeSlug === 'flipkart') {
        parsed.searchParams.set('affid', process.env.FLIPKART_AFFILIATE_ID || 'pricedrop_in');
        parsed.searchParams.set('affExtParam1', clickId);
      } else if (storeSlug === 'croma') {
        parsed.searchParams.set('utm_source', 'pricedrop_affiliate');
        parsed.searchParams.set('utm_medium', 'affiliate');
        parsed.searchParams.set('subid', clickId);
      } else if (storeSlug === 'reliance-digital') {
        parsed.searchParams.set('utm_source', 'pricedrop_affiliate');
        parsed.searchParams.set('utm_medium', 'affiliate');
        parsed.searchParams.set('subid', clickId);
      } else if (storeSlug === 'tata-cliq') {
        parsed.searchParams.set('utm_source', 'pricedrop_affiliate');
        parsed.searchParams.set('utm_medium', 'affiliate');
        parsed.searchParams.set('subid', clickId);
      }

      return parsed.toString();
    } catch {
      return url;
    }
  }
}
