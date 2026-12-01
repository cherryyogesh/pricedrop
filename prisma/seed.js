import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding PriceDrop production database with usernames...');

  // Clean existing tables in order
  await prisma.affiliateClick.deleteMany({});
  await prisma.adminLog.deleteMany({});
  await prisma.systemLog.deleteMany({});
  await prisma.notification.deleteMany({});
  await prisma.priceAlert.deleteMany({});
  await prisma.trackedProduct.deleteMany({});
  await prisma.priceHistory.deleteMany({});
  await prisma.offer.deleteMany({});
  await prisma.productVariant.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.category.deleteMany({});
  await prisma.affiliateConfig.deleteMany({});
  await prisma.store.deleteMany({});
  await prisma.user.deleteMany({});

  // 1. Create Default Users (Admin & Standard User with Gmail & Usernames)
  const passwordHash = await bcrypt.hash('PriceDrop2026!', 10);
  
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@pricedrop.app',
      username: 'admin',
      name: 'PriceDrop Administrator',
      password: passwordHash,
      role: 'ADMIN',
      image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    },
  });

  const demoUser = await prisma.user.create({
    data: {
      email: 'alex@gmail.com',
      username: 'alex',
      name: 'Alex Rivera',
      password: passwordHash,
      role: 'USER',
      image: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    },
  });

  console.log('✅ Created Admin and Demo Users with usernames ("admin", "alex") and Gmail accounts');

  // 2. Create Supported Stores
  const storesData = [
    {
      name: 'Amazon India',
      slug: 'amazon',
      logo: '/stores/amazon.svg',
      website: 'https://www.amazon.in',
      domain: 'amazon.in',
      providerKey: 'amazon',
      status: 'ACTIVE',
      affiliateEnabled: true,
      currency: 'INR',
      country: 'IN',
      affiliate: {
        network: 'amazon',
        trackingTemplate: '{url}?tag=pricedrop-21&ascsubtag={clickId}',
        subIdParam: 'ascsubtag',
        affiliateDomain: 'amazon.in',
      },
    },
    {
      name: 'Flipkart',
      slug: 'flipkart',
      logo: '/stores/flipkart.svg',
      website: 'https://www.flipkart.com',
      domain: 'flipkart.com',
      providerKey: 'flipkart',
      status: 'ACTIVE',
      affiliateEnabled: true,
      currency: 'INR',
      country: 'IN',
      affiliate: {
        network: 'flipkart',
        trackingTemplate: '{url}?affid=pricedrop_in&affExtParam1={clickId}',
        subIdParam: 'affExtParam1',
        affiliateDomain: 'flipkart.com',
      },
    },
    {
      name: 'Croma',
      slug: 'croma',
      logo: '/stores/croma.svg',
      website: 'https://www.croma.com',
      domain: 'croma.com',
      providerKey: 'croma',
      status: 'ACTIVE',
      affiliateEnabled: true,
      currency: 'INR',
      country: 'IN',
      affiliate: {
        network: 'cuelinks',
        trackingTemplate: 'https://linksredirect.com/?pub_id=pricedrop_cue&subid={clickId}&url={url}',
        subIdParam: 'subid',
        affiliateDomain: 'croma.com',
      },
    },
    {
      name: 'Reliance Digital',
      slug: 'reliance-digital',
      logo: '/stores/reliance-digital.svg',
      website: 'https://www.reliancedigital.in',
      domain: 'reliancedigital.in',
      providerKey: 'reliance',
      status: 'ACTIVE',
      affiliateEnabled: true,
      currency: 'INR',
      country: 'IN',
      affiliate: {
        network: 'cuelinks',
        trackingTemplate: 'https://linksredirect.com/?pub_id=pricedrop_cue&subid={clickId}&url={url}',
        subIdParam: 'subid',
        affiliateDomain: 'reliancedigital.in',
      },
    },
    {
      name: 'Tata CLiQ',
      slug: 'tata-cliq',
      logo: '/stores/tata-cliq.svg',
      website: 'https://www.tatacliq.com',
      domain: 'tatacliq.com',
      providerKey: 'tatacliq',
      status: 'ACTIVE',
      affiliateEnabled: true,
      currency: 'INR',
      country: 'IN',
      affiliate: {
        network: 'impact',
        trackingTemplate: 'https://tatacliq.sjv.io/c/pricedrop/{clickId}/12345?u={url}',
        subIdParam: 'subId1',
        affiliateDomain: 'tatacliq.com',
      },
    },
  ];

  const storesMap = {};
  for (const s of storesData) {
    const { affiliate, ...storeFields } = s;
    const store = await prisma.store.create({
      data: {
        ...storeFields,
        affiliateConfig: {
          create: affiliate,
        },
      },
    });
    storesMap[store.slug] = store;
  }
  console.log(`✅ Created ${Object.keys(storesMap).length} Stores & Affiliate Configurations`);

  // 3. Create Categories
  const categoriesData = [
    { name: 'Smartphones', slug: 'smartphones', icon: 'Smartphone', description: 'Latest flagship and budget mobile phones' },
    { name: 'Laptops & Computers', slug: 'laptops', icon: 'Laptop', description: 'MacBooks, gaming laptops and ultrabooks' },
    { name: 'Audio & Headphones', slug: 'audio', icon: 'Headphones', description: 'Noise cancelling headphones, TWS earbuds and soundbars' },
    { name: 'Smart TVs & Displays', slug: 'smart-tvs', icon: 'Tv', description: '4K OLED, QLED and smart entertainment displays' },
    { name: 'Smartwatches & Wearables', slug: 'smartwatches', icon: 'Watch', description: 'Fitness trackers, Apple Watches and smart rings' },
    { name: 'Gaming Consoles', slug: 'gaming', icon: 'Gamepad2', description: 'PlayStation 5, Xbox Series X and Nintendo Switch' },
    { name: 'Home Appliances', slug: 'appliances', icon: 'Home', description: 'Vacuum cleaners, air purifiers and microwave ovens' },
  ];

  const categoriesMap = {};
  for (const c of categoriesData) {
    const category = await prisma.category.create({ data: c });
    categoriesMap[category.slug] = category;
  }
  console.log(`✅ Created ${Object.keys(categoriesMap).length} Product Categories`);

  const daysAgo = (d) => new Date(Date.now() - d * 24 * 60 * 60 * 1000);

  // 4. Products Data
  const productsData = [
    {
      title: 'Apple iPhone 16 Pro (128 GB) - Natural Titanium',
      slug: 'apple-iphone-16-pro-128gb-natural-titanium',
      canonicalUrl: 'https://www.amazon.in/dp/B0DGJ9N27P',
      brand: 'Apple',
      model: 'iPhone 16 Pro',
      mpn: 'MYNW3HN/A',
      sku: 'APL-IP16P-128-NT',
      upc: '195949826312',
      categoryId: categoriesMap['smartphones'].id,
      description: 'The iPhone 16 Pro features a Grade 5 titanium design with a refined microblasted texture. Powered by the groundbreaking A18 Pro chip, 48MP Fusion camera system with 5x Telephoto optical zoom, and Camera Control.',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=800&auto=format&fit=crop&q=80',
      ]),
      thumbnail: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600&auto=format&fit=crop&q=80',
      rating: 4.8,
      reviewCount: 4280,
      specs: JSON.stringify({
        'Display': '6.3-inch Super Retina XDR OLED ProMotion 120Hz',
        'Processor': 'Apple A18 Pro Bionic (3nm)',
        'Storage': '128 GB NVMe',
        'RAM': '8 GB',
        'Camera': '48MP Main + 48MP Ultra-Wide + 12MP 5x Telephoto',
        'Battery': 'Up to 27 hours video playback',
      }),
      minPrice: 114999,
      maxPrice: 119900,
      bestStoreId: storesMap['flipkart'].id,
      variants: [
        { title: 'Natural Titanium 128GB', color: 'Natural Titanium', storage: '128GB', ram: '8GB', sku: 'APL-IP16P-128-NT' },
        { title: 'Black Titanium 256GB', color: 'Black Titanium', storage: '256GB', ram: '8GB', sku: 'APL-IP16P-256-BT' },
      ],
      offers: [
        {
          storeId: storesMap['flipkart'].id,
          externalOfferId: 'FLIP_IP16P_01',
          url: 'https://www.flipkart.com/apple-iphone-16-pro-natural-titanium-128-gb/p/itm123456',
          price: 114999,
          originalPrice: 119900,
          discountPercent: 4.09,
          availability: 'IN_STOCK',
          shippingCost: 0,
          deliveryEstimate: 'Tomorrow by 11 AM (Free Express)',
          seller: 'SuperComNet Retail',
          condition: 'NEW',
          rating: 4.9,
        },
        {
          storeId: storesMap['amazon'].id,
          externalOfferId: 'AMZN_IP16P_01',
          url: 'https://www.amazon.in/dp/B0DGJ9N27P',
          price: 119900,
          originalPrice: 119900,
          discountPercent: 0,
          availability: 'IN_STOCK',
          shippingCost: 0,
          deliveryEstimate: '2-Day Prime Delivery',
          seller: 'Appario Retail Private Ltd',
          condition: 'NEW',
          rating: 4.8,
        },
        {
          storeId: storesMap['croma'].id,
          externalOfferId: 'CROMA_IP16P_01',
          url: 'https://www.croma.com/apple-iphone-16-pro-128gb-natural-titanium/p/274991',
          price: 117900,
          originalPrice: 119900,
          discountPercent: 1.67,
          availability: 'IN_STOCK',
          shippingCost: 0,
          deliveryEstimate: 'Same-day Store Pickup / 2-day delivery',
          seller: 'Infiniti Retail Ltd',
          condition: 'NEW',
          rating: 4.7,
        },
        {
          storeId: storesMap['reliance-digital'].id,
          externalOfferId: 'RD_IP16P_01',
          url: 'https://www.reliancedigital.in/apple-iphone-16-pro-128gb-natural-titanium/p/4938392',
          price: 116900,
          originalPrice: 119900,
          discountPercent: 2.50,
          availability: 'IN_STOCK',
          shippingCost: 0,
          deliveryEstimate: 'Delivery within 24 hours',
          seller: 'Reliance Retail',
          condition: 'NEW',
          rating: 4.8,
        },
      ],
      history: [
        { storeId: storesMap['flipkart'].id, price: 119900, recordedAt: daysAgo(90) },
        { storeId: storesMap['amazon'].id, price: 119900, recordedAt: daysAgo(75) },
        { storeId: storesMap['croma'].id, price: 118900, recordedAt: daysAgo(60) },
        { storeId: storesMap['reliance-digital'].id, price: 119900, recordedAt: daysAgo(45) },
        { storeId: storesMap['flipkart'].id, price: 116999, recordedAt: daysAgo(30) },
        { storeId: storesMap['croma'].id, price: 117900, recordedAt: daysAgo(20) },
        { storeId: storesMap['reliance-digital'].id, price: 116900, recordedAt: daysAgo(14) },
        { storeId: storesMap['amazon'].id, price: 119900, recordedAt: daysAgo(7) },
        { storeId: storesMap['flipkart'].id, price: 114999, recordedAt: daysAgo(1) },
      ],
    },
    {
      title: 'Samsung Galaxy S24 Ultra 5G (Titanium Gray, 12GB RAM, 256GB Storage)',
      slug: 'samsung-galaxy-s24-ultra-5g-256gb-titanium-gray',
      canonicalUrl: 'https://www.amazon.in/dp/B0CS5X6DDP',
      brand: 'Samsung',
      model: 'Galaxy S24 Ultra',
      mpn: 'SM-S928BZTCINS',
      sku: 'SAM-S24U-256-TG',
      upc: '887276801940',
      categoryId: categoriesMap['smartphones'].id,
      description: 'Meet Galaxy S24 Ultra with Galaxy AI, the ultimate form of Samsung Galaxy Ultra with a new titanium exterior and a 6.8-inch flat display with Corning Gorilla Armor.',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800&auto=format&fit=crop&q=80',
      ]),
      thumbnail: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=600&auto=format&fit=crop&q=80',
      rating: 4.7,
      reviewCount: 3840,
      specs: JSON.stringify({
        'Display': '6.8-inch Dynamic AMOLED 2X, 120Hz',
        'Processor': 'Snapdragon 8 Gen 3 for Galaxy',
        'Storage': '256 GB',
        'RAM': '12 GB',
      }),
      minPrice: 118990,
      maxPrice: 129999,
      bestStoreId: storesMap['croma'].id,
      variants: [
        { title: 'Titanium Gray 256GB', color: 'Titanium Gray', storage: '256GB', ram: '12GB', sku: 'SAM-S24U-256-TG' },
      ],
      offers: [
        {
          storeId: storesMap['croma'].id,
          externalOfferId: 'CROMA_S24U_01',
          url: 'https://www.croma.com/samsung-galaxy-s24-ultra-5g-12gb-ram-256gb-titanium-gray/p/304419',
          price: 118990,
          originalPrice: 129999,
          discountPercent: 8.47,
          availability: 'IN_STOCK',
          shippingCost: 0,
          deliveryEstimate: 'Tomorrow by 2 PM',
          seller: 'Infiniti Retail Ltd',
          condition: 'NEW',
          rating: 4.8,
        },
        {
          storeId: storesMap['amazon'].id,
          externalOfferId: 'AMZN_S24U_01',
          url: 'https://www.amazon.in/dp/B0CS5X6DDP',
          price: 119999,
          originalPrice: 129999,
          discountPercent: 7.69,
          availability: 'IN_STOCK',
          shippingCost: 0,
          deliveryEstimate: 'Next Day Prime Delivery',
          seller: 'STPL Exclusive Online',
          condition: 'NEW',
          rating: 4.7,
        },
      ],
      history: [
        { storeId: storesMap['amazon'].id, price: 129999, recordedAt: daysAgo(90) },
        { storeId: storesMap['croma'].id, price: 126999, recordedAt: daysAgo(70) },
        { storeId: storesMap['amazon'].id, price: 124999, recordedAt: daysAgo(45) },
        { storeId: storesMap['croma'].id, price: 122990, recordedAt: daysAgo(30) },
        { storeId: storesMap['amazon'].id, price: 119999, recordedAt: daysAgo(14) },
        { storeId: storesMap['croma'].id, price: 118990, recordedAt: daysAgo(2) },
      ],
    },
    {
      title: 'Sony WH-1000XM5 Wireless Noise Cancelling Headphones - Black',
      slug: 'sony-wh-1000xm5-wireless-noise-cancelling-headphones-black',
      canonicalUrl: 'https://www.amazon.in/dp/B09XS7JWHH',
      brand: 'Sony',
      model: 'WH-1000XM5',
      mpn: 'WH1000XM5/B',
      sku: 'SNY-WH1000XM5-BLK',
      upc: '027242923188',
      categoryId: categoriesMap['audio'].id,
      description: 'The WH-1000XM5 headphones rewrite the rules for distraction-free listening.',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
      ]),
      thumbnail: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80',
      rating: 4.6,
      reviewCount: 5120,
      specs: JSON.stringify({
        'Type': 'Over-Ear Wireless ANC',
        'Battery Life': 'Up to 30 hours',
      }),
      minPrice: 26990,
      maxPrice: 34990,
      bestStoreId: storesMap['amazon'].id,
      variants: [
        { title: 'Black', color: 'Black', sku: 'SNY-WH1000XM5-BLK' },
      ],
      offers: [
        {
          storeId: storesMap['amazon'].id,
          externalOfferId: 'AMZN_XM5_01',
          url: 'https://www.amazon.in/dp/B09XS7JWHH',
          price: 26990,
          originalPrice: 34990,
          discountPercent: 22.86,
          availability: 'IN_STOCK',
          shippingCost: 0,
          deliveryEstimate: 'Tomorrow with Prime',
          seller: 'Appario Retail Private Ltd',
          condition: 'NEW',
          rating: 4.6,
        },
      ],
      history: [
        { storeId: storesMap['amazon'].id, price: 34990, recordedAt: daysAgo(90) },
        { storeId: storesMap['amazon'].id, price: 32990, recordedAt: daysAgo(60) },
        { storeId: storesMap['amazon'].id, price: 29990, recordedAt: daysAgo(40) },
        { storeId: storesMap['amazon'].id, price: 31990, recordedAt: daysAgo(25) },
        { storeId: storesMap['amazon'].id, price: 28990, recordedAt: daysAgo(10) },
        { storeId: storesMap['amazon'].id, price: 26990, recordedAt: daysAgo(1) },
      ],
    },
    {
      title: 'Apple MacBook Air 13.6-inch with M3 chip (8GB RAM, 256GB SSD) - Space Gray',
      slug: 'apple-macbook-air-13-m3-8gb-256gb-space-gray',
      canonicalUrl: 'https://www.amazon.in/dp/B0CX23NSL4',
      brand: 'Apple',
      model: 'MacBook Air M3',
      mpn: 'MRXN3HN/A',
      sku: 'APL-MBA13-M3-256-SG',
      upc: '195949117625',
      categoryId: categoriesMap['laptops'].id,
      description: 'Supercharged by the next-generation M3 chip.',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=80',
      ]),
      thumbnail: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&auto=format&fit=crop&q=80',
      rating: 4.9,
      reviewCount: 2450,
      specs: JSON.stringify({
        'Display': '13.6-inch Liquid Retina Display',
        'Chip': 'Apple M3',
      }),
      minPrice: 99990,
      maxPrice: 114900,
      bestStoreId: storesMap['flipkart'].id,
      variants: [
        { title: 'Space Gray 256GB', color: 'Space Gray', storage: '256GB', ram: '8GB', sku: 'APL-MBA13-M3-256-SG' },
      ],
      offers: [
        {
          storeId: storesMap['flipkart'].id,
          externalOfferId: 'FLIP_MBA_01',
          url: 'https://www.flipkart.com/apple-macbook-air-m3-8-gb-256-gb-ssd-macos-sonoma-mrxn3hn-a/p/itm112233',
          price: 99990,
          originalPrice: 114900,
          discountPercent: 12.98,
          availability: 'IN_STOCK',
          shippingCost: 0,
          deliveryEstimate: 'Tomorrow by 12 PM',
          seller: 'IndiFlashMart Direct',
          condition: 'NEW',
          rating: 4.9,
        },
      ],
      history: [
        { storeId: storesMap['flipkart'].id, price: 114900, recordedAt: daysAgo(90) },
        { storeId: storesMap['flipkart'].id, price: 109990, recordedAt: daysAgo(60) },
        { storeId: storesMap['flipkart'].id, price: 104990, recordedAt: daysAgo(30) },
        { storeId: storesMap['flipkart'].id, price: 102990, recordedAt: daysAgo(14) },
        { storeId: storesMap['flipkart'].id, price: 99990, recordedAt: daysAgo(1) },
      ],
    },
    {
      title: 'Sony PlayStation 5 Slim Console (Disc Edition)',
      slug: 'sony-playstation-5-slim-console-disc-edition',
      canonicalUrl: 'https://www.amazon.in/dp/B0D1898V25',
      brand: 'Sony',
      model: 'PS5 Slim Disc Edition',
      mpn: 'CFI-2008A01X',
      sku: 'SNY-PS5-SLIM-DISC',
      upc: '711719574446',
      categoryId: categoriesMap['gaming'].id,
      description: 'The PS5 Slim console unleashes new gaming possibilities.',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=800&auto=format&fit=crop&q=80',
      ]),
      thumbnail: 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=600&auto=format&fit=crop&q=80',
      rating: 4.8,
      reviewCount: 1980,
      specs: JSON.stringify({
        'Storage': '1TB Custom High-Speed NVMe SSD',
      }),
      minPrice: 47990,
      maxPrice: 54990,
      bestStoreId: storesMap['flipkart'].id,
      variants: [
        { title: 'Disc Edition 1TB', sku: 'SNY-PS5-SLIM-DISC' },
      ],
      offers: [
        {
          storeId: storesMap['flipkart'].id,
          externalOfferId: 'FLIP_PS5_01',
          url: 'https://www.flipkart.com/sony-playstation-5-slim-cfi-2008a01x-1024-gb/p/itm889900',
          price: 47990,
          originalPrice: 54990,
          discountPercent: 12.73,
          availability: 'IN_STOCK',
          shippingCost: 0,
          deliveryEstimate: 'Tomorrow by 5 PM',
          seller: 'RetailNet Electronics',
          condition: 'NEW',
          rating: 4.8,
        },
      ],
      history: [
        { storeId: storesMap['flipkart'].id, price: 54990, recordedAt: daysAgo(90) },
        { storeId: storesMap['amazon'].id, price: 54990, recordedAt: daysAgo(60) },
        { storeId: storesMap['flipkart'].id, price: 49990, recordedAt: daysAgo(40) },
        { storeId: storesMap['croma'].id, price: 52990, recordedAt: daysAgo(20) },
        { storeId: storesMap['flipkart'].id, price: 47990, recordedAt: daysAgo(1) },
      ],
    },
    {
      title: 'LG C3 55-inch 4K OLED evo Smart TV (OLED55C3PSA)',
      slug: 'lg-c3-55-inch-4k-oled-evo-smart-tv',
      canonicalUrl: 'https://www.amazon.in/dp/B0C39K9K4D',
      brand: 'LG',
      model: 'OLED55C3PSA',
      mpn: 'OLED55C3PSA.ATR',
      sku: 'LG-OLED55C3-4K',
      upc: '719192666795',
      categoryId: categoriesMap['smart-tvs'].id,
      description: 'The advanced LG OLED evo C-Series delivers breathtaking picture quality.',
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1593784991095-a205069470b6?w=800&auto=format&fit=crop&q=80',
      ]),
      thumbnail: 'https://images.unsplash.com/photo-1593784991095-a205069470b6?w=600&auto=format&fit=crop&q=80',
      rating: 4.9,
      reviewCount: 1140,
      specs: JSON.stringify({
        'Screen Size': '55 inches (139 cm)',
      }),
      minPrice: 109990,
      maxPrice: 169990,
      bestStoreId: storesMap['flipkart'].id,
      variants: [
        { title: '55-inch OLED evo', size: '55-inch', sku: 'LG-OLED55C3-4K' },
      ],
      offers: [
        {
          storeId: storesMap['flipkart'].id,
          externalOfferId: 'FLIP_LGC3_01',
          url: 'https://www.flipkart.com/lg-c3-139-cm-55-inch-oled-ultra-hd-4k-smart-webos-tv-oled55c3psa/p/itm123789',
          price: 109990,
          originalPrice: 169990,
          discountPercent: 35.30,
          availability: 'IN_STOCK',
          shippingCost: 0,
          deliveryEstimate: 'Express Delivery with Free Wall-Mounting',
          seller: 'OmniTech Retail',
          condition: 'NEW',
          rating: 4.9,
        },
      ],
      history: [
        { storeId: storesMap['flipkart'].id, price: 169990, recordedAt: daysAgo(90) },
        { storeId: storesMap['flipkart'].id, price: 149990, recordedAt: daysAgo(60) },
        { storeId: storesMap['amazon'].id, price: 139990, recordedAt: daysAgo(40) },
        { storeId: storesMap['reliance-digital'].id, price: 129990, recordedAt: daysAgo(20) },
        { storeId: storesMap['croma'].id, price: 119990, recordedAt: daysAgo(10) },
        { storeId: storesMap['flipkart'].id, price: 109990, recordedAt: daysAgo(1) },
      ],
    },
  ];

  for (const p of productsData) {
    const { variants, offers, history, ...productFields } = p;
    
    const product = await prisma.product.create({
      data: {
        ...productFields,
      },
    });

    for (const v of variants) {
      await prisma.productVariant.create({
        data: {
          productId: product.id,
          ...v,
        },
      });
    }

    const createdOffers = [];
    for (const off of offers) {
      const createdOffer = await prisma.offer.create({
        data: {
          productId: product.id,
          ...off,
        },
      });
      createdOffers.push(createdOffer);
    }

    for (const h of history) {
      const matchOffer = createdOffers.find(o => o.storeId === h.storeId);
      await prisma.priceHistory.create({
        data: {
          productId: product.id,
          storeId: h.storeId,
          offerId: matchOffer ? matchOffer.id : null,
          price: h.price,
          currency: 'INR',
          recordedAt: h.recordedAt,
        },
      });
    }
  }

  // Sample User Watchlist & Alerts
  const allProducts = await prisma.product.findMany();
  if (allProducts.length > 0) {
    await prisma.trackedProduct.create({
      data: {
        userId: demoUser.id,
        productId: allProducts[0].id,
        targetPrice: 110000,
        currency: 'INR',
        alertEnabled: true,
      },
    });

    await prisma.trackedProduct.create({
      data: {
        userId: demoUser.id,
        productId: allProducts[2].id, // Sony XM5
        targetPrice: 25000,
        currency: 'INR',
        alertEnabled: true,
      },
    });

    await prisma.priceAlert.create({
      data: {
        userId: demoUser.id,
        productId: allProducts[2].id,
        targetPrice: 27000,
        currentPrice: 26990,
        status: 'TRIGGERED',
        triggeredAt: daysAgo(1),
      },
    });

    await prisma.notification.create({
      data: {
        userId: demoUser.id,
        title: '🔥 Price Drop Alert: Sony WH-1000XM5',
        message: 'Sony WH-1000XM5 dropped to ₹26,990 on Amazon India (Save ₹8,000)! Target was ₹27,000.',
        type: 'PRICE_DROP',
        read: false,
        link: `/compare/${allProducts[2].id}`,
      },
    });
  }

  console.log('🎉 Seeding successfully completed with usernames and Gmail accounts!');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
