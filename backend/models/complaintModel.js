const connection = require('../db');

const ComplaintModel = {
  create: (userId, complaint_text, tenantId, callback) => {
    connection.query(
      'INSERT INTO complaints (userId, complaint_text, tenantId) VALUES (?, ?, ?)',
      [userId, complaint_text, tenantId],
      callback
    );
  },

  getByTenant: (tenantId, callback) => {
    connection.query(
      `SELECT c.id, c.complaint_text, c.status, c.created_at,
              u.name AS user_name, u.email AS user_email
       FROM complaints c
       JOIN users u ON c.userId = u.id
       WHERE c.tenantId = ?
       ORDER BY c.created_at DESC`,
      [tenantId],
      callback
    );
  },

  getByUser: (userId, tenantId, callback) => {
    connection.query(
      'SELECT * FROM complaints WHERE userId = ? AND tenantId = ? ORDER BY created_at DESC',
      [userId, tenantId],
      callback
    );
  },

  update: (id, tenantId, data, callback) => {
    connection.query(
      'UPDATE complaints SET status = ? WHERE id = ? AND tenantId = ?',
      [data.status, id, tenantId],
      callback
    );
  },

  delete: (id, tenantId, callback) => {
    connection.query(
      'DELETE FROM complaints WHERE id = ? AND tenantId = ?',
      [id, tenantId],
      callback
    );
  },

  countByTenant: (tenantId, callback) => {
    connection.query(
      `SELECT COUNT(*) AS total,
              SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending,
              SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) AS resolved
       FROM complaints WHERE tenantId = ?`,
      [tenantId],
      callback
    );
  },

  getRecent: (tenantId, limit, callback) => {
    connection.query(
      `SELECT c.id, c.complaint_text, c.status, c.created_at,
              u.name AS user_name
       FROM complaints c JOIN users u ON c.userId = u.id
       WHERE c.tenantId = ? ORDER BY c.created_at DESC LIMIT ?`,
      [tenantId, limit],
      callback
    );
  },
};

module.exports = ComplaintModel;
