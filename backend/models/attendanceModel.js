const connection = require('../db');

const AttendanceModel = {
  mark: (studentId, status, tenantId, date, callback) => {
    connection.query(
      `INSERT INTO attendance (studentId, status, tenantId, attendance_date)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE status = VALUES(status)`,
      [studentId, status, tenantId, date],
      callback
    );
  },

  getByDate: (tenantId, date, callback) => {
    connection.query(
      `SELECT a.id, a.status, a.attendance_date,
              s.id AS studentId, u.name AS student_name
       FROM attendance a
       JOIN students s ON a.studentId = s.id
       JOIN users u ON s.userId = u.id
       WHERE a.tenantId = ? AND a.attendance_date = ?`,
      [tenantId, date],
      callback
    );
  },

  getByStudent: (studentId, tenantId, callback) => {
    connection.query(
      'SELECT * FROM attendance WHERE studentId = ? AND tenantId = ? ORDER BY attendance_date DESC',
      [studentId, tenantId],
      callback
    );
  },
};

module.exports = AttendanceModel;
