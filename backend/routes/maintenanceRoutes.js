const express = require('express');
const router = express.Router();
const { createRequest, getRequests, getMyRequests, updateRequest, deleteRequest } = require('../controllers/maintenanceController');
const { authenticate, adminOnly } = require('../middleware/auth');

router.post('/maintenance', authenticate, createRequest);
router.get('/maintenance', authenticate, adminOnly, getRequests);
router.get('/maintenance/me', authenticate, getMyRequests);
router.put('/maintenance/:id', authenticate, adminOnly, updateRequest);
router.delete('/maintenance/:id', authenticate, adminOnly, deleteRequest);

module.exports = router;
