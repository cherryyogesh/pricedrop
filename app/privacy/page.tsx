import React from 'react';

export const metadata = {
  title: 'Privacy Policy - PriceDrop India',
  description: 'PriceDrop Privacy Policy: How we protect your data, anonymity, and watchlists.',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="container-xl px-3 px-sm-4 py-5 d-flex flex-column gap-4 text-slate-700 lh-base" style={{ maxWidth: '840px' }}>
      <div className="d-flex flex-column gap-1">
        <h1 className="text-3xl sm:text-4xl font-black text-slate-950 mb-0">Privacy Policy</h1>
        <p className="text-xs sm:text-sm text-slate-600 font-semibold mb-0">Effective Date: January 2026</p>
      </div>

      <div className="bg-white border-2 border-slate-200 p-5 p-md-5 rounded-3xl d-flex flex-column gap-4 shadow-sm">
        <div>
          <h2 className="text-xl font-black text-slate-950 mb-2">1. Information We Collect</h2>
          <p className="text-slate-700 text-sm sm:text-base font-medium mb-2">
            We only collect data necessary to provide price comparison, watchlists, and price-drop alerts. This includes your email address when creating an alert, and anonymized device telemetry when clicking outbound store offers.
          </p>
          <p className="font-bold text-slate-900 bg-slate-100 p-3 rounded-xl border border-slate-200 mb-0">
            🛡️ We NEVER collect or store credit card details, payment credentials, or retail merchant passwords.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-black text-slate-950 mb-2">2. How We Use Information</h2>
          <p className="text-slate-700 text-sm sm:text-base font-medium mb-2">
            We use your information exclusively to:
          </p>
          <ul className="mb-0 ps-4 text-slate-700 font-medium d-flex flex-column gap-1.5 text-sm sm:text-base">
            <li>Send requested price-drop email alerts</li>
            <li>Maintain your product watchlist and target price thresholds</li>
            <li>Analyze aggregate search patterns to improve store indexing speed</li>
          </ul>
        </div>

        <div>
          <h2 className="text-xl font-black text-slate-950 mb-2">3. Security</h2>
          <p className="text-slate-700 text-sm sm:text-base font-medium mb-0">
            All data in transit is protected using modern HTTPS encryption. Passwords and session keys are secured with cryptographic hashing.
          </p>
        </div>
      </div>
    </div>
  );
}
