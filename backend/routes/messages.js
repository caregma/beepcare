const express = require('express');
const router = express.Router();
const messagesController = require('../controllers/messagesController');
const { verifyToken, verifyAdmin } = require('../middleware/auth');

// Get unacknowledged messages for logged-in user
router.get('/unacknowledged', verifyToken, messagesController.getUnacknowledgedMessages);

// Get message history for logged-in user
router.get('/history', verifyToken, messagesController.getMessageHistory);

// Acknowledge a message
router.post('/acknowledge', verifyToken, messagesController.acknowledgeMessage);

// Send a message (admin only)
router.post('/send', verifyAdmin, messagesController.sendMessage);

module.exports = router;
