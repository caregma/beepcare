const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verifyToken } = require('../middleware/auth');

// Staff login with 4-digit code
router.post('/staff-login', authController.staffLogin);

// Check if staff has profile
router.get('/check-profile', verifyToken, authController.checkProfile);

// Complete staff profile
router.post('/complete-profile', verifyToken, authController.completeProfile);

// Admin login
router.post('/admin-login', authController.adminLogin);

// Create admin account (first-time setup)
router.post('/create-admin', authController.createAdmin);

module.exports = router;
