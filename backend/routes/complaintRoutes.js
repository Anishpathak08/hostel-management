const express = require('express');
const router = express.Router();
const { addComplaint, getComplaints, getMyComplaints, updateComplaint, deleteComplaint } = require('../controllers/complaintController');
const { authenticate, adminOnly } = require('../middleware/auth');

router.post('/complaints', authenticate, addComplaint);
router.get('/complaints', authenticate, adminOnly, getComplaints);
router.get('/complaints/me', authenticate, getMyComplaints);
router.put('/complaints/:id', authenticate, adminOnly, updateComplaint);
router.delete('/complaints/:id', authenticate, adminOnly, deleteComplaint);

module.exports = router;
