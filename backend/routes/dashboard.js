const express = require('express');
const router  = express.Router();
const { pool } = require('../db/pool');
const authMiddleware = require('../auth/authMiddleware');

router.use(authMiddleware);

// ─── GET /dashboard-stats ──────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const [
      activeRes,
      expiredRes,
      totalMembersRes,
      todayRevenueRes,
      monthRevenueRes,
      allTimeRevenueRes,
      recentPaymentsRes,
      dailyRevenueRes,
      planDistRes,
    ] = await Promise.all([
      // Active members
      pool.query(`SELECT COUNT(*) FROM members WHERE end_date >= CURRENT_DATE`),
      // Expired members
      pool.query(`SELECT COUNT(*) FROM members WHERE end_date < CURRENT_DATE`),
      // Total members
      pool.query(`SELECT COUNT(*) FROM members`),
      // Today's revenue
      pool.query(`SELECT COALESCE(SUM(amount),0) AS total FROM payments WHERE payment_date::date = CURRENT_DATE`),
      // This month's revenue
      pool.query(`SELECT COALESCE(SUM(amount),0) AS total FROM payments WHERE DATE_TRUNC('month', payment_date) = DATE_TRUNC('month', NOW())`),
      // All-time revenue
      pool.query(`SELECT COALESCE(SUM(amount),0) AS total FROM payments`),
      // Recent 10 payments
      pool.query(`
        SELECT p.id, p.amount, p.method, p.payment_date,
               m.name AS member_name, m.phone AS member_phone, m.plan AS member_plan
        FROM payments p
        JOIN members m ON p.member_id = m.id
        ORDER BY p.payment_date DESC
        LIMIT 10
      `),
      // Daily revenue – last 30 days
      pool.query(`
        SELECT DATE(payment_date) AS date,
               SUM(amount)        AS revenue,
               COUNT(*)           AS transactions
        FROM payments
        WHERE payment_date >= NOW() - INTERVAL '30 days'
        GROUP BY DATE(payment_date)
        ORDER BY date ASC
      `),
      // Plan distribution
      pool.query(`
        SELECT plan, COUNT(*) AS count
        FROM members
        GROUP BY plan
      `),
    ]);

    res.json({
      stats: {
        activeMembers:    parseInt(activeRes.rows[0].count),
        expiredMembers:   parseInt(expiredRes.rows[0].count),
        totalMembers:     parseInt(totalMembersRes.rows[0].count),
        todayRevenue:     parseFloat(todayRevenueRes.rows[0].total),
        monthRevenue:     parseFloat(monthRevenueRes.rows[0].total),
        allTimeRevenue:   parseFloat(allTimeRevenueRes.rows[0].total),
      },
      recentPayments: recentPaymentsRes.rows,
      dailyRevenue:   dailyRevenueRes.rows,
      planDistribution: planDistRes.rows,
    });
  } catch (err) {
    console.error('GET /dashboard-stats error:', err);
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
});

module.exports = router;
