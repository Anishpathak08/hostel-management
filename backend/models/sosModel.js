const connection = require('../db');

const SOSModel = {
  create: (userId, roomNumber, message, tenantId, callback) => {
    connection.query(
      'INSERT INTO sos_alerts (userId, room_number, message, tenantId) VALUES (?, ?, ?, ?)',
      [userId, roomNumber, message, tenantId],
      callback
    );
  },

  getAll: (tenantId, callback) => {
    connection.query(
      `SELECT s.*, u.name AS student_name, u.email AS student_email
       FROM sos_alerts s
       JOIN users u ON s.userId = u.id
       WHERE s.tenantId = ?
       ORDER BY s.created_at DESC`,
      [tenantId],
      callback
    );
  },

  getActive: (tenantId, callback) => {
    connection.query(
      `SELECT s.*, u.name AS student_name, u.email AS student_email
       FROM sos_alerts s
       JOIN users u ON s.userId = u.id
       WHERE s.tenantId = ? AND s.status = 'active'
       ORDER BY s.created_at DESC`,
      [tenantId],
      callback
    );
  },

  resolve: (id, tenantId, resolvedBy, callback) => {
    connection.query(
      'UPDATE sos_alerts SET status = "resolved", resolved_at = NOW(), resolvedBy = ? WHERE id = ? AND tenantId = ?',
      [resolvedBy, id, tenantId],
      callback
    );
  },

  getActiveCountByUser: (userId, tenantId, callback) => {
    connection.query(
      'SELECT COUNT(*) AS count FROM sos_alerts WHERE userId = ? AND tenantId = ? AND status = "active"',
      [userId, tenantId],
      callback
    );
  },

  getActiveCount: (tenantId, callback) => {
    connection.query(
      'SELECT COUNT(*) AS count FROM sos_alerts WHERE tenantId = ? AND status = "active"',
      [tenantId],
      callback
    );
  },
};

module.exports = SOSModel;
