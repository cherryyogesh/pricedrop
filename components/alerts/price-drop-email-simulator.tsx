'use client';

import React, { useState } from 'react';
import { Mail, Sparkles, Send, CheckCircle2, ArrowRight, ExternalLink, RefreshCw, Zap, Eye, Link as LinkIcon } from 'lucide-react';
import { formatCurrency } from '@/lib/price-utils';

interface SimulatorProps {
  initialProducts?: Array<{ id: string; title: string; thumbnail: string; minPrice: number; brand: string }>;
}

export function PriceDropEmailSimulator({ initialProducts = [] }: SimulatorProps) {
  const [selectedProductId, setSelectedProductId] = useState<string>(initialProducts[0]?.id || '');
  const [pastedUrl, setPastedUrl] = useState('');
  const [convertedAffiliateLink, setConvertedAffiliateLink] = useState<string | null>(null);
  const [targetEmail, setTargetEmail] = useState('shopper@gmail.com');
  const [simulatedDropPercent, setSimulatedDropPercent] = useState(12);
  const [loading, setLoading] = useState(false);
  const [emailResult, setEmailResult] = useState<any>(null);
  const [activeView, setActiveView] = useState<'preview' | 'html'>('preview');

  const selectedProduct = initialProducts.find((p) => p.id === selectedProductId) || initialProducts[0];
  const oldPrice = selectedProduct?.minPrice || 89900;
  const newPrice = Math.round(oldPrice * (1 - simulatedDropPercent / 100));

  const handleConvertUrl = async () => {
    if (!pastedUrl.trim()) return;
    try {
      const res = await fetch('/api/affiliate/convert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: pastedUrl.trim() }),
      });
      const data = await res.json();
      if (data.success) {
        setConvertedAffiliateLink(data.data.affiliateUrl);
        if (data.data.product?.id) {
          setSelectedProductId(data.data.product.id);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleTriggerSimulation = async () => {
    setLoading(true);
    setEmailResult(null);

    try {
      const res = await fetch('/api/alerts/test-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: selectedProductId,
          targetEmail: targetEmail.trim() || undefined,
          customOldPrice: oldPrice,
          customNewPrice: newPrice,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setEmailResult(data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-950 border-2 border-slate-800 p-4 p-md-5 rounded-4 d-flex flex-column gap-4 shadow-2xl text-white">
      <div className="d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-3 border-bottom border-slate-800 pb-3">
        <div>
          <div className="badge badge-brand text-xs px-2.5 py-1 rounded-pill mb-1">
            <Zap className="w-3.5 h-3.5" />
            <span>Affiliate &amp; Price Drop Simulator</span>
          </div>
          <h2 className="fs-4 fw-black text-white mb-0">Price Drop Alert Email &amp; Affiliate Link Engine</h2>
          <p className="text-xs text-slate-300 mt-1 mb-0">
            Paste any URL to convert to our affiliate link, or simulate a price drop email sent to users with product images &amp; buy buttons.
          </p>
        </div>
      </div>

      {/* 1. URL to Affiliate Link Converter Tool */}
      <div className="p-3 p-md-4 rounded-3 bg-slate-900/80 border border-slate-800 d-flex flex-column gap-3">
        <label className="text-xs fw-bold text-uppercase tracking-wider text-slate-300 mb-0 d-flex align-items-center gap-1.5">
          <LinkIcon className="w-3.5 h-3.5 text-brand-400" />
          <span>Step 1: Paste any Merchant Product URL (Amazon, Flipkart, Croma, etc.)</span>
        </label>

        <div className="input-group">
          <input
            type="text"
            value={pastedUrl}
            onChange={(e) => setPastedUrl(e.target.value)}
            placeholder="e.g. https://www.amazon.in/dp/B0DGJ9N27P"
            className="form-control bg-slate-950 border-slate-700 text-white text-xs text-sm-base py-2 focus:border-brand-500 rounded-start-3"
          />
          <button
            type="button"
            onClick={handleConvertUrl}
            className="btn btn-brand text-xs fw-bold px-3 py-2"
          >
            Convert to Affiliate Link
          </button>
        </div>

        {convertedAffiliateLink && (
          <div className="p-3 rounded-3 bg-emerald-950/30 border border-emerald-500/40 text-xs text-emerald-300 d-flex flex-column gap-1">
            <span className="fw-bold d-flex align-items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-brand-400" />
              <span>Converted Our Affiliate Link (Active Tracking Attached):</span>
            </span>
            <div className="font-monospace text-slate-300 text-break bg-slate-950 p-2 rounded border border-slate-800 text-[11px]">
              {convertedAffiliateLink}
            </div>
            <div className="d-flex align-items-center gap-2 mt-1">
              <a
                href={convertedAffiliateLink}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-brand btn-sm text-xs py-1 px-3 d-inline-flex align-items-center gap-1 text-decoration-none"
              >
                <span>Test Buy via Converted Affiliate Link</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        )}
      </div>

      {/* 2. Price Drop Simulation Trigger */}
      <div className="row g-3">
        <div className="col-12 col-md-6">
          <label className="form-label text-xs fw-bold text-uppercase tracking-wider text-slate-300 mb-1">
            Select Tracked Product
          </label>
          <select
            value={selectedProductId}
            onChange={(e) => setSelectedProductId(e.target.value)}
            className="form-select bg-slate-900 border-slate-700 text-white text-xs text-sm-base py-2 rounded-3 focus:border-brand-500"
          >
            {initialProducts.map((p) => (
              <option key={p.id} value={p.id}>
                {p.brand} - {p.title.substring(0, 45)}... ({formatCurrency(p.minPrice)})
              </option>
            ))}
          </select>
        </div>

        <div className="col-6 col-md-3">
          <label className="form-label text-xs fw-bold text-uppercase tracking-wider text-slate-300 mb-1">
            Simulated Price Drop
          </label>
          <select
            value={simulatedDropPercent}
            onChange={(e) => setSimulatedDropPercent(Number(e.target.value))}
            className="form-select bg-slate-900 border-slate-700 text-white text-xs text-sm-base py-2 rounded-3 focus:border-brand-500"
          >
            <option value={5}>-5% Drop</option>
            <option value={10}>-10% Drop</option>
            <option value={15}>-15% Drop</option>
            <option value={20}>-20% Mega Drop</option>
          </select>
        </div>

        <div className="col-6 col-md-3">
          <label className="form-label text-xs fw-bold text-uppercase tracking-wider text-slate-300 mb-1">
            Recipient Email
          </label>
          <input
            type="email"
            value={targetEmail}
            onChange={(e) => setTargetEmail(e.target.value)}
            className="form-control bg-slate-900 border-slate-700 text-white text-xs text-sm-base py-2 rounded-3 focus:border-brand-500"
          />
        </div>
      </div>

      <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
        <div className="text-xs text-slate-300">
          Simulating price cut from <span className="text-slate-400 text-decoration-line-through">{formatCurrency(oldPrice)}</span> to{' '}
          <span className="fw-black text-brand-400 fs-6">{formatCurrency(newPrice)}</span> (Saved {formatCurrency(oldPrice - newPrice)})
        </div>

        <button
          type="button"
          onClick={handleTriggerSimulation}
          disabled={loading}
          className="btn btn-brand text-xs fw-bold px-4 py-2.5 d-flex align-items-center gap-2"
        >
          {loading ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
          <span>{loading ? 'Compiling Email...' : 'Generate & Dispatch Price Drop Email'}</span>
        </button>
      </div>

      {/* 3. Live Email Preview Showcase */}
      {emailResult && (
        <div className="p-4 rounded-4 bg-slate-950 border border-brand-500/50 d-flex flex-column gap-3 mt-2 shadow-2xl">
          <div className="d-flex align-items-center justify-content-between border-bottom border-slate-800 pb-2">
            <div className="d-flex align-items-center gap-2">
              <Mail className="w-4 h-4 text-brand-400" />
              <span className="fw-bold text-white text-xs text-sm-base">Dispatched Email Preview: &quot;{emailResult.subject}&quot;</span>
            </div>

            <div className="btn-group btn-group-sm">
              <button
                type="button"
                onClick={() => setActiveView('preview')}
                className={`btn btn-sm text-xs ${activeView === 'preview' ? 'btn-brand' : 'btn-outline-secondary text-slate-300'}`}
              >
                Visual Preview
              </button>
              <button
                type="button"
                onClick={() => setActiveView('html')}
                className={`btn btn-sm text-xs ${activeView === 'html' ? 'btn-brand' : 'btn-outline-secondary text-slate-300'}`}
              >
                HTML Source
              </button>
            </div>
          </div>

          {activeView === 'preview' ? (
            <div
              className="rounded-3 overflow-hidden border border-slate-800 bg-slate-900 p-2"
              dangerouslySetInnerHTML={{ __html: emailResult.html }}
            />
          ) : (
            <pre className="p-3 bg-slate-900 rounded-3 text-slate-300 font-monospace text-xs overflow-x-auto max-h-96">
              {emailResult.html}
            </pre>
          )}

          <div className="p-3 rounded-3 bg-slate-900 border border-slate-800 text-xs text-slate-300 d-flex flex-column gap-1">
            <div className="fw-bold text-brand-400 d-flex align-items-center gap-1.5">
              <Zap className="w-3.5 h-3.5" />
              <span>Affiliate Integration Check:</span>
            </div>
            <span>• <strong>Product Picture</strong>: Embedded directly from verified store CDN.</span>
            <span>• <strong>Price Difference</strong>: Strikethrough previous price &rarr; New lowest price with discount tag.</span>
            <span>• <strong>Affiliate Buy Button</strong>: Links directly to <code className="text-white">{emailResult.affiliateBuyUrl}</code> which forwards with your store affiliate tag.</span>
          </div>
        </div>
      )}
    </div>
  );
}
