const cron = require('node-cron');
const { pool } = require('../db/pool');
const { sendExpiryReminder } = require('../services/smsService');

const start = () => {
  // Runs every day at 9:00 AM IST
  cron.schedule(
    '0 9 * * *',
    async () => {
      console.log(`\n⏰ [${new Date().toISOString()}] Running expiry reminder job...`);
      try {
        const { rows } = await pool.query(`
          SELECT * FROM members
          WHERE end_date = CURRENT_DATE + INTERVAL '2 days'
        `);

        console.log(`   Found ${rows.length} member(s) expiring in 2 days`);

        for (const member of rows) {
          const result = await sendExpiryReminder(member.name, member.phone, member.end_date);
          console.log(`   📱 Reminder → ${member.name} (${member.phone}): ${result.success ? 'sent' : 'failed'}`);
        }
      } catch (err) {
        console.error('❌ Expiry reminder job failed:', err.message);
      }
    },
    { timezone: 'Asia/Kolkata' }
  );

  console.log('⏰ Expiry reminder scheduled: daily at 09:00 IST');
};

module.exports = { start };
