const connection = require('../db');

const StudentModel = {
  create: (userId, roomId, tenantId, callback) => {
    connection.query(
      'INSERT INTO students (userId, roomId, tenantId) VALUES (?, ?, ?)',
      [userId, roomId, tenantId],
      callback
    );
  },

  getByTenant: (tenantId, callback) => {
    connection.query(
      `SELECT s.id, s.userId, s.roomId, s.created_at,
              u.name, u.email, u.profilePic,
              r.room_number
       FROM students s
       JOIN users u ON s.userId = u.id
       LEFT JOIN rooms r ON s.roomId = r.id
       WHERE s.tenantId = ?`,
      [tenantId],
      callback
    );
  },

  getByUserId: (userId, tenantId, callback) => {
    connection.query(
      `SELECT s.id, s.userId, s.roomId, s.created_at,
              u.name, u.email,
              r.room_number, r.capacity, r.status AS room_status
       FROM students s
       JOIN users u ON s.userId = u.id
       LEFT JOIN rooms r ON s.roomId = r.id
       WHERE s.userId = ? AND s.tenantId = ?`,
      [userId, tenantId],
      callback
    );
  },

  update: (id, tenantId, data, callback) => {
    connection.query(
      'UPDATE students SET roomId = ? WHERE id = ? AND tenantId = ?',
      [data.roomId, id, tenantId],
      callback
    );
  },

  delete: (id, tenantId, callback) => {
    connection.query(
      'DELETE FROM students WHERE id = ? AND tenantId = ?',
      [id, tenantId],
      callback
    );
  },

  countByTenant: (tenantId, callback) => {
    connection.query(
      'SELECT COUNT(*) AS total FROM students WHERE tenantId = ?',
      [tenantId],
      callback
    );
  },

  getRecent: (tenantId, limit, callback) => {
    connection.query(
      `SELECT s.id, u.name, u.email, u.profilePic, s.created_at, r.room_number
       FROM students s
       JOIN users u ON s.userId = u.id
       LEFT JOIN rooms r ON s.roomId = r.id
       WHERE s.tenantId = ? ORDER BY s.created_at DESC LIMIT ?`,
      [tenantId, limit],
      callback
    );
  },
};

module.exports = StudentModel;
