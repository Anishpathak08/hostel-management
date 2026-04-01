const db = require('../db');

const MaintenanceModel = {
  create: (data, cb) => {
    db.query('INSERT INTO maintenance_requests (student_id, room_number, category, description, photo, priority, tenantId) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [data.student_id, data.room_number, data.category, data.description, data.photo || null, data.priority || 'medium', data.tenantId], cb);
  },
  getByTenant: (tenantId, cb) => {
    db.query(`SELECT m.*, u.name as student_name FROM maintenance_requests m
      JOIN users u ON m.student_id = u.id WHERE m.tenantId = ? ORDER BY m.created_at DESC`,
      [tenantId], cb);
  },
  getByStudent: (studentId, tenantId, cb) => {
    db.query('SELECT * FROM maintenance_requests WHERE student_id = ? AND tenantId = ? ORDER BY created_at DESC',
      [studentId, tenantId], cb);
  },
  updateStatus: (id, data, tenantId, cb) => {
    db.query('UPDATE maintenance_requests SET status = ?, admin_notes = ?, priority = ? WHERE id = ? AND tenantId = ?',
      [data.status, data.admin_notes, data.priority, id, tenantId], cb);
  },
  delete: (id, tenantId, cb) => {
    db.query('DELETE FROM maintenance_requests WHERE id = ? AND tenantId = ?', [id, tenantId], cb);
  },
};

module.exports = MaintenanceModel;
