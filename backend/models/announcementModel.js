const db = require('../db');

const AnnouncementModel = {
  create: (data, cb) => {
    db.query('INSERT INTO announcements (admin_id, title, content, priority, is_pinned, tenantId) VALUES (?, ?, ?, ?, ?, ?)',
      [data.admin_id, data.title, data.content, data.priority || 'normal', data.is_pinned || 0, data.tenantId], cb);
  },
  getByTenant: (tenantId, cb) => {
    db.query(`SELECT a.*, u.name as admin_name FROM announcements a
      JOIN users u ON a.admin_id = u.id WHERE a.tenantId = ?
      ORDER BY a.is_pinned DESC, a.created_at DESC`, [tenantId], cb);
  },
  update: (id, data, tenantId, cb) => {
    db.query('UPDATE announcements SET title = ?, content = ?, priority = ?, is_pinned = ? WHERE id = ? AND tenantId = ?',
      [data.title, data.content, data.priority, data.is_pinned || 0, id, tenantId], cb);
  },
  delete: (id, tenantId, cb) => {
    db.query('DELETE FROM announcements WHERE id = ? AND tenantId = ?', [id, tenantId], cb);
  },
};

module.exports = AnnouncementModel;
