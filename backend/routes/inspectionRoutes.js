const express = require('express');
const router = express.Router();
const { createInspection, getInspections, updateInspection, deleteInspection } = require('../controllers/inspectionController');
const { authenticate, adminOnly } = require('../middleware/auth');

router.post('/inspections', authenticate, adminOnly, createInspection);
router.get('/inspections', authenticate, adminOnly, getInspections);
router.put('/inspections/:id', authenticate, adminOnly, updateInspection);
router.delete('/inspections/:id', authenticate, adminOnly, deleteInspection);

module.exports = router;
