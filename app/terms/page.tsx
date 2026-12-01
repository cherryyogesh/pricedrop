import React from 'react';

export const metadata = {
  title: 'Terms of Service - PriceDrop India',
  description: 'PriceDrop terms of service and acceptable use agreement.',
};

export default function TermsOfServicePage() {
  return (
    <div className="container-xl px-3 px-sm-4 py-5 d-flex flex-column gap-4 text-slate-700 lh-base" style={{ maxWidth: '840px' }}>
      <div className="d-flex flex-column gap-1">
        <h1 className="text-3xl sm:text-4xl font-black text-slate-950 mb-0">Terms of Service</h1>
        <p className="text-xs sm:text-sm text-slate-600 font-semibold mb-0">Effective Date: January 2026</p>
      </div>

      <div className="bg-white border-2 border-slate-200 p-5 p-md-5 rounded-3xl d-flex flex-column gap-4 shadow-sm">
        <div>
          <h2 className="text-xl font-black text-slate-950 mb-2">1. Service Description</h2>
          <p className="text-slate-700 text-sm sm:text-base font-medium mb-0">
            PriceDrop provides an online tool for comparing prices across multiple third-party merchants. By using our website, you agree to these terms.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-black text-slate-950 mb-2">2. Pricing Accuracy & Final Checkout</h2>
          <p className="text-slate-700 text-sm sm:text-base font-medium mb-0">
            We strive to provide accurate, real-time pricing. However, prices and product availability are determined solely by the third-party merchant and may change between the time our system checks and when you complete checkout. The final price on the merchant checkout page is always binding.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-black text-slate-950 mb-2">3. Prohibited Conduct</h2>
          <p className="text-slate-700 text-sm sm:text-base font-medium mb-0">
            You agree not to engage in unauthorized scraping, denial of service attacks, API abuse, or attempts to circumvent system rate limits.
          </p>
        </div>
      </div>
    </div>
  );
}
