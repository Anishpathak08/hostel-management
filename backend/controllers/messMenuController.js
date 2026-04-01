const MessMenuModel = require('../models/messMenuModel');

const getMenu = (req, res) => {
  MessMenuModel.getByTenant(req.user.tenantId, (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.json(results);
  });
};

const addMenuItem = (req, res) => {
  const { day_of_week, meal_type, items } = req.body;
  if (day_of_week === undefined || !meal_type || !items) return res.status(400).json({ message: 'All fields are required' });
  MessMenuModel.create({ day_of_week, meal_type, items, tenantId: req.user.tenantId }, (err, result) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.status(201).json({ message: 'Menu item added', id: result.insertId });
  });
};

const updateMenuItem = (req, res) => {
  const { items } = req.body;
  MessMenuModel.update(req.params.id, items, req.user.tenantId, (err) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.json({ message: 'Menu updated' });
  });
};

const deleteMenuItem = (req, res) => {
  MessMenuModel.delete(req.params.id, req.user.tenantId, (err) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.json({ message: 'Menu item deleted' });
  });
};

const addFeedback = (req, res) => {
  const { meal_date, meal_type, rating, comment } = req.body;
  if (!meal_date || !meal_type || !rating) return res.status(400).json({ message: 'Date, meal type, and rating are required' });
  MessMenuModel.addFeedback({ student_id: req.user.id, meal_date, meal_type, rating, comment, tenantId: req.user.tenantId }, (err) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.status(201).json({ message: 'Feedback submitted' });
  });
};

const getFeedback = (req, res) => {
  MessMenuModel.getFeedback(req.user.tenantId, (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.json(results);
  });
};

const getFeedbackStats = (req, res) => {
  MessMenuModel.getFeedbackStats(req.user.tenantId, (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.json(results);
  });
};

module.exports = { getMenu, addMenuItem, updateMenuItem, deleteMenuItem, addFeedback, getFeedback, getFeedbackStats };
