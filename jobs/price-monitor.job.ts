import { prisma } from '@/lib/prisma';
import { sendEmail, generatePriceDropEmailHtml } from '@/lib/email';
import { formatCurrency } from '@/lib/price-utils';

export interface PriceMonitorRunSummary {
  success: boolean;
  productsChecked: number;
  priceDropsDetected: number;
  alertsTriggered: number;
  durationMs: number;
  timestamp: string;
}

export async function runPriceMonitoringJob(): Promise<PriceMonitorRunSummary> {
  const startTime = Date.now();
  let priceDropsDetected = 0;
  let alertsTriggered = 0;
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  try {
    // 1. Fetch all products with their offers and active watchers
    const products = await prisma.product.findMany({
      include: {
        offers: { include: { store: true } },
        alerts: { where: { status: 'PENDING' }, include: { user: true } },
        trackedBy: { where: { alertEnabled: true }, include: { user: true } },
      },
    });

    for (const product of products) {
      if (product.offers.length === 0) continue;

      // Find current lowest offer
      const sortedOffers = [...product.offers].sort((a, b) => a.price - b.price);
      const lowestOffer = sortedOffers[0];
      const currentLowestPrice = lowestOffer.price;

      // Check if lowest price changed compared to stored minPrice
      if (product.minPrice > 0 && currentLowestPrice < product.minPrice) {
        priceDropsDetected++;
        const oldPrice = product.minPrice;
        const dropAmount = oldPrice - currentLowestPrice;
        const dropPercent = ((dropAmount / oldPrice) * 100).toFixed(1);

        // Record historical price point
        await prisma.priceHistory.create({
          data: {
            productId: product.id,
            offerId: lowestOffer.id,
            storeId: lowestOffer.storeId,
            price: currentLowestPrice,
            originalPrice: oldPrice,
            currency: lowestOffer.currency,
          },
        });

        // Update product minPrice and bestStoreId
        await prisma.product.update({
          where: { id: product.id },
          data: {
            minPrice: currentLowestPrice,
            bestStoreId: lowestOffer.storeId,
            updatedAt: new Date(),
          },
        });

        // Direct Affiliate Buy Link with sub-ID tracking
        const affiliateBuyUrl = `${baseUrl}/go/${lowestOffer.id}`;
        const compareUrl = `${baseUrl}/compare/${product.id}`;

        // 2. Evaluate User Watchlists & Dispatch Rich Price Drop Email
        for (const track of product.trackedBy) {
          await prisma.notification.create({
            data: {
              userId: track.userId,
              title: `🔥 Price Drop on ${product.brand} ${product.model || product.title}`,
              message: `Price dropped by ${dropPercent}% (Now ${formatCurrency(currentLowestPrice)}) on ${lowestOffer.store.name}!`,
              type: 'PRICE_DROP',
              link: `/compare/${product.id}`,
            },
          });

          // Dispatch Rich HTML Email with Product Image & Affiliate Buy Button
          if (track.user.email) {
            const emailContent = generatePriceDropEmailHtml({
              to: track.user.email,
              userName: track.user.name?.split(' ')[0] || track.user.username || 'Shopper',
              productTitle: product.title,
              productImage: product.thumbnail,
              productBrand: product.brand,
              oldPrice,
              newPrice: currentLowestPrice,
              currency: lowestOffer.currency,
              storeName: lowestOffer.store.name,
              storeLogo: lowestOffer.store.logo,
              affiliateBuyUrl,
              compareUrl,
            });

            await sendEmail({
              to: track.user.email,
              subject: emailContent.subject,
              title: `Price Dropped to ${formatCurrency(currentLowestPrice)}!`,
              body: `Good news! The product you are tracking (${product.title}) just dropped to ${formatCurrency(currentLowestPrice)} on ${lowestOffer.store.name}.`,
              html: emailContent.html,
              ctaText: `BUY NOW ON ${lowestOffer.store.name.toUpperCase()}`,
              ctaLink: affiliateBuyUrl,
              metadata: {
                productId: product.id,
                storeId: lowestOffer.storeId,
                oldPrice,
                newPrice: currentLowestPrice,
                affiliateBuyUrl,
              },
            });
          }
        }
      }

      // 3. Evaluate User Target Price Alerts
      for (const alert of product.alerts) {
        if (currentLowestPrice <= alert.targetPrice) {
          alertsTriggered++;
          const oldPrice = alert.currentPrice || product.minPrice;
          const affiliateBuyUrl = `${baseUrl}/go/${lowestOffer.id}`;
          const compareUrl = `${baseUrl}/compare/${product.id}`;

          // Update alert status
          await prisma.priceAlert.update({
            where: { id: alert.id },
            data: {
              status: 'TRIGGERED',
              currentPrice: currentLowestPrice,
              triggeredAt: new Date(),
            },
          });

          // Create in-app notification
          await prisma.notification.create({
            data: {
              userId: alert.userId,
              title: `🎯 Target Price Met: ${product.title}`,
              message: `Your target of ${formatCurrency(alert.targetPrice)} was reached! Current best price is ${formatCurrency(currentLowestPrice)} on ${lowestOffer.store.name}.`,
              type: 'TARGET_REACHED',
              link: `/compare/${product.id}`,
            },
          });

          // Dispatch Rich Target Alert Email with Product Image & Affiliate Buy Button
          if (alert.user.email) {
            const emailContent = generatePriceDropEmailHtml({
              to: alert.user.email,
              userName: alert.user.name?.split(' ')[0] || alert.user.username || 'Shopper',
              productTitle: product.title,
              productImage: product.thumbnail,
              productBrand: product.brand,
              oldPrice,
              newPrice: currentLowestPrice,
              currency: lowestOffer.currency,
              storeName: lowestOffer.store.name,
              storeLogo: lowestOffer.store.logo,
              affiliateBuyUrl,
              compareUrl,
            });

            await sendEmail({
              to: alert.user.email,
              subject: `🎯 Target Price Met for ${product.title}!`,
              title: 'Your Target Price Alert was Triggered!',
              body: `The price for ${product.title} has reached ${formatCurrency(currentLowestPrice)}, meeting your target threshold of ${formatCurrency(alert.targetPrice)}.`,
              html: emailContent.html,
              ctaText: `BUY NOW ON ${lowestOffer.store.name.toUpperCase()}`,
              ctaLink: affiliateBuyUrl,
              metadata: {
                alertId: alert.id,
                productId: product.id,
                targetPrice: alert.targetPrice,
                currentPrice: currentLowestPrice,
                affiliateBuyUrl,
              },
            });
          }
        }
      }
    }

    const durationMs = Date.now() - startTime;

    // Log to SystemLog
    await prisma.systemLog.create({
      data: {
        level: 'INFO',
        source: 'price-monitor',
        message: `Background monitoring finished. Checked ${products.length} products.`,
        context: JSON.stringify({
          durationMs,
          priceDropsDetected,
          alertsTriggered,
        }),
      },
    });

    return {
      success: true,
      productsChecked: products.length,
      priceDropsDetected,
      alertsTriggered,
      durationMs,
      timestamp: new Date().toISOString(),
    };
  } catch (err: any) {
    console.error('Price monitoring job failed:', err);

    await prisma.systemLog.create({
      data: {
        level: 'ERROR',
        source: 'price-monitor',
        message: `Price monitor failed: ${err.message}`,
      },
    });

    return {
      success: false,
      productsChecked: 0,
      priceDropsDetected: 0,
      alertsTriggered: 0,
      durationMs: Date.now() - startTime,
      timestamp: new Date().toISOString(),
    };
  }
}
