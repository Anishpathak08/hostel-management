const express = require('express');
const router = express.Router();
const { createSwapRequest, getSwapRequests, getMySwapRequests, updateSwapStatus, deleteSwapRequest } = require('../controllers/roomSwapController');
const { authenticate, adminOnly } = require('../middleware/auth');

router.post('/room-swaps', authenticate, createSwapRequest);
router.get('/room-swaps', authenticate, adminOnly, getSwapRequests);
router.get('/room-swaps/me', authenticate, getMySwapRequests);
router.put('/room-swaps/:id', authenticate, adminOnly, updateSwapStatus);
router.delete('/room-swaps/:id', authenticate, adminOnly, deleteSwapRequest);

module.exports = router;
