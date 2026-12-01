'use client';

import React from 'react';
import { X } from 'lucide-react';
import { AmazonAuthCard } from './auth/amazon-auth-card';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: 'login' | 'signup';
  onSuccess?: () => void;
}

export function AuthModal({ isOpen, onClose, defaultTab = 'login', onSuccess }: AuthModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto">
      <div className="relative w-full max-w-md my-auto">
        {/* Modal Close Button */}
        <button
          onClick={onClose}
          type="button"
          aria-label="Close"
          className="absolute top-4 right-4 z-50 p-2.5 text-slate-400 hover:text-slate-900 rounded-full hover:bg-slate-100 transition-colors shadow-sm"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Amazon 2-Step Auth Card */}
        <AmazonAuthCard
          initialMode={defaultTab}
          onSuccess={() => {
            onClose();
            if (onSuccess) onSuccess();
          }}
        />
      </div>
    </div>
  );
}
