const mongoose = require('mongoose');
const { spawn } = require('child_process');
const path = require('path');
require('dotenv').config();

console.log('🚀 Starting MedGuardians Application Setup...\n');

// Check if MongoDB is running
async function checkMongoDB() {
  try {
    console.log('📡 Testing MongoDB connection...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/medguardians', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000
    });
    console.log('✅ MongoDB connection successful');
    await mongoose.connection.close();
    return true;
  } catch (error) {
    console.log('❌ MongoDB connection failed:', error.message);
    console.log('\n📋 MongoDB Setup Instructions:');
    console.log('1. Download MongoDB Community Server from: https://www.mongodb.com/try/download/community');
    console.log('2. Install MongoDB with default settings');
    console.log('3. Start MongoDB service:');
    console.log('   - Windows: Run "net start MongoDB" as administrator');
    console.log('   - Or start MongoDB Compass and connect to localhost:27017');
    console.log('4. Run this script again\n');
    return false;
  }
}

// Install dependencies if needed
async function installDependencies() {
  return new Promise((resolve) => {
    console.log('📦 Checking server dependencies...');
    const npm = spawn('npm', ['install'], { 
      cwd: __dirname,
      stdio: 'inherit',
      shell: true 
    });
    
    npm.on('close', (code) => {
      if (code === 0) {
        console.log('✅ Server dependencies installed');
      } else {
        console.log('⚠️  Some dependencies may need manual installation');
      }
      resolve();
    });
  });
}

// Start the server
function startServer() {
  console.log('🌟 Starting MedGuardians API Server...\n');
  require('./server.js');
}

// Main setup function
async function main() {
  try {
    // Install dependencies
    await installDependencies();
    
    // Check MongoDB
    const mongoReady = await checkMongoDB();
    
    if (mongoReady) {
      // Start server
      startServer();
    } else {
      console.log('❌ Cannot start server without MongoDB. Please set up MongoDB first.');
      process.exit(1);
    }
  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    process.exit(1);
  }
}

main();