const NotificationModel = require('../models/notificationModel');

const getNotifications = (req, res) => {
  const userId = req.user.id;
  const tenantId = req.user.tenantId;
  const limit = parseInt(req.query.limit) || 20;

  NotificationModel.getByUser(userId, tenantId, limit, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Error fetching notifications' });
    }
    res.status(200).json(results);
  });
};

const getUnreadCount = (req, res) => {
  const userId = req.user.id;
  const tenantId = req.user.tenantId;

  NotificationModel.getUnreadCount(userId, tenantId, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Error fetching count' });
    }
    res.status(200).json({ count: results[0].count });
  });
};

const markRead = (req, res) => {
  const { id } = req.params;
  const tenantId = req.user.tenantId;

  NotificationModel.markRead(id, tenantId, (err) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Error marking notification' });
    }
    res.status(200).json({ message: 'Marked as read' });
  });
};

const markAllRead = (req, res) => {
  const userId = req.user.id;
  const tenantId = req.user.tenantId;

  NotificationModel.markAllRead(userId, tenantId, (err) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Error marking notifications' });
    }
    res.status(200).json({ message: 'All marked as read' });
  });
};

module.exports = { getNotifications, getUnreadCount, markRead, markAllRead };
