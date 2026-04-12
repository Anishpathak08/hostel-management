const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const { register, registerStudent, login, getProfile, updateProfile, changePassword, uploadProfilePic, exportMyData, exportStudentsData, forgotPassword, resetPassword, verifyEmail, resendVerificationCode } = require('../controllers/userController');
const { authenticate, adminOnly } = require('../middleware/auth');

// Multer config for profile pics
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', 'uploads', 'avatars'));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `avatar-${req.user.id}-${crypto.randomBytes(6).toString('hex')}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowed.includes(ext)) cb(null, true);
  else cb(new Error('Only image files are allowed'), false);
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });

// Public routes
router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/verify-email', verifyEmail);
router.post('/resend-code', resendVerificationCode);
router.post('/students/register', authenticate, adminOnly, registerStudent);

// Profile routes (authenticated)
router.get('/profile', authenticate, getProfile);
router.put('/profile', authenticate, updateProfile);
router.put('/profile/password', authenticate, changePassword);
router.post('/profile/avatar', authenticate, upload.single('avatar'), uploadProfilePic);
router.get('/profile/export', authenticate, exportMyData);
router.get('/students/export', authenticate, adminOnly, exportStudentsData);

module.exports = router;

