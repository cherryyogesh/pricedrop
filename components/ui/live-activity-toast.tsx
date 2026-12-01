'use client';

import React, { useState, useEffect } from 'react';
import { Sparkles, X, TrendingDown, Bell } from 'lucide-react';
import Link from 'next/link';

interface ActivityItem {
  id: string;
  product: string;
  store: string;
  dropAmount: string;
  timeAgo: string;
  link: string;
}

const ACTIVITIES: ActivityItem[] = [
  {
    id: '1',
    product: 'iPhone 16 Pro 128GB',
    store: 'Flipkart',
    dropAmount: '₹6,000 Price Drop',
    timeAgo: '2m ago',
    link: '/compare/apple-iphone-16-pro-128gb-natural-titanium',
  },
  {
    id: '2',
    product: 'Sony WH-1000XM5 Wireless',
    store: 'Amazon',
    dropAmount: '₹4,200 Price Drop',
    timeAgo: '5m ago',
    link: '/compare/sony-wh-1000xm5-wireless-noise-cancelling-headphones-black',
  },
  {
    id: '3',
    product: 'MacBook Air M3 256GB',
    store: 'Croma',
    dropAmount: '₹8,500 Price Drop',
    timeAgo: '9m ago',
    link: '/compare/apple-macbook-air-13-m3-8gb-256gb-space-gray',
  },
  {
    id: '4',
    product: 'Samsung Galaxy S24 Ultra',
    store: 'Reliance Digital',
    dropAmount: '₹11,000 Price Drop',
    timeAgo: '14m ago',
    link: '/compare/samsung-galaxy-s24-ultra-5g-256gb-titanium-gray',
  },
];

export function LiveActivityToast() {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [visible, setVisible] = useState<boolean>(false);
  const [dismissed, setDismissed] = useState<boolean>(false);

  useEffect(() => {
    // Show first toast after 3 seconds
    const initialTimer = setTimeout(() => {
      if (!dismissed) setVisible(true);
    }, 3000);

    // Rotate every 14 seconds
    const interval = setInterval(() => {
      if (dismissed) return;
      setVisible(false);
      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % ACTIVITIES.length);
        setVisible(true);
      }, 600);
    }, 14000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [dismissed]);

  if (dismissed || !visible) return null;

  const current = ACTIVITIES[currentIndex];

  return (
    <div className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-50 animate-bounce-subtle">
      <div className="flex items-center gap-3 p-3 sm:p-3.5 rounded-2xl bg-white/95 border border-slate-200/90 shadow-2xl shadow-slate-300/60 backdrop-blur-xl max-w-sm">
        <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center flex-shrink-0">
          <TrendingDown className="w-5 h-5" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 mb-0.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-md border border-emerald-100">
              {current.dropAmount}
            </span>
            <span className="text-[10px] text-slate-400">• {current.timeAgo}</span>
          </div>
          <Link
            href={current.link}
            className="text-xs font-bold text-slate-900 hover:text-blue-600 truncate block text-decoration-none"
          >
            {current.product}
          </Link>
          <span className="text-[11px] text-slate-500">on {current.store}</span>
        </div>

        <button
          onClick={() => setDismissed(true)}
          className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors flex-shrink-0"
          aria-label="Dismiss alert"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
