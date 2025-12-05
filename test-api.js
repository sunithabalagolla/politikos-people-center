const http = require('http');

// Helper function to make HTTP requests
function makeRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          resolve({
            status: res.statusCode,
            data: JSON.parse(body)
          });
        } catch (e) {
          resolve({
            status: res.statusCode,
            data: body
          });
        }
      });
    });

    req.on('error', reject);
    
    if (data) {
      req.write(JSON.stringify(data));
    }
    
    req.end();
  });
}

// Test functions
async function testHealthCheck() {
  console.log('\n🔍 Testing Health Check...');
  const result = await makeRequest('GET', '/health');
  console.log(`Status: ${result.status}`);
  console.log('Response:', JSON.stringify(result.data, null, 2));
  return result;
}

async function testAdminLogin() {
  console.log('\n🔐 Testing Admin Login...');
  const result = await makeRequest('POST', '/api/admin/login', {
    email: 'admin@politikos.com',
    password: 'Admin123!'
  });
  console.log(`Status: ${result.status}`);
  console.log('Response:', JSON.stringify(result.data, null, 2));
  return result;
}

async function testEmailRegistration() {
  console.log('\n📧 Testing Email Registration...');
  const result = await makeRequest('POST', '/api/auth/register/email', {
    email: 'testuser@example.com',
    firstName: 'Test',
    lastName: 'User',
    phoneNumber: '+1234567890'
  });
  console.log(`Status: ${result.status}`);
  console.log('Response:', JSON.stringify(result.data, null, 2));
  return result;
}

async function testOTPResend() {
  console.log('\n🔄 Testing OTP Resend...');
  const result = await makeRequest('POST', '/api/auth/otp/resend', {
    email: 'testuser@example.com'
  });
  console.log(`Status: ${result.status}`);
  console.log('Response:', JSON.stringify(result.data, null, 2));
  return result;
}

// Run all tests
async function runTests() {
  console.log('🚀 Starting API Tests...');
  console.log('=' .repeat(50));
  
  try {
    await testHealthCheck();
    await testAdminLogin();
    await testEmailRegistration();
    
    // Wait 2 seconds before testing resend (to avoid cooldown)
    console.log('\n⏳ Waiting 2 seconds before testing OTP resend...');
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    await testOTPResend();
    
    console.log('\n' + '='.repeat(50));
    console.log('✅ All tests completed!');
    console.log('\n💡 Check the server console for OTP codes');
    console.log('💡 Use Postman for more detailed testing');
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
  }
}

runTests();
