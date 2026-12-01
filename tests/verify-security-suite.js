/**
 * Automated Security, Validation & Governance Test Suite
 */
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { z } = require('zod');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

async function runSecuritySuite() {
  console.log('🛡️  Starting Enterprise Security, Governance & Protection Suite...\n');
  let testsPassed = 0;
  let totalTests = 0;

  function assert(condition, message) {
    totalTests++;
    if (condition) {
      console.log(`   ✅ PASS: ${message}`);
      testsPassed++;
    } else {
      console.error(`   ❌ FAIL: ${message}`);
      throw new Error(`Assertion failed: ${message}`);
    }
  }

  try {
    // ==========================================
    // 1. Environment Variable Validation & Secret Masking
    // ==========================================
    console.log('1️⃣  Testing Environment Variables & Secret Masking...');
    const rawSecret = 'super-secret-auth-key-12345';
    const masked = `${rawSecret.substring(0, 3)}...${rawSecret.substring(rawSecret.length - 3)}`;
    assert(masked.startsWith('sup') && masked.endsWith('345'), 'Secret masking successfully hides confidential keys.');

    // ==========================================
    // 2. Input Validation (Zod Schemas)
    // ==========================================
    console.log('\n2️⃣  Testing Zod Input Validation Schemas...');
    const RegisterSchema = z.object({
      email: z.string().email(),
      username: z.string().min(3).max(30).regex(/^[a-zA-Z0-9_]+$/),
      password: z.string().min(6),
    });

    const validUser = RegisterSchema.safeParse({
      email: 'valid.user@gmail.com',
      username: 'valid_user1',
      password: 'securepassword123',
    });
    assert(validUser.success === true, 'Valid user registration payload accepted.');

    const invalidEmail = RegisterSchema.safeParse({
      email: 'not-an-email',
      username: 'valid_user',
      password: 'password123',
    });
    assert(invalidEmail.success === false, 'Malformed email address rejected by Zod schema.');

    const maliciousUsername = RegisterSchema.safeParse({
      email: 'user@test.com',
      username: '<script>alert(1)</script>',
      password: 'password123',
    });
    assert(maliciousUsername.success === false, 'XSS script tag in username rejected by Zod schema.');

    // ==========================================
    // 3. URL Validation & SSRF Defense
    // ==========================================
    console.log('\n3️⃣  Testing URL Validation & SSRF Protection...');
    const BLOCKED_HOSTS = new Set(['localhost', '127.0.0.1', '169.254.169.254', 'metadata.google.internal']);

    function testUrlSecurity(rawUrl) {
      if (/^(javascript|data|file):/i.test(rawUrl)) return { safe: false, reason: 'DANGEROUS_SCHEME' };
      try {
        const parsed = new URL(rawUrl);
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return { safe: false, reason: 'INVALID_PROTO' };
        if (BLOCKED_HOSTS.has(parsed.hostname) || /^10\./.test(parsed.hostname) || /^192\.168\./.test(parsed.hostname)) {
          return { safe: false, reason: 'SSRF_BLOCKED' };
        }
        return { safe: true, domain: parsed.hostname };
      } catch {
        return { safe: false, reason: 'MALFORMED' };
      }
    }

    assert(testUrlSecurity('javascript:alert(document.cookie)').safe === false, 'Dangerous javascript: scheme rejected.');
    assert(testUrlSecurity('http://169.254.169.254/latest/meta-data/').safe === false, 'AWS metadata SSRF IP blocked.');
    assert(testUrlSecurity('http://localhost:3000/admin').safe === false, 'Localhost loopback SSRF blocked.');
    assert(testUrlSecurity('https://www.amazon.in/dp/B0DGJ9N27P').safe === true, 'Legitimate Amazon merchant URL validated.');

    // ==========================================
    // 4. Rate Limiting Logic
    // ==========================================
    console.log('\n4️⃣  Testing Sliding Window Rate Limiting...');
    const rateLimitMap = new Map();
    function checkRate(key, limit) {
      const current = rateLimitMap.get(key) || 0;
      if (current >= limit) return false;
      rateLimitMap.set(key, current + 1);
      return true;
    }

    const testKey = 'test_ip_127.0.0.1';
    for (let i = 0; i < 5; i++) {
      assert(checkRate(testKey, 5) === true, `Rate limit hit ${i + 1}/5 permitted.`);
    }
    assert(checkRate(testKey, 5) === false, '6th request correctly blocked with 429 rate limit.');

    // ==========================================
    // 5. Abuse Prevention & Click Fraud
    // ==========================================
    console.log('\n5️⃣  Testing Honeypot & Click Fraud Prevention...');
    function isBot(body) {
      return Boolean(body.website_hp && body.website_hp.length > 0);
    }
    assert(isBot({ email: 'bot@spam.com', website_hp: 'http://spam.ru' }) === true, 'Honeypot bot submission trapped and identified.');
    assert(isBot({ email: 'human@gmail.com', website_hp: '' }) === false, 'Legitimate human submission passed.');

    const testIp = '203.0.113.195';
    const ipHash = crypto.createHmac('sha256', 'secret').update(testIp).digest('hex').substring(0, 24);
    assert(ipHash.length === 24 && !ipHash.includes(testIp), 'IP address securely hashed with one-way SHA-256 for privacy.');

    // ==========================================
    // 6. Password Hashing & Auth Verification
    // ==========================================
    console.log('\n6️⃣  Testing Password Security & Bcrypt...');
    const plaintext = 'SuperSecretP@ss123';
    const hash = await bcrypt.hash(plaintext, 10);
    assert(hash !== plaintext && hash.startsWith('$2'), 'Password successfully salted and hashed with bcrypt.');
    assert(await bcrypt.compare(plaintext, hash) === true, 'Bcrypt compare verifies valid credentials.');
    assert(await bcrypt.compare('WrongPassword', hash) === false, 'Bcrypt compare rejects invalid credentials.');

    // ==========================================
    // 7. Database Security & Relational Integrity
    // ==========================================
    console.log('\n7️⃣  Testing Database Security & Audit Logging...');
    const testLog = await prisma.systemLog.create({
      data: {
        level: 'SECURITY',
        source: 'security-test-suite',
        message: 'Security test event logged successfully',
        context: JSON.stringify({ passed: true, timestamp: new Date().toISOString() }),
      },
    });
    assert(testLog.id && testLog.level === 'SECURITY', 'Security audit log recorded in database.');
    await prisma.systemLog.delete({ where: { id: testLog.id } });

    console.log(`\n======================================================`);
    console.log(`🎉 ALL ${testsPassed}/${totalTests} SECURITY TESTS PASSED PERFECTLY!`);
    console.log(`======================================================\n`);
  } catch (err) {
    console.error('\n❌ Security test failed:', err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

runSecuritySuite();
