import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generatePriceDropEmailHtml, sendEmail } from '@/lib/email';
import { getCurrentUser } from '@/features/auth/auth-service';

export async function POST(request: NextRequest) {
  try {
    const { productId, targetEmail, customOldPrice, customNewPrice } = await request.json();
    const user = await getCurrentUser();

    const recipientEmail = targetEmail || user?.email || 'shopper@example.com';
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    // Fetch product
    const product = productId
      ? await prisma.product.findUnique({
          where: { id: productId },
          include: {
            offers: { include: { store: true }, orderBy: { price: 'asc' } },
          },
        })
      : await prisma.product.findFirst({
          include: {
            offers: { include: { store: true }, orderBy: { price: 'asc' } },
          },
        });

    if (!product || product.offers.length === 0) {
      return NextResponse.json({ success: false, error: 'Product or offers not found' }, { status: 404 });
    }

    const lowestOffer = product.offers[0];
    const newPrice = customNewPrice ? Number(customNewPrice) : lowestOffer.price;
    const oldPrice = customOldPrice ? Number(customOldPrice) : (lowestOffer.originalPrice || Math.round(newPrice * 1.15));

    const affiliateBuyUrl = `${baseUrl}/go/${lowestOffer.id}`;
    const compareUrl = `${baseUrl}/compare/${product.id}`;

    const { subject, html } = generatePriceDropEmailHtml({
      to: recipientEmail,
      userName: user ? user.name?.split(' ')[0] || user.username || 'Shopper' : 'Smart Shopper',
      productTitle: product.title,
      productImage: product.thumbnail,
      productBrand: product.brand,
      oldPrice,
      newPrice,
      currency: lowestOffer.currency,
      storeName: lowestOffer.store.name,
      storeLogo: lowestOffer.store.logo,
      affiliateBuyUrl,
      compareUrl,
    });

    // Send simulation email
    const dispatchResult = await sendEmail({
      to: recipientEmail,
      subject,
      title: `Price Dropped to ₹${newPrice.toLocaleString('en-IN')}!`,
      body: `Good news! ${product.title} has dropped to ₹${newPrice.toLocaleString('en-IN')} on ${lowestOffer.store.name}.`,
      html,
      ctaText: `BUY NOW ON ${lowestOffer.store.name.toUpperCase()}`,
      ctaLink: affiliateBuyUrl,
      metadata: {
        simulated: true,
        productId: product.id,
        storeId: lowestOffer.storeId,
        oldPrice,
        newPrice,
        affiliateBuyUrl,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        to: recipientEmail,
        subject,
        html,
        product: {
          id: product.id,
          title: product.title,
          thumbnail: product.thumbnail,
          brand: product.brand,
        },
        pricing: {
          oldPrice,
          newPrice,
          savings: oldPrice - newPrice,
          storeName: lowestOffer.store.name,
        },
        affiliateBuyUrl,
        compareUrl,
        dispatchResult,
      },
    });
  } catch (err: any) {
    console.error('Test email simulation error:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
