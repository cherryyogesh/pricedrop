import React from 'react';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { Store, ShieldCheck, CheckCircle2, ArrowRight } from 'lucide-react';

export const revalidate = 60;

export default async function StoresDirectoryPage() {
  const stores = await prisma.store.findMany({
    include: {
      offers: true,
      affiliateConfig: true,
    },
    orderBy: { name: 'asc' },
  });

  return (
    <div className="container-xl px-3 px-sm-4 py-4 d-flex flex-column gap-4">
      <div className="max-w-3xl">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-950 mb-2">
          Supported Merchant Network
        </h1>
        <p className="text-slate-700 text-base sm:text-lg font-semibold mb-0">
          PriceDrop connects with top verified retail stores in India. All stores below are actively integrated and monitored.
        </p>
      </div>

      <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-4">
        {stores.map((store) => (
          <div key={store.id} className="col">
            <Link
              href={`/stores/${store.slug}`}
              className="bg-white border-2 border-slate-200 rounded-3xl p-5 h-100 d-flex flex-column justify-content-between text-decoration-none group shadow-sm hover:border-blue-400 hover:shadow-xl transition-all"
            >
              <div className="d-flex align-items-start justify-content-between gap-3 mb-4">
                <div className="d-flex align-items-center gap-3.5">
                  <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-200 p-2 d-flex align-items-center justify-center flex-shrink-0 overflow-hidden shadow-sm">
                    <img src={store.logo} alt={store.name} className="w-100 h-100 object-contain" />
                  </div>
                  <div>
                    <h3 className="font-black text-lg text-slate-950 group-hover:text-blue-700 transition-colors mb-0">
                      {store.name}
                    </h3>
                    <span className="text-xs sm:text-sm text-slate-600 font-bold font-mono">{store.domain}</span>
                  </div>
                </div>

                <span className="badge bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-black px-2.5 py-1 rounded-full d-flex align-items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {store.status}
                </span>
              </div>

              <div className="pt-3 border-top border-slate-200 d-flex align-items-center justify-content-between text-xs sm:text-sm font-bold text-slate-600">
                <span>{store.offers.length} active live offers</span>
                <span className="text-blue-700 font-extrabold d-flex align-items-center gap-1 group-hover:translate-x-1 transition-transform">
                  View Store Deals <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
