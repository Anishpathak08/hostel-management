const db = require('../db');

const MessMenuModel = {
  upsert: (data, cb) => {
    db.query(`INSERT INTO mess_menu (day_of_week, meal_type, items, tenantId) VALUES (?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE items = VALUES(items)`,
      [data.day_of_week, data.meal_type, data.items, data.tenantId], cb);
  },
  create: (data, cb) => {
    db.query('INSERT INTO mess_menu (day_of_week, meal_type, items, tenantId) VALUES (?, ?, ?, ?)',
      [data.day_of_week, data.meal_type, data.items, data.tenantId], cb);
  },
  getByTenant: (tenantId, cb) => {
    db.query('SELECT * FROM mess_menu WHERE tenantId = ? ORDER BY day_of_week, FIELD(meal_type, "breakfast","lunch","snacks","dinner")',
      [tenantId], cb);
  },
  update: (id, items, tenantId, cb) => {
    db.query('UPDATE mess_menu SET items = ? WHERE id = ? AND tenantId = ?', [items, id, tenantId], cb);
  },
  delete: (id, tenantId, cb) => {
    db.query('DELETE FROM mess_menu WHERE id = ? AND tenantId = ?', [id, tenantId], cb);
  },
  // Feedback
  addFeedback: (data, cb) => {
    db.query('INSERT INTO meal_feedback (student_id, meal_date, meal_type, rating, comment, tenantId) VALUES (?, ?, ?, ?, ?, ?)',
      [data.student_id, data.meal_date, data.meal_type, data.rating, data.comment, data.tenantId], cb);
  },
  getFeedback: (tenantId, cb) => {
    db.query(`SELECT f.*, u.name as student_name FROM meal_feedback f
      JOIN users u ON f.student_id = u.id WHERE f.tenantId = ? ORDER BY f.created_at DESC LIMIT 100`,
      [tenantId], cb);
  },
  getFeedbackStats: (tenantId, cb) => {
    db.query(`SELECT meal_type, ROUND(AVG(rating),1) as avg_rating, COUNT(*) as total
      FROM meal_feedback WHERE tenantId = ? GROUP BY meal_type`,
      [tenantId], cb);
  },
};

module.exports = MessMenuModel;
