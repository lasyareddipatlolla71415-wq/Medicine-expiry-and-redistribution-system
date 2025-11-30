const http = require('http');

async function checkHealth() {
  console.log('🏥 MedGuardians Health Check');
  console.log('============================');
  
  // Check backend
  try {
    const backendResponse = await new Promise((resolve, reject) => {
      const req = http.get('http://localhost:5000/api/health', (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => resolve({ status: res.statusCode, data }));
      });
      req.on('error', reject);
      req.setTimeout(5000, () => reject(new Error('Timeout')));
    });
    
    if (backendResponse.status === 200) {
      console.log('✅ Backend API: Running on port 5000');
      const healthData = JSON.parse(backendResponse.data);
      console.log(`   Database: ${healthData.database}`);
    } else {
      console.log('❌ Backend API: Not responding correctly');
    }
  } catch (error) {
    console.log('❌ Backend API: Not running on port 5000');
    console.log('   Please start the backend server first');
  }
  
  // Check frontend
  try {
    const frontendResponse = await new Promise((resolve, reject) => {
      const req = http.get('http://localhost:3000', (res) => {
        resolve({ status: res.statusCode });
      });
      req.on('error', reject);
      req.setTimeout(5000, () => reject(new Error('Timeout')));
    });
    
    if (frontendResponse.status === 200) {
      console.log('✅ Frontend: Running on port 3000');
    } else {
      console.log('❌ Frontend: Not responding correctly');
    }
  } catch (error) {
    console.log('❌ Frontend: Not running on port 3000');
    console.log('   Please start the frontend server');
  }
  
  console.log('');
  console.log('🌐 Application URLs:');
  console.log('   Frontend: http://localhost:3000');
  console.log('   Backend API: http://localhost:5000/api/health');
  console.log('');
}

checkHealth();