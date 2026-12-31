const mongoose = require('mongoose');

function validateMongoUri(uri) {
  const prefix = 'mongodb+srv://';
  if (!uri?.trim()) throw new Error('Set MONGO_URI in backend/.env.');
  if (!uri.startsWith(prefix)) return;

  const authority = uri.slice(prefix.length).split(/[/?#]/, 1)[0];
  if (/:(?:<|%3c)(?:db_)?password(?:>|%3e)@/i.test(authority)) {
    throw new Error('Replace the password placeholder in backend/.env with the URL-encoded Atlas database user password, without angle brackets.');
  }
  const host = authority.slice(authority.lastIndexOf('@') + 1);
  if (!host || host === 'YOUR_ATLAS_HOST' || (!authority.includes('@') && !host.includes('.'))) {
    throw new Error('Missing Atlas hostname. In backend/.env, put the host from Atlas > Connect > Drivers after @ in MONGO_URI.');
  }
  if (host.includes(':')) {
    throw new Error('Remove the port from the hostname in MONGO_URI. mongodb+srv uses DNS to find the port.');
  }
}

const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI;
    validateMongoUri(uri);
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
module.exports.validateMongoUri = validateMongoUri;
