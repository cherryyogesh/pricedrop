'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  Loader2,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Info,
  UserPlus,
  RefreshCw,
} from 'lucide-react';
import { GoogleAuthDialog } from './google-auth-dialog';

interface AmazonAuthCardProps {
  onSuccess?: () => void;
  redirectUrl?: string;
  initialMode?: 'auto' | 'login' | 'signup';
}

export function AmazonAuthCard({ onSuccess, redirectUrl, initialMode = 'auto' }: AmazonAuthCardProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = redirectUrl || searchParams.get('next') || '/dashboard';
  const urlEmail = searchParams.get('email') || '';

  // Step state: 1 = Identify (email/username), 2 = Password / Sign In, 3 = Register (Create Account)
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [identifier, setIdentifier] = useState(urlEmail);
  const [userProfile, setUserProfile] = useState<{
    email: string;
    name: string | null;
    username: string | null;
    image: string | null;
    isGoogleUser: boolean;
  } | null>(null);

  // Form inputs
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState('');
  const [name, setName] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  // UI status
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [googleDialogOpen, setGoogleDialogOpen] = useState(false);

  // 1. Remember email on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const remembered = localStorage.getItem('pricedrop_remembered_email');
      if (remembered && !identifier) {
        setIdentifier(remembered);
      }
    }
  }, [identifier]);

  // 2. Step 1: Identify Email / Username (Amazon-style lookup)
  const handleIdentify = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = identifier.trim().toLowerCase();
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    if (!cleanId) {
      setError('Please enter your email address or username.');
      return;
    }

    setLoading(true);
    setError(null);
    setInfoMessage(null);

    try {
      if (cleanId.includes('@') && typeof window !== 'undefined') {
        localStorage.setItem('pricedrop_remembered_email', cleanId);
      }

      const res = await fetch('/api/auth/check-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: cleanId }),
      });
      const data = await res.json();

      if (data.success) {
        if (data.exists && data.user) {
          setUserProfile(data.user);
          setStep(2); // Go to Sign In
          setInfoMessage(
            data.user.isGoogleUser
              ? `Account linked with Google. You can sign in with Google or enter your password.`
              : null
          );
        } else {
          // Account does not exist -> Go to Create Account (Step 3)
          setUserProfile(null);
          const localPart = cleanId.includes('@') ? cleanId.split('@')[0].replace(/[^a-z0-9_]/g, '') : cleanId;
          setUsername(localPart);
          setName(localPart.replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()));
          setStep(3);
          setInfoMessage(`Looks like you're new to PriceDrop! Let's create your free account.`);
        }
      } else {
        setError(data.error || 'Could not verify account status.');
      }
    } catch {
      setError('Network connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // 3. Step 2 Submit: Password Sign In
  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = userProfile?.email || identifier.trim();

    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem('pricedrop_remembered_email', targetId);
      }

      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: targetId,
          password,
          rememberMe,
        }),
      });
      const data = await res.json();

      if (data.success) {
        setSuccess(true);
        setTimeout(() => {
          if (onSuccess) onSuccess();
          router.push(nextParam);
          router.refresh();
        }, 500);
      } else {
        setError(data.error || 'Incorrect password. Please verify and try again.');
      }
    } catch {
      setError('Network connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // 4. Step 3 Submit: Create Account
  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = (userProfile?.email || identifier).trim().toLowerCase();
    const cleanUsername = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');

    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    if (!cleanUsername || cleanUsername.length < 3) {
      setError('Username must be at least 3 characters.');
      return;
    }

    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem('pricedrop_remembered_email', cleanEmail);
      }

      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: cleanEmail,
          username: cleanUsername,
          name: name.trim() || cleanUsername,
          password,
        }),
      });
      const data = await res.json();

      if (data.success) {
        setSuccess(true);
        setTimeout(() => {
          if (onSuccess) onSuccess();
          router.push(nextParam);
          router.refresh();
        }, 500);
      } else {
        if (data.code === 'ACCOUNT_EXISTS' || data.code === 'EMAIL_TAKEN') {
          // Flip to Step 2 (Sign In)
          setUserProfile({ email: cleanEmail, name: null, username: null, image: null, isGoogleUser: false });
          setStep(2);
          setInfoMessage(`An account already exists for ${cleanEmail}. Please enter your password to sign in.`);
        } else {
          setError(data.error || 'Failed to create account.');
        }
      }
    } catch {
      setError('Network connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = (user: any) => {
    setGoogleDialogOpen(false);
    setSuccess(true);
    if (user?.email && typeof window !== 'undefined') {
      localStorage.setItem('pricedrop_remembered_email', user.email);
    }
    setTimeout(() => {
      if (onSuccess) onSuccess();
      router.push(nextParam);
      router.refresh();
    }, 500);
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="rounded-3xl bg-white border-2 border-slate-200 p-7 sm:p-8 shadow-2xl space-y-5 relative overflow-hidden">
        {/* Card Header */}
        <div className="space-y-1.5 text-center">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-extrabold bg-blue-100 text-blue-800 border border-blue-300 mb-1">
            <ShieldCheck className="w-4 h-4" />
            <span>Fast &amp; Secure Authentication</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
            {step === 1 ? 'Sign In or Join PriceDrop' : step === 2 ? 'Welcome Back!' : 'Create Your Free Account'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 font-medium">
            {step === 1
              ? 'Enter your email or username to continue'
              : step === 2
              ? `Enter your password to sign in`
              : `Complete your profile for real-time price alerts`}
          </p>
        </div>

        {/* Info / Alert Banner */}
        {infoMessage && (
          <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-300 text-blue-950 text-xs sm:text-sm font-bold flex items-center gap-2.5">
            <Info className="w-4 h-4 text-blue-700 shrink-0" />
            <span>{infoMessage}</span>
          </div>
        )}

        {success ? (
          <div className="py-8 text-center space-y-3">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto ring-4 ring-emerald-500/20">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-black text-slate-950">
              {step === 3 ? 'Welcome to PriceDrop!' : 'Signed in successfully!'}
            </h3>
            <p className="text-sm text-slate-600 font-medium">Redirecting to your dashboard...</p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Google Authentication Button */}
            <button
              onClick={() => setGoogleDialogOpen(true)}
              type="button"
              className="w-full py-3 px-4 rounded-2xl bg-slate-50 hover:bg-slate-100 border-2 border-slate-200 text-slate-900 font-extrabold text-sm transition-all shadow-sm flex items-center justify-center gap-3 active:scale-[0.99]"
            >
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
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
              <span>Continue with Google / Gmail</span>
            </button>

            {/* Divider */}
            <div className="relative flex items-center justify-center">
              <div className="border-t border-slate-200 w-full" />
              <span className="bg-white px-3 text-xs font-black uppercase tracking-wider text-slate-500 shrink-0">
                Or with email
              </span>
            </div>

            {/* STEP 1: IDENTIFY (Amazon Email First) */}
            {step === 1 && (
              <form onSubmit={handleIdentify} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-800 mb-1.5">
                    Email Address or Username
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      value={identifier}
                      onChange={(e) => {
                        setIdentifier(e.target.value);
                        if (error) setError(null);
                      }}
                      required
                      autoFocus
                      placeholder="name@gmail.com or username"
                      className="w-full bg-slate-50 border-2 border-slate-200 rounded-2xl pl-10 pr-4 py-2.5 text-sm sm:text-base font-bold text-slate-950 placeholder:text-slate-500 focus:outline-none focus:border-blue-600 focus:bg-white transition-all"
                    />
                  </div>
                </div>

                {error && (
                  <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm font-bold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading || !identifier.trim()}
                  className="w-full py-3.5 rounded-2xl font-black text-sm sm:text-base bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/25 transition-all flex items-center justify-center gap-2 active:scale-[0.99] disabled:opacity-50"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <span>Continue</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}

            {/* STEP 2: PASSWORD SIGN IN (Account Exists) */}
            {step === 2 && (
              <form onSubmit={handleSignIn} className="space-y-3.5">
                {/* Active User Email Pill */}
                <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-100 border border-slate-200">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                      {(userProfile?.name || identifier).charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-black text-slate-950 truncate mb-0">
                        {userProfile?.name || userProfile?.username || 'Account'}
                      </p>
                      <p className="text-[11px] font-semibold text-slate-600 truncate mb-0">
                        {userProfile?.email || identifier}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setStep(1);
                      setError(null);
                    }}
                    className="text-xs font-extrabold text-blue-700 hover:underline shrink-0"
                  >
                    Change
                  </button>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-800">
                      Password
                    </label>
                    <Link href="/forgot-password" className="text-xs font-bold text-blue-700 hover:underline">
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      autoFocus
                      placeholder="••••••••"
                      className="w-full bg-slate-50 border-2 border-slate-200 rounded-2xl pl-10 pr-10 py-2.5 text-sm sm:text-base font-bold text-slate-950 placeholder:text-slate-500 focus:outline-none focus:border-blue-600 focus:bg-white transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-3.5 text-slate-500 hover:text-slate-800"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="rememberMeAmazon"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <label htmlFor="rememberMeAmazon" className="text-xs sm:text-sm font-semibold text-slate-700 cursor-pointer">
                    Keep me signed in on this device
                  </label>
                </div>

                {error && (
                  <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm font-bold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-2xl font-black text-sm sm:text-base bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/25 transition-all flex items-center justify-center gap-2 active:scale-[0.99]"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <span>Sign In</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}

            {/* STEP 3: CREATE ACCOUNT (New User) */}
            {step === 3 && (
              <form onSubmit={handleCreateAccount} className="space-y-3.5">
                <div className="flex items-center justify-between p-2.5 rounded-2xl bg-blue-50 border border-blue-200">
                  <div className="text-xs font-bold text-blue-900 truncate">
                    Creating account for: <span className="font-extrabold">{identifier}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setStep(1);
                      setError(null);
                    }}
                    className="text-xs font-extrabold text-blue-700 hover:underline shrink-0"
                  >
                    Change
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-800 mb-1">
                      Username
                    </label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                      required
                      placeholder="username"
                      className="w-full bg-slate-50 border-2 border-slate-200 rounded-2xl px-4 py-2.5 text-sm font-bold text-slate-950 placeholder:text-slate-500 focus:outline-none focus:border-blue-600 focus:bg-white transition-all font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-800 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your Name"
                      className="w-full bg-slate-50 border-2 border-slate-200 rounded-2xl px-4 py-2.5 text-sm font-bold text-slate-950 placeholder:text-slate-500 focus:outline-none focus:border-blue-600 focus:bg-white transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-800 mb-1">
                    Choose Password (min. 6 characters)
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      placeholder="••••••••"
                      className="w-full bg-slate-50 border-2 border-slate-200 rounded-2xl pl-10 pr-10 py-2.5 text-sm sm:text-base font-bold text-slate-950 placeholder:text-slate-500 focus:outline-none focus:border-blue-600 focus:bg-white transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-3.5 text-slate-500 hover:text-slate-800"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm font-bold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-2xl font-black text-sm sm:text-base bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/25 transition-all flex items-center justify-center gap-2 active:scale-[0.99]"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <span>Create Free Account</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        )}
      </div>

      {/* Google Dialog */}
      <GoogleAuthDialog
        isOpen={googleDialogOpen}
        onClose={() => setGoogleDialogOpen(false)}
        onSuccess={handleGoogleSuccess}
      />
    </div>
  );
}
