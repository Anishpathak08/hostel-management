const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const UserModel = require('../models/userModel');
const db = require('../db');

// Admin Registration (creates a new tenant)
const register = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate a new tenantId for this admin
    UserModel.getMaxTenantId((err, results) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error' });
      }

      const newTenantId = results[0].maxTenant + 1;

      UserModel.create(name, email, hashedPassword, 'admin', newTenantId, (err2) => {
        if (err2) {
          if (err2.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'Email already registered' });
          }
          console.error(err2);
          return res.status(500).json({ message: 'Error registering user' });
        }
        res.status(201).json({ message: 'Admin registered successfully' });
      });
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Register a student (admin only — adds to admin's tenant)
const registerStudent = async (req, res) => {
  const { name, email, password } = req.body;
  const tenantId = req.user.tenantId;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    UserModel.create(name, email, hashedPassword, 'student', tenantId, (err, results) => {
      if (err) {
        if (err.code === 'ER_DUP_ENTRY') {
          return res.status(409).json({ message: 'Email already registered' });
        }
        console.error(err);
        return res.status(500).json({ message: 'Error registering student' });
      }
      res.status(201).json({ message: 'Student registered successfully', userId: results.insertId });
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// User Login
const login = (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  UserModel.findByEmail(email, async (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Error logging in' });
    }
    if (results.length === 0) {
      return res.status(400).json({ message: 'User not found' });
    }

    const user = results[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(400).json({ message: 'Incorrect password' });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role, tenantId: user.tenantId },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.status(200).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        tenantId: user.tenantId,
        phone: user.phone || '',
        profilePic: user.profilePic || '',
      },
    });
  });
};

// Get current user profile
const getProfile = (req, res) => {
  UserModel.findById(req.user.id, (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    if (results.length === 0) return res.status(404).json({ message: 'User not found' });
    res.json(results[0]);
  });
};

// Update profile (name, email, phone)
const updateProfile = (req, res) => {
  const { name, email, phone } = req.body;
  if (!name || !email) return res.status(400).json({ message: 'Name and email are required' });

  UserModel.updateProfile(req.user.id, { name, email, phone }, (err) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Email already in use' });
      return res.status(500).json({ message: 'Server error' });
    }
    // Return updated user
    UserModel.findById(req.user.id, (err2, results) => {
      if (err2) return res.status(500).json({ message: 'Server error' });
      res.json({ message: 'Profile updated successfully', user: results[0] });
    });
  });
};

// Change password
const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) return res.status(400).json({ message: 'Both passwords are required' });
  if (newPassword.length < 6) return res.status(400).json({ message: 'New password must be at least 6 characters' });

  UserModel.getPasswordById(req.user.id, async (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    if (results.length === 0) return res.status(404).json({ message: 'User not found' });

    const match = await bcrypt.compare(currentPassword, results[0].password);
    if (!match) return res.status(400).json({ message: 'Current password is incorrect' });

    const hashed = await bcrypt.hash(newPassword, 10);
    UserModel.updatePassword(req.user.id, hashed, (err2) => {
      if (err2) return res.status(500).json({ message: 'Server error' });
      res.json({ message: 'Password changed successfully' });
    });
  });
};

// Upload profile picture
const uploadProfilePic = (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

  const filename = req.file.filename;
  UserModel.updateProfilePic(req.user.id, filename, (err) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.json({ message: 'Profile picture updated', profilePic: filename });
  });
};

// Export user data as JSON
const exportMyData = (req, res) => {
  const userId = req.user.id;
  const tenantId = req.user.tenantId;
  const data = {};

  UserModel.findById(userId, (err, userResults) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    data.profile = userResults[0] || {};
    delete data.profile.password;

    db.query('SELECT * FROM complaints WHERE user_id = ? AND tenantId = ?', [userId, tenantId], (e1, complaints) => {
      data.complaints = complaints || [];
      db.query('SELECT * FROM leave_requests WHERE student_id = ? AND tenantId = ?', [userId, tenantId], (e2, leaves) => {
        data.leaveRequests = leaves || [];
        db.query('SELECT * FROM maintenance_requests WHERE student_id = ? AND tenantId = ?', [userId, tenantId], (e3, maintenance) => {
          data.maintenanceRequests = maintenance || [];
          db.query('SELECT * FROM room_swap_requests WHERE requester_id = ? AND tenantId = ?', [userId, tenantId], (e4, swaps) => {
            data.roomSwapRequests = swaps || [];
            data.exportDate = new Date().toISOString();
            res.json(data);
          });
        });
      });
    });
  });
};

// Admin: export all students data for PDF
const exportStudentsData = (req, res) => {
  db.query(`SELECT s.id as student_id, u.name, u.email, u.phone, r.room_number, u.created_at
    FROM students s JOIN users u ON s.userId = u.id LEFT JOIN rooms r ON s.roomId = r.id
    WHERE s.tenantId = ? ORDER BY u.name`, [req.user.tenantId], (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.json(results);
  });
};

module.exports = { register, registerStudent, login, getProfile, updateProfile, changePassword, uploadProfilePic, exportMyData, exportStudentsData };
