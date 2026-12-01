import React, { Suspense } from 'react';
import Link from 'next/link';
import { Tag, Shield, Award, CheckCircle2, ArrowLeft } from 'lucide-react';
import { LoginCard } from '@/components/auth/login-card';

export const metadata = {
  title: 'Sign In - PriceDrop India',
  description: 'Sign in to PriceDrop to access your watchlists, track price drops across top stores, and manage alerts.',
};

export default function LoginPage() {
  return (
    <div className="container-xl px-3 px-sm-4 py-5 min-vh-75 d-flex align-items-center justify-content-center">
      <div className="row g-4 g-lg-5 align-items-center w-100 justify-content-center" style={{ maxWidth: '1000px' }}>
        {/* Left Side: Brand Story & Trust Signals */}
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
            <h1 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight lh-sm mb-0">
              Welcome back to honest shopping
            </h1>
            <p className="text-base text-slate-700 font-semibold lh-base mb-0">
              PriceDrop continuously monitors Amazon, Flipkart, Croma, and Reliance Digital so you always get the lowest verified price.
            </p>
          </div>

          <div className="d-flex flex-column gap-3 pt-2">
            <div className="d-flex align-items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-200 text-blue-700 d-flex align-items-center justify-center flex-shrink-0 mt-1">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-base font-black text-slate-950 mb-0">Real-Time Price Alerts</h4>
                <p className="text-sm text-slate-700 font-medium mb-0">Receive instant alerts the minute your tracked items drop below your target price.</p>
              </div>
            </div>

            <div className="d-flex align-items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-700 d-flex align-items-center justify-center flex-shrink-0 mt-1">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-base font-black text-slate-950 mb-0">100% Unbiased &amp; Secure</h4>
                <p className="text-sm text-slate-700 font-medium mb-0">We never inflate prices or favor stores with higher commissions. Lowest price always wins.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Login Card */}
        <div className="col-12 col-lg-6 d-flex justify-content-center">
          <Suspense fallback={<div className="h-96 w-100 rounded-4 bg-white border-2 border-slate-200 animate-pulse" />}>
            <LoginCard />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
