'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ShieldAlert, ArrowRight, X, MailCheck, Sparkles } from 'lucide-react';
import { VerifyEmailModal } from './verify-email-modal';

interface VerificationBannerProps {
  userEmail: string;
  isVerified?: boolean;
}

export function VerificationBanner({ userEmail, isVerified }: VerificationBannerProps) {
  const [dismissed, setDismissed] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [verifiedState, setVerifiedState] = useState(isVerified);

  if (verifiedState || dismissed) return null;

  return (
    <>
      <div className="w-full rounded-2xl bg-gradient-to-r from-amber-500/15 via-slate-900 to-amber-500/10 border border-amber-500/30 p-4 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-in fade-in duration-200">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                Unverified Email
              </span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-semibold">
                Action Recommended
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5 mb-0">
              Verify your email (<strong className="text-white">{userEmail}</strong>) to guarantee instant price drop notifications and watchlist backup.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow transition-all flex items-center gap-1.5 active:scale-[0.98]"
          >
            <MailCheck className="w-3.5 h-3.5" />
            <span>Verify Email Now</span>
          </button>

          <Link
            href={`/verify-email?email=${encodeURIComponent(userEmail)}`}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors text-xs"
            title="Open Dedicated Verification Page"
          >
            <ArrowRight className="w-4 h-4" />
          </Link>

          <button
            type="button"
            onClick={() => setDismissed(true)}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            title="Dismiss banner"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <VerifyEmailModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        userEmail={userEmail}
        onSuccess={() => setVerifiedState(true)}
      />
    </>
  );
}
