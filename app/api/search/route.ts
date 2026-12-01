import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { SearchQuerySchema } from '@/lib/validations';
import { checkRateLimit, RateLimits, getClientIp, createRateLimitResponse } from '@/lib/rate-limiter';
import { handleApiError } from '@/lib/security/api-protection';

export async function GET(request: NextRequest) {
  const clientIp = getClientIp(request);

  // Rate limit searches: max 40 per min per IP
  const rate = checkRateLimit(`search_${clientIp}`, RateLimits.SEARCH);
  if (!rate.allowed) {
    return createRateLimitResponse(rate.resetInSeconds, 'Search rate limit exceeded. Please wait a moment.');
  }

  try {
    const searchParams = request.nextUrl.searchParams;
    const validated = SearchQuerySchema.parse({
      q: searchParams.get('q') || undefined,
      category: searchParams.get('category') || undefined,
      brand: searchParams.get('brand') || undefined,
      minPrice: searchParams.get('minPrice') || undefined,
      maxPrice: searchParams.get('maxPrice') || undefined,
      sort: searchParams.get('sort') || 'relevance',
    });

    const q = validated.q;
    const whereClause: any = {};

    if (q) {
      whereClause.OR = [
        { title: { contains: q } },
        { brand: { contains: q } },
        { model: { contains: q } },
        { sku: { contains: q } },
      ];
    }

    if (validated.category) {
      whereClause.category = { slug: validated.category };
    }

    if (validated.brand) {
      whereClause.brand = { equals: validated.brand };
    }

    if (validated.minPrice !== undefined || validated.maxPrice !== undefined) {
      whereClause.minPrice = {};
      if (validated.minPrice !== undefined) whereClause.minPrice.gte = validated.minPrice;
      if (validated.maxPrice !== undefined) whereClause.minPrice.lte = validated.maxPrice;
    }

    let orderBy: any = { rating: 'desc' };
    if (validated.sort === 'price_asc') orderBy = { minPrice: 'asc' };
    if (validated.sort === 'price_desc') orderBy = { minPrice: 'desc' };
    if (validated.sort === 'newest') orderBy = { createdAt: 'desc' };

    const products = await prisma.product.findMany({
      where: whereClause,
      include: {
        category: true,
        offers: {
          include: { store: true },
          orderBy: { price: 'asc' },
        },
      },
      orderBy,
      take: 24,
    });

    const results = products.map((p) => {
      const lowestOffer = p.offers[0];
      const highestPrice = Math.max(...p.offers.map((o) => o.price), p.minPrice);
      const savings = highestPrice > p.minPrice ? highestPrice - p.minPrice : 0;

      return {
        id: p.id,
        title: p.title,
        slug: p.slug,
        brand: p.brand,
        model: p.model,
        thumbnail: p.thumbnail,
        rating: p.rating,
        reviewCount: p.reviewCount,
        category: p.category.name,
        categorySlug: p.category.slug,
        minPrice: p.minPrice,
        maxPrice: highestPrice,
        savings,
        storeCount: p.offers.length,
        bestStoreName: lowestOffer?.store.name || 'Verified Store',
        bestStoreLogo: lowestOffer?.store.logo,
      };
    });

    return NextResponse.json({
      success: true,
      data: {
        query: q || '',
        total: results.length,
        results,
      },
    });
  } catch (err: any) {
    return handleApiError(err, 'Search query failed.');
  }
}
