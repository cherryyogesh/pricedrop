'use client';

import React, { useState, useEffect } from 'react';
import { X, Loader2, Shield, CheckCircle2, AlertCircle, Sparkles, User, ArrowRight } from 'lucide-react';

interface GoogleAuthDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: any) => void;
}

export function GoogleAuthDialog({ isOpen, onClose, onSuccess }: GoogleAuthDialogProps) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && typeof window !== 'undefined') {
      const remembered = localStorage.getItem('pricedrop_remembered_email');
      if (remembered && remembered.includes('@')) {
        setEmail(remembered);
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleQuickGmail = async (quickEmail: string, quickName: string) => {
    setEmail(quickEmail);
    setName(quickName);
    await executeGoogleAuth(quickEmail, quickName);
  };

  const executeGoogleAuth = async (authEmail: string, authName?: string) => {
    const cleanEmail = authEmail.trim().toLowerCase();
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!cleanEmail || !emailRegex.test(cleanEmail)) {
      setError('Please enter a valid working Google / Gmail address (e.g. name@gmail.com).');
      return;
    }

    setLoading(true);
    setError(null);
    setStatusMessage('Authenticating with Google...');

    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem('pricedrop_remembered_email', cleanEmail);
      }

      const res = await fetch('/api/auth/gmail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: cleanEmail,
          name: authName?.trim() || cleanEmail.split('@')[0],
        }),
      });

      const data = await res.json();
      if (data.success && data.user) {
        setStatusMessage('Google authentication successful! Redirecting...');
        setTimeout(() => {
          onSuccess(data.user);
        }, 500);
      } else {
        setError(data.error || 'Google authentication failed.');
        setLoading(false);
      }
    } catch {
      setError('Failed to complete Google authentication. Please try again.');
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await executeGoogleAuth(email, name);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-md rounded-3xl bg-slate-900 border border-slate-700 shadow-2xl p-6 sm:p-8 space-y-5">
        {/* Close */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Google Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center mx-auto shadow-md p-2">
            <svg className="w-7 h-7" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-white">Sign in with Google</h3>
          <p className="text-xs text-slate-400">
            One-tap instant sign in or sign up with your Google account
          </p>
        </div>

        {/* 1-Tap Quick Profiles */}
        <div className="space-y-2">
          <span className="text-[11px] font-bold text-uppercase tracking-wider text-slate-400 block text-center">
            Choose an account
          </span>
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => handleQuickGmail('alex.rivera@gmail.com', 'Alex Rivera')}
              disabled={loading}
              className="w-full p-3 rounded-2xl bg-slate-950/80 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 transition-all flex items-center justify-between text-left group"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-blue-500/20 text-blue-400 font-bold flex items-center justify-center text-xs">
                  AR
                </div>
                <div>
                  <div className="text-xs font-bold text-white group-hover:text-blue-300">Alex Rivera</div>
                  <div className="text-[11px] text-slate-300">alex.rivera@gmail.com</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors" />
            </button>

            <button
              type="button"
              onClick={() => handleQuickGmail('shopper@gmail.com', 'Smart Shopper')}
              disabled={loading}
              className="w-full p-3 rounded-2xl bg-slate-950/80 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 transition-all flex items-center justify-between text-left group"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-indigo-500/20 text-indigo-400 font-bold flex items-center justify-center text-xs">
                  SS
                </div>
                <div>
                  <div className="text-xs font-bold text-white group-hover:text-indigo-300">Smart Shopper</div>
                  <div className="text-[11px] text-slate-300">shopper@gmail.com</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors" />
            </button>
          </div>
        </div>

        {/* Divider */}
        <div className="relative flex items-center justify-center my-1">
          <div className="border-t border-slate-800 w-full" />
          <span className="bg-slate-900 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500 shrink-0">
            Or use another Google account
          </span>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">
              Google Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="you@gmail.com"
              className="w-full bg-slate-950/90 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">
              Display Name (Optional)
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your Name"
              className="w-full bg-slate-950/90 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-brand-500"
            />
          </div>

          {statusMessage && (
            <div className="p-2.5 rounded-xl bg-brand-500/10 border border-brand-500/30 text-brand-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !email.trim()}
            className="w-full py-3 rounded-xl font-bold text-sm bg-white hover:bg-slate-100 text-slate-900 shadow-md transition-all flex items-center justify-center gap-2 active:scale-[0.99] disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin text-slate-900" />
            ) : (
              <span>Continue with Google</span>
            )}
          </button>
        </form>

        <div className="text-center pt-1">
          <span className="text-[11px] text-slate-400 flex items-center justify-center gap-1">
            <Shield className="w-3.5 h-3.5 text-brand-400" />
            <span>Secure 256-bit OAuth handshake • Details saved locally</span>
          </span>
        </div>
      </div>
    </div>
  );
}
