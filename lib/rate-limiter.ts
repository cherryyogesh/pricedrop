import { NextRequest, NextResponse } from 'next/server';

interface RateLimitRecord {
  count: number;
  resetAt: number;
}

const cache = new Map<string, RateLimitRecord>();

// Cleanup stale records periodically
setInterval(() => {
  const now = Date.now();
  cache.forEach((record, key) => {
    if (now > record.resetAt) {
      cache.delete(key);
    }
  });
}, 60000);

export interface RateLimitOptions {
  limit?: number; // max allowed hits in window
  windowSeconds?: number; // window size in seconds
}

const isDev = process.env.APP_ENV === 'development' || process.env.NODE_ENV === 'development';

export const RateLimits = {
  LOGIN: { limit: isDev ? 200 : 5, windowSeconds: 300 }, // 200 in dev, 5 in prod
  REGISTER: { limit: isDev ? 100 : 3, windowSeconds: 600 },
  VERIFY_OTP: { limit: isDev ? 100 : 5, windowSeconds: 300 },
  RESEND_CODE: { limit: isDev ? 50 : 1, windowSeconds: 45 },
  SEARCH: { limit: 200, windowSeconds: 60 },
  ALERTS: { limit: 100, windowSeconds: 60 },
  AFFILIATE_CONVERT: { limit: 120, windowSeconds: 60 },
  HEALTH_CHECK: { limit: 300, windowSeconds: 60 },
};

export function getClientIp(req: Request | NextRequest): string {
  const headers = req.headers;
  const cfIp = headers.get('cf-connecting-ip');
  if (cfIp) return cfIp.trim();

  const forwarded = headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }

  const realIp = headers.get('x-real-ip');
  if (realIp) return realIp.trim();

  return '127.0.0.1';
}

export function checkRateLimit(
  key: string,
  options: RateLimitOptions = { limit: 60, windowSeconds: 60 }
): { allowed: boolean; remaining: number; resetInSeconds: number } {
  const { limit = 60, windowSeconds = 60 } = options;
  const now = Date.now();
  const windowMs = windowSeconds * 1000;

  const current = cache.get(key);

  if (!current || now > current.resetAt) {
    cache.set(key, { count: 1, resetAt: now + windowMs });
    return {
      allowed: true,
      remaining: limit - 1,
      resetInSeconds: windowSeconds,
    };
  }

  if (current.count >= limit) {
    const resetInSeconds = Math.ceil((current.resetAt - now) / 1000);
    return {
      allowed: false,
      remaining: 0,
      resetInSeconds: Math.max(1, resetInSeconds),
    };
  }

  current.count += 1;
  const resetInSeconds = Math.ceil((current.resetAt - now) / 1000);
  return {
    allowed: true,
    remaining: limit - current.count,
    resetInSeconds: Math.max(1, resetInSeconds),
  };
}

export function createRateLimitResponse(resetInSeconds: number, message?: string): NextResponse {
  return NextResponse.json(
    {
      success: false,
      code: 'RATE_LIMIT_EXCEEDED',
      error: message || `Too many requests. Please try again in ${resetInSeconds} seconds.`,
      retryAfter: resetInSeconds,
    },
    {
      status: 429,
      headers: {
        'Retry-After': String(resetInSeconds),
      },
    }
  );
}
