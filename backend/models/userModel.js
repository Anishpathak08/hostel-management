const connection = require('../db');

const UserModel = {
  create: (name, email, hashedPassword, role, tenantId, callback) => {
    connection.query(
      'INSERT INTO users (name, email, password, role, tenantId) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashedPassword, role, tenantId],
      callback
    );
  },

  findByEmail: (email, callback) => {
    connection.query(
      'SELECT * FROM users WHERE email = ?',
      [email],
      callback
    );
  },

  findByTenant: (tenantId, callback) => {
    connection.query(
      'SELECT id, name, email, role, created_at FROM users WHERE tenantId = ?',
      [tenantId],
      callback
    );
  },

  findStudentsByTenant: (tenantId, callback) => {
    connection.query(
      'SELECT id, name, email, created_at FROM users WHERE tenantId = ? AND role = ?',
      [tenantId, 'student'],
      callback
    );
  },

  getMaxTenantId: (callback) => {
    connection.query(
      'SELECT COALESCE(MAX(tenantId), 0) AS maxTenant FROM users',
      callback
    );
  },

  findById: (id, callback) => {
    connection.query(
      'SELECT id, name, email, role, tenantId, phone, profilePic, created_at FROM users WHERE id = ?',
      [id],
      callback
    );
  },

  updateProfile: (id, data, callback) => {
    connection.query(
      'UPDATE users SET name = ?, email = ?, phone = ? WHERE id = ?',
      [data.name, data.email, data.phone || null, id],
      callback
    );
  },

  updatePassword: (id, hashedPassword, callback) => {
    connection.query(
      'UPDATE users SET password = ? WHERE id = ?',
      [hashedPassword, id],
      callback
    );
  },

  updateProfilePic: (id, filename, callback) => {
    connection.query(
      'UPDATE users SET profilePic = ? WHERE id = ?',
      [filename, id],
      callback
    );
  },

  getPasswordById: (id, callback) => {
    connection.query(
      'SELECT password FROM users WHERE id = ?',
      [id],
      callback
    );
  },

  // Password reset methods
  createPasswordReset: (email, token, expiresAt, callback) => {
    connection.query(
      'INSERT INTO password_resets (email, token, expires_at) VALUES (?, ?, ?)',
      [email, token, expiresAt],
      callback
    );
  },

  findValidResetToken: (token, callback) => {
    connection.query(
      'SELECT * FROM password_resets WHERE token = ? AND used = 0 AND expires_at > NOW()',
      [token],
      callback
    );
  },

  markResetTokenUsed: (token, callback) => {
    connection.query(
      'UPDATE password_resets SET used = 1 WHERE token = ?',
      [token],
      callback
    );
  },

  updatePasswordByEmail: (email, hashedPassword, callback) => {
    connection.query(
      'UPDATE users SET password = ? WHERE email = ?',
      [hashedPassword, email],
      callback
    );
  },
};

module.exports = UserModel;

