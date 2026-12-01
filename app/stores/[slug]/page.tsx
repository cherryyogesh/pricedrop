import React from 'react';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { formatCurrency } from '@/lib/price-utils';
import { Store, ExternalLink, ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';

export async function generateStaticParams() {
  try {
    const stores = await prisma.store.findMany({ select: { slug: true } });
    return stores.map((s) => ({ slug: s.slug }));
  } catch {
    return [];
  }
}

interface StorePageProps {
  params: {
    slug: string;
  };
}

export default async function StoreDetailPage({ params }: StorePageProps) {
  const store = await prisma.store.findUnique({
    where: { slug: params.slug },
    include: {
      offers: {
        include: {
          product: {
            include: { category: true },
          },
        },
      },
    },
  });

  if (!store) {
    notFound();
  }

  return (
    <div className="container-xl px-3 px-sm-4 py-4 d-flex flex-column gap-4">
      <div>
        <Link
          href="/stores"
          className="d-inline-flex align-items-center gap-1.5 text-xs sm:text-sm font-extrabold text-slate-700 hover:text-blue-700 transition-colors text-decoration-none"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Stores</span>
        </Link>
      </div>

      {/* Store Header Banner */}
      <div className="bg-white border-2 border-slate-200 p-5 rounded-3xl d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-4 shadow-sm">
        <div className="d-flex align-items-center gap-3 gap-sm-4">
          <div className="w-16 h-16 rounded-2xl bg-slate-50 border border-slate-200 p-2 d-flex align-items-center justify-center flex-shrink-0 overflow-hidden shadow-sm">
            <img src={store.logo} alt={store.name} className="w-100 h-100 object-contain" />
          </div>
          <div>
            <div className="d-flex align-items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-black text-slate-950 mb-0">{store.name}</h1>
              <span className="badge bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-black px-2.5 py-1 rounded-full">
                Verified
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 font-mono font-bold mb-0">{store.website}</p>
          </div>
        </div>

        <div>
          <a
            href={store.website}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold text-slate-800 bg-white border-2 border-slate-300 hover:bg-slate-50 d-flex align-items-center gap-1.5 text-decoration-none shadow-sm"
          >
            <span>Visit Store</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Live Store Offers */}
      <div className="d-flex flex-column gap-3">
        <h2 className="text-2xl font-black text-slate-950 mb-0">Live Product Offers ({store.offers.length})</h2>

        <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-4">
          {store.offers.map((offer) => (
            <div key={offer.id} className="col">
              <div className="bg-white border-2 border-slate-200 rounded-3xl h-100 p-5 d-flex flex-column justify-content-between group shadow-sm hover:border-blue-400 hover:shadow-xl transition-all">
                <div>
                  <div className="mb-2">
                    <span className="brand-pill">{offer.product.brand}</span>
                  </div>
                  <h3 className="font-extrabold text-base text-slate-950 line-clamp-2 mt-1 mb-0 group-hover:text-blue-700 transition-colors">
                    {offer.product.title}
                  </h3>
                </div>

                <div className="mt-4 pt-3 border-top border-slate-200 d-flex align-items-center justify-content-between">
                  <div>
                    <span className="text-xs font-black text-uppercase text-slate-600 d-block">Offer Price</span>
                    <span className="text-xl font-black text-slate-950">{formatCurrency(offer.price, offer.currency)}</span>
                  </div>

                  <div className="d-flex align-items-center gap-2">
                    <Link
                      href={`/compare/${offer.productId}`}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-800 bg-slate-100 border border-slate-300 hover:bg-slate-200 text-decoration-none"
                    >
                      Compare
                    </Link>
                    <a
                      href={`/go/${offer.id}`}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="px-3.5 py-1.5 rounded-xl text-xs font-extrabold text-white bg-blue-600 hover:bg-blue-700 d-flex align-items-center gap-1 text-decoration-none shadow-sm"
                    >
                      <span>BUY</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
