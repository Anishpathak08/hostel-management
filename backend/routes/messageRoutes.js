const express = require('express');
const router = express.Router();
const { sendMessage, getConversation, getChatList, getContacts } = require('../controllers/messageController');
const { authenticate } = require('../middleware/auth');

router.post('/messages', authenticate, sendMessage);
router.get('/messages/chats', authenticate, getChatList);
router.get('/messages/contacts', authenticate, getContacts);
router.get('/messages/:userId', authenticate, getConversation);

module.exports = router;
