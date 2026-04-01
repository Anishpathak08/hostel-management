const StudentModel = require('../models/studentModel');
const UserModel = require('../models/userModel');
const NotificationModel = require('../models/notificationModel');
const bcrypt = require('bcrypt');

// Add student (creates user + student record)
const addStudent = async (req, res) => {
  const { name, email, password, roomId } = req.body;
  const tenantId = req.user.tenantId;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email, and password are required' });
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
        res.status(201).json({ message: 'Student added successfully' });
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
