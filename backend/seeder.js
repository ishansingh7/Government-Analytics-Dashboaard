const mongoose = require('mongoose');
const dotenv = require('dotenv');
const ensureSuperAdmin = require('./config/ensureSuperAdmin');
const User = require('./models/User');
const Ministry = require('./models/Ministry');
const Complaint = require('./models/Complaint');

dotenv.config();

if (process.env.NODE_ENV === 'production' || !/^mongodb:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//.test(process.env.MONGO_URI || '')) {
  throw new Error('This destructive sample seeder is for local development only.');
}

// NOTE: Ministries should be created by a Super Admin through the API.
// This seeder will only create a default super admin and some citizen test users.

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected for Seeding...');

    if (!process.env.SUPER_ADMIN_PASSWORD?.trim()) throw new Error('Set SUPER_ADMIN_PASSWORD before seeding.');

    // Clear existing data
    await User.deleteMany();
    await Ministry.deleteMany();
    await Complaint.deleteMany();
    console.log('Database cleared.');

    await ensureSuperAdmin();

    // Create Citizens (optional for testing)
    const citizens = [];
    for (let i = 1; i <= 5; i++) {
      const citizen = await User.create({
        name: `Citizen User ${i}`,
        email: `citizen${i}@test.com`,
        password: 'citizen123',
        role: 'citizen'
      });
      citizens.push(citizen);
    }

    console.log('Seed data created: Super Admin and sample citizens.');

    console.log('Database successfully seeded with realistic test data!');
    process.exit();
  } catch (error) {
    console.error('Error with data import', error);
    process.exit(1);
  }
};

seedDatabase();
