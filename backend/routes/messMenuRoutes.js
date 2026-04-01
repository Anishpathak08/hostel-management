const express = require('express');
const router = express.Router();
const { getMenu, addMenuItem, updateMenuItem, deleteMenuItem, addFeedback, getFeedback, getFeedbackStats } = require('../controllers/messMenuController');
const { authenticate, adminOnly } = require('../middleware/auth');

router.get('/mess-menu', authenticate, getMenu);
router.post('/mess-menu', authenticate, adminOnly, addMenuItem);
router.put('/mess-menu/:id', authenticate, adminOnly, updateMenuItem);
router.delete('/mess-menu/:id', authenticate, adminOnly, deleteMenuItem);
router.post('/mess-menu/feedback', authenticate, addFeedback);
router.get('/mess-menu/feedback', authenticate, adminOnly, getFeedback);
router.get('/mess-menu/feedback/stats', authenticate, adminOnly, getFeedbackStats);

module.exports = router;
