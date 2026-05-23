const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const {
  sendEmail,
  sendBulkEmails,
  getEmails,
  getEmailStats,
  testEmailConnection
} = require('../controllers/emailController');

router.post('/send', auth, sendEmail);
router.post('/bulk-send', auth, sendBulkEmails);
router.get('/', auth, getEmails);
router.get('/stats', auth, getEmailStats);
router.get('/test', auth, testEmailConnection);

module.exports = router;
