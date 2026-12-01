import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { AffiliateLinkService } from '@/providers/affiliate/affiliate-link.service';
import { isAllowedMerchantDomain } from '@/providers/affiliate/domain-whitelist';
import { getCurrentUser } from '@/features/auth/auth-service';
import { hashClientIp, isDuplicateClick } from '@/lib/security/abuse-prevention';
import { checkRateLimit, getClientIp } from '@/lib/rate-limiter';
import { logSecurityEvent } from '@/lib/logger';

export async function GET(
  request: NextRequest,
  { params }: { params: { offerId: string } }
) {
  const offerId = params.offerId;
  const clientIp = getClientIp(request);

  // Rate Limiting: Max 60 redirects per minute
  const rate = checkRateLimit(`redirect_${clientIp}`, { limit: 60, windowSeconds: 60 });
  if (!rate.allowed) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  if (!offerId) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  try {
    // 1. Fetch offer and store details
    const offer = await prisma.offer.findUnique({
      where: { id: offerId },
      include: {
        store: {
          include: {
            affiliateConfig: true,
          },
        },
        product: true,
      },
    });

    if (!offer || !offer.store) {
      return NextResponse.redirect(new URL('/404', request.url));
    }

    // 2. Click Fraud Prevention: Hash IP & debounce rapid repeat clicks (<120s)
    const ipHash = hashClientIp(clientIp);
    const isSpam = isDuplicateClick(ipHash, offer.id, 120);

    const clickId = `clk_${Math.random().toString(36).substring(2, 10)}_${Date.now()}`;
    const userAgent = request.headers.get('user-agent') || '';
    const referrer = request.headers.get('referer') || '';
    const isMobile = /mobile|iphone|android|ipad/i.test(userAgent);
    const device = isMobile ? 'mobile' : 'desktop';

    // 3. Transform merchant URL with affiliate credentials
    let destinationUrl = offer.url;

    if (offer.store.affiliateEnabled && offer.store.affiliateConfig) {
      try {
        destinationUrl = AffiliateLinkService.generateTrackingUrl({
          merchantUrl: offer.url,
          storeSlug: offer.store.slug,
          network: offer.store.affiliateConfig.network,
          trackingTemplate: offer.store.affiliateConfig.trackingTemplate,
          subIdParam: offer.store.affiliateConfig.subIdParam,
          clickId,
        });
      } catch (e) {
        console.warn('Affiliate template transform fallback:', e);
        destinationUrl = offer.url;
      }
    }

    // 4. Zero Open-Redirect Defense: Destination must be on merchant whitelist
    if (!isAllowedMerchantDomain(destinationUrl) && !isAllowedMerchantDomain(offer.url)) {
      await logSecurityEvent('affiliate-redirect', `Blocked open-redirect attempt to ${destinationUrl}`, {
        ip: clientIp,
        offerId,
      });
      return NextResponse.redirect(new URL(`/compare/${offer.productId}`, request.url));
    }

    // 5. Log legitimate click asynchronously (skip duplicate spam clicks)
    if (!isSpam) {
      const user = await getCurrentUser();
      await prisma.affiliateClick.create({
        data: {
          offerId: offer.id,
          storeId: offer.storeId,
          productId: offer.productId,
          userId: user ? user.id : null,
          clickId,
          trackingUrl: destinationUrl,
          ipHash,
          userAgent: userAgent.substring(0, 200),
          referrer: referrer.substring(0, 200),
          device,
        },
      });
    }

    // 6. Clean 307 Temporary Redirect to verified merchant
    return NextResponse.redirect(destinationUrl, {
      status: 307,
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      },
    });
  } catch (err) {
    console.error('Affiliate redirect error:', err);
    return NextResponse.redirect(new URL('/', request.url));
  }
}
