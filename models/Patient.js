const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  age: { type: Number, min: 0, max: 120 },
  gender: { type: String, enum: ['Male', 'Female', 'Other'], default: 'Male', trim: true },
  phone: { type: String, trim: true },
  address: { type: String, trim: true },
}, { timestamps: true });

module.exports = mongoose.model('Patient', patientSchema);