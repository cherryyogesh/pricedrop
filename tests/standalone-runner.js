import assert from 'assert';

console.log('🧪 Running PriceDrop Standalone Algorithm & Security Test Suite...\n');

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

// 1. SSRF & Protocol Filtering
const BLOCKED_HOSTS = new Set(['localhost', '127.0.0.1', '0.0.0.0', '::1', '169.254.169.254']);
function isSafeUrl(raw) {
  try {
    const url = new URL(raw);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;
    const host = url.hostname.toLowerCase();
    if (BLOCKED_HOSTS.has(host) || /^10\./.test(host) || /^192\.168\./.test(host)) return false;
    return true;
  } catch {
    return false;
  }
}

test('SSRF Protection: Blocks localhost, 127.0.0.1 and AWS metadata IP', () => {
  assert.strictEqual(isSafeUrl('http://127.0.0.1:3000'), false);
  assert.strictEqual(isSafeUrl('http://169.254.169.254/latest'), false);
  assert.strictEqual(isSafeUrl('file:///etc/passwd'), false);
  assert.strictEqual(isSafeUrl('https://www.amazon.in/dp/B0DGJ9N27P'), true);
});

// 2. Open-Redirect Domain Whitelist Check
const ALLOWED_DOMAINS = ['amazon.in', 'amazon.com', 'flipkart.com', 'croma.com', 'reliancedigital.in', 'tatacliq.com'];
function isWhitelisted(dest) {
  try {
    const url = new URL(dest);
    const host = url.hostname.toLowerCase().replace(/^www\./, '');
    return ALLOWED_DOMAINS.some(d => host === d || host.endsWith(`.${d}`));
  } catch {
    return false;
  }
}

test('Open-Redirect Defense: Accepts Amazon/Flipkart/Croma and blocks malicious redirects', () => {
  assert.strictEqual(isWhitelisted('https://www.amazon.in/dp/B0DGJ9N27P?tag=pricedrop-21'), true);
  assert.strictEqual(isWhitelisted('https://www.flipkart.com/item'), true);
  assert.strictEqual(isWhitelisted('https://phishing-site.com/login'), false);
});

// 3. Variant Attribute Disqualification
function extractStorage(title) {
  const match = title.match(/\b(64|128|256|512)\s*(?:gb|gigabytes)\b|\b(1|2)\s*(?:tb|terabytes)\b/i);
  return match ? match[0].toUpperCase().replace(/\s+/g, '') : null;
}

test('Matching Logic: Correctly isolates storage variants to prevent false comparisons', () => {
  const t1 = 'Samsung Galaxy S25 (128GB, Phantom Black)';
  const t2 = 'Samsung Galaxy S25 (256 GB, Phantom Black)';
  assert.strictEqual(extractStorage(t1), '128GB');
  assert.strictEqual(extractStorage(t2), '256GB');
  assert.notStrictEqual(extractStorage(t1), extractStorage(t2));
});

// 4. Savings Math
function calcSavings(lowest, highest) {
  const savingsAmount = highest - lowest;
  const savingsPercent = Number(((savingsAmount / highest) * 100).toFixed(1));
  return { savingsAmount, savingsPercent };
}

test('Savings Calculation: Computes exact monetary and percentage savings', () => {
  const res = calcSavings(114999, 119900);
  assert.strictEqual(res.savingsAmount, 4901);
  assert.strictEqual(res.savingsPercent, 4.1);
});

console.log(`\n============================================================`);
console.log(`Summary: ${passed} of ${total} tests passed successfully.`);
console.log(`============================================================\n`);

if (passed !== total) process.exit(1);
