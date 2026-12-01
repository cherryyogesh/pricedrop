import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateVerificationCode, getCurrentUser } from '@/features/auth/auth-service';
import { ResendVerificationSchema } from '@/lib/validations';
import { checkRateLimit, RateLimits, getClientIp, createRateLimitResponse } from '@/lib/rate-limiter';
import { handleApiError } from '@/lib/security/api-protection';

export async function POST(req: NextRequest) {
  const clientIp = getClientIp(req);

  // Rate Limiting on Code Resends
  const rate = checkRateLimit(`resend_${clientIp}`, RateLimits.RESEND_CODE);
  if (!rate.allowed) {
    return createRateLimitResponse(rate.resetInSeconds, `Please wait ${rate.resetInSeconds}s before requesting another verification code.`);
  }

  try {
    let email: string | undefined;

    try {
      const body = await req.json();
      const validated = ResendVerificationSchema.safeParse(body);
      if (validated.success) {
        email = validated.data.email;
      }
    } catch {
      // Body may be empty if relying on active session
    }

    let targetUser: any = null;

    if (email) {
      targetUser = await prisma.user.findUnique({
        where: { email },
      });
    } else {
      const currentUser = await getCurrentUser();
      if (currentUser) {
        targetUser = await prisma.user.findUnique({
          where: { id: currentUser.id },
        });
      }
    }

    if (!targetUser) {
      return NextResponse.json(
        { success: false, error: 'User account not found. Please check the email address.' },
        { status: 404 }
      );
    }

    if (targetUser.emailVerified) {
      return NextResponse.json({
        success: true,
        alreadyVerified: true,
        message: 'This email is already verified.',
      });
    }

    // Database cooldown check: last token generated < 45 seconds ago
    const lastToken = await prisma.verificationToken.findFirst({
      where: {
        userId: targetUser.id,
        type: 'EMAIL_VERIFICATION',
      },
      orderBy: { createdAt: 'desc' },
    });

    if (lastToken) {
      const secondsSinceLast = Math.floor((Date.now() - new Date(lastToken.createdAt).getTime()) / 1000);
      if (secondsSinceLast < 45) {
        const remaining = 45 - secondsSinceLast;
        return createRateLimitResponse(remaining, `Please wait ${remaining}s before requesting a new code.`);
      }
    }

    // Generate and send new verification code
    const { code, expiresAt } = await generateVerificationCode(targetUser.id, 'EMAIL_VERIFICATION');
    const isDev = process.env.APP_ENV === 'development' || process.env.NODE_ENV !== 'production';

    return NextResponse.json({
      success: true,
      message: `A new 6-digit verification code has been sent to ${targetUser.email}.`,
      expiresAt,
      devPreviewCode: isDev ? code : undefined,
    });
  } catch (err: any) {
    return handleApiError(err, 'Failed to resend verification code.');
  }
}
