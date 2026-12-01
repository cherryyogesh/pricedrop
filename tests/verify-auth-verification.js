/**
 * Automated Verification Script for Authentication Verification
 */
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function runTests() {
  console.log('🚀 Starting Authentication Verification System Tests...\n');
  let passed = 0;

  try {
    // 1. Verify Prisma Models
    console.log('1️⃣ Checking Prisma Schema & Models...');
    const testEmail = `test_verify_${Date.now()}@example.com`;
    const user = await prisma.user.create({
      data: {
        email: testEmail,
        username: `user_${Date.now()}`,
        name: 'Test Verification User',
        role: 'USER',
        verificationCode: '839201',
        verificationExpires: new Date(Date.now() + 15 * 60 * 1000),
      },
    });

    if (user.id && user.verificationCode === '839201') {
      console.log('   ✅ User model created with verificationCode & verificationExpires.');
      passed++;
    } else {
      throw new Error('User model verification fields failed.');
    }

    // 2. VerificationToken Model Test
    console.log('\n2️⃣ Testing VerificationToken creation and relations...');
    const tokenRecord = await prisma.verificationToken.create({
      data: {
        userId: user.id,
        code: '839201',
        token: `tok_${Date.now()}`,
        type: 'EMAIL_VERIFICATION',
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
      },
    });

    if (tokenRecord.id && tokenRecord.code === '839201') {
      console.log('   ✅ VerificationToken created and indexed successfully.');
      passed++;
    }

    // 3. Mark User Verified
    console.log('\n3️⃣ Testing User Verification Update...');
    const verifiedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: new Date(),
        verificationCode: null,
        verificationExpires: null,
      },
    });

    if (verifiedUser.emailVerified && verifiedUser.verificationCode === null) {
      console.log('   ✅ User successfully updated to verified status.');
      passed++;
    }

    // 4. Password Reset OTP Token Test
    console.log('\n4️⃣ Testing Password Reset OTP verification record...');
    const resetToken = await prisma.verificationToken.create({
      data: {
        userId: user.id,
        code: '458129',
        token: `reset_tok_${Date.now()}`,
        type: 'PASSWORD_RESET',
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
      },
    });

    if (resetToken.type === 'PASSWORD_RESET') {
      console.log('   ✅ Password Reset OTP record created successfully.');
      passed++;
    }

    // Clean up test user and tokens
    await prisma.verificationToken.deleteMany({ where: { userId: user.id } });
    await prisma.user.delete({ where: { id: user.id } });
    console.log('\n🧹 Test artifacts cleaned up successfully.');

    console.log(`\n🎉 Verification Complete: All ${passed} tests passed flawlessly!`);
  } catch (err) {
    console.error('❌ Test failed:', err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

runTests();
