require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const connectDB = require('./config/db');
const User = require('./models/User');
const Doctor = require('./models/Doctor');
const Appointment = require('./models/Appointment');

const doctorsToSeed = [
  {
    name: 'Dr. Asha Sharma',
    specialization: 'General Physician',
    consultationFee: 500,
  },
  {
    name: 'Dr. Kabir Shah',
    specialization: 'Cardiologist',
    consultationFee: 1200,
  },
  {
    name: 'Dr. Neha Patel',
    specialization: 'Dermatologist',
    consultationFee: 800,
  },
  {
    name: 'Dr. Arjun Rao',
    specialization: 'Pediatrician',
    consultationFee: 600,
    isAvailable: false,
  },
  {
    name: 'Dr. Meera Iyer',
    specialization: 'Orthopedic',
    consultationFee: 1000,
  },
];

const usersToSeed = [
  {
    name: 'MediSlot Patient',
    email: 'patient@medislot.com',
    phone: '9876543210',
    role: 'patient',
  },
  {
    name: 'MediSlot Doctor',
    email: 'doctor@medislot.com',
    phone: '9876543211',
    role: 'doctor',
  },
  {
    name: 'MediSlot Admin',
    email: 'admin@medislot.com',
    phone: '9876543212',
    role: 'admin',
  },
];

async function seedDatabase() {
  await connectDB();

  try {
    await Promise.all([User.init(), Doctor.init(), Appointment.init()]);

    await Doctor.deleteMany({});
    const doctors = await Doctor.insertMany(doctorsToSeed);
    console.log(
      'Seeded doctors:',
      doctors.map(({ _id, specialization }) => ({ id: _id, specialization }))
    );

    const users = [];
    for (const userData of usersToSeed) {
      const password = await bcrypt.hash('Pass@123', 10);
      const user = await User.findOneAndUpdate(
        { email: userData.email },
        { $set: { ...userData, password } },
        {
          upsert: true,
          new: true,
          runValidators: true,
          setDefaultsOnInsert: true,
        }
      ).select('_id');

      users.push({ id: user._id, email: userData.email });
    }

    console.log('Seeded users:', users);
  } finally {
    await mongoose.disconnect();
  }
}

seedDatabase().catch((error) => {
  console.error('Seeding failed:', error);
  process.exitCode = 1;
});
