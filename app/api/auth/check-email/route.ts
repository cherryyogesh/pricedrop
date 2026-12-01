import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { checkRateLimit, RateLimits, getClientIp, createRateLimitResponse } from '@/lib/rate-limiter';
import { handleApiError } from '@/lib/security/api-protection';

export async function POST(request: NextRequest) {
  const clientIp = getClientIp(request);

  // Rate limiting to prevent email enumeration attacks
  const rate = checkRateLimit(`check_email_${clientIp}`, RateLimits.SEARCH);
  if (!rate.allowed) {
    return createRateLimitResponse(rate.resetInSeconds, 'Too many requests. Please slow down.');
  }

  try {
    const body = await request.json().catch(() => ({}));
    const rawIdentifier = body.identifier || body.email || '';
    const cleaned = String(rawIdentifier).trim().toLowerCase();

    if (!cleaned) {
      return NextResponse.json({ success: false, error: 'Please enter an email or username.' }, { status: 400 });
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: cleaned }, { username: cleaned }],
      },
      select: {
        id: true,
        email: true,
        username: true,
        name: true,
        image: true,
        password: true,
      },
    });

    if (user) {
      return NextResponse.json({
        success: true,
        exists: true,
        user: {
          email: user.email,
          username: user.username,
          name: user.name,
          image: user.image,
          isGoogleUser: !user.password,
        },
      });
    }

    return NextResponse.json({
      success: true,
      exists: false,
      email: cleaned.includes('@') ? cleaned : null,
    });
  } catch (err: any) {
    return handleApiError(err, 'Check email request failed.');
  }
}
