'use client';

import React, { useState } from 'react';
import { Mail, MessageSquare, Send, CheckCircle2 } from 'lucide-react';

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="container-xl px-3 px-sm-4 py-5 d-flex flex-column gap-4" style={{ maxWidth: '720px' }}>
      <div className="text-center d-flex flex-column gap-2">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-950 mb-0">Contact &amp; Support</h1>
        <p className="text-base sm:text-lg text-slate-700 font-semibold mb-0">
          Have questions, store partnership inquiries, or price matching feedback? We&apos;d love to hear from you.
        </p>
      </div>

      <div className="bg-white border-2 border-slate-200 p-5 p-md-5 rounded-3xl shadow-sm">
        {submitted ? (
          <div className="py-5 text-center d-flex flex-column align-items-center gap-3">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 d-flex align-items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-black text-slate-950 mb-0">Message Received!</h3>
            <p className="text-slate-700 font-medium mb-0">
              Thank you for contacting PriceDrop. Our support team will get back to you within 24 hours.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="d-flex flex-column gap-3.5">
            <div>
              <label className="form-label text-xs sm:text-sm font-extrabold text-uppercase tracking-wider text-slate-900 mb-1">
                Your Name
              </label>
              <input
                type="text"
                required
                placeholder="Alex Rivera"
                className="form-control bg-slate-50 border-2 border-slate-200 text-slate-950 font-bold rounded-2xl text-sm py-2.5 px-3.5 focus:border-blue-600 focus:bg-white"
              />
            </div>

            <div>
              <label className="form-label text-xs sm:text-sm font-extrabold text-uppercase tracking-wider text-slate-900 mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                placeholder="alex@example.com"
                className="form-control bg-slate-50 border-2 border-slate-200 text-slate-950 font-bold rounded-2xl text-sm py-2.5 px-3.5 focus:border-blue-600 focus:bg-white"
              />
            </div>

            <div>
              <label className="form-label text-xs sm:text-sm font-extrabold text-uppercase tracking-wider text-slate-900 mb-1">
                Subject
              </label>
              <select
                className="form-select bg-slate-50 border-2 border-slate-200 text-slate-950 font-bold rounded-2xl text-sm py-2.5 px-3.5 focus:border-blue-600 focus:bg-white"
              >
                <option>General Question</option>
                <option>Report Price Discrepancy</option>
                <option>Merchant Partnership</option>
                <option>Feature Request</option>
              </select>
            </div>

            <div>
              <label className="form-label text-xs sm:text-sm font-extrabold text-uppercase tracking-wider text-slate-900 mb-1">
                Message
              </label>
              <textarea
                rows={4}
                required
                placeholder="How can we help?"
                className="form-control bg-slate-50 border-2 border-slate-200 text-slate-950 font-medium rounded-2xl text-sm py-2.5 px-3.5 focus:border-blue-600 focus:bg-white"
              ></textarea>
            </div>

            <button
              type="submit"
              className="btn btn-brand w-100 py-3 rounded-2xl font-black text-base mt-2 d-flex align-items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>Send Message</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
