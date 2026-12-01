import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function updateStoreLogos() {
  console.log('🔄 Updating database store logos to local SVG assets...');

  const logoMap = {
    'amazon': '/stores/amazon.svg',
    'flipkart': '/stores/flipkart.svg',
    'croma': '/stores/croma.svg',
    'reliance-digital': '/stores/reliance-digital.svg',
    'tata-cliq': '/stores/tata-cliq.svg',
    'myntra': '/stores/myntra.svg',
  };

  for (const [slug, logoPath] of Object.entries(logoMap)) {
    try {
      const updated = await prisma.store.updateMany({
        where: { slug },
        data: { logo: logoPath },
      });
      if (updated.count > 0) {
        console.log(`  ✅ Updated "${slug}" -> ${logoPath}`);
      }
    } catch (err) {
      console.error(`  ❌ Failed to update "${slug}":`, err.message);
    }
  }

  console.log('✨ All store logos updated successfully!');
}

updateStoreLogos()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
