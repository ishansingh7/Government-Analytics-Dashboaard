const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const ensureSuperAdmin = require('./config/ensureSuperAdmin');
const authRoutes = require('./routes/authRoutes');
const ministryRoutes = require('./routes/ministryRoutes');
const complaintRoutes = require('./routes/complaintRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const projectRoutes = require('./routes/projectRoutes');

const app = express();

// Middleware
const origins = process.env.FRONTEND_URL
  ? [new URL(process.env.FRONTEND_URL).origin]
  : ['http://localhost:5173', 'http://127.0.0.1:5173'];
app.use(cors({ origin: origins }));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.get('/health', (req, res) => {
  const ready = mongoose.connection.readyState === 1;
  res.status(ready ? 200 : 503).json({ ready });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/ministries', ministryRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/analytics', analyticsRoutes);

// Basic route for testing
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to Government Complaint Analytics Dashboard API' });
});

const PORT = process.env.PORT || 5000;

const required = ['MONGO_URI', 'JWT_SECRET'];
if (process.env.NODE_ENV === 'production') required.push('FRONTEND_URL');
const missing = required.filter(key => !process.env[key]?.trim());
if (missing.length) {
  console.error(`Set ${missing.join(' and ')} in backend/.env or the environment.`);
  process.exit(1);
}

async function startServer() {
  await connectDB();
  await ensureSuperAdmin();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer().catch(error => {
  console.error('Server startup failed:', error.message);
  process.exit(1);
});
