import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const category = searchParams.get('category');
  const sort = searchParams.get('sort') || 'biggest_discount';

  try {
    const whereClause: any = {};
    if (category) {
      whereClause.category = { slug: category };
    }

    const products = await prisma.product.findMany({
      where: whereClause,
      include: {
        category: true,
        offers: {
          include: { store: true },
          orderBy: { price: 'asc' },
        },
        priceHistory: {
          orderBy: { recordedAt: 'asc' },
        },
      },
      take: 30,
    });

    const dropList = products
      .map((p) => {
        const lowestOffer = p.offers[0];
        if (!lowestOffer) return null;

        // Calculate highest competitor or original price
        const original = lowestOffer.originalPrice || Math.max(...p.offers.map((o) => o.price));
        const current = lowestOffer.price;
        const discountAmount = Math.max(0, original - current);
        const discountPercent = original > 0 ? Number(((discountAmount / original) * 100).toFixed(1)) : 0;

        return {
          id: p.id,
          title: p.title,
          slug: p.slug,
          brand: p.brand,
          thumbnail: p.thumbnail,
          rating: p.rating,
          reviewCount: p.reviewCount,
          category: p.category.name,
          categorySlug: p.category.slug,
          currentPrice: current,
          originalPrice: original,
          discountAmount,
          discountPercent,
          storeName: lowestOffer.store.name,
          storeLogo: lowestOffer.store.logo,
          storeSlug: lowestOffer.store.slug,
          buyUrl: `/go/${lowestOffer.id}`,
          lastChecked: lowestOffer.lastCheckedAt,
        };
      })
      .filter(Boolean) as Array<any>;

    // Sorting
    if (sort === 'biggest_discount') {
      dropList.sort((a, b) => b.discountPercent - a.discountPercent);
    } else if (sort === 'largest_saving') {
      dropList.sort((a, b) => b.discountAmount - a.discountAmount);
    } else if (sort === 'lowest_price') {
      dropList.sort((a, b) => a.currentPrice - b.currentPrice);
    }

    return NextResponse.json({
      success: true,
      data: {
        total: dropList.length,
        drops: dropList,
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: { code: 'PRICE_DROPS_ERROR', message: err.message } },
      { status: 500 }
    );
  }
}
