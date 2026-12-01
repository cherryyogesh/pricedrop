import React from 'react';
import Link from 'next/link';
import { HelpCircle, ChevronDown } from 'lucide-react';

export const metadata = {
  title: 'Frequently Asked Questions - PriceDrop India',
  description: 'Frequently asked questions regarding price comparison accuracy, store support, alerts, and affiliate disclosures.',
};

export default function FAQPage() {
  const faqs = [
    {
      q: 'What is PriceDrop India?',
      a: 'PriceDrop is an intelligent shopping platform that allows you to compare prices across top ecommerce stores, track price trends over time, and receive alerts when a product drops below your desired target price.',
    },
    {
      q: 'How does PriceDrop compare prices?',
      a: 'When you search or paste a product link, PriceDrop normalizes product attributes (brand, model, storage, RAM, color) and checks live offer data from verified retailers including Amazon India, Flipkart, Croma, and Reliance Digital to display the lowest available price.',
    },
    {
      q: 'Which stores are currently supported?',
      a: 'PriceDrop supports Amazon India, Flipkart, Croma, Reliance Digital, and Tata CLiQ. We only display retailers whose data feeds and affiliate partnerships are actively verified.',
    },
    {
      q: 'How accurate and fresh are the prices?',
      a: 'Prices are checked in real time during direct comparison requests and continuously refreshed by background monitoring workers. Every offer card clearly displays a "Last checked" timestamp.',
    },
    {
      q: 'Does PriceDrop sell products directly?',
      a: 'No. PriceDrop is an independent price comparison and referral engine. When you click BUY, you are routed directly to the merchant store to complete your checkout securely.',
    },
    {
      q: 'How does PriceDrop make money?',
      a: 'PriceDrop is free for consumers. We earn an affiliate referral commission from participating retailers when you click through our verified links and make a qualifying purchase, at zero extra cost to you.',
    },
    {
      q: 'Why can a price change after I click through to a store?',
      a: 'Marketplace sellers frequently update prices or run flash sales. While our system scans prices frequently, the merchant website at checkout always represents the binding final price.',
    },
    {
      q: 'How do price drop alerts work?',
      a: 'When you track a product and set a target price, our background workers monitor that item. Once the price drops to or below your target threshold, we send you an instant in-app notification and email alert.',
    },
    {
      q: 'Why is price history sometimes unavailable for a product?',
      a: 'We only present authentic, verified historical checkpoints. If a product was recently indexed or has insufficient historical data points, we display an honest notice rather than fabricating fake historical charts.',
    },
  ];

  return (
    <div className="container-xl px-3 px-sm-4 py-5 d-flex flex-column gap-5" style={{ maxWidth: '900px' }}>
      <div className="text-center d-flex flex-column align-items-center gap-2">
        <span className="badge bg-blue-100 text-blue-800 border border-blue-300 text-xs sm:text-sm px-3.5 py-1.5 rounded-pill font-extrabold shadow-sm">
          Got Questions?
        </span>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-950 tracking-tight mb-1">
          Frequently Asked Questions
        </h1>
        <p className="text-slate-700 text-base sm:text-lg font-semibold max-w-xl mb-0">
          Everything you need to know about PriceDrop, price tracking, and affiliate transparency.
        </p>
      </div>

      <div className="d-flex flex-column gap-3">
        {faqs.map((faq, i) => (
          <div key={i} className="bg-white border-2 border-slate-200 p-5 rounded-3xl shadow-sm hover:border-blue-400 hover:shadow-md transition-all d-flex flex-column gap-2">
            <h3 className="text-base sm:text-lg font-black text-slate-950 mb-0">{faq.q}</h3>
            <p className="text-sm sm:text-base text-slate-700 font-medium lh-relaxed mb-0">{faq.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
