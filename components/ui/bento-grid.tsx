'use client';

import React from 'react';
import { BellRing, TrendingDown, ShieldCheck, Zap, ArrowUpRight, Sparkles, Check } from 'lucide-react';
import Link from 'next/link';

export function BentoGrid() {
  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-8 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-blue-100 border border-blue-300 text-blue-800 text-xs sm:text-sm font-extrabold uppercase tracking-wider mb-2">
          <Sparkles className="w-4 h-4" />
          <span>Next-Gen Price Intelligence</span>
        </div>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-950 tracking-tight mb-2">
          Why Smart Shoppers Choose PriceDrop
        </h2>
        <p className="text-slate-700 text-base sm:text-lg mb-0 font-semibold">
          Everything you need to track products, compare stores, and guarantee the lowest price.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 auto-rows-[240px]">
        {/* Tile 1: Multi-Store Live Engine (Large 2x2 on desktop) */}
        <div className="md:col-span-2 md:row-span-2 p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-white via-slate-50 to-blue-50/70 border-2 border-slate-200 shadow-lg shadow-slate-200/50 flex flex-col justify-between group hover:border-blue-400 transition-all">
          <div>
            <div className="w-13 h-13 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-500/30 mb-4 group-hover:scale-105 transition-transform p-3">
              <Zap className="w-7 h-7 fill-white" />
            </div>
            <span className="text-xs sm:text-sm font-extrabold text-blue-700 uppercase tracking-wider block mb-1">
              Real-Time Crawler
            </span>
            <h3 className="text-2xl sm:text-3xl font-black text-slate-950 mb-2">
              Cross-Store Normalized Price Sync
            </h3>
            <p className="text-slate-700 text-sm sm:text-base leading-relaxed max-w-md font-medium">
              We scrape and normalize pricing from Amazon India, Flipkart, Croma, Reliance Digital, and Tata CLiQ in real-time, removing misleading discounts and hidden fees.
            </p>
          </div>

          {/* Mini Mock Comparison Card inside Tile */}
          <div className="mt-4 p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center font-black text-sm">
                ⚡
              </div>
              <div>
                <span className="text-sm font-extrabold text-slate-950 block">Amazon vs Flipkart</span>
                <span className="text-xs font-bold text-emerald-700">Instant Price Difference: ₹3,500</span>
              </div>
            </div>
            <span className="text-xs font-black text-blue-800 bg-blue-100 px-3 py-1 rounded-full border border-blue-300">
              Live Best Deal
            </span>
          </div>
        </div>

        {/* Tile 2: Instant Price Drop Alerts (1x2 on desktop) */}
        <div className="md:col-span-1 lg:col-span-2 md:row-span-1 p-6 sm:p-7 rounded-3xl bg-white border-2 border-slate-200 shadow-lg shadow-slate-200/50 flex flex-col justify-between group hover:border-indigo-400 transition-all">
          <div className="flex items-start justify-between">
            <div className="w-11 h-11 rounded-2xl bg-indigo-100 border border-indigo-200 text-indigo-700 flex items-center justify-center shadow-sm">
              <BellRing className="w-6 h-6" />
            </div>
            <span className="badge bg-indigo-100 text-indigo-800 text-xs px-3 py-1 rounded-full font-extrabold border border-indigo-300">
              &lt; 45s Alert
            </span>
          </div>

          <div>
            <h3 className="text-lg sm:text-xl font-black text-slate-950 mb-1">
              Custom Budget Thresholds
            </h3>
            <p className="text-xs sm:text-sm text-slate-700 font-medium mb-0">
              Set your target budget. We email you the instant a verified seller matches your threshold.
            </p>
          </div>
        </div>

        {/* Tile 3: 90-Day Price History */}
        <div className="md:col-span-1 lg:col-span-2 md:row-span-1 p-6 sm:p-7 rounded-3xl bg-white border-2 border-slate-200 shadow-lg shadow-slate-200/50 flex flex-col justify-between group hover:border-emerald-400 transition-all">
          <div className="flex items-start justify-between">
            <div className="w-11 h-11 rounded-2xl bg-emerald-100 border border-emerald-200 text-emerald-700 flex items-center justify-center shadow-sm">
              <TrendingDown className="w-6 h-6" />
            </div>
            <span className="badge bg-emerald-100 text-emerald-800 text-xs px-3 py-1 rounded-full font-extrabold border border-emerald-300">
              Historical Intelligence
            </span>
          </div>

          <div>
            <h3 className="text-lg sm:text-xl font-black text-slate-950 mb-1">
              Fake Discount Detection
            </h3>
            <p className="text-xs sm:text-sm text-slate-700 font-medium mb-0">
              Identify artificial price hikes right before festive sales with our historical timeline tracker.
            </p>
          </div>
        </div>

        {/* Tile 4: 100% Unbiased & Independent */}
        <div className="md:col-span-1 lg:col-span-2 md:row-span-1 p-6 sm:p-7 rounded-3xl bg-white border-2 border-slate-200 shadow-lg shadow-slate-200/50 flex flex-col justify-between group hover:border-cyan-400 transition-all">
          <div className="flex items-start justify-between">
            <div className="w-11 h-11 rounded-2xl bg-cyan-100 border border-cyan-200 text-cyan-700 flex items-center justify-center shadow-sm">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <span className="badge bg-cyan-100 text-cyan-800 text-xs px-3 py-1 rounded-full font-extrabold border border-cyan-300">
              Zero Bias
            </span>
          </div>

          <div>
            <h3 className="text-lg sm:text-xl font-black text-slate-950 mb-1">
              Transparent Merchant Ranking
            </h3>
            <p className="text-xs sm:text-sm text-slate-700 font-medium mb-0">
              Offers are strictly sorted by lowest landed price, never influenced by affiliate commission rates.
            </p>
          </div>
        </div>

        {/* Tile 5: 1-Click Fast Track Links */}
        <div className="md:col-span-1 lg:col-span-2 md:row-span-1 p-6 sm:p-7 rounded-3xl bg-gradient-to-r from-blue-700 to-indigo-700 text-white shadow-xl shadow-blue-500/25 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <Link
              href="/signup"
              className="text-xs sm:text-sm font-extrabold text-white bg-white/20 hover:bg-white/30 px-4 py-1.5 rounded-full backdrop-blur-md transition-colors flex items-center gap-1.5 text-decoration-none"
            >
              <span>Get Started Free</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div>
            <h3 className="text-lg sm:text-xl font-black text-white mb-1">
              Start Tracking in 10 Seconds
            </h3>
            <p className="text-xs sm:text-sm text-blue-100 font-medium mb-0">
              Join thousands of Indian shoppers saving money every single day.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
