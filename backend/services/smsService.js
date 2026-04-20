const axios = require('axios');

const MSG91_BASE_URL = 'https://api.msg91.com/api/sendhttp.php';

/**
 * Send SMS via MSG91 transactional route
 * @param {string} phone - Mobile number (digits only, e.g. 9876543210)
 * @param {string} message - SMS text (max 160 chars for 1 part)
 */
const sendSMS = async (phone, message) => {
  const apiKey = process.env.MSG91_API_KEY;

  if (!apiKey) {
    console.warn('⚠️  MSG91_API_KEY not set — SMS skipped (mock mode)');
    console.log(`📱 [SMS MOCK] → ${phone}: ${message}`);
    return { success: true, mock: true };
  }

  // Normalize: strip non-digits and prepend country code
  const digits = phone.replace(/\D/g, '');
  const mobile = digits.startsWith('91') ? digits : `91${digits}`;

  try {
    const { data } = await axios.get(MSG91_BASE_URL, {
      params: {
        authkey:  apiKey,
        mobiles:  mobile,
        message:  message,
        route:    '4',              // Transactional route
        sender:   process.env.MSG91_SENDER_ID || 'AMGYM',
        country:  '91',
        unicode:  '0',
      },
      timeout: 8000,
    });

    console.log(`✅ SMS sent to ${mobile}. Response:`, data);
    return { success: true, response: data };
  } catch (err) {
    console.error(`❌ SMS failed to ${mobile}:`, err.message);
    return { success: false, error: err.message };
  }
};

/**
 * Membership activation / payment confirmation SMS
 */
const sendMembershipConfirmation = async (name, phone, endDate) => {
  const formatted = new Date(endDate).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'long', year: 'numeric',
  });
  const msg = `Hi ${name}, your gym membership is active till ${formatted}. Thank you! – AMGYM`;
  return sendSMS(phone, msg);
};

/**
 * Expiry reminder SMS (sent 2 days before expiry)
 */
const sendExpiryReminder = async (name, phone, endDate) => {
  const formatted = new Date(endDate).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'long', year: 'numeric',
  });
  const msg = `Hi ${name}, your AMGYM membership expires on ${formatted}. Renew now to keep your streak! – AMGYM`;
  return sendSMS(phone, msg);
};

module.exports = { sendSMS, sendMembershipConfirmation, sendExpiryReminder };
