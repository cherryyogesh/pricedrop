import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/features/auth/auth-service';
import { TrackProductSchema } from '@/lib/validations';
import { checkRateLimit, RateLimits, getClientIp, createRateLimitResponse } from '@/lib/rate-limiter';
import { handleApiError } from '@/lib/security/api-protection';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const clientIp = getClientIp(request);
  const rate = checkRateLimit(`track_${clientIp}`, RateLimits.ALERTS);
  if (!rate.allowed) {
    return createRateLimitResponse(rate.resetInSeconds, 'Too many tracking operations. Please slow down.');
  }

  try {
    const user = await requireAuth();
    const rawBody = await request.json().catch(() => ({}));
    const validated = TrackProductSchema.parse({
      ...rawBody,
      productId: params.id,
    });

    const existing = await prisma.trackedProduct.findUnique({
      where: {
        userId_productId: {
          userId: user.id,
          productId: validated.productId,
        },
      },
    });

    if (existing) {
      const updated = await prisma.trackedProduct.update({
        where: { id: existing.id },
        data: {
          targetPrice: validated.targetPrice !== undefined ? validated.targetPrice : existing.targetPrice,
          alertEnabled: validated.alertEnabled,
        },
      });
      return NextResponse.json({ success: true, action: 'updated', data: updated });
    }

    const created = await prisma.trackedProduct.create({
      data: {
        userId: user.id,
        productId: validated.productId,
        targetPrice: validated.targetPrice || null,
        alertEnabled: validated.alertEnabled,
      },
    });

    return NextResponse.json({ success: true, action: 'created', data: created });
  } catch (err: any) {
    return handleApiError(err, 'Failed to update watchlist tracking.');
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireAuth();
    const productId = params.id;

    // Enforces user ownership: only delete records belonging to this user
    await prisma.trackedProduct.deleteMany({
      where: {
        userId: user.id,
        productId,
      },
    });

    return NextResponse.json({ success: true, action: 'deleted' });
  } catch (err: any) {
    return handleApiError(err, 'Failed to remove from watchlist.');
  }
}
