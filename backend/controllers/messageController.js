const MessageModel = require('../models/messageModel');
const NotificationModel = require('../models/notificationModel');
const db = require('../db');

const sendMessage = (req, res) => {
  const { receiver_id, message } = req.body;
  if (!receiver_id || !message) return res.status(400).json({ message: 'Receiver and message are required' });
  MessageModel.send({ sender_id: req.user.id, receiver_id, message, tenantId: req.user.tenantId }, (err, result) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    // Notify the receiver
    db.query('SELECT name FROM users WHERE id = ? AND tenantId = ?', [req.user.id, req.user.tenantId], (err2, rows) => {
      const senderName = (!err2 && rows.length > 0) ? rows[0].name : 'Someone';
      NotificationModel.create(receiver_id, 'New Message', `${senderName} sent you a message.`, 'info', req.user.tenantId, () => {});
    });
    res.status(201).json({ message: 'Message sent', id: result.insertId });
  });
};

const getConversation = (req, res) => {
  const { userId } = req.params;
  MessageModel.getConversation(req.user.id, userId, req.user.tenantId, (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    // Mark messages as read
    MessageModel.markRead(userId, req.user.id, req.user.tenantId, () => {});
    res.json(results);
  });
};

const getChatList = (req, res) => {
  MessageModel.getChatList(req.user.id, req.user.tenantId, (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.json(results);
  });
};

const getContacts = (req, res) => {
  MessageModel.getContacts(req.user.id, req.user.tenantId, (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.json(results);
  });
};

module.exports = { sendMessage, getConversation, getChatList, getContacts };
