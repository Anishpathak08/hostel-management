const express = require('express');
const router = express.Router();
const { getDashboardStats, getDashboardCharts } = require('../controllers/dashboardController');
const { authenticate, adminOnly } = require('../middleware/auth');

router.get('/dashboard/stats', authenticate, adminOnly, getDashboardStats);
router.get('/dashboard/charts', authenticate, adminOnly, getDashboardCharts);

module.exports = router;
