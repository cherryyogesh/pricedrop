'use client';

import React, { useState } from 'react';
import { Bell, Check, X, Sparkles, Loader2, DollarSign, Target, Mail, Eye, ExternalLink } from 'lucide-react';
import { formatCurrency } from '@/lib/price-utils';
import confetti from 'canvas-confetti';

interface TrackModalProps {
  product: {
    id: string;
    title: string;
    thumbnail: string;
    minPrice: number;
    currency?: string;
  };
  isOpen: boolean;
  onClose: () => void;
  isAlreadyTracked?: boolean;
}

export function TrackProductModal({ product, isOpen, onClose, isAlreadyTracked = false }: TrackModalProps) {
  const defaultTarget = Math.round(product.minPrice * 0.95); // 5% below
  const [targetPrice, setTargetPrice] = useState<number>(defaultTarget);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  React.useEffect(() => {
    if (isOpen && !email) {
      fetch('/api/auth/session')
        .then((r) => r.json())
        .then((data) => {
          if (data.authenticated && data.user?.email) {
            setEmail(data.user.email);
          }
        })
        .catch(() => {});
    }
  }, [isOpen, email]);

  if (!isOpen) return null;

  const handleQuickPercent = (pct: number) => {
    setTargetPrice(Math.round(product.minPrice * (1 - pct / 100)));
  };

  const handleSaveAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/products/${product.id}/alerts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetPrice,
          email: email.trim() || undefined,
        }),
      });

      const data = await res.json();

      if (data.success) {
        setSuccess(true);
        // Trigger celebratory confetti
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { y: 0.6 },
        });
        setTimeout(() => {
          onClose();
          setSuccess(false);
        }, 2200);
      } else {
        setError(data.error || 'Failed to set price alert.');
      }
    } catch (err: any) {
      setError('Network error while creating alert.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal show d-block z-50 bg-slate-950/80 backdrop-blur-md" style={{ backgroundColor: 'rgba(3, 7, 18, 0.85)' }} tabIndex={-1}>
      <div className="modal-dialog modal-dialog-centered modal-md">
        <div className="modal-content bg-slate-950 border-2 border-slate-700 shadow-2xl p-4 rounded-4 position-relative text-white">
          {/* Close Button */}
          <button
            onClick={onClose}
            className="btn-close btn-close-white position-absolute top-3 end-3"
            aria-label="Close"
            type="button"
          />

          {success ? (
            <div className="py-4 text-center d-flex flex-column align-items-center gap-3">
              <div className="w-14 h-14 rounded-circle bg-brand-500/20 text-brand-400 d-flex align-items-center justify-center ring-4 ring-brand-500/10">
                <Check className="w-8 h-8" />
              </div>
              <h3 className="fs-4 fw-bold text-white mb-0">Price Alert Activated!</h3>
              <p className="text-xs text-slate-300 mb-0" style={{ maxWidth: '380px' }}>
                We are tracking this product&apos;s price 24/7. When the price drops to or below{' '}
                <span className="fw-bold text-brand-400">{formatCurrency(targetPrice, product.currency)}</span>, you will receive an instant email with the product photo and a direct link to buy at the lowest price!
              </p>
            </div>
          ) : (
            <div className="d-flex flex-column gap-3">
              <div className="d-flex align-items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-500/10 text-brand-400 d-flex align-items-center justify-center flex-shrink-0">
                  <Bell className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="fs-5 fw-bold text-white mb-0">Set Price Drop Alert</h3>
                  <p className="text-xs text-slate-400 mb-0">Track price history &amp; get notified the moment this item gets cheaper</p>
                </div>
              </div>

              {/* Product thumbnail snippet */}
              <div className="d-flex align-items-center gap-3 p-3 rounded-3 bg-slate-900/80 border border-slate-800">
                <img
                  src={product.thumbnail}
                  alt={product.title}
                  className="w-12 h-12 object-contain rounded-2 bg-slate-800 flex-shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs fw-semibold text-slate-200 text-truncate mb-0">{product.title}</p>
                  <p className="text-xs text-slate-400 mt-1 mb-0">
                    Current Lowest: <span className="fw-bold text-brand-400">{formatCurrency(product.minPrice, product.currency)}</span>
                  </p>
                </div>
              </div>

              <form onSubmit={handleSaveAlert} className="d-flex flex-column gap-3">
                <div>
                  <label className="form-label text-xs fw-bold text-uppercase tracking-wider text-slate-300 mb-1">
                    Alert Me When Price Drops Below:
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-slate-900 border-slate-700 text-slate-400 font-bold">₹</span>
                    <input
                      type="number"
                      value={targetPrice}
                      onChange={(e) => setTargetPrice(Number(e.target.value))}
                      min={1}
                      max={product.minPrice}
                      required
                      className="form-control bg-slate-900 border-slate-700 text-white fw-bold fs-5 focus:border-brand-500"
                    />
                  </div>
                </div>

                {/* Quick Preset Buttons */}
                <div className="d-flex align-items-center gap-2 flex-wrap">
                  <span className="text-xs text-slate-400">Quick drop targets:</span>
                  {[5, 10, 15].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => handleQuickPercent(pct)}
                      className="btn btn-sm btn-outline-secondary text-xs py-1 px-2 text-slate-300 border-slate-700 hover:bg-slate-700 rounded-2"
                    >
                      -{pct}% ({formatCurrency(Math.round(product.minPrice * (1 - pct / 100)))})
                    </button>
                  ))}
                </div>

                {/* Email address field */}
                <div>
                  <label className="form-label text-xs fw-bold text-uppercase tracking-wider text-slate-300 mb-1 d-flex align-items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-brand-400" />
                    <span>Your Email Address for Alerts</span>
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email to receive price drop alerts"
                    className="form-control bg-slate-900 border-slate-700 text-white text-sm py-2 focus:border-brand-500 rounded-3"
                  />
                  <span className="text-[11px] text-slate-400 mt-1 d-block">
                    We will email you with the product photo, updated discount percentage, and direct buy button the moment the price drops.
                  </span>
                </div>

                {error && (
                  <div className="p-2.5 rounded-3 bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs">
                    {error}
                  </div>
                )}

                <div className="d-flex align-items-center gap-2 mt-1">
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-brand w-100 py-2.5 rounded-3 fw-bold text-xs d-flex align-items-center justify-center gap-2"
                  >
                    {loading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <Target className="w-4 h-4" />
                        <span>Activate Price Drop Alert</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
