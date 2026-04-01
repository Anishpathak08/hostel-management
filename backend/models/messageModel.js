const db = require('../db');

const MessageModel = {
  send: (data, cb) => {
    db.query('INSERT INTO messages (sender_id, receiver_id, message, tenantId) VALUES (?, ?, ?, ?)',
      [data.sender_id, data.receiver_id, data.message, data.tenantId], cb);
  },
  getConversation: (userId, otherId, tenantId, cb) => {
    db.query(`SELECT m.*, s.name as sender_name, r.name as receiver_name
      FROM messages m
      JOIN users s ON m.sender_id = s.id
      JOIN users r ON m.receiver_id = r.id
      WHERE m.tenantId = ? AND ((m.sender_id = ? AND m.receiver_id = ?) OR (m.sender_id = ? AND m.receiver_id = ?))
      ORDER BY m.created_at ASC`,
      [tenantId, userId, otherId, otherId, userId], cb);
  },
  getChatList: (userId, tenantId, cb) => {
    db.query(`SELECT u.id, u.name, u.email, u.role, u.profilePic,
      (SELECT message FROM messages WHERE tenantId = ? AND ((sender_id = ? AND receiver_id = u.id) OR (sender_id = u.id AND receiver_id = ?)) ORDER BY created_at DESC LIMIT 1) as last_message,
      (SELECT created_at FROM messages WHERE tenantId = ? AND ((sender_id = ? AND receiver_id = u.id) OR (sender_id = u.id AND receiver_id = ?)) ORDER BY created_at DESC LIMIT 1) as last_time,
      (SELECT COUNT(*) FROM messages WHERE sender_id = u.id AND receiver_id = ? AND is_read = 0 AND tenantId = ?) as unread
      FROM users u WHERE u.tenantId = ? AND u.id != ?
      HAVING last_message IS NOT NULL
      ORDER BY last_time DESC`,
      [tenantId, userId, userId, tenantId, userId, userId, userId, tenantId, tenantId, userId], cb);
  },
  getContacts: (userId, tenantId, cb) => {
    db.query('SELECT id, name, email, role, profilePic FROM users WHERE tenantId = ? AND id != ?',
      [tenantId, userId], cb);
  },
  markRead: (senderId, receiverId, tenantId, cb) => {
    db.query('UPDATE messages SET is_read = 1 WHERE sender_id = ? AND receiver_id = ? AND tenantId = ? AND is_read = 0',
      [senderId, receiverId, tenantId], cb);
  },
};

module.exports = MessageModel;
