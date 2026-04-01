const PaymentModel = require('../models/paymentModel');
const NotificationModel = require('../models/notificationModel');

// Create payment
const addPayment = (req, res) => {
  const { studentId, amount, status } = req.body;
  const tenantId = req.user.tenantId;

  if (!studentId || !amount) {
    return res.status(400).json({ message: 'Student ID and amount are required' });
  }

  PaymentModel.create(studentId, amount, status, tenantId, (err) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Error adding payment' });
    }
    NotificationModel.create(null, 'New Payment', `Payment of ₹${amount} recorded.`, 'info', tenantId, () => {});
    res.status(201).json({ message: 'Payment added successfully' });
  });
};

// Get payments for tenant
const getPayments = (req, res) => {
  const tenantId = req.user.tenantId;

  PaymentModel.getByTenant(tenantId, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Error fetching payments' });
    }
    res.status(200).json(results);
  });
};

// Get payments for a student (student portal)
const getMyPayments = (req, res) => {
  const { studentId } = req.params;
  const tenantId = req.user.tenantId;

  PaymentModel.getByStudent(studentId, tenantId, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Error fetching payments' });
    }
    res.status(200).json(results);
  });
};

// Update payment
const updatePayment = (req, res) => {
  const { id } = req.params;
  const tenantId = req.user.tenantId;

  PaymentModel.update(id, tenantId, req.body, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Error updating payment' });
    }
    if (results.affectedRows === 0) {
      return res.status(404).json({ message: 'Payment not found' });
    }
    res.status(200).json({ message: 'Payment updated successfully' });
  });
};

// Delete payment
const deletePayment = (req, res) => {
  const { id } = req.params;
  const tenantId = req.user.tenantId;

  PaymentModel.delete(id, tenantId, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Error deleting payment' });
    }
    if (results.affectedRows === 0) {
      return res.status(404).json({ message: 'Payment not found' });
    }
    res.status(200).json({ message: 'Payment deleted successfully' });
  });
};

// Payment stats
const getPaymentStats = (req, res) => {
  const tenantId = req.user.tenantId;

  PaymentModel.statsByTenant(tenantId, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Error fetching stats' });
    }
    res.status(200).json(results[0]);
  });
};

module.exports = { addPayment, getPayments, getMyPayments, updatePayment, deletePayment, getPaymentStats };
