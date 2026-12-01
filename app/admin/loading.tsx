import React from 'react';

export default function AdminLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-pulse">
      <div className="flex justify-between items-center border-b border-slate-800 pb-6">
        <div className="space-y-2">
          <div className="h-8 w-64 bg-slate-800 rounded-xl" />
          <div className="h-4 w-96 bg-slate-800/60 rounded" />
        </div>
        <div className="h-9 w-36 bg-slate-800 rounded-xl" />
      </div>

      <div className="flex gap-2 border-b border-slate-800 pb-2">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="h-8 w-28 bg-slate-800 rounded-xl" />
        ))}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
            <div className="h-3 w-28 bg-slate-800 rounded" />
            <div className="h-8 w-16 bg-slate-800 rounded" />
          </div>
        ))}
      </div>

      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 h-64" />
    </div>
  );
}
