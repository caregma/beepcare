const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { verifyAdmin } = require('../middleware/auth');

// Generate staff codes
router.post('/generate-codes', verifyAdmin, adminController.generateCodes);

// Get all staff
router.get('/staff', verifyAdmin, adminController.getAllStaff);

// Add staff member
router.post('/staff', verifyAdmin, adminController.addStaff);

// Disable staff member
router.post('/staff/disable', verifyAdmin, adminController.disableStaff);

// Get message tracking
router.get('/messages/tracking', verifyAdmin, adminController.getMessageTracking);

// Get all messages
router.get('/messages', verifyAdmin, adminController.getAllMessages);

// Send reminder to non-responders
router.post('/messages/reminder', verifyAdmin, adminController.sendReminder);

// Get clinics
router.get('/clinics', verifyAdmin, adminController.getClinics);

// Add clinic
router.post('/clinics', verifyAdmin, adminController.addClinic);

// Get roles
router.get('/roles', verifyAdmin, adminController.getRoles);

module.exports = router;
