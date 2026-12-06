const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  category: { type: String, trim: true },
  quantity: { type: Number, default: 0, min: 0 },
  price: { type: Number, min: 0 },
  expiryDate: { type: String, trim: true },
}, { timestamps: true });

module.exports = mongoose.model('Medicine', medicineSchema);