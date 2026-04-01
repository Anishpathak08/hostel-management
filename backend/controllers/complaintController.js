const ComplaintModel = require('../models/complaintModel');
const NotificationModel = require('../models/notificationModel');

// Submit complaint (student or admin)
const addComplaint = (req, res) => {
  const { complaint_text } = req.body;
  const userId = req.user.id;
  const tenantId = req.user.tenantId;

  if (!complaint_text) {
    return res.status(400).json({ message: 'Complaint text is required' });
  }

  ComplaintModel.create(userId, complaint_text, tenantId, (err) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Error submitting complaint' });
    }
    // Notify admins
    NotificationModel.create(null, 'New Complaint', `A new complaint has been submitted.`, 'warning', tenantId, () => {});
    res.status(201).json({ message: 'Complaint submitted successfully' });
  });
};

// Get all complaints for tenant (admin)
const getComplaints = (req, res) => {
  const tenantId = req.user.tenantId;

  ComplaintModel.getByTenant(tenantId, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Error fetching complaints' });
    }
    res.status(200).json(results);
  });
};

// Get my complaints (student)
const getMyComplaints = (req, res) => {
  const userId = req.user.id;
  const tenantId = req.user.tenantId;

  ComplaintModel.getByUser(userId, tenantId, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Error fetching complaints' });
    }
    res.status(200).json(results);
  });
};

// Update complaint status (admin)
const updateComplaint = (req, res) => {
  const { id } = req.params;
  const tenantId = req.user.tenantId;

  ComplaintModel.update(id, tenantId, req.body, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Error updating complaint' });
    }
    if (results.affectedRows === 0) {
      return res.status(404).json({ message: 'Complaint not found' });
    }
    res.status(200).json({ message: 'Complaint updated successfully' });
  });
};

// Delete complaint
const deleteComplaint = (req, res) => {
  const { id } = req.params;
  const tenantId = req.user.tenantId;

  ComplaintModel.delete(id, tenantId, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Error deleting complaint' });
    }
    if (results.affectedRows === 0) {
      return res.status(404).json({ message: 'Complaint not found' });
    }
    res.status(200).json({ message: 'Complaint deleted successfully' });
  });
};

module.exports = { addComplaint, getComplaints, getMyComplaints, updateComplaint, deleteComplaint };
