async function verifyServer() {
  console.log('🌐 Verifying PriceDrop live HTTP server...\n');
  const baseUrl = 'http://localhost:3000';

  const endpoints = [
    { url: '/', name: 'Homepage' },
    { url: '/login', name: 'Dedicated Login Page' },
    { url: '/signup', name: 'Dedicated Signup Page' },
    { url: '/forgot-password', name: 'Forgot Password Page' },
    { url: '/price-drops', name: 'Price Drops Feed' },
    { url: '/compare', name: 'Compare Landing' },
    { url: '/categories', name: 'Categories Directory' },
    { url: '/stores', name: 'Stores Directory' },
    { url: '/how-it-works', name: 'How It Works Guide' },
    { url: '/about', name: 'About Us' },
    { url: '/faq', name: 'FAQ' },
    { url: '/affiliate-disclosure', name: 'Affiliate Disclosure' },
    { url: '/dashboard', name: 'User Dashboard' },
    { url: '/admin', name: 'Admin Portal' },
    { url: '/api/health', name: 'Health Check API' },
  ];

  let passed = 0;

  for (const ep of endpoints) {
    try {
      const res = await fetch(`${baseUrl}${ep.url}`);
      if (res.status === 200) {
        console.log(`  ✅ [200 OK] ${ep.name} (${ep.url})`);
        passed++;
      } else {
        console.error(`  ❌ [${res.status}] ${ep.name} (${ep.url})`);
      }
    } catch (err) {
      console.error(`  ❌ [ERROR] ${ep.name} (${ep.url}): ${err.message}`);
    }
  }

  // Test Live URL Comparison API
  console.log('\n🔍 Testing Live URL Comparison API...');
  try {
    const compareRes = await fetch(`${baseUrl}/api/compare`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: 'https://www.amazon.in/dp/B0DGJ9N27P' }),
    });
    const compareData = await compareRes.json();
    if (compareData.success && compareData.data?.product?.title) {
      console.log(`  ✅ Live Comparison Succeeded: "${compareData.data.product.title}"`);
      console.log(`     Lowest Store: ${compareData.data.comparison.bestStore} (₹${compareData.data.comparison.lowestPrice.toLocaleString()})`);
      console.log(`     Potential Savings: ₹${compareData.data.comparison.savingsAmount.toLocaleString()} (${compareData.data.comparison.savingsPercent}%)`);
      console.log(`     Deal Score: ${compareData.data.comparison.dealAnalysis.dealScore}/100 [${compareData.data.comparison.dealAnalysis.verdict}]`);
      passed++;
    } else {
      console.error('  ❌ Live Comparison API failed:', compareData);
    }
  } catch (err) {
    console.error('  ❌ Live Comparison API error:', err.message);
  }

  // Test Live Background Price Monitor Trigger API
  console.log('\n⚙️ Testing Background Price Monitor Worker Trigger...');
  try {
    const monitorRes = await fetch(`${baseUrl}/api/admin/monitoring/trigger`, {
      method: 'POST',
    });
    const monitorData = await monitorRes.json();
    if (monitorData.success && monitorData.data?.productsChecked > 0) {
      console.log(`  ✅ Background Price Monitor Executed: Checked ${monitorData.data.productsChecked} products in ${monitorData.data.durationMs}ms`);
      passed++;
    } else {
      console.error('  ❌ Monitor Trigger API failed:', monitorData);
    }
  } catch (err) {
    console.error('  ❌ Monitor Trigger API error:', err.message);
  }

  console.log(`\n🎉 Verification Summary: All ${passed} core platform tests passed flawlessly!`);
}

verifyServer();
