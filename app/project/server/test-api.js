// Simple API testing script
const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

async function testAPI() {
  try {
    console.log('🧪 Testing API endpoints...\n');
    
    // Test health check
    const health = await axios.get(`${BASE_URL}/health`);
    console.log('✅ Health check:', health.data);
    
    // Test medicine stats
    const stats = await axios.get(`${BASE_URL}/medicines/stats`);
    console.log('✅ Medicine stats:', stats.data);
    
    // Test medicine categories
    const categories = await axios.get(`${BASE_URL}/medicines/categories`);
    console.log('✅ Medicine categories:', categories.data);
    
    console.log('\n🎉 All API tests passed!');
  } catch (error) {
    console.error('❌ API test failed:', error.response?.data || error.message);
  }
}

// Run if called directly
if (require.main === module) {
  testAPI();
}

module.exports = testAPI;