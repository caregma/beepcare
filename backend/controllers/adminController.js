const pool = require('../db');
const { v4: uuidv4 } = require('uuid');
const messagesController = require('./messagesController');

// Generate 4-digit codes for staff
const generateCodes = async (req, res) => {
  try {
    const { count = 10 } = req.body;

    if (count > 100) {
      return res.status(400).json({ error: 'Cannot generate more than 100 codes at once' });
    }

    const codes = [];
    for (let i = 0; i < count; i++) {
      codes.push(String(Math.floor(Math.random() * 10000)).padStart(4, '0'));
    }

    // Insert codes (will fail if duplicates exist, which is ok)
    const insertValues = codes
      .map((code) => `('${uuidv4()}', NULL, '${code}', true)`)
      .join(',');

    await pool.query(
      `INSERT INTO staff_codes (id, user_id, code, is_active) VALUES ${insertValues}
       ON CONFLICT DO NOTHING`
    );

    res.json({
      message: 'Codes generated',
      codes,
      count: codes.length,
    });
  } catch (err) {
    console.error('Generate codes error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Get all staff
const getAllStaff = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT u.id, u.first_name, u.last_name, u.is_active,
              r.name as role_name, c.name as clinic_name,
              sc.code, sc.is_active as code_active
       FROM users u
       LEFT JOIN roles r ON u.role_id = r.id
       LEFT JOIN clinics c ON u.clinic_id = c.id
       LEFT JOIN staff_codes sc ON u.id = sc.user_id
       WHERE u.is_admin = false
       ORDER BY u.first_name, u.last_name`
    );

    res.json({ staff: result.rows });
  } catch (err) {
    console.error('Get staff error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Add a staff member
const addStaff = async (req, res) => {
  try {
    const { first_name, last_name, role_id, clinic_id, phone_number } = req.body;

    if (!first_name || !last_name || !role_id || !clinic_id) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const userId = uuidv4();
    const code = String(Math.floor(Math.random() * 10000)).padStart(4, '0');

    // Create user
    await pool.query(
      `INSERT INTO users (id, first_name, last_name, role_id, clinic_id, phone_number, is_admin, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, false, true)`,
      [userId, first_name, last_name, role_id, clinic_id, phone_number || null]
    );

    // Create staff code
    await pool.query(
      `INSERT INTO staff_codes (id, user_id, code, is_active)
       VALUES ($1, $2, $3, true)`,
      [uuidv4(), userId, code]
    );

    res.json({
      message: 'Staff member added',
      staff: {
        id: userId,
        first_name,
        last_name,
        code,
      },
    });
  } catch (err) {
    console.error('Add staff error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Disable a staff member
const disableStaff = async (req, res) => {
  try {
    const { staff_id } = req.body;

    if (!staff_id) {
      return res.status(400).json({ error: 'Staff ID required' });
    }

    // Disable user and code
    await pool.query(`UPDATE users SET is_active = false WHERE id = $1`, [staff_id]);
    await pool.query(
      `UPDATE staff_codes SET is_active = false WHERE user_id = $1`,
      [staff_id]
    );

    res.json({ message: 'Staff member disabled' });
  } catch (err) {
    console.error('Disable staff error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Get message tracking/analytics
const getMessageTracking = async (req, res) => {
  try {
    const { message_id } = req.query;

    if (!message_id) {
      return res.status(400).json({ error: 'Message ID required' });
    }

    // Get message details
    const msgResult = await pool.query(
      `SELECT id, title, urgency_level, sent_at, sent_by_id FROM messages WHERE id = $1`,
      [message_id]
    );

    if (msgResult.rows.length === 0) {
      return res.status(404).json({ error: 'Message not found' });
    }

    const message = msgResult.rows[0];

    // Get recipient count
    const recipientResult = await pool.query(
      `SELECT COUNT(*) as total FROM message_recipients WHERE message_id = $1`,
      [message_id]
    );

    const totalRecipients = parseInt(recipientResult.rows[0].total);

    // Get acknowledged count
    const ackResult = await pool.query(
      `SELECT COUNT(*) as total FROM acknowledgments WHERE message_id = $1`,
      [message_id]
    );

    const acknowledgedCount = parseInt(ackResult.rows[0].total);

    // Get detailed acknowledgments
    const ackDetails = await pool.query(
      `SELECT u.id, u.first_name, u.last_name, a.response_text, a.acknowledged_at
       FROM acknowledgments a
       JOIN users u ON a.user_id = u.id
       WHERE a.message_id = $1
       ORDER BY a.acknowledged_at DESC`,
      [message_id]
    );

    // Get non-responders
    const nonResponders = await pool.query(
      `SELECT u.id, u.first_name, u.last_name, u.phone_number
       FROM message_recipients mr
       JOIN users u ON mr.recipient_id = u.id
       WHERE mr.message_id = $1
       AND NOT EXISTS (
         SELECT 1 FROM acknowledgments a
         WHERE a.message_id = $1 AND a.user_id = u.id
       )
       ORDER BY u.first_name, u.last_name`,
      [message_id]
    );

    const responseRate =
      totalRecipients > 0 ? ((acknowledgedCount / totalRecipients) * 100).toFixed(2) : 0;

    res.json({
      message,
      stats: {
        total_recipients: totalRecipients,
        acknowledged_count: acknowledgedCount,
        pending_count: totalRecipients - acknowledgedCount,
        response_rate: responseRate,
      },
      acknowledged: ackDetails.rows,
      pending: nonResponders.rows,
    });
  } catch (err) {
    console.error('Get tracking error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Get all messages with stats
const getAllMessages = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT m.id, m.title, m.urgency_level, m.sent_at,
              COUNT(DISTINCT mr.recipient_id) as total_recipients,
              COUNT(DISTINCT a.id) as acknowledged_count,
              u.first_name, u.last_name
       FROM messages m
       JOIN message_recipients mr ON m.id = mr.message_id
       JOIN users u ON m.sent_by_id = u.id
       LEFT JOIN acknowledgments a ON m.id = a.message_id
       GROUP BY m.id, m.title, m.urgency_level, m.sent_at, u.first_name, u.last_name
       ORDER BY m.sent_at DESC`
    );

    // Calculate response rates
    const messages = result.rows.map((m) => ({
      ...m,
      response_rate: m.total_recipients > 0 ? ((m.acknowledged_count / m.total_recipients) * 100).toFixed(2) : 0,
      pending_count: m.total_recipients - m.acknowledged_count,
    }));

    res.json({ messages });
  } catch (err) {
    console.error('Get messages error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Send reminder to non-responders
const sendReminder = async (req, res) => {
  try {
    const { message_id } = req.body;

    if (!message_id) {
      return res.status(400).json({ error: 'Message ID required' });
    }

    // Get non-responders
    const nonResponders = await pool.query(
      `SELECT u.id, u.phone_number, m.title
       FROM message_recipients mr
       JOIN users u ON mr.recipient_id = u.id
       JOIN messages m ON mr.message_id = m.id
       WHERE mr.message_id = $1
       AND NOT EXISTS (
         SELECT 1 FROM acknowledgments a
         WHERE a.message_id = $1 AND a.user_id = u.id
       )`,
      [message_id]
    );

    let remindersSent = 0;

    for (const user of nonResponders.rows) {
      // Log reminder sent
      await pool.query(
        `INSERT INTO reminders_sent (id, message_id, user_id) VALUES ($1, $2, $3)`,
        [uuidv4(), message_id, user.id]
      );

      // Send SMS
      if (user.phone_number) {
        const smsMessage = `[BeepCare Reminder] Please acknowledge: ${user.title}`;
        await messagesController.sendSMS(user.phone_number, smsMessage);
        remindersSent++;
      }
    }

    res.json({
      message: 'Reminders sent',
      reminders_sent: remindersSent,
    });
  } catch (err) {
    console.error('Send reminder error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Get clinics
const getClinics = async (req, res) => {
  try {
    const result = await pool.query(`SELECT id, name FROM clinics ORDER BY name`);
    res.json({ clinics: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Add clinic
const addClinic = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Clinic name required' });
    }

    const result = await pool.query(
      `INSERT INTO clinics (id, name) VALUES ($1, $2) RETURNING id, name`,
      [uuidv4(), name]
    );

    res.json({ clinic: result.rows[0] });
  } catch (err) {
    console.error('Add clinic error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Get roles
const getRoles = async (req, res) => {
  try {
    const result = await pool.query(`SELECT id, name FROM roles ORDER BY name`);
    res.json({ roles: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  generateCodes,
  getAllStaff,
  addStaff,
  disableStaff,
  getMessageTracking,
  getAllMessages,
  sendReminder,
  getClinics,
  addClinic,
  getRoles,
};
