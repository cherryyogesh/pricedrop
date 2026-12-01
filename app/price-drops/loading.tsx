import React from 'react';

export default function PriceDropsLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-pulse">
      <div className="flex flex-col md:flex-row justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-2">
          <div className="h-4 w-32 bg-slate-200 rounded-full" />
          <div className="h-8 w-64 bg-slate-200 rounded-xl" />
          <div className="h-4 w-80 bg-slate-200/80 rounded-lg" />
        </div>
        <div className="flex gap-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-8 w-24 bg-slate-200 rounded-xl" />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="p-5 rounded-3xl bg-white border-2 border-slate-200 space-y-4 shadow-sm">
            <div className="flex justify-between">
              <div className="h-3 w-16 bg-slate-200 rounded" />
              <div className="h-4 w-12 bg-slate-200 rounded-full" />
            </div>
            <div className="flex gap-4">
              <div className="w-20 h-20 bg-slate-100 border border-slate-200 rounded-2xl shrink-0" />
              <div className="space-y-2 flex-1">
                <div className="h-4 w-full bg-slate-200 rounded" />
                <div className="h-3 w-24 bg-slate-200 rounded" />
              </div>
            </div>
            <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
              <div className="h-6 w-24 bg-slate-200 rounded" />
              <div className="h-8 w-16 bg-slate-200 rounded-xl" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
