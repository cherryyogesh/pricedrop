import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Playfair_Display } from 'next/font/google';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './globals.css';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { DemoRoleBanner } from '@/components/demo-role-banner';
import { PageProgressBar } from '@/components/page-progress-bar';
import { BootstrapClient } from '@/components/bootstrap-client';
import { LiveActivityToast } from '@/components/ui/live-activity-toast';
import { Suspense } from 'react';

const fontSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sans',
});

const fontDisplay = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  style: ['normal', 'italic'],
  variable: '--font-display',
});

export const metadata: Metadata = {
  title: 'PriceDrop - Smart Price Comparison & Tracking Platform',
  description:
    'Never overpay again. Compare prices across Amazon, Flipkart, Croma, Reliance Digital, and more. Track products and get instant price-drop alerts.',
  keywords: [
    'price comparison',
    'price tracker',
    'price drop alert',
    'amazon price tracker',
    'flipkart price comparison',
    'smart shopping',
  ],
  authors: [{ name: 'PriceDrop Team' }],
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  openGraph: {
    title: 'PriceDrop - Compare. Track. Save.',
    description: 'Find the lowest verified price across top ecommerce stores before you buy.',
    type: 'website',
    locale: 'en_US',
    siteName: 'PriceDrop',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-bs-theme="light" className="scroll-smooth">
      <head>
        <link
          rel="preload"
          as="video"
          href="https://res.cloudinary.com/dvdbar9un/video/upload/v1786887785/hero-loop_rznxpa.mp4"
        />
      </head>
      <body className={`${fontSans.variable} ${fontDisplay.variable} font-sans min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-blue-500/20 selection:text-blue-700 relative`}>
        {/* Luminous Ambient Background Glows */}
        <div className="fixed inset-0 bg-mesh-pattern pointer-events-none z-[-1] opacity-60" />
        <div className="fixed top-[-80px] left-1/4 w-[600px] h-[450px] bg-gradient-to-tr from-indigo-300/35 via-purple-300/30 to-pink-300/25 blur-[130px] rounded-full pointer-events-none z-[-1]" />
        <div className="fixed top-20 right-10 w-[550px] h-[450px] bg-gradient-to-bl from-cyan-300/40 via-sky-300/30 to-blue-300/25 blur-[120px] rounded-full pointer-events-none z-[-1]" />
        <div className="fixed bottom-0 left-1/3 w-[650px] h-[380px] bg-gradient-to-r from-emerald-300/30 via-teal-200/25 to-cyan-300/30 blur-[140px] rounded-full pointer-events-none z-[-1]" />

        <BootstrapClient />
        <Suspense fallback={null}>
          <PageProgressBar />
        </Suspense>
        <DemoRoleBanner />
        <Navbar />
        <main className="flex-1 transition-opacity duration-200">{children}</main>
        <LiveActivityToast />
        <Footer />
      </body>
    </html>
  );
}
