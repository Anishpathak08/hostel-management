const express = require('express');
const router = express.Router();
const { createLeaveRequest, getLeaveRequests, getMyLeaves, updateLeaveStatus, deleteLeaveRequest } = require('../controllers/leaveController');
const { authenticate, adminOnly } = require('../middleware/auth');

router.post('/leaves', authenticate, createLeaveRequest);
router.get('/leaves', authenticate, adminOnly, getLeaveRequests);
router.get('/leaves/me', authenticate, getMyLeaves);
router.put('/leaves/:id', authenticate, adminOnly, updateLeaveStatus);
router.delete('/leaves/:id', authenticate, adminOnly, deleteLeaveRequest);

module.exports = router;
