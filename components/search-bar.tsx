'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Link as LinkIcon, ArrowRight, Sparkles, Loader2, AlertCircle, Zap } from 'lucide-react';

interface SearchBarProps {
  initialValue?: string;
  size?: 'large' | 'medium';
  placeholder?: string;
  showSampleLinks?: boolean;
}

export function SearchBar({
  initialValue = '',
  size = 'large',
  placeholder = 'Paste Amazon or Flipkart Product URL...',
  showSampleLinks = true,
}: SearchBarProps) {
  const [query, setQuery] = useState(initialValue);
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // Detect input type
  const isUrl = /^https?:\/\//i.test(query.trim()) || query.includes('.in') || query.includes('.com');

  let detectedStore = '';
  if (query.includes('amazon.')) detectedStore = 'Amazon';
  else if (query.includes('flipkart.')) detectedStore = 'Flipkart';
  else if (query.includes('croma.')) detectedStore = 'Croma';
  else if (query.includes('reliancedigital.')) detectedStore = 'Reliance Digital';
  else if (query.includes('tatacliq.')) detectedStore = 'Tata CLiQ';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const input = query.trim();
    if (!input) return;

    setError(null);
    setLoading(true);

    if (isUrl) {
      try {
        setStatusMessage('Identifying product details...');
        await new Promise((r) => setTimeout(r, 350));
        setStatusMessage('Comparing live prices & deals across stores...');

        const res = await fetch('/api/compare', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: input }),
        });

        const data = await res.json();

        if (data.success && data.data?.product?.id) {
          setStatusMessage('Product found! Loading price comparison...');
          router.push(`/compare/${data.data.product.id}`);
        } else {
          setError(data.error?.message || 'Could not find matching offers for this URL.');
          setLoading(false);
        }
      } catch (err: any) {
        setError('Network error while analyzing price comparison.');
        setLoading(false);
      }
    } else {
      router.push(`/search?q=${encodeURIComponent(input)}`);
    }
  };

  const handleSampleClick = (url: string) => {
    setQuery(url);
  };

  return (
    <div className="w-100 mx-auto" style={{ maxWidth: '680px' }}>
      <form onSubmit={handleSubmit} className="relative group">
        <div
          className={`flex items-center rounded-full bg-white border-2 transition-all duration-300 ${
            error
              ? 'border-rose-500 shadow-rose-500/10'
              : 'border-slate-300 hover:border-slate-400 focus-within:border-blue-600 focus-within:ring-4 focus-within:ring-blue-500/15'
          } p-1.5 sm:p-2.5 shadow-xl shadow-slate-200/80`}
        >
          <div className="pl-4 pr-2 text-slate-500 flex-shrink-0">
            {loading ? (
              <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
            ) : (
              <Search className="w-5 h-5 text-slate-600 group-focus-within:text-blue-600 transition-colors" />
            )}
          </div>

          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (error) setError(null);
            }}
            placeholder={placeholder}
            disabled={loading}
            className="flex-1 bg-transparent border-0 text-slate-950 placeholder:text-slate-500 text-sm sm:text-base shadow-none px-2 py-2 focus:outline-none font-bold"
          />

          {detectedStore && (
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-blue-100 text-blue-800 border border-blue-300 mr-2 flex-shrink-0">
              <Zap className="w-3.5 h-3.5 text-blue-600 fill-blue-600" />
              {detectedStore}
            </span>
          )}

          <button
            type="submit"
            disabled={loading || !query.trim()}
            className={`px-5 sm:px-7 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm font-extrabold flex items-center gap-2 flex-shrink-0 transition-all ${
              loading || !query.trim()
                ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white shadow-lg shadow-blue-500/30'
            }`}
          >
            {loading ? (
              <span>Tracking...</span>
            ) : (
              <>
                <Search className="w-4 h-4" />
                <span>Track Price</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Dynamic Status / Error Feedback */}
      {statusMessage && (
        <div className="mt-2.5 text-xs sm:text-sm font-extrabold text-blue-700 flex items-center gap-1.5 px-3 animate-pulse">
          <Sparkles className="w-4 h-4" />
          <span>{statusMessage}</span>
        </div>
      )}

      {error && (
        <div className="mt-3 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Interactive Quick Paste Links */}
      {showSampleLinks && (
        <div className="mt-3.5 flex items-center flex-wrap gap-2 text-xs sm:text-sm px-2">
          <span className="text-slate-800 font-extrabold flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 text-blue-600 fill-blue-600" />
            <span>Try Demo Links:</span>
          </span>
          <button
            type="button"
            onClick={() => handleSampleClick('https://www.amazon.in/dp/B0DGJ9N27P')}
            className="px-3 py-1 rounded-full font-bold text-slate-800 bg-white border border-slate-300 hover:bg-blue-50 hover:border-blue-400 hover:text-blue-700 shadow-sm transition-colors"
          >
            iPhone 16 Pro (Amazon)
          </button>
          <button
            type="button"
            onClick={() => handleSampleClick('https://www.amazon.in/dp/B0CS5X6DDP')}
            className="px-3 py-1 rounded-full font-bold text-slate-800 bg-white border border-slate-300 hover:bg-blue-50 hover:border-blue-400 hover:text-blue-700 shadow-sm transition-colors"
          >
            Galaxy S24 Ultra (Amazon)
          </button>
          <button
            type="button"
            onClick={() => handleSampleClick('https://www.flipkart.com/apple-iphone-16-pro-natural-titanium-128-gb/p/itm123456')}
            className="px-3 py-1 rounded-full font-bold text-slate-800 bg-white border border-slate-300 hover:bg-blue-50 hover:border-blue-400 hover:text-blue-700 shadow-sm transition-colors"
          >
            iPhone 16 Pro (Flipkart)
          </button>
          <button
            type="button"
            onClick={() => handleSampleClick('https://www.croma.com/apple-iphone-16-pro-128gb-natural-titanium/p/274991')}
            className="px-3 py-1 rounded-full font-bold text-slate-800 bg-white border border-slate-300 hover:bg-blue-50 hover:border-blue-400 hover:text-blue-700 shadow-sm transition-colors"
          >
            iPhone 16 Pro (Croma)
          </button>
          <button
            type="button"
            onClick={() => handleSampleClick('https://www.reliancedigital.in/apple-iphone-16-pro-128gb-natural-titanium/p/4938392')}
            className="px-3 py-1 rounded-full font-bold text-slate-800 bg-white border border-slate-300 hover:bg-blue-50 hover:border-blue-400 hover:text-blue-700 shadow-sm transition-colors"
          >
            iPhone 16 Pro (Reliance Digital)
          </button>
        </div>
      )}
    </div>
  );
}
