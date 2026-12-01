'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Mail,
  ArrowRight,
  ArrowLeft,
  Loader2,
  RefreshCw,
  Sparkles,
} from 'lucide-react';

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const tokenParam = searchParams.get('token');
  const emailParam = searchParams.get('email') || '';
  const nextParam = searchParams.get('next') || '/dashboard';

  const [email, setEmail] = useState(emailParam);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);
  const [devCode, setDevCode] = useState<string | null>(null);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // 1-Click Verification via direct link token
  useEffect(() => {
    async function verifyWithToken(token: string) {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/auth/verify?token=${encodeURIComponent(token)}`);
        const data = await res.json();
        if (data.success) {
          setSuccess(true);
          setTimeout(() => {
            router.push(nextParam);
            router.refresh();
          }, 1500);
        } else {
          setError(data.error || 'Verification link expired or invalid.');
        }
      } catch {
        setError('Network error during 1-click verification.');
      } finally {
        setLoading(false);
      }
    }

    if (tokenParam) {
      verifyWithToken(tokenParam);
    }
  }, [tokenParam, nextParam, router]);

  // Load demo test code if present
  useEffect(() => {
    if (email) {
      fetch(`/api/auth/verification/status?email=${encodeURIComponent(email)}`)
        .then((r) => r.json())
        .then((data) => {
          const code = data.devPreviewCode || data.devCode;
          if (code) {
            setDevCode(code);
          }
        })
        .catch(() => {});
    }
  }, [email]);

  const handleOtpChange = (index: number, value: string) => {
    const clean = value.replace(/[^0-9]/g, '');
    const newOtp = [...otp];
    newOtp[index] = clean.slice(-1);
    setOtp(newOtp);

    if (clean && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').trim().replace(/[^0-9]/g, '');
    if (pasted.length >= 6) {
      const digits = pasted.slice(0, 6).split('');
      setOtp(digits);
      inputRefs.current[5]?.focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const fullCode = otp.join('');
    if (fullCode.length !== 6) {
      setError('Please enter all 6 digits of the verification code.');
      return;
    }
    if (!email) {
      setError('Please provide your account email address.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), code: fullCode }),
      });
      const data = await res.json();

      if (data.success) {
        setSuccess(true);
        setTimeout(() => {
          router.push(nextParam);
          router.refresh();
        }, 1500);
      } else {
        setError(data.error || 'Invalid code. Please try again.');
      }
    } catch {
      setError('Network connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email) {
      setError('Please enter your email to resend the verification code.');
      return;
    }

    setResending(true);
    setError(null);
    setResendSuccess(false);

    try {
      const res = await fetch('/api/auth/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });
      const data = await res.json();

      if (data.success) {
        setResendSuccess(true);
        if (data.devPreviewCode || data.devCode) {
          setDevCode(data.devPreviewCode || data.devCode);
        }
        setTimeout(() => setResendSuccess(false), 5000);
      } else {
        setError(data.error || 'Failed to resend code.');
      }
    } catch {
      setError('Network error while requesting new code.');
    } finally {
      setResending(false);
    }
  };

  const handleAutoFillDevCode = () => {
    if (devCode && devCode.length === 6) {
      setOtp(devCode.split(''));
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md mx-auto space-y-6">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-slate-700 hover:text-blue-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>

        <div className="rounded-3xl bg-white border-2 border-slate-200 p-7 sm:p-8 shadow-2xl space-y-6 relative overflow-hidden">
          {/* Header */}
          <div className="space-y-2 text-center">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center mx-auto mb-2 shadow-sm">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
              Verify Your Email
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed max-w-sm mx-auto">
              We sent a 6-digit verification code to{' '}
              <span className="font-extrabold text-slate-950">
                {email || 'your registered email'}
              </span>
              . Enter the code below to activate your account.
            </p>
          </div>

          {/* Dev Test Helper Banner */}
          {devCode && !success && (
            <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200 text-xs text-blue-950 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold flex items-center gap-1.5 text-blue-800">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Dev Test Code:</span>
                </span>
                <button
                  type="button"
                  onClick={handleAutoFillDevCode}
                  className="px-2.5 py-1 rounded-lg bg-blue-600 text-white font-extrabold text-xs hover:bg-blue-700 transition-colors shadow-sm"
                >
                  Auto-Fill ({devCode})
                </button>
              </div>
              <p className="text-xs text-slate-600 font-medium mb-0">
                In local/demo mode, use <strong className="text-slate-950 font-mono">{devCode}</strong> for instant verification without opening email.
              </p>
            </div>
          )}

          {success ? (
            <div className="py-8 text-center space-y-4 animate-in zoom-in-95 duration-200">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto ring-8 ring-emerald-500/20">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-black text-slate-950">Email Verified Successfully!</h3>
                <p className="text-xs sm:text-sm text-slate-600 font-medium">
                  Your PriceDrop account is now fully verified. Redirecting to your dashboard...
                </p>
              </div>
              <Link
                href={nextParam}
                className="inline-flex items-center justify-center w-full py-3.5 rounded-2xl font-black text-sm sm:text-base bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/25 transition-all gap-2 text-decoration-none"
              >
                <span>Continue to Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* If email is missing, allow user to input email */}
              {!emailParam && (
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-800 mb-1.5">
                    Account Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="name@gmail.com"
                      className="w-full bg-slate-50 border-2 border-slate-200 rounded-2xl pl-10 pr-4 py-2.5 text-sm sm:text-base font-bold text-slate-950 placeholder:text-slate-500 focus:outline-none focus:border-blue-600 focus:bg-white transition-all"
                    />
                  </div>
                </div>
              )}

              {/* 6-Digit OTP Box Grid */}
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-800 mb-2 text-center">
                  Enter 6-Digit Code
                </label>
                <div className="flex items-center justify-center gap-2 sm:gap-2.5" onPaste={handlePaste}>
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      ref={(el) => {
                        inputRefs.current[index] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(index, e)}
                      autoFocus={index === 0}
                      className="w-11 h-13 sm:w-12 sm:h-14 text-center text-xl sm:text-2xl font-black font-mono text-slate-950 bg-slate-50 border-2 border-slate-300 rounded-2xl focus:outline-none focus:border-blue-600 focus:bg-white transition-all"
                    />
                  ))}
                </div>
              </div>

              {error && (
                <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Verify Button */}
              <button
                type="submit"
                disabled={loading || otp.join('').length !== 6}
                className="w-full py-3.5 rounded-2xl font-black text-sm sm:text-base bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.99]"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>Verify Account</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {/* Resend Code Action */}
              <div className="pt-2 text-center text-xs sm:text-sm border-t border-slate-200">
                <span className="text-slate-600 font-semibold">Didn&apos;t receive the code? </span>
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={resending}
                  className="font-extrabold text-blue-700 hover:underline inline-flex items-center gap-1"
                >
                  {resending ? (
                    <>
                      <Loader2 className="w-3 h-3 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-3 h-3" />
                      <span>Resend Code</span>
                    </>
                  )}
                </button>
              </div>

              {resendSuccess && (
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold text-center">
                  A fresh 6-digit code has been dispatched!
                </div>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-slate-700 font-bold">Loading verification...</div>}>
      <VerifyEmailContent />
    </Suspense>
  );
}
