const connection = require('../db');

const NotificationModel = {
  create: (userId, title, message, type, tenantId, callback) => {
    connection.query(
      'INSERT INTO notifications (userId, title, message, type, tenantId) VALUES (?, ?, ?, ?, ?)',
      [userId, title, message, type || 'info', tenantId],
      callback
    );
  },

  getByTenant: (tenantId, limit, callback) => {
    connection.query(
      'SELECT * FROM notifications WHERE tenantId = ? AND userId IS NULL ORDER BY created_at DESC LIMIT ?',
      [tenantId, limit || 20],
      callback
    );
  },

  getByUser: (userId, tenantId, limit, callback) => {
    connection.query(
      'SELECT * FROM notifications WHERE tenantId = ? AND (userId = ? OR userId IS NULL) ORDER BY created_at DESC LIMIT ?',
      [tenantId, userId, limit || 20],
      callback
    );
  },

  getUnreadCount: (userId, tenantId, callback) => {
    connection.query(
      'SELECT COUNT(*) AS count FROM notifications WHERE tenantId = ? AND (userId = ? OR userId IS NULL) AND is_read = 0',
      [tenantId, userId],
      callback
    );
  },

  markRead: (id, tenantId, callback) => {
    connection.query(
      'UPDATE notifications SET is_read = 1 WHERE id = ? AND tenantId = ?',
      [id, tenantId],
      callback
    );
  },

  markAllRead: (userId, tenantId, callback) => {
    connection.query(
      'UPDATE notifications SET is_read = 1 WHERE tenantId = ? AND (userId = ? OR userId IS NULL)',
      [tenantId, userId],
      callback
    );
  },
};

module.exports = NotificationModel;
