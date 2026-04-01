const MaintenanceModel = require('../models/maintenanceModel');

const createRequest = (req, res) => {
  const { room_number, category, description, priority } = req.body;
  if (!description) return res.status(400).json({ message: 'Description is required' });
  MaintenanceModel.create({ student_id: req.user.id, room_number, category, description, priority, tenantId: req.user.tenantId }, (err, result) => {
    if (err) return res.status(500).json({ message: 'Server error' });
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
