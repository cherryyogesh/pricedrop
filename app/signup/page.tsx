import React, { Suspense } from 'react';
import Link from 'next/link';
import { Tag, Shield, Sparkles, CheckCircle2, Zap, ArrowLeft } from 'lucide-react';
import { SignupCard } from '@/components/auth/signup-card';

export const metadata = {
  title: 'Create Account - PriceDrop India',
  description: 'Join PriceDrop to compare store prices, track price drops, and get instant deal alerts for free.',
};

export default function SignupPage() {
  return (
    <div className="container-xl px-3 px-sm-4 py-5 min-vh-75 d-flex align-items-center justify-content-center">
      <div className="row g-4 g-lg-5 align-items-center w-100 justify-content-center" style={{ maxWidth: '1000px' }}>
        {/* Left Side: Onboarding Benefits */}
        <div className="col-12 col-lg-6 d-none d-lg-flex flex-column gap-4 pe-lg-4">
          <Link href="/" className="d-inline-flex align-items-center gap-2.5 group text-decoration-none mb-1">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center shadow-sm">
              <Tag className="w-5 h-5 fill-blue-600 text-blue-600" />
            </div>
            <span className="fs-3 fw-black text-slate-950">
              PriceDrop <span className="text-blue-600">India</span>
            </span>
          </Link>

          <div className="d-flex flex-column gap-2">
            <div className="badge bg-blue-100 text-blue-800 border border-blue-300 text-xs sm:text-sm px-3.5 py-1.5 rounded-pill font-extrabold shadow-sm align-self-start d-inline-flex align-items-center gap-1.5">
              <Zap className="w-4 h-4" />
              <span>Start Saving Today</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight lh-sm mb-0">
              Stop overpaying on your favorite products
            </h1>
            <p className="text-base text-slate-700 font-semibold lh-base mb-0">
              Create your free PriceDrop account in seconds to start tracking multi-store discounts and historical price trends.
            </p>
          </div>

          <div className="d-flex flex-column gap-3 pt-2">
            <div className="d-flex align-items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-200 text-blue-700 d-flex align-items-center justify-center flex-shrink-0 mt-1">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-base font-black text-slate-950 mb-0">100% Free Forever</h4>
                <p className="text-sm text-slate-700 font-medium mb-0">No hidden fees, subscriptions, or credit card requirements. Completely free for shoppers.</p>
              </div>
            </div>

            <div className="d-flex align-items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 d-flex align-items-center justify-center flex-shrink-0 mt-1">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-base font-black text-slate-950 mb-0">Verified Price Drops Only</h4>
                <p className="text-sm text-slate-700 font-medium mb-0">Our deterministic matching engine filters out fake deals and inflated retailer list prices.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Signup Card */}
        <div className="col-12 col-lg-6 d-flex justify-content-center">
          <Suspense fallback={<div className="h-96 w-100 rounded-4 bg-white border-2 border-slate-200 animate-pulse" />}>
            <SignupCard />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
