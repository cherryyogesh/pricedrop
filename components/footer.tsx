'use client';

import React from 'react';
import Link from 'next/link';
import { Tag, ShieldCheck, Heart } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-top-2 border-slate-200 bg-white text-slate-700 text-sm mt-auto pt-6 pb-5 shadow-sm">
      <div className="container-xl px-3 px-sm-4">
        <div className="row g-4 py-4">
          {/* Brand & Mission */}
          <div className="col-12 col-lg-5 pe-lg-4">
            <Link href="/" className="d-flex align-items-center gap-2.5 text-decoration-none mb-3">
              <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shadow-sm">
                <Tag className="w-5 h-5 fill-blue-600 text-blue-600" />
              </div>
              <span className="fs-4 fw-black text-slate-950 tracking-tight">
                PriceDrop <span className="text-blue-600">India</span>
              </span>
            </Link>
            <p className="text-slate-700 text-sm sm:text-base lh-base mb-3 font-medium" style={{ maxWidth: '440px' }}>
              PriceDrop India is a smart price comparison and tracking platform. We scan verified retailers in real time to ensure you never overpay for electronics, gadgets, and everyday products.
            </p>
            <div className="d-flex align-items-center gap-2.5 text-xs sm:text-sm font-bold text-slate-800 bg-slate-100 border border-slate-300 p-3 rounded-2xl" style={{ maxWidth: '440px' }}>
              <ShieldCheck className="w-5 h-5 text-blue-700 flex-shrink-0" />
              <span>Independent multi-store comparison engine. We never prioritize stores based on commissions.</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="col-6 col-md-4 col-lg-2">
            <h4 className="text-sm font-extrabold text-uppercase tracking-wider text-slate-950 mb-3">Explore</h4>
            <ul className="list-unstyled d-flex flex-column gap-2.5 mb-0">
              <li>
                <Link href="/compare" className="text-slate-700 hover:text-blue-700 font-semibold transition-colors text-decoration-none">
                  Compare Prices
                </Link>
              </li>
              <li>
                <Link href="/price-drops" className="text-slate-700 hover:text-blue-700 font-semibold transition-colors text-decoration-none">
                  Trending Price Drops
                </Link>
              </li>
              <li>
                <Link href="/stores" className="text-slate-700 hover:text-blue-700 font-semibold transition-colors text-decoration-none">
                  Supported Stores
                </Link>
              </li>
              <li>
                <Link href="/categories" className="text-slate-700 hover:text-blue-700 font-semibold transition-colors text-decoration-none">
                  Product Categories
                </Link>
              </li>
            </ul>
          </div>

          {/* Learn & Platform */}
          <div className="col-6 col-md-4 col-lg-2">
            <h4 className="text-sm font-extrabold text-uppercase tracking-wider text-slate-950 mb-3">Platform</h4>
            <ul className="list-unstyled d-flex flex-column gap-2.5 mb-0">
              <li>
                <Link href="/how-it-works" className="text-slate-700 hover:text-blue-700 font-semibold transition-colors text-decoration-none">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/faq" className="text-slate-700 hover:text-blue-700 font-semibold transition-colors text-decoration-none">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-slate-700 hover:text-blue-700 font-semibold transition-colors text-decoration-none">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-slate-700 hover:text-blue-700 font-semibold transition-colors text-decoration-none">
                  Contact Support
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal & Trust */}
          <div className="col-6 col-md-4 col-lg-3">
            <h4 className="text-sm font-extrabold text-uppercase tracking-wider text-slate-950 mb-3">Transparency</h4>
            <ul className="list-unstyled d-flex flex-column gap-2.5 mb-0">
              <li>
                <Link href="/affiliate-disclosure" className="text-slate-700 hover:text-blue-700 font-semibold transition-colors text-decoration-none">
                  Affiliate Disclosure
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-slate-700 hover:text-blue-700 font-semibold transition-colors text-decoration-none">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-slate-700 hover:text-blue-700 font-semibold transition-colors text-decoration-none">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-top border-slate-200 pt-4 mt-3 d-flex flex-column flex-sm-row align-items-center justify-content-between gap-2 text-xs sm:text-sm text-slate-600 font-medium">
          <p className="mb-0">
            &copy; {new Date().getFullYear()} PriceDrop India. All trademarks and merchant logos belong to their respective owners.
          </p>
          <div className="d-flex align-items-center gap-1 font-semibold text-slate-700">
            <span>Built with precision for smart shoppers in India</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
