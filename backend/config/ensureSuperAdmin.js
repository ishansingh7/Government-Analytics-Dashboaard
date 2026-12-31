const User = require('../models/User');

async function ensureSuperAdmin() {
  const role = 'super_admin';
  if (await User.exists({ role })) return;

  const email = process.env.SUPER_ADMIN_EMAIL?.trim() || 'superadmin@gov.com';
  const password = process.env.SUPER_ADMIN_PASSWORD;
  if (!password?.trim()) {
    throw new Error('Set SUPER_ADMIN_PASSWORD in backend/.env to create the first super admin.');
  }

  // Wait for the unique email index before concurrent servers attempt creation.
  await User.init();
  try {
    // User.create runs the model's password hashing hook.
    await User.create({ name: 'Super Admin', email, password, role });
    console.log('Created the first super admin.');
  } catch (error) {
    if (error.code !== 11000) throw error;
    if (await User.exists({ email, role })) return;
    throw new Error('Admin email already belongs to another user. Set a different SUPER_ADMIN_EMAIL in backend/.env.');
  }
}

module.exports = ensureSuperAdmin;
