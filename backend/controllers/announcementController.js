const AnnouncementModel = require('../models/announcementModel');
const NotificationModel = require('../models/notificationModel');

const createAnnouncement = (req, res) => {
  const { title, content, priority, is_pinned } = req.body;
  if (!title || !content) return res.status(400).json({ message: 'Title and content are required' });
  AnnouncementModel.create({ admin_id: req.user.id, title, content, priority, is_pinned, tenantId: req.user.tenantId }, (err, result) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    // Broadcast notification to all users
    NotificationModel.create(null, `📢 ${title}`, content.substring(0, 100) + (content.length > 100 ? '...' : ''), 'info', req.user.tenantId, () => {});
    res.status(201).json({ message: 'Announcement created', id: result.insertId });
  });
};

const getAnnouncements = (req, res) => {
  AnnouncementModel.getByTenant(req.user.tenantId, (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.json(results);
  });
};

const updateAnnouncement = (req, res) => {
  const { title, content, priority, is_pinned } = req.body;
  AnnouncementModel.update(req.params.id, { title, content, priority, is_pinned }, req.user.tenantId, (err) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.json({ message: 'Announcement updated' });
  });
};

const deleteAnnouncement = (req, res) => {
  AnnouncementModel.delete(req.params.id, req.user.tenantId, (err) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.json({ message: 'Announcement deleted' });
  });
};

module.exports = { createAnnouncement, getAnnouncements, updateAnnouncement, deleteAnnouncement };
