const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

async function testUserRegistration() {
  try {
    console.log('🧪 Testing user registration...\n');
    
    // Test user registration
    const testUser = {
      name: 'Test User',
      email: `test${Date.now()}@example.com`,
      password: 'password123',
      phone: '1234567890',
      address: 'Test Address',
      role: 'donor'
    };
    
    console.log('📝 Registering user:', testUser.email);
    const registerResponse = await axios.post(`${BASE_URL}/auth/register`, testUser);
    console.log('✅ Registration successful:', registerResponse.data);
    
    // Test login with the same user
    console.log('🔐 Testing login...');
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      email: testUser.email,
      password: testUser.password
    });
    console.log('✅ Login successful:', loginResponse.data);
    
    // Test login with non-existent email
    console.log('❌ Testing login with non-existent email...');
    try {
      await axios.post(`${BASE_URL}/auth/login`, {
        email: 'nonexistent@example.com',
        password: 'password123'
      });
    } catch (error) {
      console.log('✅ Correct error for non-existent email:', error.response.data.message);
    }
    
    console.log('\n🎉 All user tests passed!');
  } catch (error) {
    console.error('❌ User test failed:', error.response?.data || error.message);
  }
}

testUserRegistration();