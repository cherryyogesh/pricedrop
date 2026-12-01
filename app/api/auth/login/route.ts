import { NextRequest, NextResponse } from 'next/server';
import { loginUser } from '@/features/auth/auth-service';
import { LoginSchema } from '@/lib/validations';
import { checkRateLimit, RateLimits, getClientIp, createRateLimitResponse } from '@/lib/rate-limiter';
import { isBotSubmission } from '@/lib/security/abuse-prevention';
import { handleApiError } from '@/lib/security/api-protection';
import { logSecurityEvent } from '@/lib/logger';

export async function POST(request: NextRequest) {
  const clientIp = getClientIp(request);

  // 1. Rate Limiting: max 5 attempts per 5 minutes per IP
  const rate = checkRateLimit(`login_${clientIp}`, RateLimits.LOGIN);
  if (!rate.allowed) {
    await logSecurityEvent('auth-service', 'Login rate limit exceeded', { ip: clientIp });
    return createRateLimitResponse(rate.resetInSeconds, 'Too many failed login attempts. Please wait a few minutes.');
  }

  try {
    const rawBody = await request.json();

    // 2. Honeypot Bot Trap Check
    if (isBotSubmission(rawBody)) {
      await logSecurityEvent('abuse-prevention', 'Honeypot bot login attempt rejected', { ip: clientIp });
      return NextResponse.json({ success: false, error: 'Request rejected' }, { status: 400 });
    }

    // 3. Zod Input Validation
    const validated = LoginSchema.parse(rawBody);

    // 4. Authenticate User
    const result = await loginUser(validated.identifier, validated.password, validated.rememberMe);
    if (!result.success) {
      await logSecurityEvent('auth-service', `Failed login attempt for identifier: ${validated.identifier}`, {
        ip: clientIp,
        error: result.error,
      });

      return NextResponse.json(
        {
          success: false,
          code: result.code || 'AUTH_ERROR',
          error: result.error,
          email: result.email,
        },
        { status: 401 }
      );
    }

    return NextResponse.json({ success: true, user: result.user });
  } catch (err: any) {
    return handleApiError(err, 'Login request failed.');
  }
}
