import React from 'react';

export default function CompareLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10 animate-pulse">
      {/* Breadcrumb */}
      <div className="h-4 w-64 bg-slate-200 rounded-full" />

      {/* Hero section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Gallery */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-3xl bg-white border-2 border-slate-200 p-6 aspect-square flex items-center justify-center shadow-sm">
            <div className="w-48 h-48 bg-slate-100 rounded-2xl" />
          </div>
        </div>

        {/* Details */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-3">
            <div className="h-4 w-20 bg-slate-200 rounded" />
            <div className="h-8 w-full max-w-lg bg-slate-200 rounded-xl" />
            <div className="h-4 w-40 bg-slate-200 rounded" />
          </div>

          <div className="p-6 rounded-3xl bg-white border-2 border-slate-200 space-y-4 shadow-sm">
            <div className="h-10 w-48 bg-slate-200 rounded-xl" />
            <div className="h-12 w-full bg-slate-200 rounded-xl" />
          </div>

          <div className="p-6 rounded-3xl bg-slate-900 border-2 border-slate-800 h-28 shadow-sm" />
        </div>
      </div>

      {/* Store cards */}
      <div className="space-y-4 pt-4">
        <div className="h-6 w-48 bg-slate-200 rounded-lg" />
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="p-6 rounded-3xl bg-white border-2 border-slate-200 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-slate-100 border border-slate-200 rounded-2xl" />
              <div className="space-y-2">
                <div className="h-4 w-32 bg-slate-200 rounded" />
                <div className="h-3 w-48 bg-slate-200 rounded" />
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="h-8 w-28 bg-slate-200 rounded" />
              <div className="h-10 w-32 bg-slate-200 rounded-2xl" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
