import { MetadataRoute } from 'next';
import { prisma } from '@/lib/prisma';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  const [products, stores, categories] = await Promise.all([
    prisma.product.findMany({ select: { id: true, slug: true, updatedAt: true } }),
    prisma.store.findMany({ select: { slug: true, updatedAt: true } }),
    prisma.category.findMany({ select: { slug: true, updatedAt: true } }),
  ]);

  const staticPages = [
    '',
    '/compare',
    '/price-drops',
    '/stores',
    '/categories',
    '/how-it-works',
    '/about',
    '/faq',
    '/affiliate-disclosure',
    '/privacy',
    '/terms',
    '/contact',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: route === '' ? 1.0 : 0.8,
  }));

  const productPages = products.map((p) => ({
    url: `${baseUrl}/compare/${p.id}`,
    lastModified: p.updatedAt,
    changeFrequency: 'hourly' as const,
    priority: 0.9,
  }));

  const storePages = stores.map((s) => ({
    url: `${baseUrl}/stores/${s.slug}`,
    lastModified: s.updatedAt,
    changeFrequency: 'daily' as const,
    priority: 0.7,
  }));

  const categoryPages = categories.map((c) => ({
    url: `${baseUrl}/categories/${c.slug}`,
    lastModified: c.updatedAt,
    changeFrequency: 'daily' as const,
    priority: 0.7,
  }));

  return [...staticPages, ...productPages, ...storePages, ...categoryPages];
}
