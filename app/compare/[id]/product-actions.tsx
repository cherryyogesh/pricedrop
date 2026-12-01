'use client';

import React, { useState } from 'react';
import { Bell, Share2, Check, Bookmark, Link as LinkIcon, Zap } from 'lucide-react';
import { TrackProductModal } from '@/components/alerts/track-product-modal';

interface ProductActionsProps {
  product: {
    id: string;
    title: string;
    thumbnail: string;
    minPrice: number;
    currency?: string;
    canonicalUrl?: string;
  };
}

export function ProductActions({ product }: ProductActionsProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [affiliateCopied, setAffiliateCopied] = useState(false);

  const handleShare = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleCopyAffiliate = () => {
    if (typeof window !== 'undefined') {
      const affiliateUrl = `${window.location.origin}/compare/${product.id}`;
      navigator.clipboard.writeText(affiliateUrl);
      setAffiliateCopied(true);
      setTimeout(() => setAffiliateCopied(false), 2000);
    }
  };

  return (
    <div className="d-flex flex-column gap-2 pt-2">
      <div className="d-flex align-items-center gap-2 flex-wrap">
        <button
          onClick={() => setModalOpen(true)}
          className="btn btn-brand btn-sm text-xs fw-bold flex-grow-1 py-2 px-3 d-flex align-items-center justify-content-center gap-2"
        >
          <Bell className="w-4 h-4" />
          <span>Track Price & Get Email When Dropped</span>
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="btn btn-sm text-xs py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 font-bold d-flex align-items-center gap-1.5 rounded-2"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4 text-slate-700" />}
          <span className="text-slate-800">{copied ? 'Copied Link!' : 'Share'}</span>
        </button>
      </div>

      <div className="d-flex align-items-center justify-content-between p-2.5 rounded-3 bg-slate-900 border border-slate-800 text-xs text-slate-300 shadow-sm">
        <span className="d-flex align-items-center gap-1.5">
          <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span className="text-slate-300">Didn&apos;t buy today? We track 24/7 and alert you when prices drop.</span>
        </span>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="text-amber-300 fw-bold hover:underline bg-transparent border-0 p-0 text-nowrap ms-2"
        >
          Enable Alerts
        </button>
      </div>

      <TrackProductModal
        product={product}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
