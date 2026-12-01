# 📉 PriceDrop — Smart Price Tracker & Multi-Store Comparison Platform

[![Next.js](https://img.shields.io/badge/Next.js-14.2-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?style=flat-square&logo=prisma)](https://www.prisma.io/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg?style=flat-square)](LICENSE)

> **PriceDrop** is an enterprise-grade price tracking, comparison, and alert platform that empowers shoppers to find the lowest prices across top retailers (Amazon, Flipkart, Croma, Reliance Digital, etc.) while automatically monetizing outbound traffic with deep-linked affiliate redirects.

---

## 🌟 Key Features

### 🔍 1. Real-Time Price Comparison
- **Multi-Store Aggregation**: Compare real-time prices across major online retail stores.
- **Price History Charts**: Interactive price fluctuation graphs powered by Recharts.
- **Cheapest Store Highlighter**: Automatic badge and calculation of lowest price and total savings.

### 🔔 2. Price Drop Alerts & Watchlist
- **Target Price Thresholds**: Set custom target prices for any product.
- **Automated Price Monitoring**: Background cron jobs inspect prices and trigger alerts when drops are detected.
- **Interactive Email Simulator**: Preview and test responsive HTML price drop emails right in the browser.

### 🛡️ 3. Full Authentication & Verification System
- **Email & Username Login**: Secure authentication powered by `bcryptjs` and HTTP-only session cookies.
- **6-Digit OTP Email Verification**: Cryptographically secure 6-digit OTP codes and 1-click verification magic links.
- **3-Step Password Reset**: Identity verification with 6-digit OTP codes before password changes.
- **1-Click Google Sign-In**: Instant registration and pre-verified profile creation.
- **Verified Badges**: Verified status badges across user dropdowns and dashboard headers.

### 💰 4. Affiliate Monetization Engine
- **Automated URL Sanitization**: Cleans affiliate tracking parameters and injects custom store tracking tags.
- **Multi-Network Support**: Compatible with Amazon Associates, Flipkart Affiliate, Cuelinks, Impact Radius, and custom redirects.
- **Click Tracking & SubIDs**: Generates unique click tokens (`/go/[offerId]`) and records outbound click conversions for analytics.

### 🎛️ 5. Admin Control Center (`/admin`)
- **Store Management**: Enable/disable stores, switch affiliate networks, and adjust currency/country settings.
- **Crawler Controls**: Manually trigger price scrapers, sync catalog data, and review audit logs.
- **System Logs**: Comprehensive audit trails for emails, price updates, and affiliate clicks.

---

## 🛠️ Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | [Next.js 14](https://nextjs.org/) (App Router, Server Components & Route Handlers) |
| **Language** | [TypeScript](https://www.typescriptlang.org/) (Strict Mode) |
| **Database ORM** | [Prisma ORM](https://www.prisma.io/) (SQLite default for development, ready for PostgreSQL / MySQL) |
| **Styling & UI** | [Tailwind CSS](https://tailwindcss.com/) + [Bootstrap 5](https://getbootstrap.com/) utility accents |
| **Icons** | [Lucide React](https://lucide.dev/) & Bootstrap Icons |
| **Charts** | [Recharts](https://recharts.org/) |
| **Animations** | [Canvas Confetti](https://www.npmjs.com/package/canvas-confetti) |
| **Authentication** | Custom Session Tokens, HTTP-only Cookies, Bcrypt Password Hashing |

---

## 📂 Project Architecture

```
price-drop/
├── app/                              # Next.js 14 App Router
│   ├── (auth)/                       # Login, Signup, Forgot-Password, Verify-Email
│   ├── admin/                        # Admin Control Center & System Logs
│   ├── api/                          # REST API Endpoints
│   │   ├── admin/                    # Store toggles, crawler triggers, batch alerts
│   │   ├── affiliate/                # URL sanitization, link conversion, demo URLs
│   │   ├── alerts/                   # Alert triggers, untrack, test-email simulator
│   │   ├── auth/                     # Register, login, verify, resend-code, session
│   │   ├── compare/                  # Product comparison endpoints
│   │   └── price-drops/              # Live deals feed
│   ├── categories/                   # Category browse pages
│   ├── compare/                      # Compare products and stores
│   ├── dashboard/                    # User watchlist & alert management
│   ├── go/                           # Affiliate redirect and click-tracking handler
│   ├── price-drops/                  # Deal discovery page
│   ├── stores/                       # Store directory & affiliate pages
│   ├── layout.tsx                    # Root layout with responsive navbar & footer
│   └── page.tsx                      # Homepage with search & live price drop feeds
├── components/                       # Reusable UI Components
│   ├── alerts/                       # Price alert modal & email simulator
│   ├── auth/                         # LoginCard, SignupCard, GoogleAuthDialog, VerifyModal
│   ├── comparison/                   # StoreCard, PriceHistoryChart, ProductDetails
│   ├── dashboard/                    # Untrack button, Watchlist tables
│   ├── footer.tsx                    # Global footer with affiliate disclosures
│   └── navbar.tsx                    # Sticky navbar with verified user menu
├── features/                         # Core Domain Logic
│   ├── auth/                         # Authentication & verification service
│   └── comparison/                   # Product & price aggregation service
├── jobs/                             # Background workers
│   └── price-monitor.job.ts          # Price monitoring & alert dispatch cron
├── lib/                              # Shared Utilities
│   ├── email.ts                      # Responsive HTML email templates & dispatcher
│   ├── price-utils.ts                # Formatting, currency & discount calculations
│   ├── prisma.ts                     # Prisma client singleton
│   └── url-sanitizer.ts              # URL parameter cleanup & tracking injection
├── prisma/
│   └── schema.prisma                 # Database schema models & relationships
└── public/                           # Static assets, logos & store icons
```

---

## ⚡ Getting Started

### Prerequisites
- **Node.js**: v18.17.0 or higher (v20+ recommended)
- **npm** or **pnpm** or **yarn**

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/your-username/pricedrop.git
cd pricedrop
npm install
```

### 2. Environment Configuration
Create a `.env` file in the root directory (or copy `.env.example`):
```env
# Database (SQLite by default)
DATABASE_URL="file:./dev.db"
APP_ENV="development"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
APP_NAME="PriceDrop"

# Authentication Secret
AUTH_SECRET="pricedrop-secret-key-super-secure-32-chars-long-2026"

# Optional Affiliate Network Tags
AMAZON_ASSOCIATE_TAG="pricedrop-21"
FLIPKART_AFFILIATE_ID="pricedrop_in"
CUELINKS_PUB_ID="pricedrop_cue"
IMPACT_RADIUS_ID="pricedrop_impact"

# Email Provider Configuration (Optional)
EMAIL_FROM="notifications@pricedrop.app"
SMTP_HOST=""
SMTP_PORT=""
SMTP_USER=""
SMTP_PASS=""

# Background Price Monitoring
PRICE_CHECK_INTERVAL_MINUTES=60
ALERT_DROP_THRESHOLD_PERCENT=2.0
ENABLE_BACKGROUND_MONITOR=true
```

### 3. Database Setup & Migrations
```bash
npx prisma db push
npx prisma generate
```

### 4. Start Local Development Server
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## 🧪 Testing & Verification

Run automated test suites to verify database relations, verification token lifecycles, and API responses:

```bash
# Run Auth Verification Tests
node ./tests/verify-auth-verification.js

# Run Core Endpoint Verification Tests
node ./tests/verify-endpoints.js

# Build Production Bundle
npm run build
```

---

## 🚢 Deployment Guide

### Deploy to Vercel (Recommended)
Next.js apps deploy natively to Vercel with zero configuration:
```bash
npx vercel
```

### Deploy to Netlify
The repository includes a ready-to-use `netlify.toml` configuration:
1. Push your repository to GitHub (the included `.gitignore` ensures `node_modules` and cache files are excluded).
2. Link your repository in the Netlify Dashboard.
3. Build command: `npx prisma generate && next build`
4. Publish directory: `.next`

---

## 📜 Affiliate Compliance & Disclosure

PriceDrop participates in various affiliate marketing programs. Outbound retail links include disclosure notices in compliance with Federal Trade Commission (FTC) guidelines and retailer operating agreements.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
