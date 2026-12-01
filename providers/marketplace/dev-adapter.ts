import { MarketplaceProvider, ProviderProductResult, ProviderHealthStatus } from './provider.interface';
import { prisma } from '@/lib/prisma';
import { sanitizeAndValidateUrl } from '@/lib/url-sanitizer';

export class DevProviderAdapter implements MarketplaceProvider {
  name = 'PriceDrop Development Catalog Adapter';
  slug = 'dev';

  async identifyProduct(url: string) {
    const parsed = sanitizeAndValidateUrl(url);
    if (!parsed.isValid) {
      return { identified: false, error: parsed.error };
    }

    if (parsed.externalId) {
      return { identified: true, externalId: parsed.externalId };
    }

    return { identified: false, error: 'Could not extract external ID from URL' };
  }

  async getProduct(externalId: string): Promise<ProviderProductResult | null> {
    const product = await prisma.product.findFirst({
      where: {
        OR: [
          { sku: { contains: externalId } },
          { canonicalUrl: { contains: externalId } },
          { id: externalId },
        ],
      },
      include: {
        offers: { include: { store: true } },
        category: true,
      },
    });

    if (!product) return null;

    let images: string[] = [];
    try {
      images = JSON.parse(product.images);
    } catch {
      images = [product.thumbnail];
    }

    let specs: Record<string, string> = {};
    try {
      specs = JSON.parse(product.specs);
    } catch {
      specs = {};
    }

    const firstOffer = product.offers[0];

    return {
      externalId: product.sku || product.id,
      title: product.title,
      brand: product.brand,
      model: product.model || undefined,
      sku: product.sku || undefined,
      upc: product.upc || undefined,
      category: product.category?.name,
      description: product.description || undefined,
      thumbnail: product.thumbnail,
      images,
      rating: product.rating,
      reviewCount: product.reviewCount,
      specs,
      canonicalUrl: product.canonicalUrl || `https://pricedrop.app/compare/${product.id}`,
      price: firstOffer ? firstOffer.price : product.minPrice,
      originalPrice: firstOffer ? firstOffer.originalPrice || undefined : undefined,
      currency: firstOffer ? firstOffer.currency : 'INR',
      availability: (firstOffer?.availability as any) || 'IN_STOCK',
      deliveryEstimate: firstOffer?.deliveryEstimate || 'Express Delivery',
      seller: firstOffer?.seller || 'Verified Merchant',
    };
  }

  async searchProducts(query: string): Promise<ProviderProductResult[]> {
    const products = await prisma.product.findMany({
      where: {
        OR: [
          { title: { contains: query } },
          { brand: { contains: query } },
          { model: { contains: query } },
        ],
      },
      include: {
        offers: { include: { store: true } },
        category: true,
      },
      take: 10,
    });

    return products.map((product) => {
      let images: string[] = [];
      try {
        images = JSON.parse(product.images);
      } catch {
        images = [product.thumbnail];
      }

      const firstOffer = product.offers[0];

      return {
        externalId: product.sku || product.id,
        title: product.title,
        brand: product.brand,
        model: product.model || undefined,
        sku: product.sku || undefined,
        upc: product.upc || undefined,
        category: product.category?.name,
        description: product.description || undefined,
        thumbnail: product.thumbnail,
        images,
        rating: product.rating,
        reviewCount: product.reviewCount,
        canonicalUrl: product.canonicalUrl || `https://pricedrop.app/compare/${product.id}`,
        price: firstOffer ? firstOffer.price : product.minPrice,
        originalPrice: firstOffer ? firstOffer.originalPrice || undefined : undefined,
        currency: firstOffer ? firstOffer.currency : 'INR',
        availability: (firstOffer?.availability as any) || 'IN_STOCK',
      };
    });
  }

  async getProviderHealth(): Promise<ProviderHealthStatus> {
    const start = Date.now();
    try {
      await prisma.product.count();
      return {
        status: 'HEALTHY',
        latencyMs: Date.now() - start,
        lastChecked: new Date(),
      };
    } catch (err: any) {
      return {
        status: 'DEGRADED',
        latencyMs: Date.now() - start,
        lastChecked: new Date(),
        error: err.message,
      };
    }
  }
}
