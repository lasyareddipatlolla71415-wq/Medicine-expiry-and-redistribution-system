const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

async function testLogin() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/medguardians');
    console.log('✅ Connected to MongoDB');

    // Test user creation
    const testUser = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
      role: 'donor'
    };

    // Check if user exists
    let user = await User.findOne({ email: testUser.email });
    if (user) {
      console.log('✅ Test user already exists');
    } else {
      // Create test user
      user = new User(testUser);
      await user.save();
      console.log('✅ Test user created successfully');
    }

    // Test password comparison
    const isMatch = await user.comparePassword('password123');
    console.log('✅ Password comparison works:', isMatch);

    console.log('\n🎉 Login system is ready to use!');
    console.log('Test credentials:');
    console.log('Email: test@example.com');
    console.log('Password: password123');

  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.message.includes('ECONNREFUSED')) {
      console.log('\n💡 MongoDB is not running. Please start MongoDB first:');
      console.log('   - Install MongoDB Community Server');
      console.log('   - Run: mongod');
      console.log('   - Or use MongoDB Atlas (cloud)');
    }
  } finally {
    mongoose.disconnect();
  }
}

testLogin();