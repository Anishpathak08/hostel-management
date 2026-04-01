const VisitorLogModel = require('../models/visitorLogModel');

const addVisitor = (req, res) => {
  const { student_id, visitor_name, visitor_phone, relationship, purpose } = req.body;
  if (!student_id || !visitor_name) return res.status(400).json({ message: 'Student ID and visitor name are required' });
  const check_in = new Date();
  VisitorLogModel.create({ student_id, visitor_name, visitor_phone, relationship, purpose, check_in, tenantId: req.user.tenantId }, (err, result) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.status(201).json({ message: 'Visitor logged', id: result.insertId });
  });
};

const getVisitors = (req, res) => {
  VisitorLogModel.getByTenant(req.user.tenantId, (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.json(results);
  });
};

const checkoutVisitor = (req, res) => {
  VisitorLogModel.checkout(req.params.id, req.user.tenantId, (err) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.json({ message: 'Visitor checked out' });
  });
};

const deleteVisitor = (req, res) => {
  VisitorLogModel.delete(req.params.id, req.user.tenantId, (err) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.json({ message: 'Visitor record deleted' });
  });
};

module.exports = { addVisitor, getVisitors, checkoutVisitor, deleteVisitor };
