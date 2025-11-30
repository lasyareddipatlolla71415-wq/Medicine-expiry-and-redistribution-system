const express = require('express');
const User = require('../models/User');
const Medicine = require('../models/Medicine');
const auth = require('../middleware/auth');
const router = express.Router();

// Get user profile
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update user profile
router.put('/profile', auth, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.userId,
      req.body,
      { new: true }
    ).select('-password');
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get user's donations
router.get('/donations', auth, async (req, res) => {
  try {
    const donations = await Medicine.find({ donatedBy: req.userId })
      .sort({ createdAt: -1 });
    
    res.json(donations);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get user dashboard stats
router.get('/dashboard', auth, async (req, res) => {
  try {
    const Request = require('../models/Request');
    
    const totalDonations = await Medicine.countDocuments({ donatedBy: req.userId });
    const activeDonations = await Medicine.countDocuments({ donatedBy: req.userId, status: 'available' });
    const distributedDonations = await Medicine.countDocuments({ donatedBy: req.userId, status: 'distributed' });
    const pendingRequests = await Request.countDocuments({ requestedBy: req.userId, status: 'pending' });
    
    res.json({
      totalDonations,
      activeDonations,
      distributedDonations,
      pendingRequests
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;