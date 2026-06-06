const pool = require('../db');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

// Staff login with 4-digit code
const staffLogin = async (req, res) => {
  try {
    const { code } = req.body;

    if (!code || code.length !== 4) {
      return res.status(400).json({ error: 'Invalid code format' });
    }

    const result = await pool.query(
      `SELECT u.id, u.first_name, u.last_name, u.clinic_id, u.role_id, u.is_active, u.is_admin
       FROM users u
       JOIN staff_codes sc ON u.id = sc.user_id
       WHERE sc.code = $1 AND sc.is_active = true AND u.is_active = true`,
      [code]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid code' });
    }

    const user = result.rows[0];
    const token = jwt.sign(
      { id: user.id, is_admin: user.is_admin },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        first_name: user.first_name,
        last_name: user.last_name,
        clinic_id: user.clinic_id,
        role_id: user.role_id,
      },
    });
  } catch (err) {
    console.error('Staff login error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Check if staff needs to complete profile
const checkProfile = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, first_name, last_name, clinic_id, role_id
       FROM users WHERE id = $1`,
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = result.rows[0];
    const hasProfile = user.first_name && user.last_name && user.clinic_id && user.role_id;

    res.json({ hasProfile, user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Complete staff profile
const completeProfile = async (req, res) => {
  try {
    const { first_name, last_name, role_id, clinic_id, phone_number } = req.body;

    if (!first_name || !last_name || !role_id || !clinic_id) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const result = await pool.query(
      `UPDATE users
       SET first_name = $1, last_name = $2, role_id = $3, clinic_id = $4, phone_number = $5, updated_at = CURRENT_TIMESTAMP
       WHERE id = $6
       RETURNING id, first_name, last_name, clinic_id, role_id`,
      [first_name, last_name, role_id, clinic_id, phone_number, req.user.id]
    );

    res.json({
      message: 'Profile completed',
      user: result.rows[0],
    });
  } catch (err) {
    console.error('Complete profile error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Admin login with email/password
const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    const result = await pool.query(
      `SELECT id, password_hash, user_id FROM admin_accounts WHERE email = $1 AND is_active = true`,
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const admin = result.rows[0];
    const isValid = await bcrypt.compare(password, admin.password_hash);

    if (!isValid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { id: admin.user_id, is_admin: true },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      admin: { id: admin.id, email },
    });
  } catch (err) {
    console.error('Admin login error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Create admin account
const createAdmin = async (req, res) => {
  try {
    const { email, password, first_name, last_name } = req.body;

    if (!email || !password || !first_name || !last_name) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const userId = uuidv4();

    // Create user
    await pool.query(
      `INSERT INTO users (id, first_name, last_name, clinic_id, role_id, is_admin, is_active)
       VALUES ($1, $2, $3, $4, $5, true, true)`,
      [userId, first_name, last_name, null, null]
    );

    // Create admin account
    const result = await pool.query(
      `INSERT INTO admin_accounts (id, email, password_hash, user_id, is_active)
       VALUES ($1, $2, $3, $4, true)
       RETURNING id, email`,
      [uuidv4(), email, passwordHash, userId]
    );

    res.json({
      message: 'Admin account created',
      admin: result.rows[0],
    });
  } catch (err) {
    console.error('Create admin error:', err);
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  staffLogin,
  checkProfile,
  completeProfile,
  adminLogin,
  createAdmin,
};
