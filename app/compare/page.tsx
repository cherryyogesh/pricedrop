import React from 'react';
import { SearchBar } from '@/components/search-bar';
import { DemoLinksShowcase } from '@/components/demo-links-showcase';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { formatCurrency } from '@/lib/price-utils';
import { Sparkles, ArrowRight, ShieldCheck, TrendingDown } from 'lucide-react';

export const revalidate = 60;

export default async function CompareHubPage() {
  const popularProducts = await prisma.product.findMany({
    include: {
      category: true,
      offers: { include: { store: true }, orderBy: { price: 'asc' } },
    },
    take: 6,
  });

  return (
    <div className="container-xl px-3 px-sm-4 py-5 d-flex flex-column gap-5">
      {/* Header & Search */}
      <div className="row justify-content-center text-center">
        <div className="col-12 col-lg-8 d-flex flex-column align-items-center gap-3">
          <div className="badge bg-blue-100 text-blue-800 border border-blue-300 text-xs sm:text-sm px-3.5 py-1.5 rounded-pill font-extrabold shadow-sm d-inline-flex align-items-center gap-1.5">
            <Sparkles className="w-4 h-4" />
            <span>Multi-Store URL Comparison</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-950 tracking-tight mb-1">
            Compare Prices Across Stores
          </h1>
          <p className="text-slate-700 text-base sm:text-lg font-semibold max-w-xl mb-0">
            Paste any product link from Amazon, Flipkart, Croma, or Reliance Digital to find the lowest price and calculate savings.
          </p>

          <div className="w-100 pt-3">
            <SearchBar size="large" />
          </div>
        </div>
      </div>

      {/* Verified Demo Product Links Showcase */}
      <DemoLinksShowcase />

      {/* Featured Comparables */}
      <div>
        <div className="d-flex align-items-center justify-content-between border-bottom-2 border-slate-200 pb-3 mb-4">
          <h2 className="text-2xl font-black text-slate-950 mb-0">Popular Live Comparisons</h2>
          <span className="text-xs sm:text-sm font-bold text-slate-600">Verified retailer offers</span>
        </div>

        <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-4">
          {popularProducts.map((p) => {
            return (
              <div key={p.id} className="col">
                <Link
                  href={`/compare/${p.id}`}
                  className="bg-white border-2 border-slate-200 rounded-3xl p-5 h-100 d-flex flex-column justify-content-between text-decoration-none group shadow-sm hover:border-blue-400 hover:shadow-xl transition-all"
                >
                  <div>
                    <div className="d-flex align-items-center justify-content-between text-xs mb-3">
                      <span className="brand-pill">{p.brand}</span>
                      <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-blue-100 text-blue-900 border border-blue-300 text-xs font-black">{p.offers.length} Stores Compared</span>
                    </div>

                    <div className="d-flex gap-3">
                      <img
                        src={p.thumbnail}
                        alt={p.title}
                        className="w-16 h-16 object-contain rounded-2xl bg-slate-50 border border-slate-200 flex-shrink-0"
                      />
                      <h3 className="text-base font-extrabold text-slate-950 line-clamp-2 group-hover:text-blue-700 transition-colors mb-0">
                        {p.title}
                      </h3>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-top border-slate-200 d-flex align-items-center justify-content-between">
                    <div>
                      <span className="text-xs font-black text-uppercase text-slate-600 d-block">Lowest Price</span>
                      <span className="text-xl font-black text-slate-950">{formatCurrency(p.minPrice)}</span>
                    </div>

                    <span className="text-xs sm:text-sm font-extrabold text-blue-700 group-hover:text-blue-900 d-flex align-items-center gap-1">
                      Compare <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
