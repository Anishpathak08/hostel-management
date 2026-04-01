const express = require('express');
const router = express.Router();
const { addRoom, getRooms, updateRoom, deleteRoom } = require('../controllers/roomController');
const { authenticate, adminOnly } = require('../middleware/auth');

router.post('/rooms', authenticate, adminOnly, addRoom);
router.get('/rooms', authenticate, getRooms);
router.put('/rooms/:id', authenticate, adminOnly, updateRoom);
router.delete('/rooms/:id', authenticate, adminOnly, deleteRoom);

module.exports = router;

