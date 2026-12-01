import React from 'react';
import Link from 'next/link';
import { Search, Home, TrendingDown } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md mx-auto text-center space-y-6 bg-white border-2 border-slate-200 p-8 rounded-3xl shadow-xl">
        <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center mx-auto text-blue-600 shadow-sm">
          <TrendingDown className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-black text-slate-950 mb-1">
            Looks like this deal disappeared
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 font-semibold leading-relaxed mb-0">
            The product or page you are looking for may have moved, or the offer might have expired.
          </p>
        </div>

        <div className="flex items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="px-4 py-2.5 rounded-xl font-bold text-xs bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 transition-colors flex items-center gap-2 text-decoration-none shadow-sm"
          >
            <Home className="w-4 h-4" />
            <span>Go Home</span>
          </Link>
          <Link
            href="/compare"
            className="px-4 py-2.5 rounded-xl font-extrabold text-xs bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/25 transition-colors flex items-center gap-2 text-decoration-none border-0"
          >
            <Search className="w-4 h-4 text-white" />
            <span className="text-white">Compare a Product</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
