const express = require('express');
const router = express.Router();
const { markAttendance, getAttendanceByDate, getMyAttendance } = require('../controllers/attendanceController');
const { authenticate, adminOnly } = require('../middleware/auth');

router.post('/attendance', authenticate, adminOnly, markAttendance);
router.get('/attendance', authenticate, adminOnly, getAttendanceByDate);
router.get('/attendance/student/:studentId', authenticate, getMyAttendance);

module.exports = router;
