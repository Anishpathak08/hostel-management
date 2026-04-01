const connection = require('../db');

const RoomModel = {
  create: (room_number, capacity, status, tenantId, callback) => {
    connection.query(
      'INSERT INTO rooms (room_number, capacity, status, tenantId) VALUES (?, ?, ?, ?)',
      [room_number, capacity, status, tenantId],
      callback
    );
  },

  getByTenant: (tenantId, callback) => {
    connection.query(
      'SELECT * FROM rooms WHERE tenantId = ?',
      [tenantId],
      callback
    );
  },

  update: (id, tenantId, data, callback) => {
    connection.query(
      'UPDATE rooms SET room_number = ?, capacity = ?, status = ? WHERE id = ? AND tenantId = ?',
      [data.room_number, data.capacity, data.status, id, tenantId],
      callback
    );
  },

  delete: (id, tenantId, callback) => {
    connection.query(
      'DELETE FROM rooms WHERE id = ? AND tenantId = ?',
      [id, tenantId],
      callback
    );
  },

  countByTenant: (tenantId, callback) => {
    connection.query(
      'SELECT COUNT(*) AS total, SUM(CASE WHEN status = "occupied" THEN 1 ELSE 0 END) AS occupied, SUM(CASE WHEN status = "available" THEN 1 ELSE 0 END) AS available FROM rooms WHERE tenantId = ?',
      [tenantId],
      callback
    );
  },

  statusDistribution: (tenantId, callback) => {
    connection.query(
      'SELECT status, COUNT(*) AS count FROM rooms WHERE tenantId = ? GROUP BY status',
      [tenantId],
      callback
    );
  },
};

module.exports = RoomModel;

