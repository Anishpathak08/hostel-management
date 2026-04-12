const StudentModel = require('../models/studentModel');
const UserModel = require('../models/userModel');
const NotificationModel = require('../models/notificationModel');
const bcrypt = require('bcrypt');
const nodemailer = require('nodemailer');

// Email transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.EMAIL_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Add student (creates user + student record) — sends credentials via email
const addStudent = async (req, res) => {
  const { name, email, password, roomId } = req.body;
  const tenantId = req.user.tenantId;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email, and password are required' });
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ message: 'Please enter a valid email address for the student' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    UserModel.create(name, email, hashedPassword, 'student', tenantId, (err, userResult) => {
      if (err) {
        if (err.code === 'ER_DUP_ENTRY') {
          return res.status(409).json({ message: 'Email already registered' });
        }
        console.error(err);
        return res.status(500).json({ message: 'Error creating student user' });
      }

      StudentModel.create(userResult.insertId, roomId || null, tenantId, (err2) => {
        if (err2) {
          console.error(err2);
          return res.status(500).json({ message: 'Error creating student record' });
        }
        NotificationModel.create(null, 'New Student', `${name} has been registered as a student.`, 'success', tenantId, () => {});

        // Send credentials email to student
        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
        const mailOptions = {
          from: `"HostelMS" <${process.env.EMAIL_USER}>`,
          to: email,
          subject: 'Your HostelMS Account — Login Credentials',
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 30px; background: #0F1729; color: #fff; border-radius: 16px;">
              <div style="text-align: center; margin-bottom: 24px;">
                <div style="display: inline-block; width: 40px; height: 40px; background: linear-gradient(135deg, #3B82F6, #7C3AED); border-radius: 12px; line-height: 40px; font-weight: bold; font-size: 18px; color: #fff;">H</div>
                <h2 style="margin: 12px 0 0; color: #fff;">HostelMS</h2>
              </div>
              <p style="color: #94a3b8;">Hi <strong style="color: #fff;">${name}</strong>,</p>
              <p style="color: #94a3b8;">Your hostel management account has been created. Here are your login credentials:</p>
              <div style="background: #1e293b; border-radius: 12px; padding: 20px; margin: 20px 0;">
                <p style="color: #94a3b8; margin: 4px 0;">📧 <strong style="color: #fff;">Email:</strong> ${email}</p>
                <p style="color: #94a3b8; margin: 4px 0;">🔑 <strong style="color: #fff;">Password:</strong> ${password}</p>
              </div>
              <p style="color: #94a3b8;">On your first login, you'll need to verify your email with a code sent to this address.</p>
              <div style="text-align: center; margin: 24px 0;">
                <a href="${frontendUrl}/login" style="display: inline-block; padding: 14px 32px; background: linear-gradient(to right, #3B82F6, #7C3AED); color: #fff; text-decoration: none; border-radius: 12px; font-weight: 600; font-size: 15px;">Login Now</a>
              </div>
              <p style="color: #64748b; font-size: 13px;">⚠️ Please change your password after your first login for security.</p>
              <hr style="border: none; border-top: 1px solid #1e293b; margin: 24px 0;" />
              <p style="color: #475569; font-size: 12px; text-align: center;">HostelMS — Hostel Management System</p>
            </div>
          `,
        };

        transporter.sendMail(mailOptions, (mailErr) => {
          if (mailErr) {
            console.error('Credentials email error:', mailErr);
            // Student created but email failed
            return res.status(201).json({ message: 'Student added successfully. Email delivery failed — share credentials manually.' });
          }
          res.status(201).json({ message: 'Student added successfully. Login credentials sent to their email.' });
        });
      });
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get all students for tenant
const getStudents = (req, res) => {
  const tenantId = req.user.tenantId;

  StudentModel.getByTenant(tenantId, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Error fetching students' });
    }
    res.status(200).json(results);
  });
};

// Update student room assignment
const updateStudent = (req, res) => {
  const { id } = req.params;
  const tenantId = req.user.tenantId;

  StudentModel.update(id, tenantId, req.body, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Error updating student' });
    }
    if (results.affectedRows === 0) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.status(200).json({ message: 'Student updated successfully' });
  });
};

// Delete student
const deleteStudent = (req, res) => {
  const { id } = req.params;
  const tenantId = req.user.tenantId;

  StudentModel.delete(id, tenantId, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Error deleting student' });
    }
    if (results.affectedRows === 0) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.status(200).json({ message: 'Student deleted successfully' });
  });
};

// Get student profile (for student portal)
const getMyProfile = (req, res) => {
  const userId = req.user.id;
  const tenantId = req.user.tenantId;

  StudentModel.getByUserId(userId, tenantId, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Error fetching profile' });
    }
    if (results.length === 0) {
      return res.status(404).json({ message: 'Student profile not found' });
    }
    res.status(200).json(results[0]);
  });
};

module.exports = { addStudent, getStudents, updateStudent, deleteStudent, getMyProfile };
