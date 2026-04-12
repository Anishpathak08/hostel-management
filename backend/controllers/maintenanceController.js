const MaintenanceModel = require('../models/maintenanceModel');
const NotificationModel = require('../models/notificationModel');
const db = require('../db');

const createRequest = (req, res) => {
  const { room_number, category, description, priority } = req.body;
  if (!description) return res.status(400).json({ message: 'Description is required' });
  MaintenanceModel.create({ student_id: req.user.id, room_number, category, description, priority, tenantId: req.user.tenantId }, (err, result) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    // Notify all admins
    db.query('SELECT id FROM users WHERE role = "admin" AND tenantId = ?', [req.user.tenantId], (err2, admins) => {
      if (!err2 && admins.length > 0) {
        admins.forEach((admin) => {
          NotificationModel.create(admin.id, 'New Maintenance Request', `A maintenance request has been submitted${category ? ' (' + category + ')' : ''}.`, 'warning', req.user.tenantId, () => {});
        });
      }
    });
    res.status(201).json({ message: 'Maintenance request submitted', id: result.insertId });
  });
};

const getRequests = (req, res) => {
  MaintenanceModel.getByTenant(req.user.tenantId, (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.json(results);
  });
};

const getMyRequests = (req, res) => {
  MaintenanceModel.getByStudent(req.user.id, req.user.tenantId, (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.json(results);
  });
};

const updateRequest = (req, res) => {
  const { status, admin_notes, priority } = req.body;
  MaintenanceModel.updateStatus(req.params.id, { status, admin_notes, priority }, req.user.tenantId, (err) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    // Notify the student about status update
    if (status) {
      db.query('SELECT student_id FROM maintenance_requests WHERE id = ? AND tenantId = ?', [req.params.id, req.user.tenantId], (err2, rows) => {
        if (!err2 && rows.length > 0) {
          NotificationModel.create(rows[0].student_id, `Maintenance Request ${status.charAt(0).toUpperCase() + status.slice(1)}`, `Your maintenance request has been updated to: ${status}.${admin_notes ? ' Note: ' + admin_notes : ''}`, 'info', req.user.tenantId, () => {});
        }
      });
    }
    res.json({ message: 'Maintenance request updated' });
  });
};

const deleteRequest = (req, res) => {
  MaintenanceModel.delete(req.params.id, req.user.tenantId, (err) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.json({ message: 'Request deleted' });
  });
};

module.exports = { createRequest, getRequests, getMyRequests, updateRequest, deleteRequest };
