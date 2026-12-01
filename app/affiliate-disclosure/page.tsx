import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Info, ExternalLink } from 'lucide-react';

export const metadata = {
  title: 'Affiliate Disclosure - PriceDrop India',
  description: 'Full affiliate transparency disclosure in compliance with FTC guidelines and Indian consumer standards.',
};

export default function AffiliateDisclosurePage() {
  return (
    <div className="container-xl px-3 px-sm-4 py-5 d-flex flex-column gap-4" style={{ maxWidth: '840px' }}>
      <div className="d-flex flex-column gap-2">
        <span className="badge bg-blue-100 text-blue-800 border border-blue-300 text-xs sm:text-sm px-3.5 py-1.5 rounded-pill font-extrabold shadow-sm align-self-start">
          Transparency &amp; Compliance
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-950 mb-0">
          Affiliate Disclosure
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 font-semibold mb-0">Last updated: January 2026</p>
      </div>

      <div className="d-flex flex-column gap-4 text-slate-700 lh-base">
        <div className="bg-white border-2 border-slate-200 p-5 rounded-3xl d-flex flex-column gap-3 shadow-sm">
          <div className="d-flex align-items-center gap-2 text-blue-700 font-extrabold text-base sm:text-lg">
            <ShieldCheck className="w-5 h-5" />
            <span>Our Commitment to Honest Price Comparison</span>
          </div>
          <p className="text-slate-700 text-sm sm:text-base font-medium mb-0">
            PriceDrop is an independent price comparison and price tracking service operated to help consumers make informed purchasing decisions.
          </p>
          <p className="text-slate-700 text-sm sm:text-base font-medium mb-0">
            In accordance with Federal Trade Commission (FTC) guidelines and international consumer protection standards, we want you to know that PriceDrop participates in various affiliate marketing programs.
          </p>
        </div>

        <div className="bg-white border-2 border-slate-200 p-5 rounded-3xl d-flex flex-column gap-2 shadow-sm">
          <h2 className="text-xl font-black text-slate-950 mb-1">How Affiliate Links Work on PriceDrop</h2>
          <p className="text-slate-700 text-sm sm:text-base font-medium mb-2">
            When you click on a store offer or BUY button (for example, &quot;BUY ON AMAZON&quot; or &quot;BUY ON FLIPKART&quot;), you may be directed through an affiliate tracking link. If you subsequently complete a purchase, PriceDrop may receive a small referral commission from the retailer.
          </p>
          <p className="font-bold text-slate-900 bg-blue-50 p-3 rounded-xl border border-blue-200 mb-0">
            ✨ This commission comes at zero additional cost to you. The price you pay on the merchant website is exactly the same whether you use our link or go directly to the merchant.
          </p>
        </div>

        <div className="bg-white border-2 border-slate-200 p-5 rounded-3xl d-flex flex-column gap-2 shadow-sm">
          <h2 className="text-xl font-black text-slate-950 mb-1">Editorial Independence</h2>
          <p className="text-slate-700 text-sm sm:text-base font-medium mb-0">
            Our comparison algorithm strictly presents the lowest verified price and highest savings first. We do not prioritize or artificially promote any store based on higher commission rates. If a store has the best price, it receives the &quot;BEST PRICE&quot; badge regardless of affiliate relationship.
          </p>
        </div>

        <div className="bg-white border-2 border-slate-200 p-5 rounded-3xl d-flex flex-column gap-2 shadow-sm">
          <h2 className="text-xl font-black text-slate-950 mb-1">Merchant Responsibility</h2>
          <p className="text-slate-700 text-sm sm:text-base font-medium mb-0">
            PriceDrop is not the seller or manufacturer of the products listed on this website. All customer service inquiries, order fulfillment, shipping, returns, and warranties are handled directly by the respective merchant from whom you purchase.
          </p>
        </div>
      </div>
    </div>
  );
}
