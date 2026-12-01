# 🚀 PriceDrop Instant Deployment Guide

This guide gives you 3 simple ways to deploy PriceDrop to the web.

---

## ⚡ Method 1: Use the 1-Click Windows Deployment Tool (Easiest)

Simply double-click **`deploy.bat`** in the project folder, and select:
- **`1`** for **Vercel** (Instant 1-click deployment)
- **`2`** for **Cloudflare Pages** (via Wrangler)
- **`3`** for **Netlify** (via Netlify CLI)
- **`4`** to run locally on **http://localhost:3000**

---

## 🌐 Method 2: Deploy to Vercel (Recommended - 100% Free)

1. Push your project to a GitHub repository.
2. Visit **[vercel.com/new](https://vercel.com/new)** and log in with GitHub.
3. Select your repository.
4. Add environment variables:
   - `DATABASE_URL`: `file:./dev.db`
   - `AUTH_SECRET`: `pricedrop-secret-key-super-secure-32-chars-long-2026`
   - `NEXT_PUBLIC_APP_URL`: `https://your-domain.vercel.app`
5. Click **Deploy**.

---

## ☁️ Method 3: Deploy to Netlify (Official Netlify Next.js Plugin Support)

PriceDrop is fully configured for Netlify deployment using `@netlify/plugin-nextjs`.

### 3A. Automated Netlify Git Deployment
1. Log into **[app.netlify.com](https://app.netlify.com)** and click **Add new site** → **Import an existing project**.
2. Connect your GitHub/GitLab repository.
3. Netlify will automatically detect configuration from `netlify.toml`:
   - **Build Command**: `npx prisma generate && next build`
   - **Publish Directory**: `.next`
   - **Plugin**: `@netlify/plugin-nextjs`
4. Add Environment Variables in Netlify Site Settings (**Site Configuration → Environment variables**):
   - `DATABASE_URL`: `file:./dev.db` (or PostgreSQL connection string for production)
   - `AUTH_SECRET`: `pricedrop-secret-key-super-secure-32-chars-long-2026`
   - `NEXT_PUBLIC_APP_URL`: `https://your-site-name.netlify.app`
   - `NODE_VERSION`: `20`
5. Click **Deploy PriceDrop**.

### 3B. CLI Direct Deployment
```bash
npm run deploy:netlify
```

---

## ☁️ Method 4: Deploy to Cloudflare Pages (Git Integration)

1. In your Cloudflare Dashboard, navigate to **Workers & Pages** → **Create Application** → **Pages** → **Connect to Git**.
2. Select your repository.
3. In **Build Settings**:
   - **Framework Preset**: `Next.js`
   - **Build Command**: `npx prisma generate && npm run build`
   - **Build Output Directory**: `.next`
4. Add environment variables:
   - `NODE_VERSION`: `20`
   - `DATABASE_URL`: `file:./dev.db`
   - `AUTH_SECRET`: `pricedrop-secret-key-super-secure-32-chars-long-2026`
5. Click **Save and Deploy**.

