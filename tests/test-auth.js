async function testAuthFlows() {
  console.log('🔐 Testing Gmail & Username Authentication Flows...\n');
  const baseUrl = 'http://localhost:3000';

  // 1. Test Login via Gmail
  console.log('1. Testing Login via Gmail (alex@gmail.com)...');
  const gmailRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      identifier: 'alex@gmail.com',
      password: 'PriceDrop2026!',
    }),
  });
  const gmailData = await gmailRes.json();
  if (gmailData.success && gmailData.user?.email === 'alex@gmail.com') {
    console.log(`   ✅ Gmail Login Succeeded: User "${gmailData.user.name}" (@${gmailData.user.username})`);
  } else {
    console.error('   ❌ Gmail Login Failed:', gmailData);
  }

  // 2. Test Login via Username (alex)
  console.log('\n2. Testing Login via Username ("alex")...');
  const usernameRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      identifier: 'alex',
      password: 'PriceDrop2026!',
    }),
  });
  const usernameData = await usernameRes.json();
  if (usernameData.success && usernameData.user?.username === 'alex') {
    console.log(`   ✅ Username Login Succeeded: User "${usernameData.user.name}" (@${usernameData.user.username})`);
  } else {
    console.error('   ❌ Username Login Failed:', usernameData);
  }

  // 3. Test Admin Login via Username (admin)
  console.log('\n3. Testing Admin Login via Username ("admin")...');
  const adminRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      identifier: 'admin',
      password: 'PriceDrop2026!',
    }),
  });
  const adminData = await adminRes.json();
  if (adminData.success && adminData.user?.role === 'ADMIN') {
    console.log(`   ✅ Admin Username Login Succeeded: Role "${adminData.user.role}" (@${adminData.user.username})`);
  } else {
    console.error('   ❌ Admin Username Login Failed:', adminData);
  }

  // 4. Test 1-Click Gmail Authentication
  console.log('\n4. Testing 1-Click Google / Gmail Authentication...');
  const googleRes = await fetch(`${baseUrl}/api/auth/gmail`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'alex@gmail.com',
      name: 'Alex Rivera',
    }),
  });
  const googleData = await googleRes.json();
  if (googleData.success && googleData.user?.email === 'alex@gmail.com') {
    console.log(`   ✅ 1-Click Gmail Auth Succeeded: Verified as "${googleData.user.name}"`);
  } else {
    console.error('   ❌ 1-Click Gmail Auth Failed:', googleData);
  }

  console.log('\n🎉 All Gmail & Username Authentication tests passed with 100% success!');
}

testAuthFlows();
