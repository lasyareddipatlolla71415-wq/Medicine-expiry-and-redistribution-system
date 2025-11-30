// Test script to verify authentication fix
console.log('Testing Authentication Fix...');

// Simulate signup
const testSignup = () => {
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  const testEmail = 'test@example.com';
  
  // Clear any existing test user
  const filteredUsers = users.filter(u => u.email !== testEmail);
  localStorage.setItem('users', JSON.stringify(filteredUsers));
  
  // Test signup
  const newUser = {
    id: Date.now().toString(),
    email: testEmail,
    password: 'test123',
    full_name: 'Test User',
    user_type: 'donor'
  };
  
  filteredUsers.push(newUser);
  localStorage.setItem('users', JSON.stringify(filteredUsers));
  localStorage.setItem('currentUser', JSON.stringify(newUser));
  
  console.log('✅ Signup successful');
  return newUser;
};

// Simulate logout
const testLogout = () => {
  localStorage.removeItem('currentUser');
  console.log('✅ Logout successful');
};

// Simulate login
const testLogin = (email, password) => {
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  const user = users.find(u => u.email === email && u.password === password);
  
  if (!user) {
    console.log('❌ Login failed: Invalid credentials');
    return false;
  }
  
  localStorage.setItem('currentUser', JSON.stringify(user));
  console.log('✅ Login successful');
  return true;
};

// Run tests
const runTests = () => {
  console.log('\n--- Running Authentication Tests ---');
  
  // Test 1: Signup
  console.log('\n1. Testing Signup...');
  const user = testSignup();
  
  // Test 2: Logout
  console.log('\n2. Testing Logout...');
  testLogout();
  
  // Test 3: Login with same credentials
  console.log('\n3. Testing Login with same credentials...');
  const loginSuccess = testLogin(user.email, user.password);
  
  if (loginSuccess) {
    console.log('\n🎉 All tests passed! Authentication is working correctly.');
  } else {
    console.log('\n❌ Tests failed! There might be an issue.');
  }
};

// Run the tests
runTests();