'use client';

import React, { useEffect, useState } from 'react';

interface NumberTickerProps {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  duration?: number;
  className?: string;
}

export function NumberTicker({
  value,
  prefix = '',
  suffix = '',
  decimals = 0,
  duration = 1500,
  className = '',
}: NumberTickerProps) {
  const [displayValue, setDisplayValue] = useState<number>(0);

  useEffect(() => {
    let startTimestamp: number | null = null;
    const startValue = 0;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      // Ease out cubic
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const current = startValue + easeOut * (value - startValue);
      setDisplayValue(current);

      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };

    window.requestAnimationFrame(step);
  }, [value, duration]);

  const formatted = decimals > 0 ? displayValue.toFixed(decimals) : Math.floor(displayValue).toLocaleString('en-IN');

  return (
    <span className={`inline-flex items-baseline font-black tracking-tight tabular-nums ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

export function MetricsBanner() {
  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 p-5 sm:p-7 rounded-3xl bg-white border-2 border-slate-200 shadow-xl shadow-slate-200/60 backdrop-blur-xl">
        <div className="flex flex-col items-center sm:items-start text-center sm:text-left p-3 border-r border-slate-200 last:border-0">
          <div className="flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-blue-700 uppercase tracking-wider mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse"></span>
            Total User Savings
          </div>
          <div className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-950">
            <NumberTicker value={2480500} prefix="₹" />
          </div>
          <p className="text-xs sm:text-sm text-slate-700 font-semibold mt-1 mb-0">Saved across verified orders</p>
        </div>

        <div className="flex flex-col items-center sm:items-start text-center sm:text-left p-3 border-r border-slate-200 last:border-0">
          <div className="flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-indigo-700 uppercase tracking-wider mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-600"></span>
            Products Monitored
          </div>
          <div className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-950">
            <NumberTicker value={12450} suffix="+" />
          </div>
          <p className="text-xs sm:text-sm text-slate-700 font-semibold mt-1 mb-0">Tracked 24/7 in real-time</p>
        </div>

        <div className="flex flex-col items-center sm:items-start text-center sm:text-left p-3 border-r border-slate-200 last:border-0">
          <div className="flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-emerald-700 uppercase tracking-wider mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
            Alert Trigger Speed
          </div>
          <div className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-950">
            <NumberTicker value={45} prefix="< " suffix="s" />
          </div>
          <p className="text-xs sm:text-sm text-slate-700 font-semibold mt-1 mb-0">Instant email delivery</p>
        </div>

        <div className="flex flex-col items-center sm:items-start text-center sm:text-left p-3">
          <div className="flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-cyan-800 uppercase tracking-wider mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-600"></span>
            Connected Stores
          </div>
          <div className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-950">
            <NumberTicker value={5} suffix=" Top Stores" />
          </div>
          <p className="text-xs sm:text-sm text-slate-700 font-semibold mt-1 mb-0">Amazon, Flipkart, & more</p>
        </div>
      </div>
    </div>
  );
}
