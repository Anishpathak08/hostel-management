const db = require('../db');
const crypto = require('crypto');

const LeaveModel = {
  create: (data, cb) => {
    const passCode = 'LP-' + crypto.randomBytes(4).toString('hex').toUpperCase();
    db.query('INSERT INTO leave_requests (student_id, leave_type, from_date, to_date, reason, pass_code, tenantId) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [data.student_id, data.leave_type, data.from_date, data.to_date, data.reason, passCode, data.tenantId], cb);
  },
  getByTenant: (tenantId, cb) => {
    db.query(`SELECT l.*, u.name as student_name, u.email as student_email
      FROM leave_requests l JOIN users u ON l.student_id = u.id
      WHERE l.tenantId = ? ORDER BY l.created_at DESC`, [tenantId], cb);
  },
  getByStudent: (studentId, tenantId, cb) => {
    db.query('SELECT * FROM leave_requests WHERE student_id = ? AND tenantId = ? ORDER BY created_at DESC',
      [studentId, tenantId], cb);
  },
  updateStatus: (id, status, admin_notes, tenantId, cb) => {
    db.query('UPDATE leave_requests SET status = ?, admin_notes = ? WHERE id = ? AND tenantId = ?',
      [status, admin_notes, id, tenantId], cb);
  },
  delete: (id, tenantId, cb) => {
    db.query('DELETE FROM leave_requests WHERE id = ? AND tenantId = ?', [id, tenantId], cb);
  },
};

module.exports = LeaveModel;
