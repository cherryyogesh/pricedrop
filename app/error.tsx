'use client';

import React from 'react';
import Link from 'next/link';
import { AlertTriangle, RotateCcw, Home } from 'lucide-react';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md mx-auto text-center space-y-6 bg-white border-2 border-slate-200 p-8 rounded-3xl shadow-xl">
        <div className="w-16 h-16 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center mx-auto text-rose-600 shadow-sm">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-black text-slate-950 mb-1">
            We couldn&apos;t retrieve this product right now
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 font-semibold leading-relaxed mb-0">
            A temporary connection issue occurred while verifying multi-store prices. Please try again in a moment.
          </p>
        </div>

        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={() => reset()}
            className="px-4 py-2.5 rounded-xl font-extrabold text-xs bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/25 transition-colors flex items-center gap-2 border-0"
          >
            <RotateCcw className="w-4 h-4 text-white" />
            <span className="text-white">Try Again</span>
          </button>
          <Link
            href="/"
            className="px-4 py-2.5 rounded-xl font-bold text-xs bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 transition-colors flex items-center gap-2 text-decoration-none shadow-sm"
          >
            <Home className="w-4 h-4" />
            <span>Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
