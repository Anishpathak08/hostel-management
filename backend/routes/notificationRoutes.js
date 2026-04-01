const express = require('express');
const router = express.Router();
const { getNotifications, getUnreadCount, markRead, markAllRead } = require('../controllers/notificationController');
const { authenticate } = require('../middleware/auth');

router.get('/notifications', authenticate, getNotifications);
router.get('/notifications/unread-count', authenticate, getUnreadCount);
router.put('/notifications/read-all', authenticate, markAllRead);
router.put('/notifications/:id/read', authenticate, markRead);

module.exports = router;
