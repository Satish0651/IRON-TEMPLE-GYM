const express = require('express');
const router = express.Router();
const { pool } = require('../db/pool');
const { calculateEndDate, toDateString } = require('../services/memberService');
const { sendMembershipConfirmation } = require('../services/smsService');
const authMiddleware = require('../auth/authMiddleware');
const { Parser } = require('json2csv');

router.use(authMiddleware);

// ─── GET /payments ─────────────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { start_date, end_date, member_id, page = 1, limit = 50 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const params = [];
    let where = 'WHERE 1=1';
    let idx = 1;

    if (start_date) {
      where += ` AND p.payment_date::date >= $${idx++}`;
      params.push(start_date);
    }
    if (end_date) {
      where += ` AND p.payment_date::date <= $${idx++}`;
      params.push(end_date);
    }
    if (member_id) {
      where += ` AND p.member_id = $${idx++}`;
      params.push(parseInt(member_id));
    }

    const { rows } = await pool.query(
      `SELECT p.*, m.name AS member_name, m.phone AS member_phone, m.plan AS member_plan
       FROM payments p
       JOIN members m ON p.member_id = m.id
       ${where}
       ORDER BY p.payment_date DESC
       LIMIT $${idx} OFFSET $${idx + 1}`,
      [...params, parseInt(limit), offset]
    );

    const countRes = await pool.query(
      `SELECT COUNT(*) FROM payments p ${where}`, params
    );

    res.json({
      payments: rows,
      total: parseInt(countRes.rows[0].count),
      page: parseInt(page),
    });
  } catch (err) {
    console.error('GET /payments error:', err);
    res.status(500).json({ error: 'Failed to fetch payments' });
  }
});

// ─── POST /payments ────────────────────────────────────────────────────────────
router.post('/', async (req, res) => {
  const client = await pool.connect();
  try {
    const { member_id, amount, method } = req.body;

    if (!member_id || !amount || !method) {
      return res.status(400).json({ error: 'member_id, amount, and method are required' });
    }
    if (!['Cash', 'UPI', 'Card'].includes(method)) {
      return res.status(400).json({ error: 'method must be Cash, UPI, or Card' });
    }
    if (parseFloat(amount) <= 0) {
      return res.status(400).json({ error: 'Amount must be greater than 0' });
    }

    await client.query('BEGIN');

    // Get member
    const memberRes = await client.query('SELECT * FROM members WHERE id = $1', [member_id]);
    if (!memberRes.rows.length) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Member not found' });
    }
    const member = memberRes.rows[0];

    // Extend from today if expired, else from current end_date
    const baseDate = new Date(member.end_date) >= new Date()
      ? new Date(member.end_date)
      : new Date();
    const newEndDate = calculateEndDate(toDateString(baseDate), member.plan);

    // Record payment
    const paymentRes = await client.query(
      `INSERT INTO payments (member_id, amount, method) VALUES ($1, $2, $3) RETURNING *`,
      [member_id, parseFloat(amount), method]
    );

    // Update member end_date
    const memberUpdated = await client.query(
      `UPDATE members SET end_date = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
      [toDateString(newEndDate), member_id]
    );

    await client.query('COMMIT');

    // Fire-and-forget SMS
    sendMembershipConfirmation(member.name, member.phone, newEndDate).catch(console.error);

    res.status(201).json({
      message: 'Payment recorded. Membership extended.',
      payment: paymentRes.rows[0],
      member: memberUpdated.rows[0],
    });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('POST /payments error:', err);
    res.status(500).json({ error: 'Failed to process payment' });
  } finally {
    client.release();
  }
});

// ─── GET /payments/export/csv ──────────────────────────────────────────────────
router.get('/export/csv', async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT p.id, m.name AS member_name, m.phone, m.plan,
             p.amount, p.method, p.payment_date
      FROM payments p
      JOIN members m ON p.member_id = m.id
      ORDER BY p.payment_date DESC
    `);
    const fields = ['id','member_name','phone','plan','amount','method','payment_date'];
    const csv = new Parser({ fields }).parse(rows);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="payments_${Date.now()}.csv"`);
    res.send(csv);
  } catch (err) {
    res.status(500).json({ error: 'CSV export failed' });
  }
});

module.exports = router;
