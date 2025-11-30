const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Mock data
let users = [];
let medicines = [];
let requests = [];

// Auth routes
app.post('/api/auth/register', (req, res) => {
  const { email, password, name, userType } = req.body;
  
  if (users.find(u => u.email === email)) {
    return res.status(400).json({ message: 'User already exists' });
  }
  
  const user = {
    id: Date.now().toString(),
    email,
    name,
    userType: userType || 'donor',
    points: 0,
    createdAt: new Date()
  };
  
  users.push(user);
  res.status(201).json({ message: 'User registered successfully', user });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  const user = users.find(u => u.email === email);
  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }
  
  res.json({ 
    message: 'Login successful', 
    user,
    token: 'mock-jwt-token'
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Mock server is running' });
});

// Medicine routes
app.get('/api/medicines', (req, res) => {
  res.json(medicines);
});

app.get('/api/medicines/search', (req, res) => {
  const query = req.query.q?.toString().toLowerCase() || '';
  const filtered = medicines.filter(med => 
    med.medicine_name?.toLowerCase().includes(query) ||
    med.generic_name?.toLowerCase().includes(query) ||
    med.category?.toLowerCase().includes(query)
  );
  res.json(filtered);
});

app.get('/api/medicines/expiring', (req, res) => {
  const today = new Date();
  const expiring = medicines.filter(med => {
    const expiry = new Date(med.expiry_date);
    const daysUntilExpiry = Math.floor((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry <= 90; // Medicines expiring within 90 days
  });
  res.json(expiring);
});

app.post('/api/medicines', (req, res) => {
  const medicine = {
    id: Date.now().toString(),
    ...req.body,
    createdAt: new Date()
  };
  medicines.push(medicine);
  
  // Award points to the donor
  const donor = users.find(u => u.id === req.body.donor_id);
  if (donor) {
    const pointsEarned = (req.body.quantity || 1) * 50;
    donor.points = (donor.points || 0) + pointsEarned;
  }
  
  res.status(201).json(medicine);
});

// User-specific routes
app.get('/api/donations/my', (req, res) => {
  // Return user's donations - empty for now
  res.json([]);
});

app.get('/api/requests/my', (req, res) => {
  // Return user's requests - empty for now
  res.json([]);
});

// Analytics routes
app.get('/api/analytics/dashboard/:userId', (req, res) => {
  res.json({
    totalMedicines: medicines.length,
    activeDonations: 0,
    peopleHelped: 0,
    expiringSoon: 0
  });
});

// AI prediction routes
app.get('/api/ai/predictions/expiry', (req, res) => {
  // Return empty predictions for now
  res.json([]);
});

app.listen(PORT, () => {
  console.log(`🚀 Mock server running on http://localhost:${PORT}`);
  console.log('📝 Available endpoints:');
  console.log('  POST /api/auth/register');
  console.log('  POST /api/auth/login');
  console.log('  GET  /api/health');
  console.log('  GET  /api/medicines');
  console.log('  GET  /api/medicines/search');
  console.log('  GET  /api/medicines/expiring');
  console.log('  POST /api/medicines');
  console.log('  GET  /api/donations/my');
  console.log('  GET  /api/requests/my');
  console.log('  GET  /api/analytics/dashboard/:userId');
  console.log('  GET  /api/ai/predictions/expiry');
});