const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const {
  getDashboardStats,
  getPerformanceTrends,
  getIndustryBreakdown,
  getScoreDistribution,
  getEmailAnalytics
} = require('../controllers/analyticsController');

router.get('/dashboard', auth, getDashboardStats);
router.get('/trends', auth, getPerformanceTrends);
router.get('/industry', auth, getIndustryBreakdown);
router.get('/score-distribution', auth, getScoreDistribution);
router.get('/email', auth, getEmailAnalytics);

module.exports = router;
