const db = require('../db');

const RoomSwapModel = {
  create: (data, cb) => {
    db.query('INSERT INTO room_swap_requests (requester_id, current_room, requested_room, reason, tenantId) VALUES (?, ?, ?, ?, ?)',
      [data.requester_id, data.current_room, data.requested_room, data.reason, data.tenantId], cb);
  },
  getByTenant: (tenantId, cb) => {
    db.query(`SELECT r.*, u.name as requester_name, u.email as requester_email
      FROM room_swap_requests r JOIN users u ON r.requester_id = u.id
      WHERE r.tenantId = ? ORDER BY r.created_at DESC`, [tenantId], cb);
  },
  getByStudent: (studentId, tenantId, cb) => {
    db.query('SELECT * FROM room_swap_requests WHERE requester_id = ? AND tenantId = ? ORDER BY created_at DESC',
      [studentId, tenantId], cb);
  },
  updateStatus: (id, status, admin_notes, tenantId, cb) => {
    db.query('UPDATE room_swap_requests SET status = ?, admin_notes = ? WHERE id = ? AND tenantId = ?',
      [status, admin_notes, id, tenantId], cb);
  },
  delete: (id, tenantId, cb) => {
    db.query('DELETE FROM room_swap_requests WHERE id = ? AND tenantId = ?', [id, tenantId], cb);
  },
};

module.exports = RoomSwapModel;
