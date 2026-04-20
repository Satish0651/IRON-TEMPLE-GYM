require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { initDB } = require('./db/pool');
const authRoutes = require('./auth/authRoutes');
const memberRoutes = require('./routes/members');
const paymentRoutes = require('./routes/payments');
const dashboardRoutes = require('./routes/dashboard');
const expiryReminder = require('./jobs/expiryReminder');

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Health check & Root ───────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.send('<h1>🏛️ IRON TEMPLE API is LIVE</h1><p>The backend is running successfully.</p>');
});

app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'IRON TEMPLE API is running', timestamp: new Date() });
});

// ─── Routes ────────────────────────────────────────────────────────────────────
app.use('/auth', authRoutes);
app.use('/members', memberRoutes);
app.use('/payments', paymentRoutes);
app.use('/dashboard-stats', dashboardRoutes);

// ─── 404 Handler ──────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// ─── Global Error Handler ──────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.stack);
  res.status(500).json({ error: 'Internal server error', message: err.message });
});

// ─── Start Server ──────────────────────────────────────────────────────────────
const start = async () => {
  try {
    await initDB();
    console.log('✅ Database initialized');

    app.listen(PORT, () => {
      console.log(`🚀 AMGYM API running on http://localhost:${PORT}`);
      console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
    });

    // Start cron job for expiry reminders
    expiryReminder.start();
    console.log('⏰ Expiry reminder cron job started');
  } catch (err) {
    console.error('❌ Failed to start server:', err);
    process.exit(1);
  }
};

start();
