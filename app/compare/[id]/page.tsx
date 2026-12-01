import React from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { formatCurrency, formatTimeAgo, calculateSavings } from '@/lib/price-utils';
import { analyzeDealQuality } from '@/lib/deal-analyzer';
import { StoreCard } from '@/components/comparison/store-card';
import { SmartBuyBadge } from '@/components/comparison/smart-buy-badge';
import { PriceHistoryChart } from '@/components/comparison/price-history-chart';
import { ProductActions } from '@/components/comparison/product-actions';
import {
  Tag,
  Star,
  Layers,
  ArrowRight,
  TrendingDown,
  Info,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import type { Metadata } from 'next';

export const revalidate = 30; // 30s ISR for live deals

export async function generateStaticParams() {
  try {
    const products = await prisma.product.findMany({ select: { id: true, slug: true } });
    return products.flatMap((p) => [
      { id: p.id },
      ...(p.slug ? [{ id: p.slug }] : []),
    ]);
  } catch {
    return [];
  }
}

interface ComparePageProps {
  params: { id: string };
}

export async function generateMetadata({ params }: ComparePageProps): Promise<Metadata> {
  const product = await prisma.product.findFirst({
    where: { OR: [{ id: params.id }, { slug: params.id }] },
    include: { category: true },
  });

  if (!product) {
    return { title: 'Product Not Found - PriceDrop' };
  }

  return {
    title: `Compare Prices: ${product.title} - PriceDrop India`,
    description: `Compare real-time prices for ${product.title} across Amazon, Flipkart, Croma, and Reliance Digital. Lowest price: ${formatCurrency(product.minPrice)}.`,
    openGraph: {
      title: `${product.title} - Best Price Comparison`,
      description: `Find verified deals for ${product.title} starting from ${formatCurrency(product.minPrice)}.`,
      images: [product.thumbnail],
    },
  };
}

export default async function ProductComparePage({ params }: ComparePageProps) {
  const product = await prisma.product.findFirst({
    where: {
      OR: [{ id: params.id }, { slug: params.id }],
    },
    include: {
      category: true,
      variants: true,
      priceHistory: {
        orderBy: { recordedAt: 'asc' },
        take: 30,
      },
      offers: {
        include: {
          store: {
            include: { affiliateConfig: true },
          },
        },
        orderBy: { price: 'asc' },
      },
    },
  });

  if (!product) {
    notFound();
  }

  const lowestOffer = product.offers[0];
  const lowestPrice = lowestOffer ? lowestOffer.price : product.minPrice;
  const highestPrice = product.offers.length > 1 ? Math.max(...product.offers.map((o) => o.price)) : (lowestOffer?.originalPrice || lowestPrice);

  const originalPrice = lowestOffer?.originalPrice && lowestOffer.originalPrice > lowestPrice
    ? lowestOffer.originalPrice
    : highestPrice;

  const { savingsAmount, savingsPercent } = calculateSavings(originalPrice, lowestPrice);

  const dealAnalysis = analyzeDealQuality({
    currentPrice: lowestPrice,
    originalPrice: originalPrice,
    priceHistory: product.priceHistory.map((h) => ({ price: h.price, date: h.recordedAt })),
    offers: product.offers.map((o) => ({ price: o.price, storeSlug: o.store.slug, rating: o.rating || 4.2 })),
  });

  let images: string[] = [];
  try {
    images = JSON.parse(product.images as string) || [];
  } catch {
    images = [product.thumbnail];
  }

  let specs: Record<string, any> = {};
  try {
    specs = JSON.parse(product.specs as string) || {};
  } catch {
    specs = {};
  }

  const historyPoints = product.priceHistory.map((h) => ({
    price: h.price,
    recordedAt: h.recordedAt,
  }));

  return (
    <div className="container-xl px-3 px-sm-4 py-4 d-flex flex-column gap-4">
      {/* Breadcrumb Navigation */}
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb mb-0 text-xs sm:text-sm text-slate-600 font-bold">
          <li className="breadcrumb-item">
            <Link href="/" className="text-slate-700 hover:text-blue-700 text-decoration-none">
              Home
            </Link>
          </li>
          <li className="breadcrumb-item">
            <Link href="/compare" className="text-slate-700 hover:text-blue-700 text-decoration-none">
              Compare
            </Link>
          </li>
          <li className="breadcrumb-item">
            <Link href={`/categories/${product.category.slug}`} className="text-slate-700 hover:text-blue-700 text-decoration-none">
              {product.category.name}
            </Link>
          </li>
          <li className="breadcrumb-item active text-slate-950 font-extrabold text-truncate" aria-current="page" style={{ maxWidth: '280px' }}>
            {product.title}
          </li>
        </ol>
      </nav>

      {/* 1. TOP HERO SECTION */}
      <div className="row g-4 align-items-start">
        {/* Left: Image Gallery */}
        <div className="col-12 col-lg-5">
          <div className="bg-white border-2 border-slate-200 rounded-3xl p-5 d-flex align-items-center justify-center position-relative overflow-hidden group mb-3 shadow-sm" style={{ minHeight: '380px' }}>
            <img
              src={images[0] || product.thumbnail}
              alt={product.title}
              className="img-fluid object-contain group-hover:scale-105 transition-transform duration-300"
              style={{ maxHeight: '340px' }}
            />
            {savingsAmount > 0 && (
              <div className="position-absolute top-3 start-3 badge bg-emerald-600 text-white font-black text-sm px-3.5 py-1.5 rounded-full shadow-lg">
                SAVE {formatCurrency(savingsAmount)} ({savingsPercent}%)
              </div>
            )}
          </div>

          {/* Thumbnail strip */}
          {images.length > 1 && (
            <div className="d-flex align-items-center gap-2 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <div
                  key={i}
                  className={`w-16 h-16 rounded-2xl bg-white border-2 p-1 flex-shrink-0 overflow-hidden ${
                    i === 0 ? 'border-blue-600 ring-2 ring-blue-500/20' : 'border-slate-200'
                  }`}
                >
                  <img src={img} alt="" className="w-100 h-100 object-contain rounded-xl" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Details & Best Price Overview */}
        <div className="col-12 col-lg-7 d-flex flex-column gap-3.5">
          <div>
            <div className="d-flex align-items-center gap-2 mb-2">
              <span className="badge bg-slate-100 text-slate-900 border border-slate-200 text-xs font-black uppercase tracking-wider px-3 py-1 rounded-lg">
                {product.brand}
              </span>
              {product.model && (
                <span className="text-xs sm:text-sm font-bold text-slate-600">Model: {product.model}</span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-950 tracking-tight lh-sm mb-2">
              {product.title}
            </h1>

            {/* Rating */}
            <div className="d-flex flex-wrap align-items-center gap-2 gap-sm-3 text-xs sm:text-sm text-slate-700 font-bold">
              <div className="d-flex align-items-center gap-1 bg-amber-100 text-amber-900 px-2.5 py-1 rounded-lg border border-amber-300 font-black">
                <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                <span>{product.rating.toFixed(1)}</span>
              </div>
              <span>({product.reviewCount.toLocaleString()} verified ratings)</span>
              <span>•</span>
              <span className="text-emerald-700 font-extrabold">{product.offers.length} stores compared</span>
            </div>
          </div>

          {/* Best Price Strip */}
          <div className="bg-white border-2 border-slate-200 rounded-3xl p-5 shadow-md">
            <div className="d-flex flex-wrap align-items-baseline justify-content-between gap-2 mb-3">
              <div>
                <span className="text-xs font-extrabold text-uppercase tracking-wider text-slate-600 d-block mb-1">
                  Lowest Available Price
                </span>
                <div className="d-flex align-items-baseline gap-3">
                  <span className="text-3xl sm:text-4xl font-black text-slate-950">
                    {formatCurrency(lowestPrice)}
                  </span>
                  {highestPrice > lowestPrice && (
                    <span className="text-lg sm:text-xl font-bold text-slate-400 text-decoration-line-through">
                      {formatCurrency(highestPrice)}
                    </span>
                  )}
                </div>
              </div>

              {lowestOffer && (
                <div className="text-start text-sm-end">
                  <span className="text-xs font-bold text-slate-600 d-block">Cheapest at:</span>
                  <span className="text-base font-black text-slate-950 d-flex align-items-center gap-1.5 mt-0.5">
                    <Sparkles className="w-4 h-4 text-blue-600" />
                    {lowestOffer.store.name}
                  </span>
                </div>
              )}
            </div>

            {/* Action Buttons: Track & Share */}
            <ProductActions
              product={{
                id: product.id,
                title: product.title,
                thumbnail: product.thumbnail,
                minPrice: lowestPrice,
                canonicalUrl: `/compare/${product.id}`,
              }}
            />
          </div>

          {/* Variants Selector */}
          {product.variants.length > 0 && (
            <div className="d-flex flex-column gap-2">
              <span className="text-xs sm:text-sm font-extrabold text-uppercase tracking-wider text-slate-800">
                Available Variants:
              </span>
              <div className="d-flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <div
                    key={v.id}
                    className="px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold bg-white border-2 border-slate-200 text-slate-800 hover:border-blue-500 hover:bg-blue-50 transition-colors cursor-pointer"
                  >
                    {v.title}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Deal Score & Smart Buy Verdict */}
          <SmartBuyBadge analysis={dealAnalysis} />
        </div>
      </div>

      {/* 2. STORE OFFERS LIST */}
      <section className="pt-2">
        <div className="d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-2 border-bottom-2 border-slate-200 pb-3 mb-3">
          <div>
            <h2 className="text-2xl font-black text-slate-950 mb-0">
              Compare Store Prices ({product.offers.length})
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 font-semibold mb-0">
              Prices updated in real-time. Delivery terms and seller ratings verified.
            </p>
          </div>
          <span className="text-xs sm:text-sm font-bold text-slate-600">Sorted by lowest price</span>
        </div>

        <div className="d-flex flex-column gap-3">
          {product.offers.map((offer) => (
            <StoreCard
              key={offer.id}
              offer={{
                id: offer.id,
                storeName: offer.store.name,
                storeSlug: offer.store.slug,
                storeLogo: offer.store.logo,
                price: offer.price,
                originalPrice: offer.originalPrice,
                currency: offer.currency,
                discountPercent: offer.discountPercent,
                availability: offer.availability,
                shippingCost: offer.shippingCost,
                deliveryEstimate: offer.deliveryEstimate,
                seller: offer.seller,
                rating: offer.rating,
                lastCheckedAt: offer.lastCheckedAt,
                isBestPrice: offer.price === lowestPrice,
                buyUrl: `/go/${offer.id}`,
              }}
              highestPrice={highestPrice}
            />
          ))}
        </div>
      </section>

      {/* 3. INTERACTIVE PRICE HISTORY CHART */}
      <section className="pt-2">
        <PriceHistoryChart
          history={historyPoints}
          currentPrice={lowestPrice}
          currency={lowestOffer?.currency || 'INR'}
        />
      </section>

      {/* 4. SPECIFICATIONS & DESCRIPTION */}
      <section className="row g-4 pt-2">
        {/* Specs Table */}
        <div className="col-12 col-md-6">
          <div className="bg-white border-2 border-slate-200 rounded-3xl p-5 h-100 shadow-sm">
            <h3 className="text-lg font-black text-slate-950 d-flex align-items-center gap-2 mb-3">
              <Layers className="w-5 h-5 text-blue-600" />
              <span>Product Specifications</span>
            </h3>

            <div className="table-responsive">
              <table className="table table-borderless align-middle text-sm mb-0">
                <tbody>
                  {Object.entries(specs).map(([key, val]) => (
                    <tr key={key} className="border-bottom border-slate-100">
                      <td className="text-slate-600 font-bold py-2 px-0">{key}</td>
                      <td className="text-slate-950 font-extrabold py-2 px-0 text-end">{val}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Product Overview Description */}
        <div className="col-12 col-md-6">
          <div className="bg-white border-2 border-slate-200 rounded-3xl p-5 h-100 d-flex flex-column gap-3 shadow-sm">
            <h3 className="text-lg font-black text-slate-950 d-flex align-items-center gap-2 mb-0">
              <Info className="w-5 h-5 text-indigo-600" />
              <span>Product Overview</span>
            </h3>

            <p className="text-sm sm:text-base text-slate-700 font-medium lh-relaxed mb-0">
              {product.description || 'No detailed description available for this product.'}
            </p>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-700 mt-auto font-medium">
              <span className="font-bold text-slate-900 d-block mb-1">Affiliate &amp; Pricing Disclaimer:</span>
              <span>
                Prices and availability are accurate as of the last checked timestamp and are subject to change. Final price and stock availability are confirmed at the merchant’s checkout.
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
