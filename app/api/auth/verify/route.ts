import { NextRequest, NextResponse } from 'next/server';
import { verifyUserCode, verifyUserToken, getCurrentUser } from '@/features/auth/auth-service';
import { VerifyCodeSchema } from '@/lib/validations';
import { checkRateLimit, RateLimits, getClientIp, createRateLimitResponse } from '@/lib/rate-limiter';
import { handleApiError } from '@/lib/security/api-protection';
import { logSecurityEvent } from '@/lib/logger';

export async function POST(req: NextRequest) {
  const clientIp = getClientIp(req);

  // 1. Rate Limiting on OTP Verification
  const rate = checkRateLimit(`verify_${clientIp}`, RateLimits.VERIFY_OTP);
  if (!rate.allowed) {
    await logSecurityEvent('auth-service', 'OTP verification rate limit exceeded', { ip: clientIp });
    return createRateLimitResponse(rate.resetInSeconds, 'Too many verification attempts. Please wait before retrying.');
  }

  try {
    const rawBody = await req.json();

    // 2. Zod Validation
    const validated = VerifyCodeSchema.parse(rawBody);

    // 3. Handle Token Verification (1-click link from email)
    if (validated.token) {
      const result = await verifyUserToken(validated.token);
      if (!result.success) {
        return NextResponse.json(
          { success: false, error: result.error || 'Invalid or expired verification link.' },
          { status: 400 }
        );
      }
      return NextResponse.json({
        success: true,
        message: 'Account verified successfully!',
        user: result.user,
      });
    }

    // 4. Handle 6-Digit OTP Code Verification
    let targetIdentifier = validated.email;
    if (!targetIdentifier) {
      const currentUser = await getCurrentUser();
      if (currentUser) {
        targetIdentifier = currentUser.email;
      }
    }

    if (!targetIdentifier) {
      return NextResponse.json(
        { success: false, error: 'Please provide your account email address.' },
        { status: 400 }
      );
    }

    const result = await verifyUserCode(targetIdentifier, validated.code!, validated.type);
    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Verification code failed.' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Account verified successfully! Welcome to PriceDrop.',
      user: result.user,
    });
  } catch (err: any) {
    return handleApiError(err, 'Verification request failed.');
  }
}
