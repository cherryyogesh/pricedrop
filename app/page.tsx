import React from 'react';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { SearchBar } from '@/components/search-bar';
import { formatCurrency } from '@/lib/price-utils';
import {
  TrendingDown,
  ShieldCheck,
  Zap,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Layers,
  ChevronRight,
  BellRing,
} from 'lucide-react';
import { LogoMarquee } from '@/components/ui/logo-marquee';
import { MetricsBanner } from '@/components/ui/number-ticker';
import { BentoGrid } from '@/components/ui/bento-grid';
import { MiniSparkline } from '@/components/ui/mini-sparkline';
import { HeroVideoBackground } from '@/components/ui/hero-video-background';

export const revalidate = 60; // 1 min ISR

export default async function HomePage() {
  // Fetch featured trending price drops and stores from DB
  const [products, stores, categories] = await Promise.all([
    prisma.product.findMany({
      include: {
        category: true,
        offers: { include: { store: true }, orderBy: { price: 'asc' } },
      },
      take: 6,
    }),
    prisma.store.findMany({
      orderBy: { name: 'asc' },
    }),
    prisma.category.findMany({
      take: 8,
    }),
  ]);

  // Featured sample product for live interactive card
  const featuredProduct = products.find((p) => p.slug.includes('iphone') || p.title.includes('iPhone')) || products[0];

  return (
    <div className="flex flex-col gap-12 sm:gap-16 pb-12">
      {/* 1. HERO SECTION (Arbor-Inspired Light Video Hero with Live Comparison) */}
      <section className="relative pt-8 pb-10 md:pt-14 md:pb-16 overflow-hidden rounded-3xl mx-2 sm:mx-4 my-2 border border-slate-200/80 shadow-sm">
        {/* Video Hero Background Loop with Paper Veil */}
        <HeroVideoBackground />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            
            {/* Left Column: Headline, Subtitle & URL Search */}
            <div className="lg:col-span-7 flex flex-col items-start text-left">
              {/* Feature Badges */}
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 border border-slate-200 text-slate-800 text-xs sm:text-sm font-semibold shadow-sm backdrop-blur-sm">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span>Instant Price Tracking</span>
                </div>
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 border border-slate-200 text-slate-800 text-xs sm:text-sm font-semibold shadow-sm backdrop-blur-sm">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                  <span>Amazon &amp; Flipkart Multi-Store</span>
                </div>
              </div>

              {/* Exact Styled Headline with Serif Italic Accent */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-normal text-slate-950 leading-[1.14] tracking-tight mb-4">
                Track Amazon &amp; Flipkart <br />
                Prices Like <span className="font-display font-medium italic text-slate-900 text-[1.06em]">Never Before</span>
              </h1>

              {/* High-Contrast Clear Subtitle */}
              <p className="text-slate-700 text-base sm:text-lg leading-relaxed mb-6 max-w-xl font-medium">
                Paste any product URL to track price history, compare live deals across top stores, and get instant price-drop alerts—all in one place.
              </p>

              {/* Capsule Search Bar */}
              <div className="w-full mb-5">
                <SearchBar size="large" />
              </div>

              {/* Quick Actions */}
              <div className="flex flex-wrap items-center gap-2.5 mb-6">
                <Link
                  href="/price-drops"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#201f1b] hover:bg-[#2c2a25] text-white text-xs sm:text-sm font-medium shadow-sm transition-all text-decoration-none"
                >
                  <span>Explore Top Deals</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/how-it-works"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/95 hover:bg-white border border-slate-200 text-slate-800 text-xs sm:text-sm font-medium shadow-sm transition-all text-decoration-none"
                >
                  <span>How It Works</span>
                </Link>
              </div>

              {/* Supported Stores Infinite Marquee */}
              <div className="w-full pt-1">
                <span className="text-xs sm:text-sm font-bold text-slate-700 block mb-2 uppercase tracking-wider">
                  Supported Store Network
                </span>
                <LogoMarquee stores={stores} />
              </div>
            </div>

            {/* Right Column: Live Comparison Showcase Card */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="w-full max-w-md bg-white/95 backdrop-blur-xl border border-slate-200/90 rounded-3xl p-6 sm:p-7 shadow-xl shadow-slate-300/40 relative">
                {/* Header: Product details */}
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 rounded-2xl bg-slate-50 p-2 flex items-center justify-center flex-shrink-0 border border-slate-200 shadow-sm">
                    <img
                      src={featuredProduct?.thumbnail || 'https://m.media-amazon.com/images/I/61bK6PMOC3L._SX679_.jpg'}
                      alt={featuredProduct?.title || 'iPhone 16 Pro'}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-950 mb-0.5">
                      {featuredProduct?.title?.split('(')[0] || 'iPhone 16 Pro'}
                    </h3>
                    <p className="text-xs sm:text-sm font-bold text-slate-600 mb-0">
                      {featuredProduct?.brand || 'Apple'} • 256GB • Black Titanium
                    </p>
                  </div>
                </div>

                {/* Offer Comparison Rows (High Contrast & Clear) */}
                <div className="flex flex-col gap-3 mb-6">
                  {/* Row 1: Amazon */}
                  <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-100/90 border border-slate-200">
                    <div className="flex items-center gap-2.5 text-xs sm:text-sm font-extrabold text-slate-900">
                      <span className="w-5 h-5 rounded-full bg-amber-200 flex items-center justify-center text-amber-900 font-serif font-black text-xs">
                        a
                      </span>
                      <span>Amazon</span>
                    </div>
                    <span className="text-base sm:text-lg font-black text-slate-950">₹1,14,999</span>
                  </div>

                  {/* Row 2: Flipkart */}
                  <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-100/90 border border-slate-200">
                    <div className="flex items-center gap-2.5 text-xs sm:text-sm font-extrabold text-slate-900">
                      <span className="w-5 h-5 rounded-full bg-blue-200 flex items-center justify-center text-blue-800 text-xs">
                        🛒
                      </span>
                      <span>Flipkart</span>
                    </div>
                    <span className="text-base sm:text-lg font-black text-emerald-700">₹1,11,499</span>
                  </div>

                  {/* Row 3: Lowest Price */}
                  <div className="flex items-center justify-between p-3.5 rounded-xl bg-emerald-50/90 border border-emerald-300">
                    <span className="text-xs sm:text-sm font-black text-slate-900">Lowest Price</span>
                    <span className="text-lg sm:text-xl font-black text-emerald-700">₹1,08,999</span>
                  </div>
                </div>

                {/* Big Bright Action Button */}
                <Link
                  href={featuredProduct ? `/compare/${featuredProduct.id}` : '/compare'}
                  className="w-full py-3.5 rounded-xl bg-[#00a844] hover:bg-[#008f3a] text-white font-black text-center text-base shadow-lg shadow-emerald-500/30 transition-all flex items-center justify-center text-decoration-none"
                >
                  Buy at Lowest Price
                </Link>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. LIVE METRICS & IMPACT BANNER */}
      <MetricsBanner />

      {/* 3. TRENDING PRICE DROPS TODAY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
          <div>
            <div className="inline-flex items-center gap-1 text-xs sm:text-sm font-extrabold text-blue-700 uppercase tracking-wider mb-1">
              <Sparkles className="w-4 h-4" />
              <span>Verified Reductions</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-950 mb-0">
              Trending Price Drops Today
            </h2>
          </div>

          <Link
            href="/price-drops"
            className="inline-flex items-center gap-1 text-sm sm:text-base font-extrabold text-blue-700 hover:text-blue-900 transition-colors text-decoration-none group"
          >
            <span>View All Price Drops</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => {
            const lowestOffer = product.offers[0];
            const originalPrice = lowestOffer?.originalPrice || Math.max(...product.offers.map((o) => o.price));
            const savings = originalPrice > product.minPrice ? originalPrice - product.minPrice : 0;
            const discountPercent = originalPrice > 0 ? ((savings / originalPrice) * 100).toFixed(0) : 0;

            return (
              <div key={product.id} className="bg-white border-2 border-slate-200 rounded-2xl p-5 flex flex-col justify-between hover:border-blue-400 hover:shadow-xl hover:shadow-slate-200/80 transition-all shadow-sm">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="brand-pill">
                      {product.brand}
                    </span>
                    <div className="flex items-center gap-2">
                      <MiniSparkline />
                      {Number(discountPercent) > 0 && (
                        <span className="discount-pill">
                          {discountPercent}% OFF
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <img
                      src={product.thumbnail}
                      alt={product.title}
                      className="w-20 h-20 object-cover rounded-xl bg-slate-50 border border-slate-200 flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <h3 className="font-extrabold text-base sm:text-lg text-slate-950 line-clamp-2 mb-1">
                        {product.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 mb-0 font-medium">
                        Best at: <span className="text-slate-900 font-extrabold">{lowestOffer?.store.name}</span>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-extrabold text-slate-600 block uppercase tracking-wider">Lowest Price</span>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-xl sm:text-2xl font-black text-slate-950">
                        {formatCurrency(product.minPrice)}
                      </span>
                      {savings > 0 && (
                        <span className="text-xs sm:text-sm text-slate-500 font-semibold line-through">
                          {formatCurrency(originalPrice)}
                        </span>
                      )}
                    </div>
                  </div>

                  <Link
                    href={`/compare/${product.id}`}
                    className="px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold text-blue-700 bg-blue-50 border-2 border-blue-200 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-colors flex items-center gap-1.5 text-decoration-none"
                  >
                    <span>Compare</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. INTERACTIVE BENTO GRID FEATURES (21st.dev Component) */}
      <BentoGrid />

      {/* 5. TOP PRODUCT CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex items-center justify-between mb-6">
          <div>
            <span className="text-xs sm:text-sm font-extrabold text-blue-700 uppercase tracking-widest block mb-1">
              Shop by Category
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-950 mb-0">
              Popular Shopping Categories
            </h2>
          </div>
          <Link
            href="/categories"
            className="text-sm sm:text-base font-extrabold text-blue-700 hover:text-blue-900 text-decoration-none flex items-center gap-1"
          >
            <span>All Categories</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/categories/${category.slug}`}
              className="bg-white border-2 border-slate-200 rounded-2xl p-4 text-decoration-none group flex items-center gap-3 hover:border-blue-400 hover:shadow-md transition-all shadow-sm"
            >
              <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700 group-hover:scale-105 transition-transform flex-shrink-0">
                <Layers className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-extrabold text-sm sm:text-base text-slate-950 group-hover:text-blue-700 transition-colors mb-0 truncate">
                  {category.name}
                </h3>
                <span className="text-xs text-slate-600 font-semibold">Explore deals</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 6. CALL TO ACTION BANNER (Bright High-Contrast Vibrant Gradient) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-blue-700 via-indigo-700 to-cyan-600 text-center relative overflow-hidden shadow-2xl shadow-blue-500/30">
          <div className="relative z-10 max-w-xl mx-auto text-white">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/20 backdrop-blur-md border border-white/40 text-white text-xs sm:text-sm font-extrabold mb-3">
              <BellRing className="w-4 h-4" />
              <span>Smart Price Alerts</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white mb-2">
              Start Tracking Products in Seconds
            </h2>
            <p className="text-blue-100 text-sm sm:text-base mb-6 font-medium">
              Join smart shoppers across India who never overpay on tech, smartphones, laptops, and everyday essentials.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                href="/signup"
                className="px-7 py-3 rounded-full text-sm sm:text-base font-black text-blue-900 bg-white hover:bg-slate-100 shadow-xl transition-all text-decoration-none"
              >
                Create Free Account
              </Link>
              <Link
                href="/price-drops"
                className="px-7 py-3 rounded-full text-sm sm:text-base font-black text-white bg-white/20 border-2 border-white/40 hover:bg-white/30 text-decoration-none backdrop-blur-sm"
              >
                Explore Live Deals
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
