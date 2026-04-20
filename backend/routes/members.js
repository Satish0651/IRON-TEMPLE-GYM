const express = require('express');
const router = express.Router();
const { pool } = require('../db/pool');
const { calculateEndDate, toDateString } = require('../services/memberService');
const authMiddleware = require('../auth/authMiddleware');
const { Parser } = require('json2csv');

router.use(authMiddleware);

// ─── GET /members ──────────────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { search = '', status = 'All', page = 1, limit = 50 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const params = [];
    let where = `WHERE 1=1`;
    let idx = 1;

    if (search) {
      where += ` AND (m.name ILIKE $${idx} OR m.phone ILIKE $${idx + 1})`;
      params.push(`%${search}%`, `%${search}%`);
      idx += 2;
    }
    if (status === 'Active')  where += ` AND m.end_date >= CURRENT_DATE`;
    if (status === 'Expired') where += ` AND m.end_date < CURRENT_DATE`;

    const countSql = `SELECT COUNT(*) FROM members m ${where}`;
    const dataSql  = `
      SELECT m.*,
        COALESCE(SUM(p.amount), 0) AS total_paid,
        COUNT(p.id)                AS payment_count,
        CASE WHEN m.end_date >= CURRENT_DATE THEN 'Active' ELSE 'Expired' END AS computed_status
      FROM members m
      LEFT JOIN payments p ON p.member_id = m.id
      ${where}
      GROUP BY m.id
      ORDER BY m.created_at DESC
      LIMIT $${idx} OFFSET $${idx + 1}
    `;

    const [countRes, dataRes] = await Promise.all([
      pool.query(countSql, params),
      pool.query(dataSql, [...params, parseInt(limit), offset]),
    ]);

    res.json({
      members: dataRes.rows,
      total: parseInt(countRes.rows[0].count),
      page: parseInt(page),
      totalPages: Math.ceil(parseInt(countRes.rows[0].count) / parseInt(limit)),
    });
  } catch (err) {
    console.error('GET /members error:', err);
    res.status(500).json({ error: 'Failed to fetch members' });
  }
});

// ─── POST /members ─────────────────────────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const { name, phone, age, plan, start_date } = req.body;
    if (!name || !phone || !age || !plan || !start_date) {
      return res.status(400).json({ error: 'All fields are required: name, phone, age, plan, start_date' });
    }
    if (!['Monthly', 'Quarterly', 'Yearly'].includes(plan)) {
      return res.status(400).json({ error: 'Plan must be Monthly, Quarterly, or Yearly' });
    }

    const endDate = calculateEndDate(start_date, plan);
    const { rows } = await pool.query(
      `INSERT INTO members (name, phone, age, plan, start_date, end_date)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [name.trim(), phone.trim(), parseInt(age), plan, start_date, toDateString(endDate)]
    );
    res.status(201).json({ message: 'Member added successfully', member: rows[0] });
  } catch (err) {
    console.error('POST /members error:', err);
    res.status(500).json({ error: 'Failed to create member' });
  }
});

// ─── GET /members/export/csv ───────────────────────────────────────────────────
router.get('/export/csv', async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT m.id, m.name, m.phone, m.age, m.plan,
             m.start_date, m.end_date,
             CASE WHEN m.end_date >= CURRENT_DATE THEN 'Active' ELSE 'Expired' END AS status,
             COALESCE(SUM(p.amount), 0) AS total_paid,
             m.created_at
      FROM members m
      LEFT JOIN payments p ON p.member_id = m.id
      GROUP BY m.id
      ORDER BY m.created_at DESC
    `);
    const fields = ['id','name','phone','age','plan','start_date','end_date','status','total_paid','created_at'];
    const csv = new Parser({ fields }).parse(rows);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="members_${Date.now()}.csv"`);
    res.send(csv);
  } catch (err) {
    res.status(500).json({ error: 'CSV export failed' });
  }
});

// ─── GET /members/:id ──────────────────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT m.*,
         COALESCE(SUM(p.amount), 0) AS total_paid,
         CASE WHEN m.end_date >= CURRENT_DATE THEN 'Active' ELSE 'Expired' END AS computed_status
       FROM members m
       LEFT JOIN payments p ON p.member_id = m.id
       WHERE m.id = $1
       GROUP BY m.id`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Member not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch member' });
  }
});

// ─── PUT /members/:id ──────────────────────────────────────────────────────────
router.put('/:id', async (req, res) => {
  try {
    const { name, phone, age, plan, start_date } = req.body;
    const { id } = req.params;

    // Get current member
    const current = await pool.query('SELECT * FROM members WHERE id = $1', [id]);
    if (!current.rows.length) return res.status(404).json({ error: 'Member not found' });
    const m = current.rows[0];

    const newPlan       = plan || m.plan;
    const newStartDate  = start_date || toDateString(m.start_date);
    let   newEndDate    = toDateString(m.end_date);

    // Recalculate end_date if plan or start_date changed
    if (plan || start_date) {
      newEndDate = toDateString(calculateEndDate(newStartDate, newPlan));
    }

    const { rows } = await pool.query(
      `UPDATE members SET
         name = $1, phone = $2, age = $3, plan = $4,
         start_date = $5, end_date = $6, updated_at = NOW()
       WHERE id = $7 RETURNING *`,
      [name || m.name, phone || m.phone, age || m.age, newPlan, newStartDate, newEndDate, id]
    );
    res.json({ message: 'Member updated', member: rows[0] });
  } catch (err) {
    console.error('PUT /members/:id error:', err);
    res.status(500).json({ error: 'Failed to update member' });
  }
});

module.exports = router;
