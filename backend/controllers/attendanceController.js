const AttendanceModel = require('../models/attendanceModel');

// Mark attendance (admin)
const markAttendance = (req, res) => {
  const { records, date } = req.body;
  const tenantId = req.user.tenantId;

  if (!records || !Array.isArray(records) || !date) {
    return res.status(400).json({ message: 'Records array and date are required' });
  }

  let completed = 0;
  let errors = 0;

  records.forEach((record) => {
    AttendanceModel.mark(record.studentId, record.status, tenantId, date, (err) => {
      if (err) errors++;
      completed++;
      if (completed === records.length) {
        if (errors > 0) {
          return res.status(207).json({ message: `${completed - errors} marked, ${errors} failed` });
        }
        res.status(200).json({ message: 'Attendance marked successfully' });
      }
    });
  });
};

// Get attendance by date (admin)
const getAttendanceByDate = (req, res) => {
  const { date } = req.query;
  const tenantId = req.user.tenantId;

  if (!date) {
    return res.status(400).json({ message: 'Date is required' });
  }

  AttendanceModel.getByDate(tenantId, date, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Error fetching attendance' });
    }
    res.status(200).json(results);
  });
};

// Get my attendance (student)
const getMyAttendance = (req, res) => {
  const { studentId } = req.params;
  const tenantId = req.user.tenantId;

  AttendanceModel.getByStudent(studentId, tenantId, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Error fetching attendance' });
    }
    res.status(200).json(results);
  });
};

module.exports = { markAttendance, getAttendanceByDate, getMyAttendance };
