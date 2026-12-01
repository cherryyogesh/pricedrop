import React from 'react';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/features/auth/auth-service';
import Link from 'next/link';
import { Bell, Sparkles, Target, CheckCircle2, ArrowLeft, Mail } from 'lucide-react';
import { formatTimeAgo } from '@/lib/price-utils';
import { PriceDropEmailSimulator } from '@/components/alerts/price-drop-email-simulator';

export const revalidate = 0;

export default async function NotificationsPage() {
  const user = await getCurrentUser();
  const activeUserId = user?.id || (await prisma.user.findFirst({ where: { role: 'USER' } }))?.id;

  const [notifications, products] = await Promise.all([
    prisma.notification.findMany({
      where: activeUserId ? { userId: activeUserId } : {},
      orderBy: { createdAt: 'desc' },
    }),
    prisma.product.findMany({
      take: 8,
      include: {
        offers: { include: { store: true }, orderBy: { price: 'asc' } },
      },
    }),
  ]);

  const productData = products.map((p) => ({
    id: p.id,
    title: p.title,
    thumbnail: p.thumbnail,
    minPrice: p.minPrice,
    brand: p.brand,
  }));

  return (
    <div className="container-xl px-3 px-sm-4 py-4 d-flex flex-column gap-5" style={{ maxWidth: '960px' }}>
      <div>
        <Link
          href="/dashboard"
          className="d-inline-flex align-items-center gap-1.5 text-xs sm:text-sm font-extrabold text-slate-700 hover:text-blue-700 transition-colors text-decoration-none"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>
      </div>

      {/* Simulator Component for Live Testing & Verification */}
      <PriceDropEmailSimulator initialProducts={productData} />

      <div className="d-flex align-items-center justify-content-between border-bottom-2 border-slate-200 pb-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-950 mb-0">
            In-App Price Drop Alerts History
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 font-semibold mt-1 mb-0">
            Real-time price drop announcements, target alerts, and verified store deals
          </p>
        </div>
      </div>

      <div className="d-flex flex-column gap-3">
        {notifications.length === 0 ? (
          <div className="bg-white border-2 border-slate-200 p-5 rounded-3xl text-center d-flex flex-column align-items-center gap-2 shadow-sm">
            <Bell className="w-10 h-10 text-slate-400 mb-1" />
            <p className="text-base font-extrabold text-slate-900 mb-0">No notifications yet.</p>
            <p className="text-sm text-slate-600 font-medium mb-0">
              When a tracked product drops in price, you will receive notifications here and in your inbox.
            </p>
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              className={`bg-white border-2 rounded-3xl p-4 sm:p-5 d-flex flex-column flex-sm-row align-items-start justify-content-between gap-3 shadow-sm ${
                !n.read
                  ? 'border-blue-500 ring-2 ring-blue-500/20'
                  : 'border-slate-200'
              }`}
            >
              <div className="d-flex align-items-start gap-3">
                <div className="w-11 h-11 rounded-2xl bg-blue-50 border border-blue-200 text-blue-700 d-flex align-items-center justify-center flex-shrink-0 mt-1">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-base text-slate-950 mb-0">{n.title}</h3>
                  <p className="text-sm text-slate-700 font-medium mt-1 lh-base mb-0">{n.message}</p>
                  <span className="text-xs text-slate-500 font-bold d-block mt-2">{formatTimeAgo(n.createdAt)}</span>
                </div>
              </div>

              {n.link && (
                <Link
                  href={n.link}
                  className="px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold text-white bg-blue-600 hover:bg-blue-700 flex-shrink-0 text-decoration-none shadow-sm"
                >
                  View Deal
                </Link>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
