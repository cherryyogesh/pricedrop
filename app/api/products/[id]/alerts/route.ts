import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/features/auth/auth-service';
import { sendEmail } from '@/lib/email';
import { CreateAlertSchema } from '@/lib/validations';
import { checkRateLimit, RateLimits, getClientIp, createRateLimitResponse } from '@/lib/rate-limiter';
import { ABUSE_LIMITS } from '@/lib/security/abuse-prevention';
import { handleApiError } from '@/lib/security/api-protection';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const clientIp = getClientIp(request);

  // 1. Rate Limiting on Alert Operations
  const rate = checkRateLimit(`alert_${clientIp}`, RateLimits.ALERTS);
  if (!rate.allowed) {
    return createRateLimitResponse(rate.resetInSeconds, 'Too many alert requests. Please slow down.');
  }

  try {
    const rawBody = await request.json();
    const validated = CreateAlertSchema.parse({
      ...rawBody,
      productId: params.id,
    });

    const currentUser = await getCurrentUser();
    let activeUserId = currentUser?.id;
    let activeUserEmail = currentUser?.email;

    // If guest user with email provided, find or create account
    if (!activeUserId && validated.email) {
      const guestUser = await prisma.user.upsert({
        where: { email: validated.email },
        create: {
          email: validated.email,
          name: validated.email.split('@')[0],
          role: 'USER',
        },
        update: {},
      });

      activeUserId = guestUser.id;
      activeUserEmail = guestUser.email;
    }

    if (!activeUserId || !activeUserEmail) {
      return NextResponse.json(
        { success: false, error: 'Please sign in or provide a valid email address to receive alerts.' },
        { status: 401 }
      );
    }

    // 2. Abuse Prevention: Cap max active alerts per user
    const existingAlertsCount = await prisma.priceAlert.count({
      where: { userId: activeUserId, status: 'PENDING' },
    });

    if (existingAlertsCount >= ABUSE_LIMITS.MAX_ALERTS_PER_USER) {
      return NextResponse.json(
        {
          success: false,
          error: `You have reached the maximum limit of ${ABUSE_LIMITS.MAX_ALERTS_PER_USER} active price alerts.`,
        },
        { status: 429 }
      );
    }

    // 3. Find Product
    const product = await prisma.product.findUnique({
      where: { id: validated.productId },
      include: {
        offers: { include: { store: true }, orderBy: { price: 'asc' } },
      },
    });

    if (!product) {
      return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 });
    }

    // 4. Create Alert & Update Tracked Product
    const alert = await prisma.priceAlert.create({
      data: {
        userId: activeUserId,
        productId: product.id,
        targetPrice: validated.targetPrice,
        currentPrice: product.minPrice,
        status: 'PENDING',
      },
    });

    await prisma.trackedProduct.upsert({
      where: {
        userId_productId: {
          userId: activeUserId,
          productId: product.id,
        },
      },
      create: {
        userId: activeUserId,
        productId: product.id,
        targetPrice: validated.targetPrice,
        alertEnabled: true,
      },
      update: {
        targetPrice: validated.targetPrice,
        alertEnabled: true,
      },
    });

    // 5. Confirmation Email
    const lowestOffer = product.offers[0];
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const affiliateBuyUrl = lowestOffer ? `${baseUrl}/go/${lowestOffer.id}` : `${baseUrl}/compare/${product.id}`;

    await sendEmail({
      to: activeUserEmail,
      subject: `🔔 Tracking Activated: ${product.title}`,
      title: 'Price Drop Alert Confirmed!',
      body: `You are now tracking ${product.title}. We will monitor top retailers and email you the moment the price drops below ₹${validated.targetPrice.toLocaleString('en-IN')}.`,
      ctaText: 'View Current Prices',
      ctaLink: `${baseUrl}/compare/${product.id}`,
      metadata: {
        alertId: alert.id,
        productId: product.id,
        targetPrice: validated.targetPrice,
        affiliateBuyUrl,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        alert,
        userEmail: activeUserEmail,
        message: `Alert activated! We will email ${activeUserEmail} when the price drops below ₹${validated.targetPrice.toLocaleString('en-IN')}.`,
      },
    });
  } catch (err: any) {
    return handleApiError(err, 'Failed to create price alert.');
  }
}
