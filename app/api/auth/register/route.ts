import { NextRequest, NextResponse } from 'next/server';
import { registerUser } from '@/features/auth/auth-service';
import { RegisterSchema } from '@/lib/validations';
import { checkRateLimit, RateLimits, getClientIp, createRateLimitResponse } from '@/lib/rate-limiter';
import { isBotSubmission } from '@/lib/security/abuse-prevention';
import { handleApiError } from '@/lib/security/api-protection';
import { logSecurityEvent } from '@/lib/logger';

export async function POST(request: NextRequest) {
  const clientIp = getClientIp(request);

  // 1. Rate Limiting: max 3 registrations per 10 minutes per IP
  const rate = checkRateLimit(`reg_${clientIp}`, RateLimits.REGISTER);
  if (!rate.allowed) {
    await logSecurityEvent('auth-service', 'Registration rate limit exceeded', { ip: clientIp });
    return createRateLimitResponse(rate.resetInSeconds, 'Too many registration attempts. Please try again later.');
  }

  try {
    const rawBody = await request.json();

    // 2. Honeypot check
    if (isBotSubmission(rawBody)) {
      await logSecurityEvent('abuse-prevention', 'Honeypot bot registration attempt rejected', { ip: clientIp });
      return NextResponse.json({ success: false, error: 'Registration rejected' }, { status: 400 });
    }

    // 3. Zod Input Validation
    const validated = RegisterSchema.parse(rawBody);

    const result = await registerUser(
      validated.email,
      validated.username,
      validated.name || validated.username,
      validated.password
    );

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          code: result.code || 'REGISTRATION_ERROR',
          error: result.error,
          email: result.email,
          suggestion: result.suggestion,
        },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, user: result.user });
  } catch (err: any) {
    return handleApiError(err, 'Failed to create user account.');
  }
}
