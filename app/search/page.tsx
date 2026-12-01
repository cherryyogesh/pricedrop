import React from 'react';
import { prisma } from '@/lib/prisma';
import { SearchBar } from '@/components/search-bar';
import Link from 'next/link';
import { formatCurrency } from '@/lib/price-utils';
import { Search, Sparkles, ArrowRight, Layers, Star } from 'lucide-react';

interface SearchPageProps {
  searchParams: {
    q?: string;
    category?: string;
    brand?: string;
  };
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const query = (searchParams.q || '').trim();
  const category = searchParams.category;
  const brand = searchParams.brand;

  const whereClause: any = {};
  if (query) {
    whereClause.OR = [
      { title: { contains: query } },
      { brand: { contains: query } },
      { model: { contains: query } },
      { sku: { contains: query } },
    ];
  }
  if (category) {
    whereClause.category = { slug: category };
  }
  if (brand) {
    whereClause.brand = { equals: brand };
  }

  const products = await prisma.product.findMany({
    where: whereClause,
    include: {
      category: true,
      offers: { include: { store: true }, orderBy: { price: 'asc' } },
    },
    take: 24,
  });

  return (
    <div className="container-xl px-3 px-sm-4 py-4 d-flex flex-column gap-4">
      {/* Search Bar on Top */}
      <div className="row justify-content-center">
        <div className="col-12 col-lg-8 text-center d-flex flex-column gap-3">
          <h1 className="text-3xl sm:text-4xl font-black text-slate-950 mb-0">
            {query ? `Search results for "${query}"` : 'Search All Products & Deals'}
          </h1>
          <SearchBar initialValue={query} size="medium" />
        </div>
      </div>

      {/* Results Header */}
      <div className="d-flex align-items-center justify-content-between border-bottom-2 border-slate-200 pb-3">
        <span className="text-base font-bold text-slate-800">
          Showing {products.length} product{products.length === 1 ? '' : 's'}
        </span>
      </div>

      {products.length === 0 ? (
        <div className="row justify-content-center my-4">
          <div className="col-12 col-md-6 col-lg-5">
            <div className="bg-white border-2 border-slate-200 p-5 rounded-3xl text-center d-flex flex-column align-items-center gap-3 shadow-sm">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 d-flex align-items-center justify-center text-blue-600">
                <Search className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-black text-slate-950 mb-0">No exact matches found</h3>
              <p className="text-sm text-slate-700 font-medium mb-0">
                Try searching by a broader keyword (e.g. &quot;iPhone&quot;, &quot;Sony&quot;, &quot;MacBook&quot;) or paste a direct store URL.
              </p>
              <Link
                href="/compare"
                className="btn btn-brand btn-sm text-xs mt-2 text-decoration-none"
              >
                Compare by URL
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-4">
          {products.map((product) => {
            return (
              <div key={product.id} className="col">
                <div className="bg-white border-2 border-slate-200 rounded-3xl h-100 p-5 d-flex flex-column justify-content-between shadow-sm hover:border-blue-400 hover:shadow-xl transition-all">
                  <div>
                    <div className="d-flex align-items-center justify-content-between text-xs mb-3">
                      <span className="brand-pill">{product.brand}</span>
                      <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-blue-100 text-blue-900 border border-blue-300 text-xs font-black">{product.offers.length} stores</span>
                    </div>

                    <div className="d-flex gap-3">
                      <img
                        src={product.thumbnail}
                        alt={product.title}
                        className="w-20 h-20 object-contain rounded-2xl bg-slate-50 border border-slate-200 flex-shrink-0"
                      />
                      <div className="min-w-0">
                        <h3 className="font-extrabold text-base text-slate-950 line-clamp-2 mb-1">
                          {product.title}
                        </h3>
                        <div className="d-flex align-items-center gap-1 text-xs text-amber-600 font-bold">
                          <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                          <span className="font-extrabold text-slate-900">{product.rating.toFixed(1)}</span>
                          <span className="text-slate-500 font-medium">({product.reviewCount})</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-top border-slate-200 d-flex align-items-center justify-content-between">
                    <div>
                      <span className="text-xs font-black text-uppercase text-slate-600 d-block">Lowest Price</span>
                      <span className="text-xl font-black text-slate-950">
                        {formatCurrency(product.minPrice)}
                      </span>
                    </div>

                    <Link
                      href={`/compare/${product.id}`}
                      className="px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold text-blue-700 bg-blue-50 border-2 border-blue-200 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-colors text-decoration-none d-flex align-items-center gap-1.5"
                    >
                      <span>Compare</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
