const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const UserModel = require('../models/userModel');
const db = require('../db');

// Admin Registration (creates a new tenant)
const register = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ message: 'Please enter a valid email address' });
  }

  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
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

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ message: 'Please enter a valid email address for the student' });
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

// Email transporter for password reset
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.EMAIL_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Forgot Password — sends reset link to email
const forgotPassword = (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ message: 'Email is required' });

  UserModel.findByEmail(email, (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error' });

    // Always return success (don't reveal if email exists)
    if (results.length === 0) {
      return res.json({ message: 'If this email is registered, a reset link has been sent.' });
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    UserModel.createPasswordReset(email, token, expiresAt, (err2) => {
      if (err2) return res.status(500).json({ message: 'Server error' });

      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      const resetLink = `${frontendUrl}/reset-password/${token}`;

      const mailOptions = {
        from: `"HostelMS" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: 'Password Reset — HostelMS',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 30px; background: #0F1729; color: #fff; border-radius: 16px;">
            <div style="text-align: center; margin-bottom: 24px;">
              <div style="display: inline-block; width: 40px; height: 40px; background: linear-gradient(135deg, #3B82F6, #7C3AED); border-radius: 12px; line-height: 40px; font-weight: bold; font-size: 18px; color: #fff;">H</div>
              <h2 style="margin: 12px 0 0; color: #fff;">HostelMS</h2>
            </div>
            <p style="color: #94a3b8;">Hi <strong style="color: #fff;">${results[0].name}</strong>,</p>
            <p style="color: #94a3b8;">We received a request to reset your password. Click the button below to set a new password:</p>
            <div style="text-align: center; margin: 28px 0;">
              <a href="${resetLink}" style="display: inline-block; padding: 14px 32px; background: linear-gradient(to right, #3B82F6, #7C3AED); color: #fff; text-decoration: none; border-radius: 12px; font-weight: 600; font-size: 15px;">Reset Password</a>
            </div>
            <p style="color: #64748b; font-size: 13px;">This link expires in <strong>1 hour</strong>. If you didn't request this, just ignore this email.</p>
            <hr style="border: none; border-top: 1px solid #1e293b; margin: 24px 0;" />
            <p style="color: #475569; font-size: 12px; text-align: center;">HostelMS — Hostel Management System</p>
          </div>
        `,
      };

      transporter.sendMail(mailOptions, (mailErr) => {
        if (mailErr) {
          console.error('Email send error:', mailErr);
          return res.status(500).json({ message: 'Failed to send reset email. Please check email configuration.' });
        }
        res.json({ message: 'If this email is registered, a reset link has been sent.' });
      });
    });
  });
};

// Reset Password — validate token and set new password
const resetPassword = async (req, res) => {
  const { token, newPassword } = req.body;
  if (!token || !newPassword) return res.status(400).json({ message: 'Token and new password are required' });
  if (newPassword.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });

  UserModel.findValidResetToken(token, async (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    if (results.length === 0) return res.status(400).json({ message: 'Invalid or expired reset link' });

    const resetRecord = results[0];

    try {
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      UserModel.updatePasswordByEmail(resetRecord.email, hashedPassword, (err2) => {
        if (err2) return res.status(500).json({ message: 'Server error' });

        UserModel.markResetTokenUsed(token, () => {
          res.json({ message: 'Password reset successfully. You can now login.' });
        });
      });
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  });
};

module.exports = { register, registerStudent, login, getProfile, updateProfile, changePassword, uploadProfilePic, exportMyData, exportStudentsData, forgotPassword, resetPassword };
