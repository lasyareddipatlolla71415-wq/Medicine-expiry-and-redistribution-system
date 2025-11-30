const mongoose = require('mongoose');
require('dotenv').config();

// Test MongoDB connection
async function testConnection() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB connection test successful');
    
    // Create indexes
    const Medicine = require('./models/Medicine');
    await Medicine.createIndexes();
    console.log('✅ Database indexes created');
    
    mongoose.connection.close();
    
    // Start the server
    require('./server');
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    console.log('Please ensure MongoDB is running on mongodb://localhost:27017');
    process.exit(1);
  }
}

testConnection();