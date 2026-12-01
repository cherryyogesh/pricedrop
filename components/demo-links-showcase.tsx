'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Copy, Check, ExternalLink, Zap, LineChart, ShieldCheck, Tag } from 'lucide-react';

export function DemoLinksShowcase() {
  const router = useRouter();
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [analyzingUrl, setAnalyzingUrl] = useState<string | null>(null);

  const demoLinks = [
    {
      store: 'Amazon India',
      storeSlug: 'amazon',
      badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
      title: 'Apple iPhone 16 Pro (128GB, Natural Titanium)',
      url: 'https://www.amazon.in/dp/B0DGJ9N27P',
      trackingId: 'ASIN: B0DGJ9N27P',
      price: '₹1,14,999',
    },
    {
      store: 'Amazon India',
      storeSlug: 'amazon',
      badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
      title: 'Samsung Galaxy S24 Ultra 5G (256GB, Titanium Gray)',
      url: 'https://www.amazon.in/dp/B0CS5X6DDP',
      trackingId: 'ASIN: B0CS5X6DDP',
      price: '₹1,18,990',
    },
    {
      store: 'Flipkart',
      storeSlug: 'flipkart',
      badgeColor: 'bg-blue-100 text-blue-900 border-blue-300',
      title: 'Apple iPhone 16 Pro (Natural Titanium, 128 GB)',
      url: 'https://www.flipkart.com/apple-iphone-16-pro-natural-titanium-128-gb/p/itm123456',
      trackingId: 'PID: itm123456',
      price: '₹1,14,999',
    },
    {
      store: 'Croma',
      storeSlug: 'croma',
      badgeColor: 'bg-emerald-100 text-emerald-900 border-emerald-300',
      title: 'Apple iPhone 16 Pro 128GB Natural Titanium',
      url: 'https://www.croma.com/apple-iphone-16-pro-128gb-natural-titanium/p/274991',
      trackingId: 'SKU: 274991',
      price: '₹1,17,900',
    },
    {
      store: 'Reliance Digital',
      storeSlug: 'reliance-digital',
      badgeColor: 'bg-red-100 text-red-900 border-red-300',
      title: 'Apple iPhone 16 Pro 128GB Natural Titanium',
      url: 'https://www.reliancedigital.in/apple-iphone-16-pro-128gb-natural-titanium/p/4938392',
      trackingId: 'SKU: 4938392',
      price: '₹1,16,900',
    },
    {
      store: 'Amazon India',
      storeSlug: 'amazon',
      badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
      title: 'Sony WH-1000XM5 Wireless Noise Cancelling Headphones',
      url: 'https://www.amazon.in/dp/B09XS7JWHH',
      trackingId: 'ASIN: B09XS7JWHH',
      price: '₹26,990',
    },
  ];

  const handleCopy = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    setTimeout(() => setCopiedUrl(null), 2000);
  };

  const handleAnalyze = async (url: string) => {
    setAnalyzingUrl(url);
    try {
      const res = await fetch('/api/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (data.success && data.data?.product?.id) {
        router.push(`/compare/${data.data.product.id}`);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setAnalyzingUrl(null);
    }
  };

  return (
    <div className="bg-white border-2 border-slate-200 rounded-3xl p-5 sm:p-6 shadow-md space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b-2 border-slate-100 pb-3">
        <div>
          <h3 className="text-xl font-black text-slate-950 flex items-center gap-2 mb-0">
            <Zap className="w-5 h-5 text-blue-600 fill-blue-600" />
            <span>Try Pasting These Verified Demo Store Links</span>
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 font-semibold mb-0 mt-0.5">
            Click &quot;Analyze Link&quot; or copy any link below to test full price history graph, tracking ID, and multi-store comparison!
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {demoLinks.map((item, index) => {
          const isCopied = copiedUrl === item.url;
          const isAnalyzing = analyzingUrl === item.url;

          return (
            <div
              key={index}
              className="p-4 rounded-2xl bg-slate-50 border-2 border-slate-200 hover:border-blue-400 transition-all flex flex-col justify-between gap-3 group"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-black border ${item.badgeColor}`}>
                    {item.store}
                  </span>
                  <span className="text-[11px] font-mono font-extrabold text-slate-500 bg-slate-200 px-2 py-0.5 rounded-md">
                    {item.trackingId}
                  </span>
                </div>
                <h4 className="text-xs sm:text-sm font-extrabold text-slate-950 line-clamp-2 leading-snug group-hover:text-blue-700 transition-colors">
                  {item.title}
                </h4>
                <p className="text-xs font-mono font-semibold text-slate-500 text-truncate mb-0">
                  {item.url}
                </p>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => handleAnalyze(item.url)}
                  disabled={isAnalyzing}
                  className="flex-1 py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs shadow-sm transition-all flex items-center justify-center gap-1.5 active:scale-[0.98] disabled:opacity-50"
                >
                  <LineChart className="w-3.5 h-3.5" />
                  <span>{isAnalyzing ? 'Analyzing...' : 'Analyze Link'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleCopy(item.url)}
                  className="py-2 px-3 rounded-xl bg-white border-2 border-slate-200 hover:bg-slate-100 text-slate-800 font-extrabold text-xs transition-all flex items-center gap-1 shadow-sm active:scale-[0.98]"
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-slate-600" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
