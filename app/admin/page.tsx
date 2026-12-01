import React from 'react';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/features/auth/auth-service';
import { getAllProviders } from '@/providers/marketplace';
import { AdminClient } from './admin-client';

export const revalidate = 0; // Dynamic

export default async function AdminPage() {
  const user = await getCurrentUser();

  const [
    userCount,
    productCount,
    offerCount,
    clickCount,
    stores,
    recentClicks,
    systemLogs,
    adminLogs,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.product.count(),
    prisma.offer.count(),
    prisma.affiliateClick.count(),
    prisma.store.findMany({
      include: {
        affiliateConfig: true,
        offers: true,
      },
    }),
    prisma.affiliateClick.findMany({
      take: 15,
      orderBy: { createdAt: 'desc' },
      include: {
        store: true,
        product: true,
        user: true,
      },
    }),
    prisma.systemLog.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.adminLog.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        admin: true,
      },
    }),
  ]);

  const providers = getAllProviders();
  const providerHealths = await Promise.all(
    providers.map(async (p) => {
      const health = await p.getProviderHealth();
      return {
        name: p.name,
        slug: p.slug,
        status: health.status,
        latencyMs: health.latencyMs,
        lastChecked: health.lastChecked.toISOString(),
        error: health.error,
      };
    })
  );

  return (
    <div className="container-xl px-3 px-sm-4 py-4">
      <AdminClient
        currentUser={user}
        stats={{
          userCount,
          productCount,
          offerCount,
          clickCount,
        }}
        stores={stores}
        providerHealths={providerHealths}
        recentClicks={recentClicks}
        systemLogs={systemLogs}
        adminLogs={adminLogs}
      />
    </div>
  );
}
