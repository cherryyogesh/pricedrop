import React from 'react';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/features/auth/auth-service';
import Link from 'next/link';
import { formatCurrency } from '@/lib/price-utils';
import {
  Bookmark,
  Bell,
  TrendingDown,
  Sparkles,
  ExternalLink,
  Trash2,
  CheckCircle2,
  Shield,
  ArrowRight,
  User,
} from 'lucide-react';
import { UntrackButton } from '@/components/dashboard/untrack-button';
import { VerificationBanner } from '@/components/auth/verification-banner';

export const revalidate = 0; // Dynamic

export default async function DashboardPage() {
  const user = await getCurrentUser();

  // If no user is logged in, fetch demo user for preview
  const activeUserId = user?.id || (await prisma.user.findFirst({ where: { role: 'USER' } }))?.id;
  const dbUser = activeUserId ? await prisma.user.findUnique({ where: { id: activeUserId } }) : null;
  const isUserVerified = user ? user.isVerified : Boolean(dbUser?.emailVerified);
  const userEmail = user?.email || dbUser?.email || '';

  const [trackedProducts, alerts, notifications] = await Promise.all([
    prisma.trackedProduct.findMany({
      where: activeUserId ? { userId: activeUserId } : {},
      include: {
        product: {
          include: {
            offers: { include: { store: true }, orderBy: { price: 'asc' } },
          },
        },
      },
    }),
    prisma.priceAlert.findMany({
      where: activeUserId ? { userId: activeUserId } : {},
      include: {
        product: true,
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.notification.findMany({
      where: activeUserId ? { userId: activeUserId } : {},
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
  ]);

  const activeAlertsCount = alerts.filter((a) => a.status === 'PENDING').length;
  const triggeredAlertsCount = alerts.filter((a) => a.status === 'TRIGGERED').length;

  return (
    <div className="container-xl px-3 px-sm-4 py-4 d-flex flex-column gap-4">
      {/* Welcome Header */}
      <div className="d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-3 border-bottom-2 border-slate-200 pb-4">
        <div>
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-950 mb-0">
              Welcome back, {user ? user.name?.split(' ')[0] : 'Alex (Demo)'}!
            </h1>
            {isUserVerified ? (
              <span className="badge bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs px-2.5 py-1 rounded-full d-inline-flex align-items-center gap-1 font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Verified Account</span>
              </span>
            ) : (
              <span className="badge bg-amber-100 text-amber-800 border border-amber-300 text-xs px-2.5 py-1 rounded-full font-bold">
                Unverified Email
              </span>
            )}
            <span className="badge bg-blue-100 text-blue-800 border border-blue-200 text-xs px-2.5 py-1 rounded-full font-bold">
              Active Watchlist
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 font-semibold mt-1 mb-0">
            Monitor your saved products, manage target-price alerts, and review price drop notifications.
          </p>
        </div>

        <div>
          <Link
            href="/compare"
            className="px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold text-white bg-blue-600 hover:bg-blue-700 d-flex align-items-center gap-1.5 text-decoration-none shadow-sm"
          >
            <span>Track New Product</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Unverified Email Warning Banner */}
      {!isUserVerified && userEmail && (
        <VerificationBanner userEmail={userEmail} isVerified={isUserVerified} />
      )}

      {/* KPI Cards Strip */}
      <div className="row row-cols-2 row-cols-md-4 g-3">
        <div className="col">
          <div className="bg-white border-2 border-slate-200 p-5 rounded-3xl h-100 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 d-flex align-items-center justify-center mb-3">
              <Bookmark className="w-5 h-5" />
            </div>
            <span className="text-xs sm:text-sm text-slate-600 font-extrabold d-block">Tracked Products</span>
            <p className="text-2xl sm:text-3xl font-black text-slate-950 mt-1 mb-0">{trackedProducts.length}</p>
          </div>
        </div>

        <div className="col">
          <div className="bg-white border-2 border-slate-200 p-5 rounded-3xl h-100 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 d-flex align-items-center justify-center mb-3">
              <Bell className="w-5 h-5" />
            </div>
            <span className="text-xs sm:text-sm text-slate-600 font-extrabold d-block">Active Price Alerts</span>
            <p className="text-2xl sm:text-3xl font-black text-indigo-700 mt-1 mb-0">{activeAlertsCount}</p>
          </div>
        </div>

        <div className="col">
          <div className="bg-white border-2 border-slate-200 p-5 rounded-3xl h-100 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 d-flex align-items-center justify-center mb-3">
              <TrendingDown className="w-5 h-5" />
            </div>
            <span className="text-xs sm:text-sm text-slate-600 font-extrabold d-block">Triggered Drops</span>
            <p className="text-2xl sm:text-3xl font-black text-emerald-700 mt-1 mb-0">{triggeredAlertsCount}</p>
          </div>
        </div>

        <div className="col">
          <div className="bg-white border-2 border-slate-200 p-5 rounded-3xl h-100 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 d-flex align-items-center justify-center mb-3">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="text-xs sm:text-sm text-slate-600 font-extrabold d-block">Avg Watch Discount</span>
            <p className="text-2xl sm:text-3xl font-black text-amber-700 mt-1 mb-0">14.2%</p>
          </div>
        </div>
      </div>

      {/* Main Content Grid: Watchlist on Left, Alerts & Activity on Right */}
      <div className="row g-4">
        {/* Left 8 Cols: Tracked Watchlist */}
        <div className="col-12 col-lg-8 d-flex flex-column gap-3">
          <div className="d-flex align-items-center justify-content-between">
            <h2 className="text-xl font-black text-slate-950 d-flex align-items-center gap-2 mb-0">
              <Bookmark className="w-5 h-5 text-blue-600" />
              <span>Your Watchlist ({trackedProducts.length})</span>
            </h2>
            <span className="text-xs sm:text-sm font-bold text-slate-600">Continuous 24/7 price scanning</span>
          </div>

          {trackedProducts.length === 0 ? (
            <div className="bg-white border-2 border-slate-200 p-5 rounded-3xl text-center d-flex flex-column align-items-center gap-3 shadow-sm">
              <Bookmark className="w-10 h-10 text-slate-400" />
              <p className="text-base font-extrabold text-slate-900 mb-0">You aren&apos;t tracking any products yet.</p>
              <Link href="/compare" className="text-sm font-bold text-blue-700 text-decoration-none hover:underline">
                Explore products to track →
              </Link>
            </div>
          ) : (
            <div className="d-flex flex-column gap-3">
              {trackedProducts.map((tp) => {
                const product = tp.product;
                const lowest = product.offers[0];

                return (
                  <div
                    key={tp.id}
                    className="bg-white border-2 border-slate-200 rounded-3xl p-4 sm:p-5 d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-3 shadow-sm hover:border-blue-400 transition-all"
                  >
                    <div className="d-flex align-items-center gap-3">
                      <img
                        src={product.thumbnail}
                        alt={product.title}
                        className="w-16 h-16 object-contain rounded-2xl bg-slate-50 border border-slate-200 flex-shrink-0"
                      />
                      <div>
                        <span className="brand-pill">{product.brand}</span>
                        <h3 className="text-base font-extrabold text-slate-950 line-clamp-1 mt-1 mb-0">{product.title}</h3>
                        <div className="d-flex align-items-center gap-2 mt-1 text-xs sm:text-sm text-slate-700 font-semibold">
                          <span>Current Best:</span>
                          <span className="font-black text-slate-950">{formatCurrency(product.minPrice)}</span>
                          {tp.targetPrice && (
                            <>
                              <span>•</span>
                              <span>Target: <span className="font-bold text-emerald-700">{formatCurrency(tp.targetPrice)}</span></span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center gap-2 w-100 w-sm-auto justify-content-end pt-2 pt-sm-0 border-top border-sm-0 border-slate-200">
                      <Link
                        href={`/compare/${product.id}`}
                        className="px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold text-slate-800 bg-slate-100 border border-slate-300 hover:bg-slate-200 text-decoration-none"
                      >
                        Compare
                      </Link>
                      {lowest && (
                        <a
                          href={`/go/${lowest.id}`}
                          target="_blank"
                          rel="noopener noreferrer nofollow"
                          className="px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold text-white bg-blue-600 hover:bg-blue-700 d-flex align-items-center gap-1 text-decoration-none shadow-sm"
                        >
                          <span>BUY</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <UntrackButton productId={product.id} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right 4 Cols: Recent Notifications & Alert Center */}
        <div className="col-12 col-lg-4 d-flex flex-column gap-4">
          {/* Notifications Card */}
          <div className="bg-white border-2 border-slate-200 rounded-3xl p-5 d-flex flex-column gap-3 shadow-sm">
            <div className="d-flex align-items-center justify-content-between">
              <h3 className="text-base font-black text-slate-950 d-flex align-items-center gap-2 mb-0">
                <Bell className="w-4 h-4 text-indigo-600" />
                <span>Recent Price Drops</span>
              </h3>
              <Link href="/notifications" className="text-xs font-bold text-blue-700 text-decoration-none hover:underline">
                View All
              </Link>
            </div>

            <div className="d-flex flex-column gap-2">
              {notifications.length === 0 ? (
                <p className="text-xs sm:text-sm text-slate-600 fst-italic mb-0">No alerts yet.</p>
              ) : (
                notifications.map((n) => (
                  <div key={n.id} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 d-flex flex-column gap-1">
                    <p className="text-xs sm:text-sm font-extrabold text-slate-950 mb-0">{n.title}</p>
                    <p className="text-xs text-slate-700 font-medium lh-base mb-0">{n.message}</p>
                    {n.link && (
                      <Link href={n.link} className="text-xs font-bold text-blue-700 text-decoration-none hover:underline d-inline-block mt-1">
                        View deal →
                      </Link>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Account Profile Card */}
          <div className="bg-white border-2 border-slate-200 rounded-3xl p-5 d-flex flex-column gap-2 shadow-sm text-xs sm:text-sm">
            <h3 className="text-base font-black text-slate-950 d-flex align-items-center gap-2 mb-1">
              <User className="w-4 h-4 text-blue-600" />
              <span>Account Status</span>
            </h3>
            <p className="text-slate-700 font-medium mb-0">
              Email alerts are active for <span className="font-extrabold text-slate-950">{userEmail || 'alex@gmail.com'}</span>.
            </p>
            <div className="pt-2 border-top border-slate-200 d-flex align-items-center justify-content-between text-slate-600 font-bold mt-2">
              <span>Notification Frequency:</span>
              <span className="font-extrabold text-blue-700">Instant</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
