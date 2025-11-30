const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema({
  name: { type: String, required: true },
  genericName: String,
  manufacturer: String,
  batchNumber: String,
  quantity: { type: Number, required: true },
  unit: { type: String, default: 'tablets' },
  expiryDate: { type: Date, required: true },
  donatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { 
    type: String, 
    enum: ['available', 'reserved', 'distributed', 'expired'], 
    default: 'available' 
  },
  category: String,
  description: String,
  imageUrl: String,
  location: {
    address: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  reservedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  reservedAt: Date,
  distributedAt: Date
}, { timestamps: true });

medicineSchema.index({ location: '2dsphere' });
medicineSchema.index({ expiryDate: 1 });
medicineSchema.index({ status: 1 });

module.exports = mongoose.model('Medicine', medicineSchema);