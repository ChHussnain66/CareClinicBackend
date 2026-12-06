const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  specialization: { type: String, trim: true },
  phone: { type: String, trim: true },
  email: { type: String, trim: true },
  fee: { type: Number, min: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Doctor', doctorSchema);