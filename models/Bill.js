const mongoose = require('mongoose');

const billSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  description: { type: String, trim: true },
  amount: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ['Unpaid', 'Paid'], default: 'Unpaid', trim: true },
  date: { type: String, trim: true },
}, { timestamps: true });

module.exports = mongoose.model('Bill', billSchema);