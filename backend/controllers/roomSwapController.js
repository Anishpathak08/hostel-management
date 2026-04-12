const RoomSwapModel = require('../models/roomSwapModel');
const NotificationModel = require('../models/notificationModel');
const db = require('../db');

const createSwapRequest = (req, res) => {
  const { current_room, requested_room, reason } = req.body;
  if (!reason) return res.status(400).json({ message: 'Reason is required' });
  RoomSwapModel.create({ requester_id: req.user.id, current_room, requested_room, reason, tenantId: req.user.tenantId }, (err, result) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    // Notify all admins
    db.query('SELECT id FROM users WHERE role = "admin" AND tenantId = ?', [req.user.tenantId], (err2, admins) => {
      if (!err2 && admins.length > 0) {
        admins.forEach((admin) => {
          NotificationModel.create(admin.id, 'New Room Swap Request', `A room swap request has been submitted (Room ${current_room || '?'} → ${requested_room || '?'}).`, 'info', req.user.tenantId, () => {});
        });
      }
    });
    res.status(201).json({ message: 'Swap request submitted', id: result.insertId });
  });
};

const getSwapRequests = (req, res) => {
  RoomSwapModel.getByTenant(req.user.tenantId, (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.json(results);
  });
};

const getMySwapRequests = (req, res) => {
  RoomSwapModel.getByStudent(req.user.id, req.user.tenantId, (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.json(results);
  });
};

const updateSwapStatus = (req, res) => {
  const { status, admin_notes } = req.body;
  RoomSwapModel.updateStatus(req.params.id, status, admin_notes, req.user.tenantId, (err) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    // Notify the student about status update
    db.query('SELECT requester_id FROM room_swap_requests WHERE id = ? AND tenantId = ?', [req.params.id, req.user.tenantId], (err2, rows) => {
      if (!err2 && rows.length > 0) {
        NotificationModel.create(rows[0].requester_id, `Room Swap ${status.charAt(0).toUpperCase() + status.slice(1)}`, `Your room swap request has been ${status}.${admin_notes ? ' Note: ' + admin_notes : ''}`, 'info', req.user.tenantId, () => {});
      }
    });
    res.json({ message: 'Swap request updated' });
  });
};

const deleteSwapRequest = (req, res) => {
  RoomSwapModel.delete(req.params.id, req.user.tenantId, (err) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.json({ message: 'Swap request deleted' });
  });
};

module.exports = { createSwapRequest, getSwapRequests, getMySwapRequests, updateSwapStatus, deleteSwapRequest };
