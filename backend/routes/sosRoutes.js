const express = require('express');
const router = express.Router();
const { authenticate, adminOnly } = require('../middleware/auth');
const { triggerSOS, getSOSAlerts, getActiveSOSCount, resolveSOS } = require('../controllers/sosController');

// Student triggers SOS
router.post('/sos', authenticate, triggerSOS);

// Admin views all SOS alerts
router.get('/sos', authenticate, adminOnly, getSOSAlerts);

// Active SOS count (admin)
router.get('/sos/active-count', authenticate, adminOnly, getActiveSOSCount);

// Admin resolves an SOS
router.put('/sos/:id/resolve', authenticate, adminOnly, resolveSOS);

module.exports = router;
