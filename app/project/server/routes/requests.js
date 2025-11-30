const express = require('express');
const Request = require('../models/Request');
const Medicine = require('../models/Medicine');
const auth = require('../middleware/auth');
const router = express.Router();

// Get all requests
router.get('/', auth, async (req, res) => {
  try {
    const requests = await Request.find()
      .populate('requestedBy', 'name email')
      .populate('medicine', 'name quantity expiryDate')
      .sort({ createdAt: -1 });
    
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get user's requests
router.get('/my-requests', auth, async (req, res) => {
  try {
    const requests = await Request.find({ requestedBy: req.userId })
      .populate('medicine', 'name quantity expiryDate donatedBy')
      .sort({ createdAt: -1 });
    
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create new request
router.post('/', auth, async (req, res) => {
  try {
    const { medicine, quantity, urgency, reason } = req.body;
    
    const medicineDoc = await Medicine.findById(medicine);
    if (!medicineDoc) {
      return res.status(404).json({ message: 'Medicine not found' });
    }
    
    if (medicineDoc.status !== 'available') {
      return res.status(400).json({ message: 'Medicine not available' });
    }
    
    const request = new Request({
      requestedBy: req.userId,
      medicine,
      quantity,
      urgency,
      reason
    });
    
    await request.save();
    
    const populatedRequest = await Request.findById(request._id)
      .populate('requestedBy', 'name email')
      .populate('medicine', 'name quantity expiryDate');
    
    res.status(201).json(populatedRequest);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update request status
router.put('/:id/status', auth, async (req, res) => {
  try {
    const { status, notes } = req.body;
    
    const request = await Request.findById(req.params.id)
      .populate('medicine');
    
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }
    
    // Only medicine owner can approve/reject requests
    if (request.medicine.donatedBy.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    request.status = status;
    request.notes = notes;
    
    if (status === 'approved') {
      request.approvedBy = req.userId;
      request.approvedAt = new Date();
      
      // Reserve the medicine
      await Medicine.findByIdAndUpdate(request.medicine._id, {
        status: 'reserved',
        reservedBy: request.requestedBy,
        reservedAt: new Date()
      });
    }
    
    if (status === 'completed') {
      request.completedAt = new Date();
      
      // Mark medicine as distributed
      await Medicine.findByIdAndUpdate(request.medicine._id, {
        status: 'distributed',
        distributedAt: new Date()
      });
    }
    
    await request.save();
    
    const updatedRequest = await Request.findById(request._id)
      .populate('requestedBy', 'name email')
      .populate('medicine', 'name quantity expiryDate');
    
    res.json(updatedRequest);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;