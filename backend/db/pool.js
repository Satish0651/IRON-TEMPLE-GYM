const { Pool, neonConfig } = require('@neondatabase/serverless');
const ws = require('ws');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

// Bypass SSL issues (common in restricted environments)
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

// Required for Node.js environments when using WebSockets
neonConfig.webSocketConstructor = ws;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }, 
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 15000,
});

pool.on('error', (err) => {
  console.error('❌ Unexpected pool error:', err);
});

const initDB = async () => {
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await pool.query(schema);

  // Seed default admin if not exists
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@amgym.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123';

  const existing = await pool.query('SELECT id FROM admins WHERE email = $1', [adminEmail]);
  if (existing.rows.length === 0) {
    const hash = await bcrypt.hash(adminPassword, 10);
    await pool.query(
      'INSERT INTO admins (email, password_hash, name) VALUES ($1, $2, $3)',
      [adminEmail, hash, 'IRON TEMPLE Admin']
    );
    console.log(`✅ Default admin created: ${adminEmail} / ${adminPassword}`);
  }
};

module.exports = { pool, initDB };
