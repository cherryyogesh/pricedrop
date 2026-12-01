import { isAllowedMerchantDomain } from '@/providers/affiliate/domain-whitelist';

export interface ParsedProductUrl {
  isValid: boolean;
  cleanUrl?: string;
  domain?: string;
  storeSlug?: string;
  externalId?: string;
  error?: string;
}

const BLOCKED_HOSTS = new Set([
  'localhost',
  '127.0.0.1',
  '0.0.0.0',
  '::1',
  '169.254.169.254', // AWS/cloud metadata
  'metadata.google.internal',
  'instance-data',
]);

const TRACKING_PARAMS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'ref',
  'ref_',
  'tag',
  'ascsubtag',
  'affid',
  'affExtParam1',
  'fbclid',
  'gclid',
  '_hsenc',
  '_hsmi',
  'mc_cid',
  'mc_eid',
];

export function sanitizeAndValidateUrl(rawUrl: string): ParsedProductUrl {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return { isValid: false, error: 'Please enter a valid URL' };
  }

  const trimmed = rawUrl.trim();

  // Reject non-HTTP/HTTPS schemes explicitly if scheme is present
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//i.test(trimmed) && !/^https?:\/\//i.test(trimmed)) {
    return { isValid: false, error: 'Only HTTP and HTTPS protocols are allowed' };
  }

  let urlObj: URL;

  try {
    const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    urlObj = new URL(withProto);
  } catch {
    return { isValid: false, error: 'Malformed or invalid URL format' };
  }

  // 1. Protocol validation: Only HTTP/HTTPS
  if (urlObj.protocol !== 'http:' && urlObj.protocol !== 'https:') {
    return { isValid: false, error: 'Only HTTP and HTTPS protocols are allowed' };
  }

  const hostname = urlObj.hostname.toLowerCase();

  // 2. SSRF Protection: Check against blocked hosts, local domains and private IP blocks
  if (
    BLOCKED_HOSTS.has(hostname) ||
    hostname.endsWith('.internal') ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.localhost') ||
    /^10\./.test(hostname) ||
    /^192\.168\./.test(hostname) ||
    /^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(hostname) ||
    /^127\./.test(hostname)
  ) {
    return { isValid: false, error: 'Invalid or restricted domain target (SSRF blocked)' };
  }

  // 3. Clean tracking parameters
  for (const param of TRACKING_PARAMS) {
    urlObj.searchParams.delete(param);
  }

  // 4. Identify Store & Extract ID
  let storeSlug = 'unknown';
  let externalId: string | undefined;

  if (hostname.includes('amazon.')) {
    storeSlug = 'amazon';
    const asinMatch = urlObj.pathname.match(/\/(?:dp|gp\/product)\/([A-Z0-9]{10})/i);
    if (asinMatch) {
      externalId = asinMatch[1].toUpperCase();
    }
  } else if (hostname.includes('flipkart.com')) {
    storeSlug = 'flipkart';
    const flipMatch = urlObj.pathname.match(/\/p\/([a-zA-Z0-9]+)/i);
    const pid = urlObj.searchParams.get('pid');
    externalId = flipMatch ? flipMatch[1] : pid || undefined;
  } else if (hostname.includes('croma.com')) {
    storeSlug = 'croma';
    const cromaMatch = urlObj.pathname.match(/\/p\/([0-9]+)/i);
    if (cromaMatch) {
      externalId = cromaMatch[1];
    }
  } else if (hostname.includes('reliancedigital.in')) {
    storeSlug = 'reliance-digital';
    const rdMatch = urlObj.pathname.match(/\/p\/([0-9]+)/i);
    if (rdMatch) {
      externalId = rdMatch[1];
    }
  } else if (hostname.includes('tatacliq.com')) {
    storeSlug = 'tata-cliq';
    const cliqMatch = urlObj.pathname.match(/\/p-([a-zA-Z0-9]+)/i);
    if (cliqMatch) {
      externalId = cliqMatch[1];
    }
  }

  return {
    isValid: true,
    cleanUrl: urlObj.toString(),
    domain: hostname.replace(/^www\./, ''),
    storeSlug,
    externalId,
  };
}

/**
 * Validates whether a redirect target URL is safe (prevents Open Redirect attacks)
 */
export function isSafeRedirectUrl(targetUrl: string, baseAppUrl: string = 'http://localhost:3000'): boolean {
  if (!targetUrl || typeof targetUrl !== 'string') return false;

  // Relative paths are always safe (e.g. "/dashboard", "/compare")
  if (targetUrl.startsWith('/') && !targetUrl.startsWith('//') && !targetUrl.startsWith('/\\')) {
    return true;
  }

  try {
    const parsed = new URL(targetUrl);
    const base = new URL(baseAppUrl);

    // If same origin as application
    if (parsed.origin === base.origin) {
      return true;
    }

    // Or is on the verified merchant domain whitelist
    return isAllowedMerchantDomain(targetUrl);
  } catch {
    return false;
  }
}
