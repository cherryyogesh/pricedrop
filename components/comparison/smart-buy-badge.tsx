import React from 'react';
import { Sparkles, TrendingDown, Info, ShieldCheck, AlertCircle } from 'lucide-react';
import { DealAnalysis } from '@/features/comparison/deal-score';

interface SmartBuyProps {
  analysis: DealAnalysis;
}

export function SmartBuyBadge({ analysis }: SmartBuyProps) {
  const { dealScore, verdict, verdictColor, explanation, isAllTimeLow, priceBelowAveragePercent } = analysis;

  const colorStyles = {
    emerald: 'text-emerald-300 bg-emerald-500/20 border-emerald-500/40',
    indigo: 'text-indigo-300 bg-indigo-500/20 border-indigo-500/40',
    amber: 'text-amber-300 bg-amber-500/20 border-amber-500/40',
    slate: 'text-slate-200 bg-slate-800 border-slate-700',
  }[verdictColor];

  const ringStroke = {
    emerald: '#10B981',
    indigo: '#6366F1',
    amber: '#F59E0B',
    slate: '#94A3B8',
  }[verdictColor];

  // SVG circular score meter calculation
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (dealScore / 100) * circumference;

  return (
    <div className="rounded-3xl p-5 bg-slate-900 border-2 border-slate-800 shadow-md">
      <div className="flex items-center justify-between gap-4">
        {/* Left: Deal Score Circular Indicator */}
        <div className="flex items-center gap-4">
          <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
            <svg className="w-16 h-16 -rotate-90">
              <circle
                cx="32"
                cy="32"
                r={radius}
                className="text-slate-800"
                strokeWidth="5"
                stroke="currentColor"
                fill="transparent"
              />
              <circle
                cx="32"
                cy="32"
                r={radius}
                stroke={ringStroke}
                strokeWidth="5"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-sm font-black text-white">{dealScore}</span>
              <span className="text-[8px] font-bold uppercase tracking-wider text-slate-300">Score</span>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${colorStyles}`}>
                {verdict}
              </span>
              {isAllTimeLow && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-500/20 text-rose-300 border border-rose-500/30 uppercase tracking-wide animate-pulse">
                  🔥 All-Time Low
                </span>
              )}
            </div>

            <p className="mt-1.5 text-xs sm:text-sm text-slate-200 font-semibold leading-snug mb-0">
              {explanation}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
        <span className="flex items-center gap-1.5 text-slate-300 font-semibold">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          Multi-store price verification
        </span>
        <span>Based on 30-day verified historical tracking</span>
      </div>
    </div>
  );
}
