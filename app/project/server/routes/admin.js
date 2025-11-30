const express = require('express');
const User = require('../models/User');
const Medicine = require('../models/Medicine');
const Request = require('../models/Request');
const auth = require('../middleware/auth');
const router = express.Router();

// Admin middleware
const adminAuth = async (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

// Get all users
router.get('/users', auth, adminAuth, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get system statistics
router.get('/stats', auth, adminAuth, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalDonors = await User.countDocuments({ role: 'donor' });
    const totalRecipients = await User.countDocuments({ role: 'recipient' });
    const totalMedicines = await Medicine.countDocuments();
    const availableMedicines = await Medicine.countDocuments({ status: 'available' });
    const distributedMedicines = await Medicine.countDocuments({ status: 'distributed' });
    const totalRequests = await Request.countDocuments();
    const pendingRequests = await Request.countDocuments({ status: 'pending' });
    
    res.json({
      users: { total: totalUsers, donors: totalDonors, recipients: totalRecipients },
      medicines: { total: totalMedicines, available: availableMedicines, distributed: distributedMedicines },
      requests: { total: totalRequests, pending: pendingRequests }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update user status
router.put('/users/:id/status', auth, adminAuth, async (req, res) => {
  try {
    const { verified } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { verified },
      { new: true }
    ).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;