const express = require('express');
const Medicine = require('../models/Medicine');
const auth = require('../middleware/auth');
const router = express.Router();

// Get all medicines
router.get('/', async (req, res) => {
  try {
    const { status, category, search } = req.query;
    let query = {};
    
    if (status) query.status = status;
    if (category) query.category = category;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { genericName: { $regex: search, $options: 'i' } }
      ];
    }

    const medicines = await Medicine.find(query)
      .populate('donatedBy', 'name email')
      .sort({ createdAt: -1 });
    
    res.json(medicines);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get medicine by ID
router.get('/:id', async (req, res) => {
  try {
    const medicine = await Medicine.findById(req.params.id)
      .populate('donatedBy', 'name email phone address');
    
    if (!medicine) {
      return res.status(404).json({ message: 'Medicine not found' });
    }
    
    res.json(medicine);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create new medicine donation
router.post('/', auth, async (req, res) => {
  try {
    const medicineData = {
      ...req.body,
      donatedBy: req.userId
    };
    
    const medicine = new Medicine(medicineData);
    await medicine.save();
    
    const populatedMedicine = await Medicine.findById(medicine._id)
      .populate('donatedBy', 'name email');
    
    res.status(201).json(populatedMedicine);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update medicine
router.put('/:id', auth, async (req, res) => {
  try {
    const medicine = await Medicine.findById(req.params.id);
    
    if (!medicine) {
      return res.status(404).json({ message: 'Medicine not found' });
    }
    
    if (medicine.donatedBy.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    const updatedMedicine = await Medicine.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).populate('donatedBy', 'name email');
    
    res.json(updatedMedicine);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete medicine
router.delete('/:id', auth, async (req, res) => {
  try {
    const medicine = await Medicine.findById(req.params.id);
    
    if (!medicine) {
      return res.status(404).json({ message: 'Medicine not found' });
    }
    
    if (medicine.donatedBy.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    await Medicine.findByIdAndDelete(req.params.id);
    res.json({ message: 'Medicine deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Search medicines by location
router.get('/nearby/:lat/:lng', async (req, res) => {
  try {
    const { lat, lng } = req.params;
    const radius = req.query.radius || 10; // km
    
    const medicines = await Medicine.find({
      status: 'available',
      'location.coordinates': {
        $near: {
          $geometry: { type: 'Point', coordinates: [lng, lat] },
          $maxDistance: radius * 1000
        }
      }
    }).populate('donatedBy', 'name email');
    
    res.json(medicines);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get expiring medicines
router.get('/expiring/:days', async (req, res) => {
  try {
    const days = parseInt(req.params.days) || 30;
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + days);
    
    const medicines = await Medicine.find({
      status: 'available',
      expiryDate: { $lte: expiryDate }
    }).populate('donatedBy', 'name email');
    
    res.json(medicines);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get medicine categories
router.get('/categories', async (req, res) => {
  try {
    const categories = await Medicine.distinct('category');
    res.json(categories.filter(cat => cat));
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get medicine statistics
router.get('/stats', async (req, res) => {
  try {
    const totalMedicines = await Medicine.countDocuments();
    const availableMedicines = await Medicine.countDocuments({ status: 'available' });
    const distributedMedicines = await Medicine.countDocuments({ status: 'distributed' });
    const expiringMedicines = await Medicine.countDocuments({
      status: 'available',
      expiryDate: { $lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) }
    });
    
    res.json({
      total: totalMedicines,
      available: availableMedicines,
      distributed: distributedMedicines,
      expiring: expiringMedicines
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;