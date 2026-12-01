import { NextRequest, NextResponse } from 'next/server';
import { sanitizeAndValidateUrl } from '@/lib/url-sanitizer';
import { AffiliateLinkService } from '@/providers/affiliate/affiliate-link.service';
import { prisma } from '@/lib/prisma';
import { checkRateLimit, RateLimits, getClientIp, createRateLimitResponse } from '@/lib/rate-limiter';
import { AffiliateConvertSchema } from '@/lib/validations';
import { handleApiError } from '@/lib/security/api-protection';

export async function POST(request: NextRequest) {
  const clientIp = getClientIp(request);

  // Rate Limiting
  const rateCheck = checkRateLimit(`convert_${clientIp}`, RateLimits.AFFILIATE_CONVERT);
  if (!rateCheck.allowed) {
    return createRateLimitResponse(rateCheck.resetInSeconds, 'Rate limit exceeded on URL conversion.');
  }

  try {
    const rawBody = await request.json();
    const validated = AffiliateConvertSchema.parse(rawBody);

    const sanitized = sanitizeAndValidateUrl(validated.url);
    if (!sanitized.isValid) {
      return NextResponse.json({ success: false, error: sanitized.error || 'Invalid or blocked URL' }, { status: 400 });
    }

    // Convert raw URL to our affiliate URL
    const converted = AffiliateLinkService.convertToAffiliateUrl(sanitized.cleanUrl || validated.url, sanitized.storeSlug);

    // Look up product in database
    const orConditions: any[] = [];
    if (sanitized.cleanUrl) {
      orConditions.push({ canonicalUrl: { contains: sanitized.cleanUrl } });
    }
    if (sanitized.externalId) {
      orConditions.push({ sku: { contains: sanitized.externalId } });
      orConditions.push({ canonicalUrl: { contains: sanitized.externalId } });
    }

    const product = await prisma.product.findFirst({
      where: orConditions.length > 0 ? { OR: orConditions } : undefined,
      include: {
        category: true,
        offers: { include: { store: true }, orderBy: { price: 'asc' } },
        priceHistory: { orderBy: { recordedAt: 'asc' } },
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        originalUrl: validated.url,
        cleanUrl: sanitized.cleanUrl,
        storeName: converted.storeName,
        storeSlug: converted.storeSlug,
        affiliateUrl: converted.affiliateUrl,
        product: product
          ? {
              id: product.id,
              title: product.title,
              thumbnail: product.thumbnail,
              minPrice: product.minPrice,
              maxPrice: product.maxPrice,
              offersCount: product.offers.length,
              compareUrl: `/compare/${product.id}`,
            }
          : null,
      },
    });
  } catch (err: any) {
    return handleApiError(err, 'Failed to parse and convert affiliate URL.');
  }
}
