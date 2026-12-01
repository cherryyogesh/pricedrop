import React from 'react';

export default function DashboardLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 animate-pulse">
      <div className="flex justify-between items-center border-b border-slate-200 pb-6">
        <div className="space-y-2">
          <div className="h-8 w-64 bg-slate-200 rounded-xl" />
          <div className="h-4 w-96 bg-slate-200/80 rounded-lg" />
        </div>
        <div className="h-9 w-36 bg-slate-200 rounded-xl" />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="p-5 rounded-3xl bg-white border-2 border-slate-200 space-y-2 shadow-sm">
            <div className="w-8 h-8 rounded-xl bg-slate-100 border border-slate-200" />
            <div className="h-3 w-20 bg-slate-200 rounded" />
            <div className="h-6 w-12 bg-slate-200 rounded" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-4">
          <div className="h-6 w-36 bg-slate-200 rounded-lg" />
          {[1, 2, 3].map((i) => (
            <div key={i} className="p-5 rounded-3xl bg-white border-2 border-slate-200 flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-slate-100 border border-slate-200 rounded-2xl" />
                <div className="space-y-2">
                  <div className="h-4 w-48 bg-slate-200 rounded" />
                  <div className="h-3 w-32 bg-slate-200 rounded" />
                </div>
              </div>
              <div className="h-8 w-24 bg-slate-200 rounded-xl" />
            </div>
          ))}
        </div>
        <div className="lg:col-span-4 space-y-6">
          <div className="p-5 rounded-3xl bg-white border-2 border-slate-200 h-64 shadow-sm" />
        </div>
      </div>
    </div>
  );
}
