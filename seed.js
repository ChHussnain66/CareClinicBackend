require('dotenv').config();

const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const dns = require('node:dns');
const Patient = require('./models/Patient');
const Doctor = require('./models/Doctor');
const Medicine = require('./models/Medicine');
const User = require('./models/User');

const dnsServers = (process.env.DNS_SERVERS || '')
  .split(',')
  .map((server) => server.trim())
  .filter(Boolean);

if (dnsServers.length > 0) {
  dns.setServers(dnsServers);
  console.log(`Using configured DNS servers: ${dnsServers.join(', ')}`);
}

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);

  if (!await User.exists({ username: 'admin' })) {
    const password = await bcrypt.hash('clinic123', 10);
    await User.create({ username: 'admin', password });
  }

  if (await Patient.countDocuments() === 0) {
    await Patient.insertMany([
      { name: 'Ayesha Khan', age: 29, gender: 'Female', phone: '0300-1234567', address: 'Lahore' },
      { name: 'Hamza Ahmed', age: 42, gender: 'Male', phone: '0312-7654321', address: 'Karachi' },
    ]);
    await Doctor.insertMany([
      { name: 'Dr. Sana Malik', specialization: 'Family Medicine', phone: '0321-1112233', fee: 1500 },
      { name: 'Dr. Bilal Hussain', specialization: 'Cardiology', phone: '0333-4455667', fee: 2500 },
    ]);
    await Medicine.insertMany([
      { name: 'Paracetamol', category: 'Pain relief', quantity: 120, price: 20, expiryDate: '2027-12-31' },
      { name: 'Cetirizine', category: 'Allergy', quantity: 75, price: 35, expiryDate: '2027-08-31' },
    ]);
  }

  console.log('CareClinic demo data is ready.');
  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error('Could not seed the database:', error.message);
  await mongoose.disconnect();
  process.exit(1);
});