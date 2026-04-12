const ComplaintModel = require('../models/complaintModel');
const NotificationModel = require('../models/notificationModel');
const db = require('../db');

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
    // Notify all admins (targeted, not broadcast)
    db.query('SELECT id FROM users WHERE role = "admin" AND tenantId = ?', [tenantId], (err2, admins) => {
      if (!err2 && admins.length > 0) {
        admins.forEach((admin) => {
          NotificationModel.create(admin.id, 'New Complaint', 'A new complaint has been submitted.', 'warning', tenantId, () => {});
        });
      }
    });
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
    // Notify the student who filed the complaint
    if (req.body.status) {
      db.query('SELECT userId FROM complaints WHERE id = ? AND tenantId = ?', [id, tenantId], (err2, rows) => {
        if (!err2 && rows.length > 0) {
          NotificationModel.create(rows[0].userId, `Complaint ${req.body.status.charAt(0).toUpperCase() + req.body.status.slice(1)}`, `Your complaint has been marked as ${req.body.status}.`, 'info', tenantId, () => {});
        }
      });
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
