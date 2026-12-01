import React from 'react';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { formatCurrency } from '@/lib/price-utils';
import { Layers, ArrowLeft, ArrowRight, Star } from 'lucide-react';

export async function generateStaticParams() {
  try {
    const categories = await prisma.category.findMany({ select: { slug: true } });
    return categories.map((c) => ({ slug: c.slug }));
  } catch {
    return [];
  }
}

interface CategoryPageProps {
  params: {
    slug: string;
  };
}

export default async function CategoryDetailPage({ params }: CategoryPageProps) {
  const category = await prisma.category.findUnique({
    where: { slug: params.slug },
    include: {
      products: {
        include: {
          offers: { include: { store: true }, orderBy: { price: 'asc' } },
        },
      },
    },
  });

  if (!category) {
    notFound();
  }

  return (
    <div className="container-xl px-3 px-sm-4 py-4 d-flex flex-column gap-4">
      <div>
        <Link
          href="/categories"
          className="d-inline-flex align-items-center gap-1.5 text-xs sm:text-sm font-extrabold text-slate-700 hover:text-blue-700 transition-colors text-decoration-none"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Categories</span>
        </Link>
      </div>

      <div className="bg-white border-2 border-slate-200 p-5 rounded-3xl shadow-sm">
        <div className="d-flex align-items-center gap-3 gap-sm-4">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-200 text-blue-700 d-flex align-items-center justify-center flex-shrink-0">
            <Layers className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-950 mb-1">{category.name}</h1>
            <p className="text-xs sm:text-sm font-medium text-slate-700 mb-0">{category.description}</p>
          </div>
        </div>
      </div>

      <div className="d-flex flex-column gap-3">
        <h2 className="text-2xl font-black text-slate-950 mb-0">Tracked Products ({category.products.length})</h2>

        <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-4">
          {category.products.map((product) => (
            <div key={product.id} className="col">
              <div className="bg-white border-2 border-slate-200 rounded-3xl h-100 p-5 d-flex flex-column justify-content-between group shadow-sm hover:border-blue-400 hover:shadow-xl transition-all">
                <div>
                  <div className="d-flex align-items-center justify-content-between text-xs mb-3">
                    <span className="brand-pill">{product.brand}</span>
                    <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-blue-100 text-blue-900 border border-blue-300 text-xs font-black">{product.offers.length} stores</span>
                  </div>

                  <div className="d-flex gap-3">
                    <img
                      src={product.thumbnail}
                      alt={product.title}
                      className="w-18 h-18 object-contain rounded-2xl bg-slate-50 border border-slate-200 flex-shrink-0"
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
                    <span className="text-xl font-black text-slate-950">{formatCurrency(product.minPrice)}</span>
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
          ))}
        </div>
      </div>
    </div>
  );
}
