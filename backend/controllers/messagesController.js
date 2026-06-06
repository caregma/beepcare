const pool = require('../db');
const twilio = require('twilio');
const { v4: uuidv4 } = require('uuid');

// Initialize Twilio only if credentials are valid
let twilioClient = null;
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_ACCOUNT_SID.startsWith('AC')) {
  try {
    twilioClient = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
  } catch (err) {
    console.log('Twilio not initialized - using local testing mode');
  }
}

// Send SMS notification via Twilio
const sendSMS = async (phoneNumber, message) => {
  try {
    if (!phoneNumber || !twilioClient || !process.env.TWILIO_PHONE_NUMBER) {
      console.log('Skipping SMS: Twilio not configured (local testing mode)');
      return;
    }

    await twilioClient.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phoneNumber,
    });
  } catch (err) {
    console.error('SMS error:', err.message);
  }
};

// Get all unacknowledged messages for a staff member
const getUnacknowledgedMessages = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT m.id, m.title, m.body, m.urgency_level, m.required_response, m.custom_response_text,
              m.complete_by_date, m.sent_at,
              u.first_name, u.last_name
       FROM messages m
       JOIN message_recipients mr ON m.id = mr.message_id
       JOIN users u ON m.sent_by_id = u.id
       WHERE mr.recipient_id = $1
       AND NOT EXISTS (
         SELECT 1 FROM acknowledgments a
         WHERE a.message_id = m.id AND a.user_id = $1
       )
       ORDER BY m.urgency_level DESC, m.sent_at DESC`,
      [req.user.id]
    );

    res.json({ messages: result.rows });
  } catch (err) {
    console.error('Get messages error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Get message history for a staff member
const getMessageHistory = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT m.id, m.title, m.body, m.urgency_level, m.required_response, m.custom_response_text,
              m.complete_by_date, m.sent_at,
              a.response_text, a.acknowledged_at,
              u.first_name, u.last_name
       FROM messages m
       JOIN message_recipients mr ON m.id = mr.message_id
       JOIN users u ON m.sent_by_id = u.id
       LEFT JOIN acknowledgments a ON m.id = a.message_id AND a.user_id = $1
       WHERE mr.recipient_id = $1 AND a.id IS NOT NULL
       ORDER BY a.acknowledged_at DESC`,
      [req.user.id]
    );

    res.json({ messages: result.rows });
  } catch (err) {
    console.error('Get history error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Acknowledge a message
const acknowledgeMessage = async (req, res) => {
  try {
    const { message_id, response_text } = req.body;

    if (!message_id) {
      return res.status(400).json({ error: 'Message ID required' });
    }

    // Check if already acknowledged
    const existing = await pool.query(
      `SELECT id FROM acknowledgments WHERE message_id = $1 AND user_id = $2`,
      [message_id, req.user.id]
    );

    if (existing.rows.length > 0) {
      return res.status(400).json({ error: 'Message already acknowledged' });
    }

    // Create acknowledgment
    const result = await pool.query(
      `INSERT INTO acknowledgments (id, message_id, user_id, response_text, acknowledged_at)
       VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
       RETURNING id, acknowledged_at`,
      [uuidv4(), message_id, req.user.id, response_text || null]
    );

    res.json({
      message: 'Message acknowledged',
      acknowledgment: result.rows[0],
    });
  } catch (err) {
    console.error('Acknowledge error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Send a message (admin only)
const sendMessage = async (req, res) => {
  try {
    const {
      title,
      body,
      urgency_level,
      required_response,
      custom_response_text,
      complete_by_date,
      send_to_roles,
      send_to_clinics,
      send_to_specific_users,
    } = req.body;

    if (!title || !body || !urgency_level || !required_response) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Create message
    const messageId = uuidv4();
    await pool.query(
      `INSERT INTO messages (id, title, body, urgency_level, required_response, custom_response_text, complete_by_date, sent_by_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        messageId,
        title,
        body,
        urgency_level,
        required_response,
        custom_response_text || null,
        complete_by_date || null,
        req.user.id,
      ]
    );

    // Determine recipients
    let recipients = [];

    if (send_to_specific_users && send_to_specific_users.length > 0) {
      // Specific users
      recipients = send_to_specific_users;
    } else {
      // Get users by role and/or clinic
      let query = `SELECT id FROM users WHERE is_active = true`;
      const params = [];

      if (send_to_roles && send_to_roles.length > 0) {
        query += ` AND role_id = ANY($${params.length + 1})`;
        params.push(send_to_roles);
      }

      if (send_to_clinics && send_to_clinics.length > 0) {
        query += ` AND clinic_id = ANY($${params.length + 1})`;
        params.push(send_to_clinics);
      }

      const result = await pool.query(query, params);
      recipients = result.rows.map((r) => r.id);
    }

    // Add recipients
    const insertValues = recipients
      .map((userId) => `('${uuidv4()}', '${messageId}', '${userId}')`)
      .join(',');

    if (recipients.length > 0) {
      await pool.query(
        `INSERT INTO message_recipients (id, message_id, recipient_id) VALUES ${insertValues}`
      );
    }

    // Send SMS notifications
    const userPhones = await pool.query(
      `SELECT id, phone_number FROM users WHERE id = ANY($1) AND phone_number IS NOT NULL`,
      [recipients]
    );

    const smsMessage = `[BeepCare] ${urgency_level.toUpperCase()}: ${title}. Check your app to respond.`;

    for (const user of userPhones.rows) {
      sendSMS(user.phone_number, smsMessage);
    }

    res.json({
      message: 'Message sent',
      message_id: messageId,
      recipients_count: recipients.length,
    });
  } catch (err) {
    console.error('Send message error:', err);
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  getUnacknowledgedMessages,
  getMessageHistory,
  acknowledgeMessage,
  sendMessage,
};
