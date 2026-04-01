const LeaveModel = require('../models/leaveModel');

const createLeaveRequest = (req, res) => {
  const { leave_type, from_date, to_date, reason } = req.body;
  if (!from_date || !to_date || !reason) return res.status(400).json({ message: 'All fields are required' });
  LeaveModel.create({ student_id: req.user.id, leave_type, from_date, to_date, reason, tenantId: req.user.tenantId }, (err, result) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.status(201).json({ message: 'Leave request submitted', id: result.insertId });
  });
};

const getLeaveRequests = (req, res) => {
  LeaveModel.getByTenant(req.user.tenantId, (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.json(results);
  });
};

const getMyLeaves = (req, res) => {
  LeaveModel.getByStudent(req.user.id, req.user.tenantId, (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.json(results);
  });
};

const updateLeaveStatus = (req, res) => {
  const { status, admin_notes } = req.body;
  LeaveModel.updateStatus(req.params.id, status, admin_notes, req.user.tenantId, (err) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.json({ message: 'Leave request updated' });
  });
};

const deleteLeaveRequest = (req, res) => {
  LeaveModel.delete(req.params.id, req.user.tenantId, (err) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.json({ message: 'Leave request deleted' });
  });
};

module.exports = { createLeaveRequest, getLeaveRequests, getMyLeaves, updateLeaveStatus, deleteLeaveRequest };
