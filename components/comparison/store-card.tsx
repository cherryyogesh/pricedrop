'use client';

import React from 'react';
import { ExternalLink, Check, Clock, Truck, ShieldCheck, Tag, Sparkles } from 'lucide-react';
import { formatCurrency, formatTimeAgo } from '@/lib/price-utils';

interface StoreOfferProps {
  offer: {
    id: string;
    storeName: string;
    storeSlug: string;
    storeLogo: string;
    price: number;
    originalPrice?: number | null;
    currency: string;
    discountPercent: number;
    availability: string;
    shippingCost: number;
    deliveryEstimate?: string | null;
    seller?: string | null;
    rating?: number | null;
    lastCheckedAt: Date | string;
    isBestPrice?: boolean;
    buyUrl: string;
  };
  highestPrice?: number;
}

export function StoreCard({ offer, highestPrice }: StoreOfferProps) {
  const savingsVsHighest = highestPrice && highestPrice > offer.price ? highestPrice - offer.price : 0;

  return (
    <div
      className={`bg-white border-2 rounded-3xl p-4 sm:p-5 position-relative shadow-sm transition-all ${
        offer.isBestPrice
          ? 'border-emerald-500 shadow-md ring-2 ring-emerald-500/20'
          : 'border-slate-200 hover:border-blue-400'
      }`}
    >
      {/* Best Price Badge */}
      {offer.isBestPrice && (
        <div className="position-absolute -top-3 start-4 d-inline-flex align-items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-black bg-emerald-600 text-white shadow-md">
          <Sparkles className="w-3.5 h-3.5" />
          <span>BEST PRICE FOUND</span>
        </div>
      )}

      <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3 gap-md-4">
        {/* Store Brand & Seller info */}
        <div className="d-flex align-items-center gap-3.5">
          <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-200 p-2 d-flex align-items-center justify-center flex-shrink-0 overflow-hidden shadow-sm">
            <img
              src={offer.storeLogo}
              alt={offer.storeName}
              className="w-100 h-100 object-contain rounded-xl"
            />
          </div>

          <div>
            <div className="d-flex align-items-center gap-2">
              <h3 className="font-black text-slate-950 text-lg mb-0">{offer.storeName}</h3>
              {offer.seller && (
                <span className="badge bg-slate-100 text-slate-800 border border-slate-200 text-xs font-bold px-2 py-0.5 rounded-md">
                  Seller: {offer.seller}
                </span>
              )}
            </div>

            <div className="d-flex align-items-center flex-wrap gap-x-3 gap-y-1 mt-1 text-xs sm:text-sm text-slate-700 font-semibold">
              <span className="d-flex align-items-center gap-1">
                <Truck className="w-4 h-4 text-blue-600" />
                {offer.deliveryEstimate || (offer.shippingCost === 0 ? 'Free Delivery' : `+₹${offer.shippingCost} delivery`)}
              </span>

              <span className="d-flex align-items-center gap-1">
                <Clock className="w-4 h-4 text-slate-500" />
                Checked {formatTimeAgo(offer.lastCheckedAt)}
              </span>
            </div>
          </div>
        </div>

        {/* Pricing & CTA */}
        <div className="d-flex align-items-center justify-content-between justify-content-md-end gap-3 gap-sm-4 w-100 w-md-auto pt-3 pt-md-0 border-top border-md-0 border-slate-200">
          <div className="text-start text-md-end">
            <div className="d-flex align-items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
                {formatCurrency(offer.price, offer.currency)}
              </span>
              {offer.originalPrice && offer.originalPrice > offer.price && (
                <span className="text-xs sm:text-sm text-slate-500 font-semibold text-decoration-line-through">
                  {formatCurrency(offer.originalPrice, offer.currency)}
                </span>
              )}
            </div>

            <div className="d-flex align-items-center gap-1.5 justify-content-md-end mt-0.5">
              {offer.discountPercent > 0 && (
                <span className="badge bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-black px-2 py-0.5">
                  {offer.discountPercent.toFixed(0)}% OFF
                </span>
              )}
              {savingsVsHighest > 0 && (
                <span className="text-xs font-bold text-emerald-700">
                  Save {formatCurrency(savingsVsHighest)}
                </span>
              )}
            </div>
          </div>

          <a
            href={offer.buyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold d-flex align-items-center gap-2 text-decoration-none shadow-md transition-all ${
              offer.isBestPrice
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-500/30'
                : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/30'
            }`}
            style={{ color: '#ffffff', textDecoration: 'none' }}
          >
            <span className="fw-black text-white">BUY NOW</span>
            <ExternalLink className="w-4 h-4 text-white" />
          </a>
        </div>
      </div>
    </div>
  );
}
