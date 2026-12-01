'use client';

import React, { useState } from 'react';
import { Trash2, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface UntrackButtonProps {
  productId: string;
}

export function UntrackButton({ productId }: UntrackButtonProps) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleUntrack = async () => {
    if (!confirm('Are you sure you want to remove this product from your watchlist?')) {
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/products/${productId}/track`, {
        method: 'DELETE',
      });
      if (res.ok) {
        router.refresh();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleUntrack}
      disabled={loading}
      title="Remove from watchlist"
      className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 border border-slate-700/60 transition-colors"
    >
      {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
    </button>
  );
}
