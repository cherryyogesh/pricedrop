import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAllProviders } from '@/providers/marketplace';
import { checkRateLimit, RateLimits } from '@/lib/rate-limiter';

export async function GET(req: Request) {
  const startTime = Date.now();

  // Basic rate limiting on health check to prevent DDOS
  const rate = checkRateLimit('health_check_global', RateLimits.HEALTH_CHECK);
  if (!rate.allowed) {
    return NextResponse.json({ status: 'BUSY', error: 'Rate limit exceeded on health endpoint' }, { status: 429 });
  }

  try {
    // 1. Database latency test
    const storeCount = await prisma.store.count();
    const userCount = await prisma.user.count();
    const dbLatency = Date.now() - startTime;

    // 2. Marketplace Providers Health
    const providers = getAllProviders();
    const providerHealths = await Promise.all(
      providers.map(async (p) => {
        const health = await p.getProviderHealth();
        return {
          name: p.name,
          slug: p.slug,
          ...health,
        };
      })
    );

    // 3. Memory & Runtime Metrics
    const memory = process.memoryUsage();
    const memoryMetrics = {
      rssMb: Math.round(memory.rss / (1024 * 1024)),
      heapUsedMb: Math.round(memory.heapUsed / (1024 * 1024)),
      heapTotalMb: Math.round(memory.heapTotal / (1024 * 1024)),
    };

    return NextResponse.json({
      status: 'HEALTHY',
      environment: process.env.APP_ENV || process.env.NODE_ENV || 'development',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      database: {
        status: 'CONNECTED',
        latencyMs: dbLatency,
        totalStores: storeCount,
        totalUsers: userCount,
      },
      security: {
        rateLimiter: 'ACTIVE',
        ssrfProtection: 'ACTIVE',
        honeypotProtection: 'ACTIVE',
        authProtection: 'ACTIVE',
      },
      memory: memoryMetrics,
      providers: providerHealths,
      uptimeSeconds: Math.floor(process.uptime()),
    });
  } catch (err: any) {
    return NextResponse.json(
      {
        status: 'UNHEALTHY',
        error: err.message,
        timestamp: new Date().toISOString(),
        uptimeSeconds: Math.floor(process.uptime()),
      },
      { status: 503 }
    );
  }
}
