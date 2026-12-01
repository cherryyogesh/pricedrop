import assert from 'assert';

async function runMasterTestSuite() {
  console.log('🚀 Running PriceDrop Master Production Regression Test Suite...\n');
  const baseUrl = 'http://localhost:3000';
  let passed = 0;
  let total = 0;

  function record(name, isPass, detail = '') {
    total++;
    if (isPass) {
      console.log(`  ✅ PASS: ${name} ${detail ? `(${detail})` : ''}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${name} ${detail ? `(${detail})` : ''}`);
    }
  }

  // 1. Health API
  try {
    const res = await fetch(`${baseUrl}/api/health`);
    const data = await res.json();
    record('Health Check API', res.status === 200 && data.status === 'HEALTHY', `status=${data.status}`);
  } catch (e) {
    record('Health Check API', false, e.message);
  }

  // 2. URL Comparison API
  try {
    const res = await fetch(`${baseUrl}/api/compare`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: 'https://www.amazon.in/dp/B0DGJ9N27P' }),
    });
    const data = await res.json();
    record(
      'URL Comparison API (Amazon iPhone 16 Pro)',
      data.success && data.data?.product?.title.includes('iPhone 16 Pro'),
      `Lowest: ₹${data.data?.comparison?.lowestPrice?.toLocaleString()}`
    );
  } catch (e) {
    record('URL Comparison API', false, e.message);
  }

  // 3. Keyword Search Comparison API
  try {
    const res = await fetch(`${baseUrl}/api/compare`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: 'Sony WH-1000XM5' }),
    });
    const data = await res.json();
    record(
      'Keyword Comparison API (Sony XM5)',
      data.success && data.data?.product?.title.includes('Sony'),
      `Lowest: ₹${data.data?.comparison?.lowestPrice?.toLocaleString()}`
    );
  } catch (e) {
    record('Keyword Comparison API', false, e.message);
  }

  // 4. Global Search API
  try {
    const res = await fetch(`${baseUrl}/api/search?q=Apple&sort=price_asc`);
    const data = await res.json();
    record('Global Search API with Sorting', data.success && data.data?.results?.length > 0, `found ${data.data?.results?.length} items`);
  } catch (e) {
    record('Global Search API', false, e.message);
  }

  // 5. Price Drops Feed API
  try {
    const res = await fetch(`${baseUrl}/api/price-drops`);
    const data = await res.json();
    record('Price Drops Feed API', data.success && data.data?.drops?.length > 0, `found ${data.data?.drops?.length} verified drops`);
  } catch (e) {
    record('Price Drops Feed API', false, e.message);
  }

  // 6. Gmail Login
  try {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'alex@gmail.com', password: 'PriceDrop2026!' }),
    });
    const data = await res.json();
    record('Gmail Authentication', data.success && data.user?.email === 'alex@gmail.com', `user=@${data.user?.username}`);
  } catch (e) {
    record('Gmail Authentication', false, e.message);
  }

  // 7. Username Login
  try {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'alex', password: 'PriceDrop2026!' }),
    });
    const data = await res.json();
    record('Username Authentication', data.success && data.user?.username === 'alex', `name="${data.user?.name}"`);
  } catch (e) {
    record('Username Authentication', false, e.message);
  }

  // 8. Admin Username Login
  let adminCookie = '';
  try {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'admin', password: 'PriceDrop2026!' }),
    });
    adminCookie = res.headers.get('set-cookie') || '';
    const data = await res.json();
    record('Admin Authentication', data.success && data.user?.role === 'ADMIN', `role=${data.user?.role}`);
  } catch (e) {
    record('Admin Authentication', false, e.message);
  }

  // 9. Background Price Monitor Trigger API
  try {
    const res = await fetch(`${baseUrl}/api/admin/monitoring/trigger`, {
      method: 'POST',
      headers: adminCookie ? { Cookie: adminCookie } : {},
    });
    const data = await res.json();
    record('Background Price Scanner Job API', data.success && data.data?.productsChecked > 0, `checked ${data.data?.productsChecked} products in ${data.data?.durationMs}ms`);
  } catch (e) {
    record('Background Price Scanner Job API', false, e.message);
  }

  console.log('\n============================================================');
  console.log(`Master Test Suite Summary: ${passed} of ${total} tests passed!`);
  console.log('============================================================\n');

  if (passed !== total) {
    process.exit(1);
  }
}

runMasterTestSuite();
