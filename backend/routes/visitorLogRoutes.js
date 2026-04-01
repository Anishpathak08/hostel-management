const express = require('express');
const router = express.Router();
const { addVisitor, getVisitors, checkoutVisitor, deleteVisitor } = require('../controllers/visitorLogController');
const { authenticate, adminOnly } = require('../middleware/auth');

router.post('/visitors', authenticate, adminOnly, addVisitor);
router.get('/visitors', authenticate, adminOnly, getVisitors);
router.put('/visitors/:id/checkout', authenticate, adminOnly, checkoutVisitor);
router.delete('/visitors/:id', authenticate, adminOnly, deleteVisitor);

module.exports = router;
