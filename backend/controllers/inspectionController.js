const InspectionModel = require('../models/inspectionModel');

const createInspection = (req, res) => {
  const { room_number, inspection_date, cleanliness, damage, furniture, electrical, overall_rating, notes } = req.body;
  if (!room_number || !inspection_date) return res.status(400).json({ message: 'Room number and date are required' });
  InspectionModel.create({
    admin_id: req.user.id, room_number, inspection_date, cleanliness, damage, furniture, electrical, overall_rating, notes, tenantId: req.user.tenantId
  }, (err, result) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.status(201).json({ message: 'Inspection recorded', id: result.insertId });
  });
};

const getInspections = (req, res) => {
  InspectionModel.getByTenant(req.user.tenantId, (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.json(results);
  });
};

const updateInspection = (req, res) => {
  InspectionModel.update(req.params.id, req.body, req.user.tenantId, (err) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.json({ message: 'Inspection updated' });
  });
};

const deleteInspection = (req, res) => {
  InspectionModel.delete(req.params.id, req.user.tenantId, (err) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.json({ message: 'Inspection deleted' });
  });
};

module.exports = { createInspection, getInspections, updateInspection, deleteInspection };
