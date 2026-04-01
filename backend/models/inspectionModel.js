const db = require('../db');

const InspectionModel = {
  create: (data, cb) => {
    db.query(`INSERT INTO room_inspections (admin_id, room_number, inspection_date, cleanliness, damage, furniture, electrical, overall_rating, notes, tenantId)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [data.admin_id, data.room_number, data.inspection_date, data.cleanliness, data.damage, data.furniture, data.electrical, data.overall_rating, data.notes, data.tenantId], cb);
  },
  getByTenant: (tenantId, cb) => {
    db.query(`SELECT i.*, u.name as inspector_name FROM room_inspections i
      JOIN users u ON i.admin_id = u.id WHERE i.tenantId = ? ORDER BY i.inspection_date DESC`,
      [tenantId], cb);
  },
  update: (id, data, tenantId, cb) => {
    db.query(`UPDATE room_inspections SET room_number = ?, inspection_date = ?, cleanliness = ?, damage = ?, furniture = ?, electrical = ?, overall_rating = ?, notes = ?
      WHERE id = ? AND tenantId = ?`,
      [data.room_number, data.inspection_date, data.cleanliness, data.damage, data.furniture, data.electrical, data.overall_rating, data.notes, id, tenantId], cb);
  },
  delete: (id, tenantId, cb) => {
    db.query('DELETE FROM room_inspections WHERE id = ? AND tenantId = ?', [id, tenantId], cb);
  },
};

module.exports = InspectionModel;
