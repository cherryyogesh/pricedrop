import React from 'react';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { formatCurrency } from '@/lib/price-utils';
import { TrendingDown, ArrowRight, ExternalLink, Sparkles, Filter, Store } from 'lucide-react';
import { MiniSparkline } from '@/components/ui/mini-sparkline';

export const revalidate = 60; // 1 min ISR

export default async function PriceDropsPage({
  searchParams,
}: {
  searchParams?: { category?: string; sort?: string };
}) {
  const selectedCategory = searchParams?.category;

  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      where: selectedCategory ? { category: { slug: selectedCategory } } : undefined,
      include: {
        category: true,
        offers: {
          include: { store: true },
          orderBy: { price: 'asc' },
        },
      },
      take: 24,
    }),
    prisma.category.findMany({
      orderBy: { name: 'asc' },
    }),
  ]);

  const drops = products
    .map((p) => {
      const lowestOffer = p.offers[0];
      if (!lowestOffer) return null;

      const highestPrice = p.offers.length > 1 ? Math.max(...p.offers.map((o) => o.price)) : (lowestOffer.originalPrice || lowestOffer.price);
      const originalPrice = lowestOffer.originalPrice && lowestOffer.originalPrice > lowestOffer.price ? lowestOffer.originalPrice : highestPrice;
      const savings = originalPrice > p.minPrice ? originalPrice - p.minPrice : 0;
      const discountPercent = originalPrice > 0 && savings > 0 ? ((savings / originalPrice) * 100).toFixed(0) : '0';

      return {
        id: p.id,
        title: p.title,
        brand: p.brand,
        thumbnail: p.thumbnail,
        category: p.category?.name,
        currentPrice: p.minPrice,
        originalPrice,
        savings,
        discountPercent: Number(discountPercent),
        storeName: lowestOffer.store.name || 'Verified Store',
        storeLogo: lowestOffer.store.logo || '',
        offerId: lowestOffer.id,
      };
    })
    .filter((drop): drop is NonNullable<typeof drop> => drop !== null)
    .sort((a, b) => b.discountPercent - a.discountPercent);

  return (
    <div className="container-xl px-3 px-sm-4 py-4 d-flex flex-column gap-4">
      {/* Header */}
      <div className="d-flex flex-column flex-md-row md:items-end justify-content-between gap-3 border-bottom-2 border-slate-200 pb-4">
        <div>
          <div className="badge bg-blue-100 text-blue-900 border border-blue-300 text-xs sm:text-sm px-3.5 py-1.5 rounded-pill font-black shadow-sm mb-2 d-inline-flex align-items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-blue-700" />
            <span>Verified Market Reductions</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-950 tracking-tight mb-1">
            Trending Price Drops
          </h1>
          <p className="text-slate-700 text-base sm:text-lg font-semibold mb-0">
            Real products with observed price cuts across connected retailers.
          </p>
        </div>

        {/* Category Pills Filter */}
        <div className="d-flex align-items-center gap-2 overflow-x-auto pb-1 max-w-100">
          <Link
            href="/price-drops"
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-black text-nowrap text-decoration-none transition-all ${
              !selectedCategory
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/25'
                : 'bg-white border-2 border-slate-300 text-slate-900 hover:bg-slate-100'
            }`}
          >
            All Categories
          </Link>
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/price-drops?category=${c.slug}`}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-black text-nowrap text-decoration-none transition-all ${
                selectedCategory === c.slug
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/25'
                  : 'bg-white border-2 border-slate-300 text-slate-900 hover:bg-slate-100'
              }`}
            >
              {c.name}
            </Link>
          ))}
        </div>
      </div>

      {/* Grid of Verified Price Drops */}
      <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-4">
        {drops.map((drop) => (
          <div key={drop.id} className="col">
            <div className="bg-white border-2 border-slate-200 rounded-3xl h-100 p-5 d-flex flex-column justify-content-between shadow-sm hover:border-blue-400 hover:shadow-xl transition-all">
              <div>
                {/* Brand & Discount percentage header */}
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <span className="brand-pill">
                    {drop.brand}
                  </span>
                  <div className="d-flex align-items-center gap-2">
                    <MiniSparkline />
                    {drop.discountPercent > 0 && (
                      <span className="discount-pill">
                        {drop.discountPercent}% OFF
                      </span>
                    )}
                  </div>
                </div>

                <div className="d-flex gap-3">
                  <img
                    src={drop.thumbnail}
                    alt={drop.title}
                    className="w-20 h-20 object-cover rounded-2xl bg-slate-50 border border-slate-200 flex-shrink-0"
                  />
                  <div className="min-w-0">
                    <h3 className="font-extrabold text-base text-slate-950 line-clamp-2 mb-1">
                      {drop.title}
                    </h3>
                    <div className="d-flex align-items-center gap-1.5 text-xs sm:text-sm text-slate-800 font-bold">
                      <img src={drop.storeLogo} alt="" className="w-4 h-4 rounded object-contain" />
                      <span>{drop.storeName}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-top border-slate-200 d-flex align-items-center justify-content-between gap-2">
                <div>
                  <span className="text-xs font-black uppercase text-slate-600 d-block">Lowest Price</span>
                  <div className="d-flex align-items-baseline gap-2">
                    <span className="text-xl sm:text-2xl font-black text-slate-950">
                      {formatCurrency(drop.currentPrice)}
                    </span>
                    {drop.savings > 0 && (
                      <span className="text-xs sm:text-sm text-slate-600 font-bold text-decoration-line-through">
                        {formatCurrency(drop.originalPrice)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="d-flex align-items-center gap-2">
                  <Link
                    href={`/compare/${drop.id}`}
                    className="px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold text-blue-700 bg-blue-50 border-2 border-blue-200 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-colors text-decoration-none"
                  >
                    Compare
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
