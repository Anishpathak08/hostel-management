const RoomSwapModel = require('../models/roomSwapModel');

const createSwapRequest = (req, res) => {
  const { current_room, requested_room, reason } = req.body;
  if (!reason) return res.status(400).json({ message: 'Reason is required' });
  RoomSwapModel.create({ requester_id: req.user.id, current_room, requested_room, reason, tenantId: req.user.tenantId }, (err, result) => {
    if (err) return res.status(500).json({ message: 'Server error' });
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
