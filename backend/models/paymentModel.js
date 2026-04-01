const connection = require('../db');

const PaymentModel = {
  create: (studentId, amount, status, tenantId, callback) => {
    connection.query(
      'INSERT INTO payments (studentId, amount, status, tenantId) VALUES (?, ?, ?, ?)',
      [studentId, amount, status || 'pending', tenantId],
      callback
    );
  },

  getByTenant: (tenantId, callback) => {
    connection.query(
      `SELECT p.id, p.amount, p.status, p.payment_date,
              s.id AS studentId, u.name AS student_name, u.email AS student_email
       FROM payments p
       JOIN students s ON p.studentId = s.id
       JOIN users u ON s.userId = u.id
       WHERE p.tenantId = ?
       ORDER BY p.payment_date DESC`,
      [tenantId],
      callback
    );
  },

  getByStudent: (studentId, tenantId, callback) => {
    connection.query(
      'SELECT * FROM payments WHERE studentId = ? AND tenantId = ? ORDER BY payment_date DESC',
      [studentId, tenantId],
      callback
    );
  },

  update: (id, tenantId, data, callback) => {
    connection.query(
      'UPDATE payments SET amount = ?, status = ? WHERE id = ? AND tenantId = ?',
      [data.amount, data.status, id, tenantId],
      callback
    );
  },

  delete: (id, tenantId, callback) => {
    connection.query(
      'DELETE FROM payments WHERE id = ? AND tenantId = ?',
      [id, tenantId],
      callback
    );
  },

  statsByTenant: (tenantId, callback) => {
    connection.query(
      `SELECT
         COUNT(*) AS total,
         SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END) AS totalPaid,
         SUM(CASE WHEN status = 'pending' THEN amount ELSE 0 END) AS totalPending
       FROM payments WHERE tenantId = ?`,
      [tenantId],
      callback
    );
  },

  monthlyTrends: (tenantId, callback) => {
    connection.query(
      `SELECT DATE_FORMAT(payment_date, '%Y-%m') AS month,
              SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END) AS paid,
              SUM(CASE WHEN status = 'pending' THEN amount ELSE 0 END) AS pending,
              COUNT(*) AS count
       FROM payments WHERE tenantId = ?
       GROUP BY month ORDER BY month DESC LIMIT 6`,
      [tenantId],
      callback
    );
  },
};

module.exports = PaymentModel;
