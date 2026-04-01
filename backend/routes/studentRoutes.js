const express = require('express');
const router = express.Router();
const { addStudent, getStudents, updateStudent, deleteStudent, getMyProfile } = require('../controllers/studentController');
const { authenticate, adminOnly } = require('../middleware/auth');

router.post('/students', authenticate, adminOnly, addStudent);
router.get('/students', authenticate, adminOnly, getStudents);
router.get('/students/me', authenticate, getMyProfile);
router.put('/students/:id', authenticate, adminOnly, updateStudent);
router.delete('/students/:id', authenticate, adminOnly, deleteStudent);

module.exports = router;
