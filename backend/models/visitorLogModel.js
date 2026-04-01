const db = require('../db');

const VisitorLogModel = {
  create: (data, cb) => {
    db.query('INSERT INTO visitor_log (student_id, visitor_name, visitor_phone, relationship, purpose, check_in, tenantId) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [data.student_id, data.visitor_name, data.visitor_phone, data.relationship, data.purpose, data.check_in, data.tenantId], cb);
  },
  getByTenant: (tenantId, cb) => {
    db.query(`SELECT v.*, u.name as student_name FROM visitor_log v
      JOIN users u ON v.student_id = u.id WHERE v.tenantId = ? ORDER BY v.check_in DESC`,
      [tenantId], cb);
  },
  checkout: (id, tenantId, cb) => {
    db.query('UPDATE visitor_log SET check_out = NOW() WHERE id = ? AND tenantId = ?', [id, tenantId], cb);
  },
  delete: (id, tenantId, cb) => {
    db.query('DELETE FROM visitor_log WHERE id = ? AND tenantId = ?', [id, tenantId], cb);
  },
};

module.exports = VisitorLogModel;
