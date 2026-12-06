require('dotenv').config();

const cors = require('cors');
const express = require('express');
const mongoose = require('mongoose');
const dns = require('node:dns');

const authRoutes = require('./routes/auth');
const statsRoutes = require('./routes/stats');
const crudRouter = require('./utils/crudRouter');
const Patient = require('./models/Patient');
const Doctor = require('./models/Doctor');
const Appointment = require('./models/Appointment');
const MedicalRecord = require('./models/MedicalRecord');
const Medicine = require('./models/Medicine');
const Bill = require('./models/Bill');

const app = express();

app.use(cors());
app.use(express.json());
app.use((req, res, next) => {
  const startedAt = Date.now();
  console.log(`--> ${req.method} ${req.originalUrl}`);
  res.on('finish', () => {
    console.log(`<-- ${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - startedAt}ms`);
  });
  next();
});

app.get('/', (req, res) => res.send('CareClinic API is running'));
app.use('/api/auth', authRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/patients', crudRouter(Patient));
app.use('/api/doctors', crudRouter(Doctor));
app.use('/api/appointments', crudRouter(Appointment, 'patient doctor'));
app.use('/api/records', crudRouter(MedicalRecord, 'patient doctor'));
app.use('/api/medicines', crudRouter(Medicine));
app.use('/api/billing', crudRouter(Bill, 'patient'));

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  const status = error.name === 'ValidationError' || error.name === 'CastError'
    ? 400
    : error.status || 500;
  res.status(status).json({ message: status === 500 ? 'Something went wrong' : error.message });
});

const port = process.env.PORT || 5000;
const dnsServers = (process.env.DNS_SERVERS || '')
  .split(',')
  .map((server) => server.trim())
  .filter(Boolean);

if (dnsServers.length > 0) {
  dns.setServers(dnsServers);
  console.log(`Using configured DNS servers: ${dnsServers.join(', ')}`);
}

if (!process.env.MONGO_URI) {
  console.error('MONGO_URI is missing. Add it to backend/.env before starting the API.');
  process.exit(1);
}

if (!process.env.JWT_SECRET) {
  console.warn('JWT_SECRET is empty. Login will not be able to create a token.');
}

console.log('Connecting to MongoDB...');
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected.');
    const server = app.listen(port, () => {
      console.log(`CareClinic API listening on http://localhost:${port}`);
    });
    server.on('error', (error) => {
      console.error(`Could not start HTTP server: ${error.message}`);
      process.exit(1);
    });
  })
  .catch((error) => {
    console.error('Could not connect to MongoDB:', error.message);
    process.exit(1);
  });