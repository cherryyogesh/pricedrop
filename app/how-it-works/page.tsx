import React from 'react';
import Link from 'next/link';
import { SearchBar } from '@/components/search-bar';
import {
  Link as LinkIcon,
  Cpu,
  Layers,
  TrendingDown,
  Bell,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';

export const metadata = {
  title: 'How It Works - PriceDrop India',
  description: 'Learn how PriceDrop normalizes multi-store prices, verifies discounts, and tracks price drops in real-time.',
};

export default function HowItWorksPage() {
  const steps = [
    {
      number: '01',
      title: 'Paste Product URL or Search',
      description:
        'Copy any product link from Amazon, Flipkart, Croma, Reliance Digital, or Tata CLiQ and paste it into PriceDrop. Our URL sanitizer validates the domain and extracts clean canonical identifiers.',
      icon: LinkIcon,
    },
    {
      number: '02',
      title: 'Deterministic Spec & Variant Matching',
      description:
        'We never compare mismatched products. Our matching engine verifies exact brand, model, RAM, storage, and condition to ensure true like-for-like comparison.',
      icon: Cpu,
    },
    {
      number: '03',
      title: 'Price Comparison & Transparent Deal Score',
      description:
        'PriceDrop normalizes pricing across stores, factors in delivery terms, calculates exact savings, and calculates a 0–100 Deal Score against 30-day historical trends.',
      icon: Layers,
    },
    {
      number: '04',
      title: 'Buy at Lowest Price or Track for Drops',
      description:
        'Click BUY to purchase at the verified cheapest store via secure affiliate routing, or set a target price alert to get notified the second the price drops.',
      icon: TrendingDown,
    },
  ];

  return (
    <div className="container-xl px-3 px-sm-4 py-5 d-flex flex-column gap-5" style={{ maxWidth: '960px' }}>
      <div className="text-center d-flex flex-column align-items-center gap-2">
        <span className="badge bg-blue-100 text-blue-800 border border-blue-300 text-xs sm:text-sm px-3.5 py-1.5 rounded-pill font-extrabold shadow-sm">
          Under the Hood
        </span>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-950 tracking-tight mb-1">
          How PriceDrop Works
        </h1>
        <p className="text-slate-700 text-base sm:text-lg font-semibold max-w-xl mb-0">
          Built for smart shoppers who want verified lowest prices without marketing gimmicks.
        </p>
      </div>

      {/* 4 Steps Container */}
      <div className="d-flex flex-column gap-4">
        {steps.map((step) => {
          const Icon = step.icon;
          return (
            <div
              key={step.number}
              className="bg-white border-2 border-slate-200 p-5 p-md-5 rounded-3xl d-flex flex-column flex-sm-row align-items-start gap-4 shadow-sm hover:border-blue-400 hover:shadow-md transition-all group"
            >
              <div className="w-14 h-14 rounded-2xl bg-blue-100 border border-blue-200 text-blue-700 d-flex align-items-center justify-center flex-shrink-0 shadow-sm">
                <Icon className="w-7 h-7" />
              </div>
              <div className="d-flex flex-column gap-2 flex-grow-1">
                <div className="d-flex align-items-center gap-3">
                  <span className="text-sm font-black text-blue-700 font-mono bg-blue-50 px-2.5 py-0.5 rounded-lg border border-blue-200">{step.number}</span>
                  <h3 className="text-lg sm:text-xl font-black text-slate-950 mb-0">{step.title}</h3>
                </div>
                <p className="text-slate-700 text-sm sm:text-base font-medium lh-relaxed mb-0">
                  {step.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* CTA Box */}
      <div className="bg-white border-2 border-slate-200 p-5 p-md-5 rounded-3xl text-center d-flex flex-column align-items-center gap-4 shadow-sm">
        <h2 className="text-2xl sm:text-3xl font-black text-slate-950 mb-0">Try It Yourself</h2>
        <div className="w-100" style={{ maxWidth: '640px' }}>
          <SearchBar size="medium" />
        </div>
      </div>
    </div>
  );
}
