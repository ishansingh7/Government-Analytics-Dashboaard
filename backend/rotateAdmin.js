const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');

async function rotate() {
  const email = process.env.SUPER_ADMIN_EMAIL?.trim() || 'superadmin@gov.com';
  const password = process.env.SUPER_ADMIN_PASSWORD;
  if (process.argv[2] !== email || !password || password.length < 16 || Buffer.byteLength(password) > 72) {
    throw new Error('Confirm the configured email as an argument and set a new password of at least 16 characters and at most 72 bytes.');
  }
  await connectDB();
  const admin = await User.findOne({ email, role: 'super_admin' });
  if (!admin) throw new Error('No matching super admin in the configured database.');
  if (await admin.matchPassword(password)) throw new Error('Choose a different password first.');
  admin.password = password;
  await admin.save();
  console.log('Super admin password updated.');
}

rotate().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());
