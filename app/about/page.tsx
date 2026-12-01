import React from 'react';
import Link from 'next/link';
import { ShieldCheck, TrendingDown, Users, Award, Heart, CheckCircle2 } from 'lucide-react';

export const metadata = {
  title: 'About Us - PriceDrop India',
  description: 'About PriceDrop: Our mission to bring price transparency and honest savings to online shopping.',
};

export default function AboutPage() {
  return (
    <div className="container-xl px-3 px-sm-4 py-5 d-flex flex-column gap-5" style={{ maxWidth: '900px' }}>
      <div className="text-center d-flex flex-column align-items-center gap-2">
        <span className="badge bg-blue-100 text-blue-800 border border-blue-300 text-xs sm:text-sm px-3.5 py-1.5 rounded-pill font-extrabold shadow-sm">
          Our Mission
        </span>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-950 tracking-tight mb-1">
          Shopping Smarter, Paying Less
        </h1>
        <p className="text-slate-700 text-base sm:text-lg font-semibold max-w-xl mb-0">
          PriceDrop was built to eliminate fake discounts, misleading sales timers, and retailer price inflation.
        </p>
      </div>

      <div className="d-flex flex-column gap-4 text-slate-700 lh-base">
        <div className="bg-white border-2 border-slate-200 p-5 p-md-5 rounded-3xl d-flex flex-column gap-2 shadow-sm">
          <h2 className="text-2xl font-black text-slate-950 mb-2">Why PriceDrop India?</h2>
          <p className="text-slate-700 text-base sm:text-lg font-medium mb-0">
            Online ecommerce marketplaces change prices thousands of times per day. Often, &quot;sales&quot; are artificially inflated before discounts are applied. PriceDrop independently observes price points across certified stores so you always know the true historical value and the cheapest merchant today.
          </p>
        </div>

        <div className="row row-cols-1 row-cols-sm-3 g-3">
          <div className="col">
            <div className="bg-white border-2 border-slate-200 p-5 rounded-3xl h-100 d-flex flex-column gap-2 shadow-sm">
              <ShieldCheck className="w-8 h-8 text-blue-700" />
              <h3 className="font-black text-slate-950 text-lg mb-0">100% Unbiased</h3>
              <p className="text-sm text-slate-700 font-medium mb-0">
                We always show the verified lowest price first, regardless of commission rates.
              </p>
            </div>
          </div>

          <div className="col">
            <div className="bg-white border-2 border-slate-200 p-5 rounded-3xl h-100 d-flex flex-column gap-2 shadow-sm">
              <TrendingDown className="w-8 h-8 text-indigo-700" />
              <h3 className="font-black text-slate-950 text-lg mb-0">24/7 Monitoring</h3>
              <p className="text-sm text-slate-700 font-medium mb-0">
                Our automated background workers scan prices continuously so you never miss a drop.
              </p>
            </div>
          </div>

          <div className="col">
            <div className="bg-white border-2 border-slate-200 p-5 rounded-3xl h-100 d-flex flex-column gap-2 shadow-sm">
              <Award className="w-8 h-8 text-amber-700" />
              <h3 className="font-black text-slate-950 text-lg mb-0">Zero Spam</h3>
              <p className="text-sm text-slate-700 font-medium mb-0">
                No invasive ads or paywalls. Clear affiliate disclosures on all outbound links.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
