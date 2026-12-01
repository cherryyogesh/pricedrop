import assert from 'assert';
import { sanitizeAndValidateUrl } from '../lib/url-sanitizer.js';
import { isAllowedMerchantDomain } from '../providers/affiliate/domain-whitelist.js';
import { AffiliateLinkService } from '../providers/affiliate/affiliate-link.service.js';
import { ProductMatchingEngine } from '../features/comparison/matching-engine.js';
import { calculateSavings, calculateDiscount, formatCurrency } from '../lib/price-utils.js';

console.log('🧪 Running PriceDrop Production Test Suite...\n');

let passed = 0;
let total = 0;

function test(name, fn) {
  total++;
  try {
    fn();
    console.log(`  ✅ PASS: ${name}`);
    passed++;
  } catch (err) {
    console.error(`  ❌ FAIL: ${name}`);
    console.error(`     Error: ${err.message}`);
  }
}

// 1. URL Sanitizer & SSRF Protection Tests
test('URL Sanitizer: Strips tracking params from Amazon URL and extracts ASIN', () => {
  const input = 'https://www.amazon.in/dp/B0DGJ9N27P?ref=xyz&utm_source=twitter&tag=spam-21';
  const result = sanitizeAndValidateUrl(input);
  assert.strictEqual(result.isValid, true);
  assert.strictEqual(result.storeSlug, 'amazon');
  assert.strictEqual(result.externalId, 'B0DGJ9N27P');
  assert.strictEqual(result.cleanUrl, 'https://www.amazon.in/dp/B0DGJ9N27P');
});

test('URL Sanitizer: Blocks private IP addresses (SSRF Protection)', () => {
  const localUrl = 'http://127.0.0.1:8080/admin';
  const metaUrl = 'http://169.254.169.254/latest/meta-data';
  assert.strictEqual(sanitizeAndValidateUrl(localUrl).isValid, false);
  assert.strictEqual(sanitizeAndValidateUrl(metaUrl).isValid, false);
});

test('URL Sanitizer: Rejects non-HTTP protocols', () => {
  assert.strictEqual(sanitizeAndValidateUrl('ftp://example.com/file').isValid, false);
  assert.strictEqual(sanitizeAndValidateUrl('file:///etc/passwd').isValid, false);
});

// 2. Open-Redirect & Affiliate Whitelist Tests
test('Domain Whitelist: Permits trusted merchants and blocks arbitrary sites', () => {
  assert.strictEqual(isAllowedMerchantDomain('https://www.amazon.in/dp/B0DGJ9N27P'), true);
  assert.strictEqual(isAllowedMerchantDomain('https://www.flipkart.com/item'), true);
  assert.strictEqual(isAllowedMerchantDomain('https://evil-hacker-site.com/steal'), false);
});

test('AffiliateLinkService: Generates tracking URL with subID injection', () => {
  const trackingUrl = AffiliateLinkService.generateTrackingUrl({
    merchantUrl: 'https://www.amazon.in/dp/B0DGJ9N27P',
    storeSlug: 'amazon',
    clickId: 'clk_test123',
  });
  assert.ok(trackingUrl.includes('ascsubtag=clk_test123'));
  assert.ok(trackingUrl.includes('tag='));
});

// 3. Product Matching Engine Tests
test('Matching Engine: Exact SKU/MPN match returns EXACT confidence', () => {
  const p1 = { title: 'Apple iPhone 16 Pro 128GB', sku: 'APL-IP16P-128' };
  const p2 = { title: 'iPhone 16 Pro (Natural Titanium)', sku: 'APL-IP16P-128' };
  const match = ProductMatchingEngine.evaluateMatch(p1, p2);
  assert.strictEqual(match.isMatch, true);
  assert.strictEqual(match.confidence, 'EXACT');
});

test('Matching Engine: Disqualifies storage mismatches (128GB vs 256GB)', () => {
  const p1 = { title: 'Samsung Galaxy S25 128GB Black', brand: 'Samsung', storage: '128GB' };
  const p2 = { title: 'Samsung Galaxy S25 256GB Black', brand: 'Samsung', storage: '256GB' };
  const match = ProductMatchingEngine.evaluateMatch(p1, p2);
  assert.strictEqual(match.isMatch, false);
  assert.strictEqual(match.confidence, 'LOW');
});

// 4. Price & Savings Calculation Tests
test('Price Utils: Formats INR currency cleanly', () => {
  const formatted = formatCurrency(119900, 'INR');
  assert.ok(formatted.includes('1,19,900') || formatted.includes('119,900'));
});

test('Price Utils: Calculates exact savings and discount percentages', () => {
  const { savingsAmount, savingsPercent } = calculateSavings(99990, 114900);
  assert.strictEqual(savingsAmount, 14910);
  assert.strictEqual(savingsPercent, 13);

  const discount = calculateDiscount(47990, 54990);
  assert.strictEqual(discount, 12.7);
});

console.log(`\n============================================================`);
console.log(`Summary: ${passed} of ${total} tests passed successfully.`);
console.log(`============================================================\n`);

if (passed !== total) {
  process.exit(1);
}
