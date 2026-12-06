const express = require('express');
const auth = require('../middleware/auth');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const Medicine = require('../models/Medicine');
const Bill = require('../models/Bill');

const router = express.Router();
router.use(auth);

router.get('/', async (req, res, next) => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const [
      patients,
      doctors,
      todayAppointments,
      medicineTotals,
      appointmentRows,
      billingRows,
      recentPatients,
      upcomingAppointments,
    ] = await Promise.all([
      Patient.countDocuments(),
      Doctor.countDocuments(),
      Appointment.countDocuments({ date: today }),
      Medicine.aggregate([{ $group: { _id: null, total: { $sum: '$quantity' } } }]),
      Appointment.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Bill.aggregate([{ $group: { _id: '$status', total: { $sum: '$amount' } } }]),
      Patient.find().sort({ createdAt: -1 }).limit(5),
      Appointment.find({ date: { $gte: today }, status: 'Scheduled' })
        .sort({ date: 1, time: 1 })
        .limit(5)
        .populate('patient doctor'),
    ]);

    const appointmentsByStatus = { Scheduled: 0, Completed: 0, Cancelled: 0 };
    appointmentRows.forEach(({ _id, count }) => {
      if (_id in appointmentsByStatus) appointmentsByStatus[_id] = count;
    });

    const billing = { Paid: 0, Unpaid: 0 };
    billingRows.forEach(({ _id, total }) => {
      if (_id in billing) billing[_id] = total;
    });

    res.json({
      patients,
      doctors,
      todayAppointments,
      medicineUnits: medicineTotals[0]?.total || 0,
      appointmentsByStatus,
      billing,
      recentPatients,
      upcomingAppointments,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;