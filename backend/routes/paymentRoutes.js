const express = require('express');
const router = express.Router();
const { addPayment, getPayments, getMyPayments, updatePayment, deletePayment, getPaymentStats } = require('../controllers/paymentController');
const { authenticate, adminOnly } = require('../middleware/auth');

router.post('/payments', authenticate, adminOnly, addPayment);
router.get('/payments', authenticate, adminOnly, getPayments);
router.get('/payments/stats', authenticate, adminOnly, getPaymentStats);
router.get('/payments/student/:studentId', authenticate, getMyPayments);
router.put('/payments/:id', authenticate, adminOnly, updatePayment);
router.delete('/payments/:id', authenticate, adminOnly, deletePayment);

module.exports = router;
