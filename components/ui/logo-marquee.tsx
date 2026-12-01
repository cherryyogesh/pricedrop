'use client';

import React from 'react';
import Link from 'next/link';

interface StoreItem {
  id: string;
  name: string;
  slug: string;
  logo: string;
}

interface LogoMarqueeProps {
  stores: StoreItem[];
}

export function LogoMarquee({ stores }: LogoMarqueeProps) {
  // Duplicate stores array to create seamless infinite loop
  const duplicatedStores = [...stores, ...stores, ...stores];

  return (
    <div className="w-full relative overflow-hidden py-3">
      {/* Edge gradient masks for smooth fade */}
      <div className="absolute left-0 top-0 bottom-0 w-16 sm:w-24 bg-gradient-to-r from-slate-50 to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-16 sm:w-24 bg-gradient-to-l from-slate-50 to-transparent z-10 pointer-events-none" />

      <div className="flex w-max animate-marquee hover:[animation-play-state:paused] gap-4 sm:gap-6">
        {duplicatedStores.map((store, index) => (
          <Link
            key={`${store.id}-${index}`}
            href={`/stores/${store.slug}`}
            className="flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-white border border-slate-200/90 text-xs font-semibold text-slate-700 hover:text-blue-600 hover:border-blue-300 shadow-sm hover:shadow-md transition-all text-decoration-none group flex-shrink-0"
          >
            <div className="w-6 h-6 rounded-lg bg-slate-50 p-1 flex items-center justify-center border border-slate-100 group-hover:scale-110 transition-transform">
              <img src={store.logo} alt={store.name} className="w-full h-full object-contain" />
            </div>
            <span>{store.name}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          </Link>
        ))}
      </div>
    </div>
  );
}
