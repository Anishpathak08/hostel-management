const express = require('express');
const router = express.Router();
const { createAnnouncement, getAnnouncements, updateAnnouncement, deleteAnnouncement } = require('../controllers/announcementController');
const { authenticate, adminOnly } = require('../middleware/auth');

router.get('/announcements', authenticate, getAnnouncements);
router.post('/announcements', authenticate, adminOnly, createAnnouncement);
router.put('/announcements/:id', authenticate, adminOnly, updateAnnouncement);
router.delete('/announcements/:id', authenticate, adminOnly, deleteAnnouncement);

module.exports = router;
