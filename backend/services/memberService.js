/**
 * Member business logic helpers
 */

const PLAN_DAYS = {
  Monthly: 30,
  Quarterly: 90,
  Yearly: 365,
};

/**
 * Auto-calculate end date based on plan and start date
 * @param {string|Date} startDate
 * @param {string} plan - Monthly | Quarterly | Yearly
 * @returns {Date}
 */
const calculateEndDate = (startDate, plan) => {
  const days = PLAN_DAYS[plan];
  if (!days) throw new Error(`Invalid plan: ${plan}. Use Monthly, Quarterly, or Yearly.`);

  const start = new Date(startDate);
  start.setDate(start.getDate() + days);
  return start;
};

/**
 * Get plan duration in days
 */
const getPlanDays = (plan) => {
  const days = PLAN_DAYS[plan];
  if (!days) throw new Error(`Invalid plan: ${plan}`);
  return days;
};

/**
 * Compute member status from end_date
 */
const getMemberStatus = (endDate) => {
  return new Date(endDate) >= new Date() ? 'Active' : 'Expired';
};

/**
 * Format date as YYYY-MM-DD string
 */
const toDateString = (date) => {
  return new Date(date).toISOString().split('T')[0];
};

module.exports = { calculateEndDate, getPlanDays, getMemberStatus, toDateString };
